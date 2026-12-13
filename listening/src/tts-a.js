/* Bài nghe tự soạn A1–A2 (giọng đọc tổng hợp). Câu hỏi diễn đạt lại, 1 đáp án đúng. */
const SAM = 'Samantha', DAN = 'Daniel', KAR = 'Karen', MOI = 'Moira', EDD = 'Eddy (English (US))', REE = 'Reed (English (UK))', SAN = 'Sandy (English (UK))';
module.exports = [
{
  id: 'a1-new-friend', level: 'A1', title: 'Meeting a new friend', rate: 135, dialogue: true, names: { A: 'Mai', B: 'Tom' }, speakers: { A: SAM, B: DAN },
  lines: [
    ['A', 'Hello! My name is Mai. What is your name?'],
    ['B', 'Hi, Mai. I am Tom. Nice to meet you.'],
    ['A', 'Nice to meet you too. Where are you from, Tom?'],
    ['B', 'I am from England. I live in London. And you?'],
    ['A', 'I am from Vietnam. I live in Hue.'],
    ['B', 'Oh, Hue is a beautiful city. How old are you?'],
    ['A', 'I am twelve years old. How old are you?'],
    ['B', 'I am thirteen. I am a student at a big school.'],
    ['A', 'Me too. I like my school. My favourite subject is English.'],
    ['B', 'My favourite subject is music. I play the guitar.']
  ],
  questions: [
    { type: 'mcq', q: 'Where does Tom live?', why: 'Tom nói: “I live in London.”', at: [3], options: ['In Hue', 'In London', 'In Vietnam'], answer: 1 },
    { type: 'mcq', q: 'How old is Mai?', why: 'Mai nói mình mười hai tuổi (twelve).', at: [6], options: ['Eleven', 'Twelve', 'Thirteen'], answer: 1 },
    { type: 'tf', q: 'Tom is older than Mai.', why: 'Tom mười ba tuổi, Mai mười hai tuổi, nên Tom lớn hơn.', at: [6, 7], answer: true },
    { type: 'gap', q: 'Mai’s favourite subject is ___.', why: 'Môn yêu thích của Mai là tiếng Anh (English).', at: [8], answer: ['English'] },
    { type: 'mcq', q: 'What does Tom play?', why: 'Tom chơi guitar.', at: [9], options: ['The piano', 'Football', 'The guitar'], answer: 2 }
  ]
},
{
  id: 'a1-my-family', level: 'A1', title: 'My family', rate: 130, dialogue: false, speakers: { A: KAR },
  lines: [
    ['A', 'Hello. My name is Lucy. I want to tell you about my family.'],
    ['A', 'There are five people in my family: my mother, my father, my brother, my sister and me.'],
    ['A', 'My father is a doctor. He works in a hospital. My mother is a teacher. She teaches children at a small school.'],
    ['A', 'My brother is called Jack. He is sixteen. He likes football and he plays every weekend.'],
    ['A', 'My sister is called Emma. She is seven. She has a little white cat. The cat’s name is Snow.'],
    ['A', 'We have a small house with a garden. On Sundays, we eat lunch together in the garden. I love my family.']
  ],
  questions: [
    { type: 'mcq', q: 'How many people are in Lucy’s family?', why: 'Có năm người: mẹ, bố, anh, em gái và Lucy.', at: [1], options: ['Four', 'Five', 'Six'], answer: 1 },
    { type: 'mcq', q: 'What is Lucy’s mother’s job?', why: 'Mẹ là giáo viên (teacher).', at: [2], options: ['A doctor', 'A teacher', 'A student'], answer: 1 },
    { type: 'tf', q: 'Jack plays football at the weekend.', why: 'Jack chơi bóng đá mỗi cuối tuần.', at: [3], answer: true },
    { type: 'gap', q: 'Emma has a white ___.', why: 'Emma có một con mèo trắng (cat).', at: [4], answer: ['cat'] },
    { type: 'mcq', q: 'When does the family eat lunch in the garden?', why: 'Họ ăn trưa ở vườn vào Chủ nhật.', at: [5], options: ['On Saturdays', 'On Sundays', 'Every day'], answer: 1 }
  ]
},
{
  id: 'a1-at-the-cafe', level: 'A1', title: 'At the café', rate: 135, dialogue: true, names: { A: 'Waiter', B: 'Anna' }, speakers: { A: EDD, B: MOI },
  lines: [
    ['A', 'Good morning. What would you like?'],
    ['B', 'Good morning. A cup of tea, please.'],
    ['A', 'Would you like milk in your tea?'],
    ['B', 'No, thank you. But I would like some sugar.'],
    ['A', 'Of course. Anything to eat?'],
    ['B', 'Yes, a cheese sandwich, please. How much is it?'],
    ['A', 'The sandwich is three pounds and the tea is two pounds. That is five pounds in total.'],
    ['B', 'Here you are. Five pounds.'],
    ['A', 'Thank you. Please sit down. I will bring your food in five minutes.']
  ],
  questions: [
    { type: 'mcq', q: 'What does Anna want to drink?', why: 'Anna gọi một tách trà (tea).', at: [1], options: ['Coffee', 'Tea', 'Orange juice'], answer: 1 },
    { type: 'tf', q: 'Anna wants milk in her tea.', why: 'Anna nói “No, thank you” với sữa, chỉ lấy đường.', at: [2, 3], answer: false },
    { type: 'mcq', q: 'What does Anna eat?', why: 'Anna gọi bánh sandwich phô mai.', at: [5], options: ['A cheese sandwich', 'A chicken sandwich', 'A cake'], answer: 0 },
    { type: 'gap', q: 'The tea costs ___ pounds.', why: 'Trà giá hai bảng (two), bánh ba bảng, tổng năm bảng.', at: [6], answer: ['two', '2'] },
    { type: 'mcq', q: 'When will the waiter bring the food?', why: 'Anh phục vụ nói sẽ mang đồ ăn trong năm phút.', at: [8], options: ['In two minutes', 'In five minutes', 'In ten minutes'], answer: 1 }
  ]
},
{
  id: 'a1-daily-routine', level: 'A1', title: 'A day in Ben’s life', rate: 130, dialogue: false, speakers: { A: DAN },
  lines: [
    ['A', 'My name is Ben and I am a student. Let me tell you about my day.'],
    ['A', 'I get up at half past six. I have a shower and then I have breakfast. I usually eat bread and an egg.'],
    ['A', 'School starts at eight o’clock. I go to school by bike. It takes fifteen minutes.'],
    ['A', 'I have lunch at school at twelve. After lunch, I have maths and art.'],
    ['A', 'School finishes at three thirty. Then I play basketball with my friends in the park.'],
    ['A', 'I get home at six o’clock. I do my homework, watch television and go to bed at ten.']
  ],
  questions: [
    { type: 'mcq', q: 'What time does Ben get up?', why: '“Half past six” là 6:30.', at: [1], options: ['At six o’clock', 'At half past six', 'At seven o’clock'], answer: 1 },
    { type: 'mcq', q: 'How does Ben go to school?', why: 'Ben đi học bằng xe đạp (by bike).', at: [2], options: ['By bus', 'On foot', 'By bike'], answer: 2 },
    { type: 'gap', q: 'After lunch, Ben has maths and ___.', why: 'Sau bữa trưa là toán và mỹ thuật (art).', at: [3], answer: ['art'] },
    { type: 'tf', q: 'Ben plays basketball after school.', why: 'Sau giờ học Ben chơi bóng rổ ở công viên.', at: [4], answer: true },
    { type: 'mcq', q: 'What time does Ben go to bed?', why: 'Ben đi ngủ lúc mười giờ.', at: [5], options: ['At nine', 'At ten', 'At eleven'], answer: 1 }
  ]
},
{
  id: 'a2-train-trip', level: 'A2', title: 'Planning a weekend trip', rate: 145, dialogue: true, names: { A: 'Sara', B: 'Mike' }, speakers: { A: KAR, B: REE },
  lines: [
    ['A', 'Mike, do you have any plans for the weekend?'],
    ['B', 'Not yet. I was thinking about visiting my grandparents in Oxford.'],
    ['A', 'That sounds nice. How are you going to get there?'],
    ['B', 'By train. The journey takes about an hour and a half, and a ticket costs eighteen pounds.'],
    ['A', 'Eighteen pounds! The coach is cheaper. It costs only nine pounds.'],
    ['B', 'Yes, but the coach takes three hours, and it is often late. I prefer to be on time.'],
    ['A', 'Fair enough. What time is your train on Saturday?'],
    ['B', 'It leaves at ten past nine from platform four, so I must leave home at eight.'],
    ['A', 'Take an umbrella. The weather forecast says it will rain in the afternoon.'],
    ['B', 'Thanks for the warning. I will also bring a book for the journey.']
  ],
  questions: [
    { type: 'mcq', q: 'Where is Mike going this weekend?', why: 'Mike đến Oxford để thăm ông bà.', at: [1], options: ['To London', 'To Oxford', 'To Cambridge'], answer: 1 },
    { type: 'mcq', q: 'Why does Mike not take the coach?', why: 'Xe khách mất ba giờ và hay trễ.', at: [5], options: ['It is too expensive', 'It is slow and often late', 'It is not comfortable'], answer: 1 },
    { type: 'gap', q: 'The train leaves from platform ___.', why: 'Tàu rời từ sân ga số bốn (four).', at: [7], answer: ['four', '4'] },
    { type: 'tf', q: 'Mike must leave home at nine o’clock.', why: 'Mike phải rời nhà lúc tám giờ.', at: [7], answer: false },
    { type: 'mcq', q: 'What does Sara tell Mike to take?', why: 'Dự báo thời tiết có mưa nên Sara bảo mang ô.', at: [8], options: ['A coat', 'An umbrella', 'Some food'], answer: 1 }
  ]
},
{
  id: 'a2-lost-phone', level: 'A2', title: 'A lost phone', rate: 145, dialogue: true, names: { A: 'Officer', B: 'Linh' }, speakers: { A: REE, B: SAM },
  lines: [
    ['A', 'Good afternoon. How can I help you?'],
    ['B', 'Hello. I think I left my phone on the bus this morning.'],
    ['A', 'Which bus was it, and what time did you get off?'],
    ['B', 'It was the number twelve bus. I got off at about quarter to nine near the library.'],
    ['A', 'Can you describe your phone?'],
    ['B', 'It is a black phone with a blue case. There is a small crack in the corner of the screen.'],
    ['A', 'Is there anything inside the case?'],
    ['B', 'Yes, my student card and a photo of my dog.'],
    ['A', 'Let me check our list. Ah, a driver handed in a black phone an hour ago.'],
    ['B', 'That is wonderful! Can I collect it now?'],
    ['A', 'Yes, but you need to show your student card. Please fill in this form first.']
  ],
  questions: [
    { type: 'mcq', q: 'Where did Linh lose her phone?', why: 'Linh nghĩ mình để quên điện thoại trên xe buýt.', at: [1], options: ['In a shop', 'On a bus', 'At the library'], answer: 1 },
    { type: 'mcq', q: 'What colour is the phone case?', why: 'Điện thoại màu đen, ốp lưng màu xanh dương.', at: [5], options: ['Black', 'Red', 'Blue'], answer: 2 },
    { type: 'gap', q: 'Linh’s phone has a small ___ in the corner of the screen.', why: 'Màn hình có một vết nứt nhỏ (crack).', at: [5], answer: ['crack'] },
    { type: 'tf', q: 'A bus driver gave the phone to the office.', why: 'Một tài xế đã nộp lại chiếc điện thoại màu đen.', at: [8], answer: true },
    { type: 'mcq', q: 'What must Linh show to get her phone back?', why: 'Cô ấy cần xuất trình thẻ sinh viên.', at: [10], options: ['Her passport', 'Her student card', 'A photo of the phone'], answer: 1 }
  ]
},
{
  id: 'a2-school-club', level: 'A2', title: 'Joining a school club', rate: 145, dialogue: false, speakers: { A: SAN },
  lines: [
    ['A', 'Welcome back, everyone. I have some news about the clubs at our school this term.'],
    ['A', 'The drama club meets on Mondays after school, in the main hall. This term, the students will perform a short play about a lost dog.'],
    ['A', 'The chess club is on Wednesdays at lunchtime in room twelve. It is free, and beginners are very welcome.'],
    ['A', 'The cooking club is new this year. It meets on Thursdays and costs five pounds a month for the food. Please bring an apron.'],
    ['A', 'If you want to join a club, write your name on the list outside the office before Friday.'],
    ['A', 'Remember that you can only join two clubs, because we want you to have enough time for homework.']
  ],
  questions: [
    { type: 'mcq', q: 'When does the drama club meet?', why: 'Câu lạc bộ kịch họp vào thứ Hai sau giờ học.', at: [1], options: ['On Mondays', 'On Wednesdays', 'On Thursdays'], answer: 0 },
    { type: 'mcq', q: 'The chess club is…', why: 'Câu lạc bộ cờ vua miễn phí và người mới rất được chào đón.', at: [2], options: ['only for good players', 'free for everyone', 'five pounds a month'], answer: 1 },
    { type: 'gap', q: 'Students in the cooking club should bring an ___.', why: 'Cần mang tạp dề (apron).', at: [3], answer: ['apron'] },
    { type: 'tf', q: 'Students must write their name on the list before Friday.', why: 'Hạn đăng ký là trước thứ Sáu.', at: [4], answer: true },
    { type: 'mcq', q: 'How many clubs can a student join?', why: 'Chỉ được tham gia tối đa hai câu lạc bộ.', at: [5], options: ['One', 'Two', 'Three'], answer: 1 }
  ]
},
{
  id: 'a2-hotel-booking', level: 'A2', title: 'Booking a hotel room', rate: 145, dialogue: true, names: { A: 'Receptionist', B: 'Mr Park' }, speakers: { A: MOI, B: EDD },
  lines: [
    ['A', 'Sunrise Hotel, good morning. How can I help?'],
    ['B', 'Hello. I would like to book a room for two nights, please.'],
    ['A', 'Certainly. What dates would you like?'],
    ['B', 'From the fourteenth of June to the sixteenth of June.'],
    ['A', 'I have a double room with a sea view for seventy pounds a night, or a smaller room without a view for fifty-five.'],
    ['B', 'The smaller room is fine. Is breakfast included?'],
    ['A', 'Breakfast is not included, but you can add it for eight pounds a day.'],
    ['B', 'Yes, please add it. Also, is there a car park?'],
    ['A', 'Yes, it is free for hotel guests. Can I have your name and phone number?'],
    ['B', 'It is Park, P-A-R-K, and my number is oh seven seven, four five six, two nine one.']
  ],
  questions: [
    { type: 'gap', q: 'Mr Park wants a room for ___ nights.', why: 'Ông muốn đặt phòng hai đêm (two).', at: [1], answer: ['two', '2'] },
    { type: 'mcq', q: 'Which room does Mr Park choose?', why: 'Ông chọn phòng nhỏ hơn, không có view, giá 55 bảng.', at: [5], options: ['The double room with a sea view', 'The smaller room', 'A family room'], answer: 1 },
    { type: 'mcq', q: 'How much is breakfast?', why: 'Bữa sáng thêm tám bảng mỗi ngày.', at: [6], options: ['Five pounds a day', 'Eight pounds a day', 'It is free'], answer: 1 },
    { type: 'tf', q: 'The hotel car park is free for guests.', why: 'Bãi đỗ xe miễn phí cho khách.', at: [8], answer: true },
    { type: 'mcq', q: 'What does the receptionist ask for at the end?', why: 'Lễ tân hỏi tên và số điện thoại.', at: [8], options: ['His passport', 'His name and phone number', 'His credit card'], answer: 1 }
  ]
}
];
