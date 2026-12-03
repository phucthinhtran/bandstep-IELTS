window.practiceTests = [
  {
    id: 'listening-campus-radio',
    title: 'Campus Radio & Community Science',
    description: 'Nghe một cuộc trao đổi ở trường và một hướng dẫn khảo sát ngoài trời.',
    category: 'Academic',
    skill: 'Listening',
    level: 'Trung cấp',
    minutes: 12,
    color: 'lilac',
    date: '2026-11-28',
    sections: [
      {
        title: 'Part 1 · Volunteering at the radio station',
        prompt: 'Listen to the conversation. For notes, write one word or a number.',
        passage: '',
        transcript: `Maya: Hi, this is Maya from the campus radio station. Are you calling about our volunteer sessions?
Leo: Yes. I was told there was a session on Wednesday, but my lab finishes at six.
Maya: We've moved our beginner session to Thursday. The Wednesday group is for returning volunteers. Come at four fifteen, and give yourself about ten minutes to find the studio.
Leo: Is that the studio in the library?
Maya: It used to be. We're now on the ground floor of the arts centre. There's a sign marked Recording Room beside the main entrance.
Leo: Should I bring my laptop or headphones?
Maya: We supply the headphones and computers. Bring a notebook for your own ideas, though. For the first session, you'll work in pairs to interview someone. Editing comes in week two.`,
        questions: [
          { id: 'radio-1', type: 'text', prompt: 'Day of the beginner session: ___', answer: 'Thursday', explanation: 'Beginners meet on Thursday. Wednesday is for returning volunteers.' },
          { id: 'radio-2', type: 'choice', prompt: 'Where is the studio now?', options: ['In the library', 'In the arts centre', 'Beside the science lab'], answer: 'In the arts centre', explanation: 'Maya says the studio moved to the ground floor of the arts centre.' },
          { id: 'radio-3', type: 'text', prompt: 'Volunteers should bring a ___.', answer: 'notebook', explanation: 'The station supplies computers and headphones. Volunteers bring a notebook.' },
          { id: 'radio-4', type: 'choice', prompt: 'What will the volunteers do first?', options: ['Edit a recording', 'Interview someone in pairs', 'Design a sign'], answer: 'Interview someone in pairs', explanation: 'The first session involves an interview. Editing follows in week two.' },
        ],
      },
      {
        title: 'Part 2 · A riverside survey',
        prompt: 'Listen to the instructions. For notes, write one word or a number.',
        passage: '',
        transcript: `Before we start, a quick word about the route. Although the information sheet says to meet at the footbridge, today's survey starts at the visitor centre because the eastern path is closed. You'll find the group just outside the main doors. Please work with a partner. One of you will count the birds while the other writes down what you see. Switch roles halfway through so you both get a chance to practise. Each observation lasts eight minutes. If a bird takes off and then returns during that time, count it just once. The point is to compare counts made in the same way, rather than to produce the largest total. At the end, return your paper sheet to me. You don't need to upload it from your phone.`,
        questions: [
          { id: 'survey-1', type: 'choice', prompt: 'Where will the group meet today?', options: ['At the footbridge', 'Outside the visitor centre', 'At the eastern path'], answer: 'Outside the visitor centre', explanation: 'The speaker changes the meeting point because the eastern path is closed.' },
          { id: 'survey-2', type: 'text', prompt: 'Each observation lasts ___ minutes.', answer: '8', acceptedAnswers: ['eight'], explanation: 'Each observation lasts eight minutes.' },
          { id: 'survey-3', type: 'choice', prompt: 'How should the same bird be recorded if it returns?', options: ['Count it twice', 'Leave it off the sheet', 'Count it once'], answer: 'Count it once', explanation: 'A bird that leaves and returns is counted only once.' },
          { id: 'survey-4', type: 'choice', prompt: 'What should participants do with their results?', options: ['Hand in the paper sheet', 'Upload a photo from home', 'Read the totals aloud'], answer: 'Hand in the paper sheet', explanation: 'The speaker asks participants to return their paper sheets directly.' },
        ],
      },
    ],
  },
  {
    id: 'reading-library-of-things',
    title: 'The Library of Things',
    description: 'Luyện đọc bài phân tích và nhận diện True, False, Not Given.',
    category: 'Academic',
    skill: 'Reading',
    level: 'Nâng cao',
    minutes: 15,
    color: 'mint',
    date: '2026-11-24',
    sections: [
      {
        title: 'Passage 1 · Why borrow a drill?',
        prompt: 'Read the passage. Choose True if a statement agrees, False if it contradicts the passage, or Not Given if the passage does not provide this information.',
        passage: `When the town of Fenley began lending household equipment through its public library, staff assumed that occasional users would reserve most of the tools. The early records partly confirmed this expectation: very few people borrowed the same drill twice. Garden equipment, however, attracted a group of regular borrowers who visited throughout spring. It was this regular use that prompted staff to extend the opening hours during that season.

A further surprise was that replacing worn components cost less than obtaining spare parts quickly. Some manufacturers used unusual fasteners that local suppliers did not stock. The library began to prioritise tools with standard parts, even where a competing product was cheaper to buy. The purchasing team argued that a slightly higher initial cost was acceptable if it meant that an item could return to the shelf sooner.

The experience did not tell staff how many purchases had been avoided. They could track the number of loans, but some people who borrowed a tool would have hired one or simply delayed a project had it been unavailable. The team therefore decided to ask about these alternative choices in a follow-up survey.`,
        transcript: '',
        questions: [
          { id: 'library-1', type: 'choice', prompt: 'Garden equipment attracted some people who borrowed repeatedly in spring.', options: ['True', 'False', 'Not Given'], answer: 'True', explanation: 'The first paragraph describes a group of regular spring borrowers.' },
          { id: 'library-2', type: 'choice', prompt: 'The team always chose the cheapest tools available.', options: ['True', 'False', 'Not Given'], answer: 'False', explanation: 'The team accepted a higher initial cost for tools with standard parts.' },
          { id: 'library-3', type: 'choice', prompt: 'The follow-up survey was designed by a university.', options: ['True', 'False', 'Not Given'], answer: 'Not Given', explanation: 'The passage mentions the survey but does not name a university or say who designed it.' },
          { id: 'library-4', type: 'choice', prompt: 'Why did the staff plan a follow-up survey?', options: ['To discover what users would do without a loan', 'To shortlist brands for garden equipment', 'To measure changes in opening hours'], answer: 'To discover what users would do without a loan', explanation: 'The survey would explore what people would have done without borrowing the tools.' },
        ],
      },
      {
        title: 'Passage 2 · Choosing a useful measure',
        prompt: 'Read the passage. For sentence completion, use no more than two words from the passage.',
        passage: `A separate project in Larch Hill measured success using a monthly repair count. A busy repair counter seemed like a sign that people were extending the life of their equipment. Yet the count was sensitive to the rules used by volunteers. One volunteer logged each fault fixed, while another logged each item returned. A bicycle that needed both a tyre and a brake cable could therefore count as either one repair or two.

To make the results comparable, the group agreed to record the number of items returned in working order. That measure was easier to check, but it still excluded a portion of the work. Volunteers sometimes showed an owner how to do a repair at home, for example. In other cases, they helped residents find a local technician when a repair was beyond the group's skills.

The project kept the monthly measure but added short case notes. These captured useful outcomes that the number did not represent. Although case notes are harder to compare across sites, the organisers argued that they help explain why two projects with similar totals can provide quite different services.`,
        transcript: '',
        questions: [
          { id: 'repair-count-1', type: 'choice', prompt: 'What made the original numbers difficult to compare?', options: ['Volunteers kept records using different rules', 'Repairs were logged only in one season', 'Most repairs had to be repeated'], answer: 'Volunteers kept records using different rules', explanation: 'Some logged each fault, while others logged each item.' },
          { id: 'repair-count-2', type: 'text', prompt: 'When the group could not fix something, it sometimes helped people to find a ___.', answer: 'local technician', explanation: 'The second paragraph names a local technician as another source of help.' },
          { id: 'repair-count-3', type: 'text', prompt: 'Alongside the monthly total, the group began to keep short ___.', answer: 'case notes', explanation: 'The group added short case notes to capture other outcomes.' },
          { id: 'repair-count-4', type: 'choice', prompt: 'What is the main point of the passage?', options: ['A number can be useful without showing the full impact', 'All repair projects should operate in the same way', 'Measuring activity makes a service less efficient'], answer: 'A number can be useful without showing the full impact', explanation: 'The project retained its count and added notes to describe outcomes it could not capture.' },
        ],
      },
    ],
  },
  {
    id: 'writing-greener-journeys',
    title: 'Greener Journeys',
    description: 'Mô tả bảng số liệu và thảo luận các cách giảm lưu lượng xe cá nhân.',
    category: 'Academic',
    skill: 'Writing',
    level: 'Trung cấp',
    minutes: 45,
    color: 'peach',
    date: '2026-11-21',
    sections: [
      {
        title: 'Task 1 · Travel to work in Brookdale',
        prompt: 'Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
        passage: `The figures show the percentage of employees in Brookdale who usually travelled to work by each method in two survey years.

Method — 2014 → 2024
Private car — 58% → 45%
Bus or train — 20% → 29%
Bicycle — 9% → 16%
Walking — 13% → 10%`,
        transcript: '',
        questions: [
          { id: 'brookdale-1', type: 'essay', prompt: 'Write at least 150 words.', sample: 'The figures compare the main commuting methods used by employees in Brookdale in 2014 and 2024. Overall, private cars remained the most common choice, but their share fell substantially. Public transport and cycling both gained users as a proportion of the workforce, while walking declined slightly.\n\nIn 2014, 58% of employees usually drove. This was nearly three times the share that travelled by bus or train, at 20%. Walking accounted for 13%, leaving the bicycle as the least common mode, at 9%.\n\nBy 2024, the proportion driving had fallen by 13 percentage points to 45%. Over the same period, public transport recorded an increase of nine points to reach 29%. Cycling rose from 9% to 16%, overtaking walking, which slipped three points to 10%. As a result, the combined share of bus, train and bicycle journeys moved from just under a third of workers to nearly half and matched the proportion of people who drove in 2024.' },
        ],
      },
      {
        title: 'Task 2 · Reducing car use',
        prompt: 'Discuss both views and give your own opinion. Support your answer with reasons and relevant examples.',
        passage: 'Some people believe cities should reduce traffic by charging drivers to enter busy areas. Others think it is better to improve public transport first.',
        transcript: '',
        questions: [
          { id: 'brookdale-2', type: 'essay', prompt: 'Write at least 250 words.', sample: 'An entry fee can discourage drivers from using their cars on the busiest roads, but the effect of such a policy depends on the alternatives people have. In my view, cities should improve basic public transport before charging for road access. A carefully designed fee can then support the improved network.\n\nThe case for charging is that busy urban roads have limited space, yet an individual driver pays no direct price for the delay caused to others. A charge at peak times can persuade commuters with flexible schedules to travel earlier or to share a vehicle. It can also generate money for street improvements. If parking is already expensive, however, a further charge may mainly affect workers who have little control over their hours.\n\nImproving public transport addresses a different problem: for some people, driving is the only way to arrive on time. An evening bus that runs once an hour cannot reliably serve a worker whose shift ends at a variable time. More frequent services, clear information at bus stops and dependable connections can reduce this uncertainty. Such improvements benefit people who do not own a car as well as those who would consider leaving one at home.\n\nPublic transport investment need not continue indefinitely before a city introduces a fee. Once a reliable alternative covers the main routes, a charge can give travellers an additional reason to switch and help pay for further improvements. The fairest order is therefore to provide genuine choices first, review who still depends on a car and then apply a charge whose proceeds help improve those choices.' },
        ],
      },
    ],
  },
  {
    id: 'speaking-neighbourhoods',
    title: 'Places That Bring People Together',
    description: 'Luyện trả lời về nơi ở, kể về một địa điểm và thảo luận về không gian công cộng.',
    category: 'Academic',
    skill: 'Speaking',
    level: 'Trung cấp',
    minutes: 12,
    color: 'blue',
    date: '2026-11-18',
    sections: [
      {
        title: 'Part 1 · Where you live',
        prompt: 'Answer each question aloud in two or three sentences.',
        passage: '',
        transcript: '',
        questions: [
          { id: 'places-1', type: 'recording', prompt: 'What do you like most about the place where you live?', sample: 'I like the small streets behind the main road. There are very few cars there, so I can walk to the bakery without much traffic.' },
          { id: 'places-2', type: 'recording', prompt: 'Do you spend much time in your neighbourhood at weekends?', sample: 'Usually, yes. I play badminton at a nearby sports centre on Sundays, and sometimes I meet a friend for lunch afterwards.' },
          { id: 'places-3', type: 'recording', prompt: 'Is there anything you would change about your neighbourhood?', sample: 'I would add more covered seats at the bus stops. Several stops are busy, but there is nowhere to sit when it rains.' },
        ],
      },
      {
        title: 'Part 2 · A place you return to',
        prompt: 'Prepare for one minute, then speak for up to two minutes.',
        passage: '',
        transcript: '',
        questions: [
          { id: 'places-4', type: 'recording', prompt: 'Describe a public place you like to visit. Say where it is, what people do there, when you last visited and why you like going back.', sample: 'I often go back to a small square near the local market. It is shaded by two large trees, and there are food stalls along one side. In the early morning, people bring small stools, order breakfast and catch up with neighbours. I last went there on a Saturday with my cousin. We planned to buy breakfast and leave, but stayed to watch a group of children learning a dance. I like it because you can spend time there without having to plan anything. You can bring a book, meet a friend or simply watch the market get busier. It feels familiar even when there is something different happening.' },
        ],
      },
      {
        title: 'Part 3 · Designing for everyone',
        prompt: 'Build each answer with a reason, an example or a comparison.',
        passage: '',
        transcript: '',
        questions: [
          { id: 'places-5', type: 'recording', prompt: 'What makes a public space welcoming to people of different ages?', sample: 'It needs to offer more than one way to use it. A square with play equipment alone may suit children, but adding shade, seats and clear routes gives older people and others reasons to stay.' },
          { id: 'places-6', type: 'recording', prompt: 'Why might residents and designers have different ideas about a new park?', sample: 'Designers often consider how the park should work in the future, whereas residents know how a place is used day to day. For example, a formal path may look tidy on a plan, while residents can point out a shorter route that people already follow.' },
          { id: 'places-7', type: 'recording', prompt: 'How can a city tell whether a public space is successful?', sample: 'It could observe who uses the space at different times and ask people why they come. A busy weekend may tell us that a park attracts visitors, but weekday use can help show whether it also serves its immediate neighbours.' },
        ],
      },
    ],
  },
  {
    id: 'listening-repair-cafe',
    title: 'A Visit to the Repair Café',
    description: 'Nghe thông tin đặt chỗ và hướng dẫn tham gia một buổi sửa đồ cộng đồng.',
    category: 'General Training',
    skill: 'Listening',
    level: 'Cơ bản',
    minutes: 10,
    color: 'peach',
    date: '2026-11-15',
    sections: [
      {
        title: 'Part 1 · Booking a repair',
        prompt: 'Listen to the call. For notes, write one word or a number.',
        passage: '',
        transcript: `Host: Green Street Repair Café. How can I help?
Kim: I'd like to book a visit. I have an old desk lamp that no longer switches on. Is that something you can look at?
Host: Yes. The electrical desk has an appointment at eleven in the morning, or one at two in the afternoon. This Saturday is full, but both are available on Sunday.
Kim: Sunday morning is fine. Does the service cost anything?
Host: The advice is free. If the lamp needs a new part, you can decide whether to buy the part yourself. Bring the lamp and its plug. You don't need to find the manual.
Kim: Great. Is there anywhere to leave my bicycle?
Host: Yes, the bicycle racks are behind the hall. You'll see them as you come from the north entrance.`,
        questions: [
          { id: 'cafe-1', type: 'text', prompt: 'Kim wants help fixing a desk ___.', answer: 'lamp', explanation: 'Kim says the desk lamp no longer switches on.' },
          { id: 'cafe-2', type: 'text', prompt: 'Kim books an appointment for ___.', answer: 'Sunday', explanation: 'Saturday is full, so Kim chooses Sunday morning.' },
          { id: 'cafe-3', type: 'choice', prompt: 'What does the host say about payment?', options: ['Advice is free', 'All spare parts are free', 'There is a booking fee'], answer: 'Advice is free', explanation: 'Advice costs nothing, although Kim may choose to pay for a part.' },
          { id: 'cafe-4', type: 'choice', prompt: 'Where are the bicycle racks?', options: ['In front of the shop', 'Behind the hall', 'Inside the north entrance'], answer: 'Behind the hall', explanation: 'The host gives the location as behind the hall.' },
        ],
      },
      {
        title: 'Part 2 · At the community hall',
        prompt: 'Listen to the welcome announcement and answer the questions.',
        passage: '',
        transcript: `Welcome to the Repair Café. If you have already booked, please put your name on the list at the welcome table. The person at the table will give you a yellow ticket with your desk number. If you haven't booked, take a seat near the window and we'll call you if an appointment becomes available. The desks for clothing repairs are along the far wall. We moved them away from the entrance to make more space for the waiting area. Hot drinks are available in the kitchen, but please leave them there. Drinks are not allowed next to the equipment. Before you go, please check that you have all the pieces of your item. Your volunteer may also give you a short note explaining what to do next.`,
        questions: [
          { id: 'cafe-5', type: 'text', prompt: 'People with a booking receive a ___ ticket.', answer: 'yellow', explanation: 'The ticket is yellow and has a desk number on it.' },
          { id: 'cafe-6', type: 'choice', prompt: 'Where should people without a booking wait?', options: ['Outside the hall', 'Near the window', 'At a clothing desk'], answer: 'Near the window', explanation: 'Visitors without bookings should sit near the window.' },
          { id: 'cafe-7', type: 'choice', prompt: 'Where should visitors drink their hot drinks?', options: ['In the kitchen', 'By the equipment', 'At the welcome table'], answer: 'In the kitchen', explanation: 'The announcement says visitors should leave their hot drinks in the kitchen.' },
        ],
      },
    ],
  },
  {
    id: 'reading-morning-shift',
    title: 'A New Morning Shift',
    description: 'Đọc thông báo thực tế và hướng dẫn công việc để tìm thông tin chính xác.',
    category: 'General Training',
    skill: 'Reading',
    level: 'Cơ bản',
    minutes: 12,
    color: 'blue',
    date: '2026-11-11',
    sections: [
      {
        title: 'Section 1 · Temporary changes at Westbank Pool',
        prompt: 'Read the notice and answer the questions. Use no more than two words for sentence completion.',
        passage: `Westbank Pool is replacing the lockers in the main changing room from 6 to 10 April. Early swimming sessions will start as usual at 6:30 a.m., but swimmers must enter through the side door before 8 a.m. The front desk opens at 8 a.m., after which everyone can use the main entrance.

While the lockers are being replaced, use the temporary lockers beside the teaching pool. They require a reusable token from reception. If you arrive before reception opens, ask the duty lifeguard for one. Please return tokens to the jar at the exit.

Group lessons will continue at their usual times. The café will close for the five days because the staff area is being used to store the new lockers. The drinking fountain in the corridor will remain available.`,
        transcript: '',
        questions: [
          { id: 'pool-1', type: 'text', prompt: 'Before 8 a.m., use the ___.', answer: 'side door', explanation: 'The notice directs early swimmers through the side door.' },
          { id: 'pool-2', type: 'choice', prompt: 'Who can provide a locker token before reception opens?', options: ['The café staff', 'The pool teacher', 'The duty lifeguard'], answer: 'The duty lifeguard', explanation: 'Early visitors should ask the duty lifeguard for a token.' },
          { id: 'pool-3', type: 'choice', prompt: 'What will close during the work?', options: ['The café', 'The teaching pool', 'The drinking fountain'], answer: 'The café', explanation: 'The café closes as its staff area is needed for storage.' },
        ],
      },
      {
        title: 'Section 2 · First shift at a parcel collection point',
        prompt: 'Read the staff instructions. For each statement, choose True, False or Not Given.',
        passage: `New assistants should arrive ten minutes before their first shift. Enter through the staff door, leave your coat in the break room and wait for the shift supervisor beside the service counter. During the first hour, you will observe a colleague scanning incoming parcels. After that, the supervisor will show you how to use the collection register.

When a visitor arrives to collect a parcel, ask to see their collection code and compare it with the code on the parcel label. If the visitor wants to take a parcel for someone else, call the shift supervisor before handing it over. The supervisor will check whether the sender allows another person to collect the parcel.

Never leave an unidentified parcel on the counter. If a parcel has no readable label, put it in the blue tray and complete a note stating when it arrived. The supervisor checks the tray at the end of each shift.`,
        transcript: '',
        questions: [
          { id: 'shift-1', type: 'choice', prompt: 'New assistants are asked to arrive early on their first day.', options: ['True', 'False', 'Not Given'], answer: 'True', explanation: 'The instructions say to arrive ten minutes before the first shift.' },
          { id: 'shift-2', type: 'choice', prompt: 'Assistants may hand over a parcel to someone else without checking with a supervisor.', options: ['True', 'False', 'Not Given'], answer: 'False', explanation: 'They must speak to the supervisor before handing over a parcel to another person.' },
          { id: 'shift-3', type: 'choice', prompt: 'The company supplies shirts for all new assistants.', options: ['True', 'False', 'Not Given'], answer: 'Not Given', explanation: 'The instructions give no information about uniforms.' },
          { id: 'shift-4', type: 'choice', prompt: 'What should happen to a parcel with an unreadable label?', options: ['Send it back immediately', 'Put it in the blue tray and make a note', 'Leave it on the counter'], answer: 'Put it in the blue tray and make a note', explanation: 'The final paragraph gives those two steps for an unreadable label.' },
        ],
      },
    ],
  },
  {
    id: 'writing-work-and-community',
    title: 'Work & Community',
    description: 'Viết thư yêu cầu và trình bày quan điểm về hoạt động tình nguyện.',
    category: 'General Training',
    skill: 'Writing',
    level: 'Trung cấp',
    minutes: 45,
    color: 'lilac',
    date: '2026-11-07',
    sections: [
      {
        title: 'Task 1 · Asking to change a course date',
        prompt: 'Write a formal letter. Explain why you cannot attend, suggest another date and ask what you need to do to confirm the change.',
        passage: 'You booked a one-day computer course at a local training centre. The date now clashes with an important commitment at work. You would like to take the same course on a later date.',
        transcript: '',
        questions: [
          { id: 'community-writing-1', type: 'essay', prompt: 'Write at least 150 words. You do not need to include any addresses.', sample: 'Dear Sir or Madam,\n\nI am writing about my booking for the one-day spreadsheet course scheduled for Wednesday, 12 May. I have been asked to attend a meeting with a new client that morning, and my manager has confirmed that the meeting cannot be moved. I will therefore be unable to attend the course on the original date.\n\nI noticed on your website that the same course is due to run on 26 May. If there is space, I would be grateful if you could transfer my registration to that session. I can also attend on any Wednesday in June if the May session is full. My booking reference is WB-417.\n\nCould you please let me know whether I need to complete another form or pay a transfer fee? A confirmation by email would also be helpful so that I can arrange the time away from work. Thank you for your help, and I look forward to hearing from you.\n\nYours faithfully,\nTaylor Morgan' },
        ],
      },
      {
        title: 'Task 2 · Volunteering through work',
        prompt: 'To what extent do you agree or disagree? Support your position with reasons and relevant examples.',
        passage: 'Employers should give their staff paid time to volunteer for local community projects.',
        transcript: '',
        questions: [
          { id: 'community-writing-2', type: 'essay', prompt: 'Write at least 250 words.', sample: 'Paid time for volunteering can give more employees the chance to take part in community projects. I support the idea when time is limited, participation is voluntary and the work meets a need identified by the organisation receiving the help.\n\nMany people who would like to volunteer cannot do so on evenings or weekends. They may have caring responsibilities or work irregular shifts. Giving staff a few hours during the working week removes one practical barrier without expecting volunteers to lose income. A small business could, for instance, arrange for staff members to help a food distribution centre on different days rather than closing the office for an afternoon.\n\nThere are benefits for employers, too. Taking part in an unfamiliar project can help employees practise organising tasks, listening to other people and working in a team. However, these benefits are secondary to what the community organisation actually needs. A group of ten visiting volunteers is of little use if a charity needs one person with bookkeeping experience or if it has no room to accommodate a large team. With this in mind, employers should agree on the task with a community partner before asking staff to join.\n\nIt would also be unreasonable to demand that every workplace offer exactly the same amount of paid time. A hospital with limited cover may need to offer shorter sessions spread over several months, while a larger office may easily make room for a full day. A flexible policy can recognise these differences. On balance, paid volunteering time is worthwhile when it creates opportunities that staff want and provides help that the local community can genuinely use.' },
        ],
      },
    ],
  },
  {
    id: 'speaking-learning-to-make',
    title: 'Learning to Make Something',
    description: 'Luyện nói về sở thích, quá trình học một kỹ năng và vai trò của thực hành.',
    category: 'General Training',
    skill: 'Speaking',
    level: 'Cơ bản',
    minutes: 12,
    color: 'mint',
    date: '2026-11-03',
    sections: [
      {
        title: 'Part 1 · Everyday interests',
        prompt: 'Answer aloud. Try to add one detail to every answer.',
        passage: '',
        transcript: '',
        questions: [
          { id: 'make-1', type: 'recording', prompt: 'What do you enjoy doing when you have a free hour?', sample: 'I like to try a new recipe. An hour is usually enough to prepare something simple and clean the kitchen afterwards.' },
          { id: 'make-2', type: 'recording', prompt: 'Do you prefer to learn by watching someone or by reading instructions?', sample: 'I prefer watching someone first because I can see how each step should look. I check the written instructions afterwards for quantities and timings.' },
          { id: 'make-3', type: 'recording', prompt: 'Would you like to take up a new hobby this year?', sample: 'Yes, I would like to learn basic photography. I take pictures on walks, but I want to understand how to use the available light better.' },
        ],
      },
      {
        title: 'Part 2 · An object you made',
        prompt: 'Prepare for one minute, then speak for up to two minutes.',
        passage: '',
        transcript: '',
        questions: [
          { id: 'make-4', type: 'recording', prompt: 'Describe something useful you made yourself. Say what it was, what you needed, who helped you or how you learned, and explain how you felt when you finished.', sample: 'I made a narrow shelf for my books. My desk is quite small, so I wanted something that would fit in the space between the desk and the wall. I needed two pieces of wood, some screws and a level. A friend showed me how to measure the distance between the brackets. My first marks were uneven, but I noticed before drilling and measured again. The whole job took one afternoon. I felt pleased when I put my books on it and it stayed straight. It was a simple project, but I still use it every day.' },
        ],
      },
      {
        title: 'Part 3 · Practical skills',
        prompt: 'Explain your view and give an example when you can.',
        passage: '',
        transcript: '',
        questions: [
          { id: 'make-5', type: 'recording', prompt: 'What can people gain from learning a practical skill?', sample: 'They can become more independent. Someone who can sew on a button or repair a loose seam can keep wearing their clothes and save time looking for a replacement.' },
          { id: 'make-6', type: 'recording', prompt: 'Which practical skills are best learned with another person?', sample: 'Skills that depend on timing or physical movement are easier to learn with someone else. For example, a swimming teacher can notice a problem with your breathing that you might miss while practising alone.' },
          { id: 'make-7', type: 'recording', prompt: 'Should schools spend more time teaching practical skills?', sample: 'I think schools could include some practical work within existing subjects. A science class could ask students to build a simple tool and use it to measure something, so they learn the idea and practise making it at the same time.' },
        ],
      },
    ],
  },
];

// Public reference profiles from https://ieltsonlinetests.com/vi.
// Only include credentials and scores published for each individual.
window.bandstepReferenceTutors = [
  {
    id: 'callum-jenner',
    name: 'Callum Jenner',
    photo: 'tutor-callum-jenner-fb61cb004.png',
    details: [
      'Bằng cử nhân danh dự ngành Tiếng Anh tại Edge Hill University (Anh).',
      'Có chứng chỉ TEFL.',
      'Có chứng nhận giảng dạy K–12 của Mỹ với chuyên môn ESL và giáo dục tiểu học.',
      'Đã giảng dạy tại Việt Nam hơn 10 năm.',
      'Từng dạy học sinh tiểu học và trung học cơ sở trong chương trình hợp tác với Bộ Giáo dục.',
      'Giao tiếp được bằng tiếng Việt để hỗ trợ học viên trên lớp.'
    ]
  },
  {
    id: 'duong-quoc-kha',
    name: 'Dương Quốc Kha',
    photo: 'tutor-duong-quoc-kha-54e8646fc.jpeg',
    scores: { overall: 8.5, listening: 9.0, reading: 9.0, speaking: 8.0, writing: 7.5 },
    details: [
      'Có chứng chỉ CELTA về giảng dạy tiếng Anh.',
      'Đã dạy IELTS hơn 8 năm.',
      'Dùng nghệ thuật và các hoạt động khám phá để học viên tham gia chủ động trong lớp.'
    ]
  },
  {
    id: 'laura-wesselby',
    name: 'Laura Wesselby',
    photo: 'tutor-laura-wesselby-79b0b3785.jpg',
    scores: { overall: 8.0 },
    details: [
      'Có chứng chỉ CELTA do Cambridge Assessment English cấp.',
      'Hơn 10 năm dạy tiếng Anh tại Ý, Anh và Úc cho học viên 7–70 tuổi, từ A1 đến C1.',
      'Đã đảm nhiệm việc chấm thi nói và coi thi viết Cambridge hơn hai năm.',
      'Vận dụng kịch nghệ để người học tự tin và phản xạ tốt hơn khi nói.'
    ]
  },
  {
    id: 'murray-mclellan',
    name: 'Murray McLellan',
    photo: 'tutor-murray-mclellan-c9a616362.png',
    details: [
      'Hơn 11 năm dạy IELTS, tiếng Anh giao tiếp và tiếng Anh nơi làm việc. Có chứng chỉ luyện thi IELTS từ IDP.',
      'Có chứng chỉ TEFL về giảng dạy tiếng Anh như một ngoại ngữ.',
      'Xây dựng cách học giúp học viên nắm bài nhanh và ghi nhớ lâu hơn.',
      'Theo hồ sơ công bố, đã hỗ trợ hơn 500 học viên đạt mục tiêu IELTS.'
    ]
  },
  {
    id: 'nguyen-thanh-luan',
    name: 'Nguyễn Thành Luân',
    photo: 'tutor-nguyen-thanh-luan-d21e70ea8.png',
    scores: { overall: 8.5, reading: 9.0, listening: 8.5, writing: 8.0, speaking: 8.0 },
    toeic: '950',
    details: [
      'Có chứng chỉ giảng dạy TESOL.',
      'Hơn 4 năm dạy IELTS, TOEIC, giao tiếp, tiếng Anh thương mại và DET cho nhiều độ tuổi, từ trẻ mầm non đến người đi làm.',
      'Thuộc nhóm 10 đại diện Việt Nam tham gia chương trình giáo dục quốc tế của Đại học Hiroshima.'
    ]
  },
  {
    id: 'nguyen-thi-anh-tuyet',
    name: 'Nguyễn Thị Ánh Tuyết',
    photo: 'tutor-nguyen-thi-anh-tuyet-e96da8c5a.jpeg',
    scores: { overall: 8.5, reading: 9.0, listening: 9.0 },
    toeic: '990/990',
    details: [
      '10+ năm kinh nghiệm giảng dạy tiếng Anh và IELTS chuyên sâu',
      'Giúp nhiều học viên cải thiện lên đến 2 band điểm chỉ trong 6 tháng nhờ phương pháp dạy cá nhân hóa bám sát điểm yếu riêng',
      'Phong cách giảng dạy bài bản, chú trọng xây dựng chiến lược học tập riêng để tăng tốc tiến bộ cho từng học viên'
    ]
  },
  {
    id: 'nguyen-thu-trang',
    name: 'Nguyễn Thu Trang',
    photo: 'tutor-nguyen-thu-trang-e319d6c4c.jpg',
    scores: { overall: 8.0, listening: 8.5, reading: 8.5, writing: 7.0, speaking: 7.0 },
    details: [
      'Hơn 3 năm làm việc trong mảng IELTS, giảng dạy và phát triển học liệu. Từng chấm bài Writing và Speaking, hỗ trợ các lớp IELTS trực tuyến band 4.0–7.0 và dạy một kèm một trình độ A1–B1.',
      'Từng xây dựng và rà soát học liệu, chương trình từ Foundation đến band 6.5 tại Prep Edu và EduTalk.',
      'Tốt nghiệp ngành Ngôn ngữ Anh tại Đại học Hà Nội.',
      'Có chứng chỉ AIT TESOL.'
    ]
  },
  {
    id: 'nguyen-van-dang-duy',
    name: 'Nguyễn Văn Đăng Duy',
    photo: 'tutor-nguyen-van-dang-duy-541695a8f.jpg',
    scores: { overall: 8.5, listening: 9.0, reading: 9.0, speaking: 8.5, writing: 8.0 },
    details: [
      'Có bằng thạc sĩ ngành Tiếng Anh của Đại học Hoa Sen.',
      'Nhận chứng chỉ TESOL từ Madison School of Professional Development (Mỹ).',
      'Có trên 7 năm kinh nghiệm dạy IELTS.',
      'Dạy theo phương pháp giao tiếp (CLT), dùng hoạt động tương tác và điều chỉnh học liệu theo nhu cầu của từng học viên.'
    ]
  },
  {
    id: 'pham-thuy-linh',
    name: 'Phạm Thùy Linh',
    photo: 'tutor-pham-thuy-linh-061691bd8.jpg',
    scores: { overall: 8.5, reading: 9.0, listening: 9.0, writing: 8.0, speaking: 8.0 },
    toeic: '965',
    details: [
      'Hơn 9 năm dạy IELTS, tiếng Anh giao tiếp và ngữ pháp cho học sinh, sinh viên lẫn người đi làm.',
      'Có chứng chỉ TESOL.',
      'Tốt nghiệp cử nhân Tiếng Anh Thương mại tại Đại học Ngoại ngữ, Đại học Quốc gia Hà Nội.',
      'Học thạc sĩ TESOL trong chương trình liên kết giữa Đại học Canberra và Đại học Hà Nội (2019–2020).',
      'Đã từng dạy tại Đại học Hà Nội.'
    ]
  }
];

// Display-only office details. Leave social URLs empty until official channels are available.
window.bandstepContactConfig = {
  office: 'Bandstep IELTS',
  address: 'Hà Nội, Việt Nam (địa điểm minh họa)',
  hotline: 'Chưa công bố',
  email: 'hotro@bandstep.example',
  hours: 'Thứ Hai – Thứ Sáu, 08:30 – 17:30 (giờ mẫu)',
  channels: {
    youtube: { label: 'YouTube', url: '' },
    instagram: { label: 'Instagram', url: '' },
    facebook: { label: 'Facebook', url: '' },
    threads: { label: 'Threads', url: '' },
    tiktok: { label: 'TikTok', url: '' },
    zalo: { label: 'Zalo', url: '' }
  }
};

// Sample catalog metadata. Keep IDs stable for bookmarks and links from the homepage.
window.bandstepLibraryCollections = (() => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const skillSets = [
    ['Listening', 'Reading', 'Writing', 'Speaking'],
    ['Listening', 'Reading'],
    ['Writing', 'Speaking']
  ];

  const academic = [
    [2026, 'navy', [2160, 1730, 1250]],
    [2025, 'teal', [6080, 4920, 3430, 2980, 2710, 2240, 1980, 1740, 1580, 1310, 1140, 1050]],
    [2024, 'purple', [5230, 4060, 3220, 2730, 2410, 2010, 1830, 1520, 1260, 1090]],
    [2023, 'amber', [3690, 2470, 1920, 1760, 1540, 1350, 1180, 1060, 930, 850, 740, 660]],
    [2022, 'green', [2940, 1830, 1480, 1260, 1030, 860, 780, 690, 610, 520, 480, 410]]
  ].map(([year, tone, counts]) => ({
    id: `ielts-mock-test-${year}`,
    title: `IELTS Mock Test ${year}`,
    category: 'Academic',
    year,
    tone,
    entries: counts.map((count, index) => ({
      title: months[index],
      slug: year === 2024 && index === 4 ? 'ielts-mock-test-2024' : `ielts-mock-test-${year}-${months[index].toLowerCase()}`,
      count,
      skills: skillSets[index % skillSets.length],
      minutes: [165, 90, 75][index % skillSets.length]
    }))
  }));

  const general = [
    ['prepare-ielts-general-training', 'Prepare for IELTS General Training', 2021, 'teal', 1, [2950, 1840]],
    ['master-ielts-general-training', 'Master IELTS General Training', 2020, 'purple', 1, [2410, 1760, 1620, 1340, 1020, 810]],
    ['ielts-general-training', 'IELTS General Training', 2019, 'amber', 2, [1850, 1310, 960, 840, 730, 590, 480]]
  ].map(([id, title, year, tone, firstVolume, counts]) => ({
    id,
    title,
    category: 'General Training',
    year,
    tone,
    entries: counts.map((count, index) => ({
      title: `Volume ${firstVolume + index}`,
      slug: `${id}-volume-${firstVolume === 2 && index === 0 ? 1 : firstVolume + index}`,
      count,
      skills: skillSets[index % skillSets.length],
      minutes: [165, 90, 75][index % skillSets.length]
    }))
  }));

  return [...academic, ...general];
})();

// Fictional lesson schedule. Day offsets keep the example classes useful on any visit.
window.bandstepLiveLessonSamples = (() => {
  const instructors = {
    minh: { name: 'Nguyễn An Minh', speciality: 'Hướng dẫn Writing và Reading', portrait: 'minh' },
    quan: { name: 'Lê Minh Quân', speciality: 'Hướng dẫn Listening và Speaking', portrait: 'quan' },
    vy: { name: 'Trần Hà Vy', speciality: 'Hướng dẫn Writing và Speaking', portrait: 'vy' }
  };
  const now = Date.now();
  const dayInVietnam = new Date(now + 7 * 60 * 60_000).toISOString().slice(0, 10);
  const evening = Date.parse(`${dayInVietnam}T19:30:00+07:00`);
  const lessons = [
    ['listening-part-3', 0, 60, 'Listening', 'IELTS Listening Part 3 – Theo dõi cuộc thảo luận', 'quan',
      'Luyện nhận diện người nói và theo dõi ý kiến thay đổi trong một cuộc thảo luận học thuật.',
      ['Xác định vai trò của người nói', 'Nhận biết cách diễn đạt lại và thông tin gây nhiễu']],
    ['writing-task-1', 1, 60, 'Writing', 'IELTS Writing Task 1 – So sánh hai biểu đồ', 'minh',
      'Chọn dữ liệu nổi bật, viết câu tổng quan và tổ chức phần so sánh trong 20 phút.',
      ['Lập dàn ý cho hai biểu đồ', 'Viết overview và nhóm các số liệu liên quan']],
    ['speaking-part-2', 3, 60, 'Speaking', 'IELTS Speaking Part 2 – Phát triển ý trong hai phút', 'vy',
      'Dùng một phút chuẩn bị để tạo mạch kể rõ ràng và triển khai câu trả lời đầy đủ.',
      ['Lập ghi chú theo cue card', 'Mở rộng câu trả lời bằng ví dụ cụ thể']],
    ['reading-matching-headings', 5, 60, 'Reading', 'IELTS Reading – Matching Headings', 'minh',
      'Tách ý chính khỏi ví dụ và tìm tiêu đề phù hợp cho từng đoạn.',
      ['Đọc lướt câu chủ đề', 'Đối chiếu những tiêu đề gần nghĩa']],
    ['listening-part-4', 7, 45, 'Listening', 'IELTS Listening Part 4 – Điền ghi chú', 'quan',
      'Dự đoán loại từ còn thiếu và theo dõi các dấu hiệu chuyển ý trong bài giảng.',
      ['Phân tích chỗ trống trước khi nghe', 'Kiểm tra chính tả và số nhiều']],
    ['writing-task-2', 9, 60, 'Writing', 'IELTS Writing Task 2 – Agree or Disagree', 'vy',
      'Xây dựng luận điểm nhất quán và chọn ví dụ phù hợp với lập trường.',
      ['Xác định phạm vi câu hỏi', 'Viết và kiểm tra đoạn lập luận']],
    ['speaking-part-3', 11, 60, 'Speaking', 'IELTS Speaking Part 3 – Giải thích và mở rộng', 'quan',
      'Mở rộng câu trả lời bằng lý do, ví dụ và so sánh.',
      ['Giải thích quan điểm', 'Trả lời câu hỏi tiếp nối tự nhiên']],
    ['reading-true-false', 13, 45, 'Reading', 'IELTS Reading – True, False, Not Given', 'minh',
      'Phân biệt thông tin trái với bài đọc và thông tin bài đọc chưa đề cập.',
      ['Khoanh vùng bằng chứng', 'Nhận biết từ chỉ mức độ và phạm vi']],
    ['speaking-part-1', -2, 45, 'Speaking', 'IELTS Speaking Part 1 – Chủ đề quen thuộc', 'vy',
      'Luyện trả lời ngắn gọn, tự nhiên về nơi ở, công việc và thói quen.',
      ['Khởi đầu bằng câu trả lời trực tiếp', 'Bổ sung một chi tiết liên quan']],
    ['writing-general', -4, 60, 'Writing', 'General Training Writing – Viết thư', 'minh',
      'Chọn giọng văn phù hợp và bao quát các ý bắt buộc trong đề.',
      ['Phân biệt thư trang trọng và thân mật', 'Sắp xếp các đoạn thư']],
    ['reading-skimming', -6, 45, 'Reading', 'IELTS Reading – Đọc lướt và đọc tìm thông tin', 'minh',
      'Xác định cấu trúc văn bản rồi tìm nhanh đoạn chứa thông tin cần thiết.',
      ['Đọc lướt theo cấu trúc đoạn', 'Tìm tên riêng, số liệu và từ đồng nghĩa']],
    ['listening-maps', -8, 60, 'Listening', 'IELTS Listening – Đọc sơ đồ và bản đồ', 'quan',
      'Bám theo hướng dẫn vị trí và nhận ra điểm mốc trong phần nghe.',
      ['Xác định điểm xuất phát', 'Theo dõi cụm từ chỉ hướng']],
    ['writing-overview', -10, 45, 'Writing', 'IELTS Writing Task 1 – Viết overview', 'vy',
      'Chọn xu hướng chính và diễn đạt chúng bằng câu tổng quan ngắn.',
      ['Xác định xu hướng và ngoại lệ', 'Tránh đưa chi tiết thừa vào overview']]
  ];

  return lessons.map(([slug, day, durationMinutes, skill, title, tutor, description, topics]) => ({
    id: `mau-${slug}`,
    startsAt: new Date(day === 0 ? now - 10 * 60_000 : evening + day * 24 * 60 * 60_000).toISOString(),
    durationMinutes,
    skill,
    title,
    instructor: instructors[tutor],
    description,
    topics,
    language: 'Tiếng Việt'
  }));
})();
