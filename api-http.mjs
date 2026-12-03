export class HttpError extends Error {
  constructor(status, message, fieldErrors) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export async function readJson(request, maxBytes = 32_768) {
  const contentType = request.headers['content-type']?.split(';')[0].trim().toLowerCase();
  if (contentType !== 'application/json') {
    throw new HttpError(415, 'Dữ liệu gửi lên cần ở định dạng JSON.');
  }

  if (Number(request.headers['content-length']) > maxBytes) {
    request.resume();
    throw new HttpError(413, 'Dữ liệu gửi lên quá lớn.');
  }

  const chunks = [];
  let bytes = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > maxBytes) {
      request.resume();
      throw new HttpError(413, 'Dữ liệu gửi lên quá lớn.');
    }
    chunks.push(chunk);
  }

  let value;
  try {
    value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new HttpError(400, 'Dữ liệu gửi lên không đọc được.');
  }
  if (value === null || Array.isArray(value) || typeof value !== 'object') {
    throw new HttpError(400, 'Dữ liệu gửi lên cần là một đối tượng.');
  }
  return value;
}

export function sendJson(response, status, data, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers
  }).end(JSON.stringify(data));
}
