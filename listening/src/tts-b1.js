/* Bài nghe tự soạn B1 (giọng đọc tổng hợp). */
const SAM = 'Samantha', DAN = 'Daniel', KAR = 'Karen', MOI = 'Moira', EDD = 'Eddy (English (US))', REE = 'Reed (English (UK))', SAN = 'Sandy (English (UK))';
module.exports = [
{
  id: 'b1-volunteering', level: 'B1', title: 'Volunteering at an animal shelter', rate: 160, dialogue: true, names: { A: 'Presenter', B: 'Hannah' }, speakers: { A: DAN, B: KAR },
  lines: [
    ['A', 'Today we are talking to Hannah, a seventeen-year-old student who volunteers at an animal shelter. Hannah, how did you start?'],
    ['B', 'Well, my neighbour works there, and she said they always need extra help at weekends. I was a bit nervous at first because I had never looked after anything bigger than a goldfish.'],
    ['A', 'So what do you actually do?'],
    ['B', 'Mainly I clean the cages, feed the animals and take the dogs for walks. The best part is when a dog that nobody wanted finally finds a family.'],
    ['A', 'Is there anything you find difficult?'],
    ['B', 'Honestly, saying goodbye. Last month I looked after a small brown dog called Biscuit for six weeks. When he left, I cried all evening, although I was really happy for him.'],
    ['A', 'Would you recommend volunteering to other teenagers?'],
    ['B', 'Definitely. It has taught me to be more patient, and it looks good on my university application too. You do not need any experience. You only need to be reliable and kind.'],
    ['A', 'Thank you, Hannah. If you would like to help, the shelter is open to volunteers aged sixteen and over.']
  ],
  questions: [
    { type: 'mcq', q: 'How did Hannah find out about the shelter?', why: 'Hàng xóm của Hannah làm ở đó và nói họ cần thêm người giúp.', at: [1], options: ['From a school poster', 'From her neighbour', 'From the internet'], answer: 1 },
    { type: 'mcq', q: 'What does Hannah like best about the work?', why: 'Cô thích nhất lúc một chú chó không ai nhận cuối cùng có gia đình.', at: [3], options: ['Walking the dogs', 'Cleaning the cages', 'Seeing animals find a family'], answer: 2 },
    { type: 'gap', q: 'Hannah looked after a dog called ___ for six weeks.', why: 'Chú chó tên Biscuit.', at: [5], answer: ['Biscuit'] },
    { type: 'tf', q: 'Hannah thinks volunteers need to have experience.', why: 'Cô nói không cần kinh nghiệm, chỉ cần đáng tin và tử tế.', at: [7], answer: false },
    { type: 'mcq', q: 'What is the minimum age for volunteers?', why: 'Tình nguyện viên từ mười sáu tuổi trở lên.', at: [8], options: ['Fourteen', 'Sixteen', 'Eighteen'], answer: 1 },
    { type: 'mcq', q: 'Hannah says volunteering has helped her to become more…', why: 'Cô nói việc này giúp cô kiên nhẫn hơn (patient).', at: [7], options: ['patient', 'confident', 'creative'], answer: 0 }
  ]
},
{
  id: 'b1-weather-report', level: 'B1', title: 'The weekend weather forecast', rate: 160, dialogue: false, speakers: { A: SAM },
  lines: [
    ['A', 'Good evening, and here is the weather forecast for the weekend.'],
    ['A', 'Saturday will begin cold and foggy across most of the country, with temperatures only around three degrees at dawn. By mid-morning, the fog should clear and the sun will come out in the south.'],
    ['A', 'In the north, however, expect heavy rain from lunchtime, and strong winds on the coast. If you are planning a day at the beach, I would stay at home.'],
    ['A', 'Sunday will be much brighter everywhere. Temperatures will rise to twelve degrees in the afternoon, which is quite warm for this time of year.'],
    ['A', 'Looking ahead to next week, a band of cloud is moving in from the west. Monday will be dry, but rain returns on Tuesday and we may even see some snow on high ground by Thursday.'],
    ['A', 'So, if you are going for a walk in the hills this weekend, take warm clothes and a waterproof coat. That is all from me. Goodnight.']
  ],
  questions: [
    { type: 'mcq', q: 'What will the weather be like on Saturday morning?', why: 'Sáng thứ Bảy lạnh và có sương mù.', at: [1], options: ['Hot and sunny', 'Cold and foggy', 'Windy and rainy'], answer: 1 },
    { type: 'mcq', q: 'Where will it rain heavily on Saturday?', why: 'Mưa to ở miền Bắc từ trưa.', at: [2], options: ['In the south', 'On the east coast', 'In the north'], answer: 2 },
    { type: 'gap', q: 'On Sunday the temperature will rise to ___ degrees.', why: 'Chủ nhật nhiệt độ lên mười hai độ (twelve).', at: [3], answer: ['twelve', '12'] },
    { type: 'tf', q: 'It will rain on Monday.', why: 'Thứ Hai khô ráo, mưa quay lại vào thứ Ba.', at: [4], answer: false },
    { type: 'mcq', q: 'What does the forecaster advise people who go walking in the hills?', why: 'Nên mang quần áo ấm và áo mưa.', at: [5], options: ['To stay at home', 'To take warm and waterproof clothes', 'To go in the afternoon'], answer: 1 }
  ]
},
{
  id: 'b1-job-interview', level: 'B1', title: 'A part-time job interview', rate: 160, dialogue: true, names: { A: 'Manager', B: 'Daniel' }, speakers: { A: MOI, B: EDD },
  lines: [
    ['A', 'Thanks for coming in, Daniel. You are applying for the Saturday job in our bookshop, is that right?'],
    ['B', 'Yes, that is right. I am sixteen and I am still at school, so weekends are the only time I am free.'],
    ['A', 'Have you worked anywhere before?'],
    ['B', 'Not in a shop, but I delivered newspapers for a year before school every morning. I never missed a day.'],
    ['A', 'That shows you are reliable. Why do you want to work with books?'],
    ['B', 'I read a lot, especially detective stories, and I enjoy recommending books to my friends.'],
    ['A', 'Good. The job is from nine until five, with a one-hour lunch break. The pay is seven pounds fifty an hour. Does that suit you?'],
    ['B', 'Yes, that is fine. Will I have to use the till?'],
    ['A', 'Yes, but we will show you how on your first day. You will also need to wear a black shirt. Can you start next Saturday?'],
    ['B', 'Yes, I can. Thank you very much.']
  ],
  questions: [
    { type: 'mcq', q: 'Why can Daniel only work at weekends?', why: 'Cậu vẫn đang đi học nên chỉ rảnh cuối tuần.', at: [1], options: ['He has another job', 'He is still at school', 'He lives far away'], answer: 1 },
    { type: 'mcq', q: 'What work experience does Daniel have?', why: 'Cậu từng giao báo mỗi sáng trong một năm.', at: [3], options: ['Working in a café', 'Delivering newspapers', 'Looking after children'], answer: 1 },
    { type: 'gap', q: 'The job pays seven pounds ___ an hour.', why: 'Lương 7,50 bảng một giờ (fifty).', at: [6], answer: ['fifty', '50'] },
    { type: 'tf', q: 'Daniel already knows how to use the till.', why: 'Quản lý nói sẽ chỉ cách dùng máy tính tiền vào ngày đầu.', at: [7, 8], answer: false },
    { type: 'mcq', q: 'What must Daniel wear?', why: 'Cậu cần mặc áo sơ mi đen.', at: [8], options: ['A black shirt', 'A white apron', 'A name badge'], answer: 0 }
  ]
},
{
  id: 'b1-recycling-talk', level: 'B1', title: 'A talk about recycling at school', rate: 160, dialogue: false, speakers: { A: REE },
  lines: [
    ['A', 'Good morning, everyone. Today I would like to talk to you about what we do with our rubbish at school.'],
    ['A', 'Last year, our school produced about forty tonnes of waste. Surprisingly, almost half of that was paper, and a lot of it had been used only once.'],
    ['A', 'To improve this, the student council has decided to introduce three coloured bins in every classroom. The blue bin is for paper, the green bin is for plastic bottles, and the black bin is for everything else.'],
    ['A', 'We have also stopped selling drinks in plastic cups in the canteen. Instead, you can buy a reusable bottle for two pounds and fill it with water for free.'],
    ['A', 'Our target is to cut the amount of waste by thirty per cent before the end of the year. The class that recycles the most will win a trip to the science museum.'],
    ['A', 'Thank you for listening, and please remember: the planet is the only home we have.']
  ],
  questions: [
    { type: 'mcq', q: 'What made up almost half of the school’s waste?', why: 'Gần một nửa rác thải là giấy.', at: [1], options: ['Plastic', 'Paper', 'Food'], answer: 1 },
    { type: 'mcq', q: 'What goes in the green bin?', why: 'Thùng xanh lá dành cho chai nhựa.', at: [2], options: ['Paper', 'Plastic bottles', 'Food waste'], answer: 1 },
    { type: 'gap', q: 'A reusable bottle in the canteen costs ___ pounds.', why: 'Chai dùng lại giá hai bảng (two).', at: [3], answer: ['two', '2'] },
    { type: 'tf', q: 'The school wants to reduce waste by half.', why: 'Mục tiêu là giảm ba mươi phần trăm, không phải một nửa.', at: [4], answer: false },
    { type: 'mcq', q: 'What is the prize for the best class?', why: 'Lớp tái chế nhiều nhất được đi bảo tàng khoa học.', at: [4], options: ['A party', 'A trip to the science museum', 'A day off school'], answer: 1 }
  ]
},
{
  id: 'b1-museum-guide', level: 'B1', title: 'A visit to the city museum', rate: 160, dialogue: false, speakers: { A: KAR },
  lines: [
    ['A', 'Welcome to the City Museum. My name is Rachel, and I will be your guide this morning.'],
    ['A', 'The museum was built in eighteen sixty-two as a library, but it became a museum after the Second World War. We have over twelve thousand objects, but only about a tenth are on show at one time.'],
    ['A', 'We will start on the ground floor with the Roman gallery. Here you can see coins, pots and a beautiful floor made from tiny coloured stones. It was found by builders in a local garden in nineteen seventy.'],
    ['A', 'Then we will go upstairs to the toy collection, which is very popular with children. It includes a wooden horse more than a hundred and fifty years old.'],
    ['A', 'Please do not touch the objects, and you may take photographs, but without a flash. The café is on the first floor and it closes at four.'],
    ['A', 'The tour will take about an hour. If you have any questions, please ask me at any time.']
  ],
  questions: [
    { type: 'mcq', q: 'What was the museum building originally?', why: 'Toà nhà được xây năm 1862 làm thư viện.', at: [1], options: ['A school', 'A library', 'A hospital'], answer: 1 },
    { type: 'mcq', q: 'What will the group see first?', why: 'Họ bắt đầu ở tầng trệt với phòng trưng bày La Mã.', at: [2], options: ['The Roman gallery', 'The toy collection', 'The café'], answer: 0 },
    { type: 'gap', q: 'The Roman floor was found by ___ in a garden.', why: 'Sàn khảm được thợ xây (builders) tìm thấy trong một khu vườn.', at: [2], answer: ['builders'] },
    { type: 'tf', q: 'Visitors may take photographs with a flash.', why: 'Được chụp ảnh nhưng không dùng đèn flash.', at: [4], answer: false },
    { type: 'mcq', q: 'How long will the tour last?', why: 'Chuyến tham quan kéo dài khoảng một giờ.', at: [5], options: ['About thirty minutes', 'About an hour', 'About two hours'], answer: 1 }
  ]
}
];
