/* Bài nghe tự soạn B2 (giọng đọc tổng hợp). */
const SAM = 'Samantha', DAN = 'Daniel', KAR = 'Karen', MOI = 'Moira', EDD = 'Eddy (English (US))', REE = 'Reed (English (UK))', SAN = 'Sandy (English (UK))';
module.exports = [
{
  id: 'b2-remote-work', level: 'B2', title: 'Working from home: pros and cons', rate: 170, dialogue: true, names: { A: 'Host', B: 'Dr Evans' }, speakers: { A: SAN, B: DAN },
  lines: [
    ['A', 'Since the pandemic, millions of people have started working from home. Dr Evans, a researcher in workplace psychology, joins us to discuss whether this is really a good thing.'],
    ['B', 'Thanks for having me. I would say the answer is: it depends. Many employees tell us they are more productive at home, mainly because there are fewer interruptions and no tiring commute.'],
    ['A', 'So the benefits are clear.'],
    ['B', 'Up to a point. The problem is that the boundary between work and private life becomes blurred. People answer emails at ten at night and find it hard to switch off. In our survey, almost forty per cent said they worked longer hours at home than in the office.'],
    ['A', 'What about the social side?'],
    ['B', 'That is the biggest drawback, especially for younger staff. They miss the casual conversations by the coffee machine, which is where people often learn the unwritten rules of a job and build friendships.'],
    ['A', 'Is there a solution?'],
    ['B', 'Most experts now recommend a hybrid model: two or three days at home, the rest in the office. That way, people keep the flexibility without losing contact with their colleagues.'],
    ['A', 'Dr Evans, thank you very much.']
  ],
  questions: [
    { type: 'mcq', q: 'According to Dr Evans, why are many people more productive at home?', why: 'Ít bị gián đoạn và không phải đi lại mệt mỏi.', at: [1], options: ['They work longer hours', 'There are fewer interruptions', 'They have better equipment'], answer: 1 },
    { type: 'mcq', q: 'What is the problem with working from home mentioned in the survey?', why: 'Gần 40% nói họ làm nhiều giờ hơn ở nhà so với ở văn phòng.', at: [3], options: ['People sleep too much', 'People often work longer hours', 'People spend too much money'], answer: 1 },
    { type: 'tf', q: 'Dr Evans thinks the social side is the least serious drawback.', why: 'Ông gọi đó là nhược điểm lớn nhất.', at: [5], answer: false },
    { type: 'gap', q: 'Younger staff miss the casual conversations by the coffee ___.', why: 'Những cuộc trò chuyện bên máy pha cà phê (machine).', at: [5], answer: ['machine'] },
    { type: 'mcq', q: 'What do most experts recommend?', why: 'Mô hình kết hợp: vài ngày ở nhà, còn lại ở văn phòng.', at: [7], options: ['Working only at home', 'A hybrid model', 'Returning to the office full time'], answer: 1 },
    { type: 'mcq', q: 'What does “switch off” mean in this context?', why: '“Switch off” ở đây là ngừng nghĩ về công việc để nghỉ ngơi.', at: [3], options: ['Turn off the computer', 'Stop thinking about work', 'Leave the house'], answer: 1 }
  ]
},
{
  id: 'b2-sleep-science', level: 'B2', title: 'Why teenagers need more sleep', rate: 170, dialogue: false, speakers: { A: MOI },
  lines: [
    ['A', 'Most parents know that teenagers love sleeping late. What fewer people realise is that this is not laziness. It is biology.'],
    ['A', 'During adolescence, the body clock shifts. The hormone melatonin, which makes us feel sleepy, is released about two hours later than in children or adults. A teenager who is wide awake at midnight is behaving quite naturally.'],
    ['A', 'The trouble is that school usually starts early. Researchers estimate that teenagers need between eight and ten hours of sleep each night, but the average is closer to seven.'],
    ['A', 'Lack of sleep does not only make you tired. It affects memory, concentration and mood, and it has even been linked to a greater risk of accidents.'],
    ['A', 'Several schools in the United States have experimented with starting lessons an hour later. In one district, exam results improved and the number of car accidents involving teenage drivers fell.'],
    ['A', 'In the meantime, experts advise teenagers to avoid screens for an hour before bed, because the light from a phone can delay the release of melatonin even further.']
  ],
  questions: [
    { type: 'mcq', q: 'Why do teenagers often stay awake late?', why: 'Đồng hồ sinh học thay đổi: melatonin tiết ra muộn hơn khoảng hai giờ.', at: [1], options: ['They are lazy', 'Their body clock changes', 'They have too much homework'], answer: 1 },
    { type: 'gap', q: 'Teenagers actually get an average of about ___ hours of sleep.', why: 'Trung bình khoảng bảy giờ, trong khi cần 8–10 giờ.', at: [2], answer: ['seven', '7'] },
    { type: 'mcq', q: 'Which of these is NOT mentioned as an effect of lack of sleep?', why: 'Bài nhắc trí nhớ, tập trung, tâm trạng và tai nạn, không nhắc cân nặng.', at: [3], options: ['Poor memory', 'Weight loss', 'Bad mood'], answer: 1 },
    { type: 'tf', q: 'In one US district, car accidents involving teenage drivers decreased after lessons started later.', why: 'Số vụ tai nạn của tài xế tuổi teen đã giảm.', at: [4], answer: true },
    { type: 'mcq', q: 'Why should teenagers avoid screens before bed?', why: 'Ánh sáng từ điện thoại có thể làm melatonin tiết ra muộn hơn.', at: [5], options: ['Screens damage the eyes', 'Light can delay melatonin', 'Screens cost too much'], answer: 1 }
  ]
},
{
  id: 'b2-city-bikes', level: 'B2', title: 'A new bike-sharing scheme', rate: 170, dialogue: true, names: { A: 'Presenter', B: 'Councillor Reid' }, speakers: { A: KAR, B: REE },
  lines: [
    ['A', 'The city council has announced a new bike-sharing scheme. Councillor Reid, how will it work?'],
    ['B', 'Residents download an app, unlock a bike with their phone and pay by the minute. There will be two thousand bikes at three hundred stations by next spring.'],
    ['A', 'Critics say it is a waste of money. How much is the project costing?'],
    ['B', 'The initial investment is four million pounds, but a private company is paying about half. We expect the scheme to pay for itself within six years, mainly through fares and advertising.'],
    ['A', 'What about safety? Our roads are already crowded.'],
    ['B', 'That is a fair point. We are building twenty kilometres of protected bike lanes this year, and helmets will be available for a small fee at every station.'],
    ['A', 'Some bike-sharing schemes elsewhere have failed because of vandalism and theft.'],
    ['B', 'Indeed, and we have learned from them. Every bike has a GPS tracker, so we can find it quickly, and users who damage a bike will be charged.'],
    ['A', 'Councillor Reid, thank you.']
  ],
  questions: [
    { type: 'mcq', q: 'How do users unlock the bikes?', why: 'Họ mở khoá bằng điện thoại thông qua ứng dụng.', at: [1], options: ['With a card', 'With a phone app', 'With a key from the council'], answer: 1 },
    { type: 'gap', q: 'The council expects the scheme to pay for itself within ___ years.', why: 'Hội đồng dự kiến hoàn vốn trong sáu năm (six).', at: [3], answer: ['six', '6'] },
    { type: 'mcq', q: 'Who is paying part of the cost?', why: 'Một công ty tư nhân trả khoảng một nửa.', at: [3], options: ['The government', 'A private company', 'The users'], answer: 1 },
    { type: 'tf', q: 'Helmets will be provided free at every station.', why: 'Mũ bảo hiểm có sẵn nhưng phải trả một khoản phí nhỏ.', at: [5], answer: false },
    { type: 'mcq', q: 'How will the council reduce the problem of stolen bikes?', why: 'Mỗi xe có thiết bị định vị GPS để tìm lại nhanh.', at: [7], options: ['By using security guards', 'By fitting GPS trackers', 'By locking stations at night'], answer: 1 }
  ]
},
{
  id: 'b2-language-learning', level: 'B2', title: 'Learning a language as an adult', rate: 170, dialogue: false, speakers: { A: EDD },
  lines: [
    ['A', 'People often say that children learn languages more easily than adults, and in one sense that is true: young children tend to pick up pronunciation almost perfectly.'],
    ['A', 'However, adults have important advantages. They already understand how language works, they can use grammar rules consciously, and they are better at planning their studies.'],
    ['A', 'Research suggests that the biggest obstacle for adults is not ability but time and confidence. Many give up after a few weeks because they feel embarrassed about making mistakes.'],
    ['A', 'One effective strategy is to study for short periods every day rather than for several hours once a week. Fifteen minutes daily is far more useful than a long weekend session.'],
    ['A', 'Another is to find a real reason to use the language: writing to a pen friend, watching series without subtitles, or joining a conversation group.'],
    ['A', 'Finally, be patient. Reaching an upper-intermediate level typically takes between five hundred and seven hundred hours of study, so progress will not be instant.']
  ],
  questions: [
    { type: 'mcq', q: 'In what way do children have an advantage?', why: 'Trẻ nhỏ thường bắt chước phát âm gần như hoàn hảo.', at: [0], options: ['Grammar', 'Pronunciation', 'Vocabulary'], answer: 1 },
    { type: 'mcq', q: 'What does the speaker say is the biggest obstacle for adults?', why: 'Trở ngại lớn nhất là thời gian và sự tự tin.', at: [2], options: ['Lack of ability', 'Lack of time and confidence', 'Lack of teachers'], answer: 1 },
    { type: 'gap', q: 'Fifteen minutes ___ is more useful than a long weekend session.', why: 'Học mười lăm phút mỗi ngày (daily) hiệu quả hơn một buổi dài cuối tuần.', at: [3], answer: ['daily', 'every day'] },
    { type: 'tf', q: 'The speaker recommends watching series with subtitles all the time.', why: 'Người nói gợi ý xem phim không phụ đề.', at: [4], answer: false },
    { type: 'mcq', q: 'How many hours does it usually take to reach upper-intermediate level?', why: 'Khoảng 500 đến 700 giờ học.', at: [5], options: ['100–200', '300–400', '500–700'], answer: 2 }
  ]
},
{
  id: 'b2-festival-review', level: 'B2', title: 'A review of a music festival', rate: 170, dialogue: true, names: { A: 'Chloe', B: 'Jamie' }, speakers: { A: SAM, B: EDD },
  lines: [
    ['A', 'So, Jamie, you went to the Riverside Festival last weekend. Was it worth the money?'],
    ['B', 'Mostly, yes. The tickets were expensive, a hundred and twenty pounds for three days, but the line-up was brilliant. The Saturday night headliner was easily the best concert I have ever seen.'],
    ['A', 'What about the organisation? I read that there were long queues.'],
    ['B', 'Unfortunately, that was true on Friday. It took almost two hours to get in because they only opened two gates. By Saturday they had fixed it.'],
    ['A', 'And the food?'],
    ['B', 'Overpriced, to be honest. A burger was nine pounds. But there were plenty of vegetarian options, which my sister appreciated.'],
    ['A', 'Where did you sleep?'],
    ['B', 'In a tent. It rained heavily on Sunday morning and our tent leaked, so we were pretty miserable until lunchtime. Still, I would go again next year, as long as I bring a better tent.']
  ],
  questions: [
    { type: 'gap', q: 'A ticket for three days cost ___ pounds.', why: 'Vé ba ngày giá 120 bảng.', at: [1], answer: ['120', 'a hundred and twenty', 'one hundred and twenty'] },
    { type: 'mcq', q: 'What was the problem on Friday?', why: 'Hàng chờ rất dài vì chỉ mở hai cổng.', at: [3], options: ['The music was too loud', 'A long queue at the entrance', 'The headliner cancelled'], answer: 1 },
    { type: 'mcq', q: 'What does Jamie say about the food?', why: 'Đồ ăn đắt nhưng có nhiều món chay.', at: [5], options: ['It was cheap but boring', 'It was expensive but there were vegetarian options', 'It was free'], answer: 1 },
    { type: 'tf', q: 'It rained on Sunday morning and Jamie’s tent leaked.', why: 'Sáng Chủ nhật mưa to và lều bị dột.', at: [7], answer: true },
    { type: 'mcq', q: 'What will Jamie do next year?', why: 'Cậu sẽ đi lại, miễn là mang lều tốt hơn.', at: [7], options: ['Not go again', 'Go again with a better tent', 'Buy a more expensive ticket'], answer: 1 }
  ]
}
];
