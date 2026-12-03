import { HttpError, readJson, sendJson } from './api-http.mjs';

const supportedSkills = new Set(['Listening', 'Reading', 'Writing', 'Speaking']);
const supportedSignals = new Set(['offer', 'answer', 'ice']);
const maximumPeers = 8;
const maximumRooms = 32;
const maximumMessages = 120;
const maximumSignals = 256;
const peerLifetime = 25_000;
const signalLifetime = 30_000;
const emptyRoomLifetime = 10 * 60_000;
const isoDateTime = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/;

function readText(value, maximum, message, required = true) {
  const result = typeof value === 'string' ? value.trim() : '';
  if ((required && !result) || result.length > maximum) throw new HttpError(400, message);
  return result;
}

function readClassDetails(body) {
  const title = readText(body.title, 100, 'Tên lớp cần có từ 1 đến 100 ký tự.');
  if (!supportedSkills.has(body.skill)) throw new HttpError(400, 'Hãy chọn một kỹ năng IELTS.');
  const description = readText(body.description, 2_000, 'Mô tả lớp có thể dài tối đa 2.000 ký tự.', false);
  const startsAt = typeof body.startsAt === 'string' && isoDateTime.test(body.startsAt)
    ? new Date(body.startsAt) : new Date(NaN);
  if (Number.isNaN(startsAt.getTime())) throw new HttpError(400, 'Hãy chọn thời gian bắt đầu hợp lệ.');
  const duration = body.durationMinutes;
  if (!Number.isInteger(duration) || duration < 5 || duration > 240) {
    throw new HttpError(400, 'Thời lượng lớp cần từ 5 đến 240 phút.');
  }
  return { title, skill: body.skill, description, startsAt: startsAt.toISOString(), duration };
}

function readPeerId(value) {
  if (typeof value !== 'string' || !/^[a-z0-9_-]{8,72}$/i.test(value)) {
    throw new HttpError(400, 'Phiên phòng học không hợp lệ. Hãy mở lại phòng học.');
  }
  return value;
}

function readCursor(value) {
  if (value == null) return 0;
  if (!Number.isSafeInteger(value) || value < 0) throw new HttpError(400, 'Vị trí cập nhật phòng học không hợp lệ.');
  return value;
}

function readSignal(body) {
  if (!supportedSignals.has(body.type)) throw new HttpError(400, 'Loại tín hiệu phòng học không hợp lệ.');
  const payload = body.payload;
  if (typeof payload !== 'string' && !(payload && typeof payload === 'object' && !Array.isArray(payload))) {
    throw new HttpError(400, 'Dữ liệu tín hiệu phòng học không hợp lệ.');
  }
  if (JSON.stringify(payload).length > 24_000) throw new HttpError(400, 'Dữ liệu tín hiệu phòng học quá lớn.');
  return { type: body.type, payload };
}

function classView(row, user) {
  return {
    id: row.id,
    title: row.title,
    skill: row.skill,
    description: row.description,
    startsAt: row.starts_at,
    durationMinutes: row.duration_minutes,
    status: row.status,
    hostName: row.host_name,
    registered: Boolean(row.registered),
    registeredCount: row.registered_count,
    canManage: row.host_id === user?.id && user?.role === 'teacher',
  };
}

function ensureManager(row, user) {
  if (row.host_id !== user.id || user.role !== 'teacher') {
    throw new HttpError(403, 'Chỉ giáo viên phụ trách mới có thể quản lý lớp này.');
  }
}

function ensureRoomAccess(row, user) {
  if (row.status === 'ended') throw new HttpError(410, 'Lớp học đã kết thúc.');
  if (row.status !== 'live') throw new HttpError(409, 'Giáo viên chưa mở phòng học.');
  if (row.host_id !== user.id && !row.registered) {
    throw new HttpError(403, 'Bạn cần ghi danh lớp trước khi vào phòng học.');
  }
}

function peerFor(room, id, user) {
  const peer = room?.peers.get(id);
  if (peer?.userId !== user.id) throw new HttpError(403, 'Phiên phòng học đã hết hạn. Hãy vào lại phòng.');
  return peer;
}

function removePeer(room, id) {
  room.peers.delete(id);
  room.signals = room.signals.filter(signal => signal.from !== id && signal.to !== id);
}

function removeAccountPeers(room, accountId) {
  if (!room) return;
  for (const peer of room.peers.values()) {
    if (peer.userId === accountId) removePeer(room, peer.id);
  }
}

export function createClassroomApi(db, authenticate) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS class_sessions (
      id INTEGER PRIMARY KEY,
      host_id TEXT NOT NULL REFERENCES accounts(id),
      title TEXT NOT NULL,
      skill TEXT NOT NULL CHECK (skill IN ('Listening', 'Reading', 'Writing', 'Speaking')),
      description TEXT NOT NULL,
      starts_at TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL CHECK (duration_minutes BETWEEN 5 AND 240),
      status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'ended'))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS class_registrations (
      class_id INTEGER NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
      account_id TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
      PRIMARY KEY (class_id, account_id)
    ) STRICT;
  `);
  const classSelect = `
    SELECT c.*, host.name AS host_name,
      EXISTS (SELECT 1 FROM class_registrations WHERE class_id = c.id AND account_id = ?) AS registered,
      (SELECT COUNT(*) FROM class_registrations WHERE class_id = c.id) AS registered_count
    FROM class_sessions AS c
    JOIN accounts AS host ON host.id = c.host_id`;
  const listClasses = db.prepare(`${classSelect} ORDER BY
    CASE c.status WHEN 'live' THEN 0 WHEN 'scheduled' THEN 1 ELSE 2 END,
    CASE WHEN c.status = 'ended' THEN c.starts_at END DESC, c.starts_at, c.id`);
  const findClass = db.prepare(`${classSelect} WHERE c.id = ?`);
  const addClass = db.prepare(`
    INSERT INTO class_sessions (host_id, title, skill, description, starts_at, duration_minutes)
    VALUES (?, ?, ?, ?, ?, ?)`);
  const register = db.prepare('INSERT OR IGNORE INTO class_registrations (class_id, account_id) VALUES (?, ?)');
  const unregister = db.prepare('DELETE FROM class_registrations WHERE class_id = ? AND account_id = ?');
  const updateStatus = db.prepare('UPDATE class_sessions SET status = ? WHERE id = ?');
  const rooms = new Map();
  let nextEventId = Date.now() * 1_000;

  function expireRoomData(now) {
    for (const [classId, room] of rooms) {
      for (const peer of room.peers.values()) {
        if (now - peer.lastSeen > peerLifetime) room.peers.delete(peer.id);
      }
      room.signals = room.signals.filter(signal =>
        now - signal.createdAt <= signalLifetime && room.peers.has(signal.from) && room.peers.has(signal.to));
      if (room.peers.size === 0 && now - room.lastSeen > emptyRoomLifetime) rooms.delete(classId);
    }
  }

  function pollRoom(row, user, body, now) {
    const peerId = readPeerId(body.peerId);
    const afterMessage = readCursor(body.afterMessage);
    const afterSignal = readCursor(body.afterSignal);
    let room = rooms.get(row.id);
    if (!room) {
      if (rooms.size >= maximumRooms) throw new HttpError(409, 'Số phòng học đang mở đã đạt giới hạn.');
      room = { peers: new Map(), messages: [], signals: [], lastSeen: now };
      rooms.set(row.id, room);
    }
    const peer = room.peers.get(peerId);
    if (peer && peer.userId !== user.id) throw new HttpError(409, 'Phiên phòng học này đang được sử dụng.');
    if (!peer && room.peers.size >= maximumPeers - 1) {
      const hostPresent = Array.from(room.peers.values()).some(item => item.userId === row.host_id);
      if (room.peers.size >= maximumPeers || (user.id !== row.host_id && !hostPresent)) {
        throw new HttpError(409, 'Phòng học đã đủ người.');
      }
    }
    if (peer) peer.lastSeen = now;
    else room.peers.set(peerId, {
      id: peerId,
      userId: user.id,
      name: user.name,
      role: row.host_id === user.id ? 'teacher' : 'student',
      lastSeen: now,
      lastMessageAt: 0,
    });
    room.lastSeen = now;
    return {
      class: classView(row, user),
      peers: Array.from(room.peers.values(), ({ id, name, role }) => ({ id, name, role })),
      messages: room.messages.filter(message => message.id > afterMessage),
      signals: room.signals
        .filter(signal => signal.to === peerId && signal.id > afterSignal)
        .map(({ id, from, type, payload }) => ({ id, from, type, payload })),
    };
  }

  function addMessage(room, user, body, now) {
    const peer = peerFor(room, readPeerId(body.peerId), user);
    const text = readText(body.text, 800, 'Tin nhắn cần có từ 1 đến 800 ký tự.');
    if (now - peer.lastMessageAt < 400) throw new HttpError(429, 'Hãy chờ một lúc rồi gửi tin nhắn tiếp theo.');
    peer.lastMessageAt = now;
    const message = {
      id: ++nextEventId,
      name: peer.name,
      text,
      createdAt: new Date(now).toISOString(),
    };
    room.messages.push(message);
    if (room.messages.length > maximumMessages) room.messages.shift();
    return { message };
  }

  function addSignal(room, user, body, now) {
    const from = readPeerId(body.from);
    const to = readPeerId(body.to);
    peerFor(room, from, user);
    if (from === to || !room.peers.has(to)) throw new HttpError(409, 'Người học này đã rời phòng.');
    const contents = readSignal(body);
    room.signals.push({ id: ++nextEventId, from, to, ...contents, createdAt: now });
    if (room.signals.length > maximumSignals) room.signals.shift();
    return { ok: true };
  }

  function leaveRoom(room, user, body) {
    const id = readPeerId(body.peerId);
    if (room?.peers.get(id)?.userId === user.id) removePeer(room, id);
    return { ok: true };
  }

  function roomResponse(row, user, action, body) {
    const now = Date.now();
    expireRoomData(now);
    const room = rooms.get(row.id);
    if (action === 'room/leave') return leaveRoom(room, user, body);
    ensureRoomAccess(row, user);
    if (action === 'room/poll') return pollRoom(row, user, body, now);
    if (action === 'room/messages') return addMessage(room, user, body, now);
    return addSignal(room, user, body, now);
  }

  async function listOrCreate(req, res, user) {
    if (req.method === 'GET') {
      sendJson(res, 200, { classes: listClasses.all(user?.id ?? null).map(row => classView(row, user)) });
      return true;
    }
    if (req.method !== 'POST') throw new HttpError(405, 'Phương thức không được hỗ trợ.');
    if (!user) throw new HttpError(401, 'Hãy đăng nhập để tạo lớp.');
    if (user.role !== 'teacher') throw new HttpError(403, 'Chỉ tài khoản giáo viên mới có thể tạo lớp.');
    const { title, skill, description, startsAt, duration } = readClassDetails(await readJson(req));
    const { lastInsertRowid } = addClass.run(user.id, title, skill, description, startsAt, duration);
    sendJson(res, 201, { class: classView(findClass.get(user.id, lastInsertRowid), user) });
    return true;
  }

  async function handle(req, res, url) {
    const pathname = url.pathname;
    if (pathname === '/api/classes') return listOrCreate(req, res, authenticate(req));
    const route = pathname.match(/^\/api\/classes\/([1-9]\d{0,14})(?:\/(register|status|room\/(?:poll|messages|signal|leave)))?$/);
    if (!route) return false;

    const id = Number(route[1]);
    const action = route[2];
    const user = authenticate(req);
    if (req.method !== (action ? 'POST' : 'GET')) throw new HttpError(405, 'Phương thức không được hỗ trợ.');
    if (action && !user) throw new HttpError(401, 'Hãy đăng nhập để sử dụng lớp học.');
    const body = action ? await readJson(req) : null;
    const row = findClass.get(user?.id ?? null, id);
    if (!row) throw new HttpError(404, 'Không tìm thấy lớp học.');
    if (!action) {
      sendJson(res, 200, { class: classView(row, user) });
      return true;
    }
    if (action === 'register') {
      if (typeof body.registered !== 'boolean') throw new HttpError(400, 'Yêu cầu ghi danh không hợp lệ.');
      if (row.status === 'ended') throw new HttpError(410, 'Lớp học đã kết thúc.');
      if (row.host_id !== user.id) {
        if (body.registered) register.run(id, user.id);
        else {
          unregister.run(id, user.id);
          removeAccountPeers(rooms.get(id), user.id);
        }
      }
    } else if (action === 'status') {
      ensureManager(row, user);
      const nextStatus = body.status;
      if (nextStatus !== 'live' && nextStatus !== 'ended') throw new HttpError(400, 'Trạng thái lớp học không hợp lệ.');
      if (row.status !== nextStatus) {
        if ((nextStatus === 'live' && row.status !== 'scheduled') || (nextStatus === 'ended' && row.status !== 'live')) {
          throw new HttpError(409, 'Không thể đổi trạng thái lớp học lúc này.');
        }
        updateStatus.run(nextStatus, id);
        if (nextStatus === 'ended') rooms.delete(id);
      }
    } else {
      sendJson(res, 200, roomResponse(row, user, action, body));
      return true;
    }
    sendJson(res, 200, { class: classView(findClass.get(user.id, id), user) });
    return true;
  }

  return { handle };
}
