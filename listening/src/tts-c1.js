/* Bài nghe tự soạn C1 (giọng đọc tổng hợp). */
const SAM = 'Samantha', DAN = 'Daniel', KAR = 'Karen', MOI = 'Moira', EDD = 'Eddy (English (US))', REE = 'Reed (English (UK))', SAN = 'Sandy (English (UK))';
module.exports = [
{
  id: 'c1-attention-economy', level: 'C1', title: 'The attention economy', rate: 180, dialogue: false, speakers: { A: DAN },
  lines: [
    ['A', 'We often hear that data is the new oil, but I would argue that the scarcest resource today is not information. It is attention.'],
    ['A', 'When content is practically unlimited, what becomes valuable is the finite number of hours in a day that a person can devote to it. Companies have understood this, and they compete fiercely for every minute we spend on our screens.'],
    ['A', 'Consider the design of many popular apps. Features such as endless scrolling and automatic video playback are not accidents. They are engineered to remove natural stopping points, so that leaving requires an active decision rather than a passive one.'],
    ['A', 'The consequences are subtle. Studies suggest that our capacity for sustained concentration has declined, as we grow accustomed to switching tasks every few seconds. It is not that people have become less intelligent, rather that deep reading and reflection demand a kind of patience we are no longer practising.'],
    ['A', 'Some technologists now advocate what they call humane design: tools that respect a user’s time, rather than exploit its weaknesses. Whether this can succeed in a market driven by advertising revenue remains, at best, an open question.']
  ],
  questions: [
    { type: 'mcq', q: 'What does the speaker consider to be the scarcest resource today?', why: 'Người nói cho rằng thứ khan hiếm nhất là sự chú ý (attention), không phải thông tin.', at: [0], options: ['Information', 'Attention', 'Money'], answer: 1 },
    { type: 'mcq', q: 'Why does the speaker mention endless scrolling?', why: 'Ông dùng nó làm ví dụ về thiết kế loại bỏ các điểm dừng tự nhiên.', at: [2], options: ['It is a recent invention', 'It is designed to remove natural stopping points', 'It makes apps easier to learn'], answer: 1 },
    { type: 'tf', q: 'The speaker claims that people have become less intelligent.', why: 'Ông nói rõ không phải con người kém thông minh hơn, mà là thiếu kiên nhẫn cho việc đọc sâu.', at: [3], answer: false },
    { type: 'gap', q: 'Deep reading requires a kind of ___ that we no longer practise.', why: 'Đọc sâu đòi hỏi sự kiên nhẫn (patience).', at: [3], answer: ['patience'] },
    { type: 'mcq', q: 'What is the speaker’s attitude to humane design?', why: 'Ông cho rằng việc thành công trong thị trường dựa vào quảng cáo vẫn là câu hỏi bỏ ngỏ.', at: [4], options: ['Certain that it will succeed', 'Doubtful about its chances', 'Strongly opposed to it'], answer: 1 }
  ]
},
{
  id: 'c1-urban-planning', level: 'C1', title: 'Rethinking the car-free city', rate: 180, dialogue: true, names: { A: 'Interviewer', B: 'Professor Okafor' }, speakers: { A: KAR, B: REE },
  lines: [
    ['A', 'Professor Okafor, several European cities are banning cars from their centres. Is this the future of urban planning?'],
    ['B', 'In part, yes, but I would caution against treating it as a universal remedy. What works in a compact, historic city with excellent public transport may fail elsewhere.'],
    ['A', 'What are the clearest benefits so far?'],
    ['B', 'Air quality improves almost immediately, and noise levels drop significantly. Perhaps more surprisingly, retailers who initially feared losing customers have often found that people on foot spend more time, and ultimately more money, in the area.'],
    ['A', 'And the drawbacks?'],
    ['B', 'The principal one is equity. If a ban is introduced without affordable alternatives, it penalises those who live on the outskirts and depend on cars to reach work. Disabled residents, too, can find themselves excluded unless the scheme is carefully designed.'],
    ['A', 'So how should a city proceed?'],
    ['B', 'Gradually, and in consultation with residents. The most successful projects began with a trial period on one street, evaluated the results honestly, and expanded only when the evidence justified it.']
  ],
  questions: [
    { type: 'mcq', q: 'What is Professor Okafor’s view of car-free centres?', why: 'Ông ủng hộ một phần nhưng cảnh báo không nên coi là giải pháp chung cho mọi nơi.', at: [1], options: ['They work everywhere', 'They are useful but not a universal remedy', 'They have no real benefits'], answer: 1 },
    { type: 'mcq', q: 'What has surprised some shop owners?', why: 'Khách đi bộ ở lại lâu hơn và cuối cùng chi nhiều tiền hơn.', at: [3], options: ['Fewer customers came', 'Pedestrians spent more money', 'Delivery costs fell'], answer: 1 },
    { type: 'gap', q: 'The principal drawback is a lack of ___.', why: 'Vấn đề chính là sự công bằng (equity).', at: [5], answer: ['equity', 'fairness'] },
    { type: 'tf', q: 'People who live on the outskirts may be penalised by a ban.', why: 'Họ phụ thuộc vào xe để đi làm nên bị thiệt nếu không có phương án thay thế.', at: [5], answer: true },
    { type: 'mcq', q: 'How do the most successful projects begin?', why: 'Họ bắt đầu bằng thời gian thử nghiệm trên một con phố.', at: [7], options: ['With a nationwide law', 'With a trial on one street', 'With a vote in parliament'], answer: 1 }
  ]
},
{
  id: 'c1-memory-research', level: 'C1', title: 'How memory really works', rate: 180, dialogue: false, speakers: { A: MOI },
  lines: [
    ['A', 'Many of us picture memory as a kind of recording device, storing events faithfully so that we can replay them later. Decades of research have shown that this picture is misleading.'],
    ['A', 'In reality, remembering is an act of reconstruction. Each time we recall an event, the brain pieces it together from fragments, and in doing so it can subtly alter the details. This is why two witnesses to the same incident often give conflicting accounts, and both may sincerely believe they are right.'],
    ['A', 'Psychologists have even shown that false memories can be implanted. In one famous experiment, participants were told about a childhood event that never happened, and within a few interviews a surprising proportion began to recall it in vivid detail.'],
    ['A', 'None of this means that memory is useless. The system evolved to help us make sense of the present and plan for the future, not to archive the past. Accuracy is sacrificed when flexibility is more valuable.'],
    ['A', 'For students, the practical lesson is that repetition alone is a poor strategy. Testing yourself, spacing your revision over several days, and explaining ideas in your own words all strengthen the pathways that make recall reliable.']
  ],
  questions: [
    { type: 'mcq', q: 'What does the speaker say about the common view of memory?', why: 'Hình dung trí nhớ như máy ghi hình là sai lệch.', at: [0], options: ['It is mostly correct', 'It is misleading', 'It is outdated only in part'], answer: 1 },
    { type: 'mcq', q: 'Why do witnesses to the same event give different accounts?', why: 'Mỗi lần nhớ lại, não tái dựng và có thể thay đổi chi tiết.', at: [1], options: ['They are lying', 'Remembering involves reconstruction', 'They were standing too far away'], answer: 1 },
    { type: 'gap', q: 'In the experiment, people began to recall an event that never ___.', why: 'Sự kiện chưa bao giờ xảy ra (happened).', at: [2], answer: ['happened'] },
    { type: 'tf', q: 'The speaker says memory evolved mainly to archive the past accurately.', why: 'Bà nói trí nhớ tiến hoá để hiểu hiện tại và lập kế hoạch tương lai, không phải để lưu trữ quá khứ.', at: [3], answer: false },
    { type: 'mcq', q: 'Which study method does the speaker NOT recommend?', why: 'Chỉ lặp lại đơn thuần là chiến lược kém.', at: [4], options: ['Testing yourself', 'Simple repetition', 'Spacing out revision'], answer: 1 }
  ]
},
{
  id: 'c1-microplastics', level: 'C1', title: 'The problem of microplastics', rate: 180, dialogue: true, names: { A: 'Presenter', B: 'Dr Lin' }, speakers: { A: SAM, B: EDD },
  lines: [
    ['A', 'Dr Lin, microplastics have now been found in the deepest oceans and even in human blood. How worried should we be?'],
    ['B', 'The honest answer is that we do not yet know the full extent of the harm. What we can say is that these particles, which are smaller than five millimetres, are now essentially everywhere, and they do not break down for hundreds of years.'],
    ['A', 'Where do they come from?'],
    ['B', 'A surprising amount comes not from bottles or bags but from synthetic clothing. Every wash releases thousands of tiny fibres, which pass straight through most wastewater treatment plants.'],
    ['A', 'Is there anything individuals can do?'],
    ['B', 'Individual choices matter, but they will not be enough. Washing clothes less often and at lower temperatures helps, as does fitting a filter to your washing machine. However, the real change must come from regulation and from manufacturers redesigning their products.'],
    ['A', 'Are you optimistic?'],
    ['B', 'Cautiously. Several countries have already banned microbeads from cosmetics, which shows that firm legislation can work quickly when the political will exists.']
  ],
  questions: [
    { type: 'mcq', q: 'What does Dr Lin say about the effects of microplastics on health?', why: 'Bà nói chưa biết hết mức độ gây hại.', at: [1], options: ['They are definitely harmless', 'The full extent of harm is not yet known', 'They are only dangerous in oceans'], answer: 1 },
    { type: 'mcq', q: 'What is a surprising source of microplastics?', why: 'Quần áo làm từ sợi tổng hợp thải ra hàng nghìn sợi nhỏ mỗi lần giặt.', at: [3], options: ['Plastic bottles', 'Synthetic clothing', 'Car tyres'], answer: 1 },
    { type: 'gap', q: 'Fibres pass through most wastewater ___ plants.', why: 'Chúng đi xuyên qua các nhà máy xử lý (treatment) nước thải.', at: [3], answer: ['treatment'] },
    { type: 'tf', q: 'Dr Lin believes that individual action alone will solve the problem.', why: 'Bà nói lựa chọn cá nhân có ích nhưng không đủ.', at: [5], answer: false },
    { type: 'mcq', q: 'What example does Dr Lin give to justify her cautious optimism?', why: 'Một số nước đã cấm hạt vi nhựa trong mỹ phẩm.', at: [7], options: ['A ban on microbeads in cosmetics', 'A new type of washing machine', 'A fall in plastic production'], answer: 0 }
  ]
},
{
  id: 'c1-art-forgery', level: 'C1', title: 'The art of forgery', rate: 180, dialogue: false, speakers: { A: SAN },
  lines: [
    ['A', 'Art forgery is as old as the art market itself, but modern technology has made the game considerably more sophisticated, for both forgers and those who try to catch them.'],
    ['A', 'One of the most notorious cases involved a Dutch painter who, in the nineteen forties, sold fake paintings attributed to a seventeenth-century master. He fooled leading experts because he had studied the original techniques so meticulously, even grinding his own pigments.'],
    ['A', 'Today, authentication relies on a combination of approaches. Scientists analyse the chemical composition of paint, looking for materials that did not exist at the time the work was supposedly created. A single anachronistic pigment can expose a fraud.'],
    ['A', 'Yet science alone is not decisive. Provenance, the documented history of a work’s ownership, is equally important, and forgers have been known to fabricate that, too, inserting false records into archives.'],
    ['A', 'The most unsettling lesson, perhaps, is that experts are often deceived not because the forgery is flawless, but because they want the discovery to be genuine. Enthusiasm, it seems, can be as misleading as ignorance.']
  ],
  questions: [
    { type: 'mcq', q: 'Why did the Dutch painter manage to deceive experts?', why: 'Ông đã nghiên cứu kỹ kỹ thuật gốc, thậm chí tự nghiền màu.', at: [1], options: ['He copied paintings exactly', 'He studied original techniques very carefully', 'He bribed the experts'], answer: 1 },
    { type: 'mcq', q: 'How can a scientist expose a forgery?', why: 'Chỉ cần một loại bột màu không thể tồn tại vào thời đó cũng làm lộ giả mạo.', at: [2], options: ['By finding an anachronistic pigment', 'By measuring the size of the canvas', 'By asking the artist'], answer: 0 },
    { type: 'gap', q: 'The documented history of a work’s ownership is called ___.', why: 'Lịch sử sở hữu được ghi chép là provenance.', at: [3], answer: ['provenance'] },
    { type: 'tf', q: 'The speaker says provenance can never be faked.', why: 'Bà nói kẻ làm giả cũng từng làm giả cả hồ sơ.', at: [3], answer: false },
    { type: 'mcq', q: 'What is “the most unsettling lesson”?', why: 'Chuyên gia bị lừa vì họ muốn phát hiện đó là thật.', at: [4], options: ['Forgeries are always perfect', 'Experts may be fooled by their own enthusiasm', 'Science cannot test paint'], answer: 1 }
  ]
}
];
