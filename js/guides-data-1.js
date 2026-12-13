/* Cẩm nang kỹ năng — KET (A2 Key) và PET (B1 Preliminary).
   Nội dung tự biên soạn cho English With Tom, đối chiếu với tài liệu chính thức của Cambridge (xem mục "Nguồn" từng phần).
   Bài mẫu do người soạn tự viết, KHÔNG phải bài của thí sinh thật. Định dạng khối: h, p, list, steps, phrases, model, check, mistakes, src. */
(function () {
  var G = (window.EWT_GUIDES = window.EWT_GUIDES || {});
  var SRC_A2 = ['Cambridge — Checklist for assessing writing: A2 Key', 'https://www.cambridgeenglish.org/Images/652767-a2-key-for-schools-writing-checklist-for-teachers.pdf'];
  var SRC_B1 = ['Cambridge — Checklist for assessing writing: B1 Preliminary for Schools', 'https://www.cambridgeenglish.org/Images/652769-b1-preliminary-for-schools-writing-checklist-for-teachers.pdf'];

  G.ket = { name: 'KET · A2 Key', skills: { writing: { title: 'Writing', blocks: [
    { t: 'p', text: 'Bài Writing của A2 Key có **2 phần**: Part 6 (email hoặc ghi chú ngắn) và Part 7 (kể chuyện qua 3 bức tranh). Mỗi phần **15 điểm**, chấm theo **3 tiêu chí, mỗi tiêu chí chiếm một phần ba**: Content (đủ ý), Organisation (mạch lạc, có từ nối), Language (từ vựng và ngữ pháp đơn giản nhưng đúng).' },
    { t: 'h', text: 'Part 6 — Email hoặc ghi chú (từ 25 từ trở lên)' },
    { t: 'list', items: [
      'Đề cho **3 ý** (thường là 3 gạch đầu dòng). Cambridge kiểm tra bạn có **làm đúng chức năng** của từng ý hay không: nếu đề bảo "mời bạn đi bơi" thì phải **mời**, không chỉ nhắc chữ "bơi".',
      'Mở đầu và kết thúc đúng người nhận – người gửi (Dear Sam, … / Bye for now, Linh).',
      'Viết ngắn gọn, đủ cả 3 ý trong khoảng 25 từ trở lên. Viết quá ngắn dễ bị thiếu ý; viết dài lan man không được thêm điểm.' ] },
    { t: 'steps', title: 'Cách làm (khoảng 8–10 phút)', items: [
      'Đọc kỹ email/ghi chú gốc: ai gửi, hỏi gì, đề yêu cầu 3 việc gì.',
      'Gạch chân 3 ý và ghi bên cạnh **chức năng** (mời / xin lỗi / hỏi giờ / đề nghị / giải thích).',
      'Viết mỗi ý 1 câu, nối bằng and, but, so, because.',
      'Soát lại: đủ 3 ý? có mở đầu và kết thúc? dấu chấm, viết hoa, chính tả?' ] },
    { t: 'phrases', title: 'Mẫu câu hay dùng', items: [
      ['Would you like to come to …?', 'Bạn có muốn đến … không? (mời)'], ['Can we meet at … o’clock?', 'Mình gặp lúc … giờ được không? (hẹn)'],
      ['I’m sorry, I can’t come because …', 'Xin lỗi, mình không đến được vì … (từ chối + lý do)'], ['Why don’t we …?', 'Sao mình không … nhỉ? (gợi ý)'],
      ['Could you tell me …?', 'Bạn cho mình biết … được không? (hỏi thông tin)'], ['See you on Saturday!', 'Hẹn gặp bạn vào thứ Bảy! (kết thư)'] ] },
    { t: 'model', title: 'Bài mẫu Part 6 (tự soạn)', prompt: 'Bạn nhận email của Sam: “Hi! Our class is going to the zoo on Saturday. Do you want to come? What can you bring for lunch? Tell me where we can meet.” Viết thư trả lời Sam, nói: bạn có đi hay không (và vì sao), bạn mang gì ăn trưa, nơi gặp.',
      text: 'Hi Sam,\nThanks for your email. Yes, I’d love to come to the zoo because I like animals. I’ll bring some sandwiches and an apple. Can we meet at the bus station at nine o’clock?\nSee you on Saturday!\nLinh',
      notes: ['Trả lời **đủ 3 ý** theo đúng thứ tự: đi (Yes… because…), mang gì (sandwiches and an apple), nơi gặp (Can we meet…?).', 'Có mở đầu “Hi Sam” và kết “See you… / Linh”.', 'Dùng thì đơn giản đúng (I’d love to, I’ll bring) – A2 chỉ cần đơn giản nhưng chính xác.'] },
    { t: 'h', text: 'Part 7 — Kể chuyện qua 3 bức tranh (từ 35 từ trở lên)' },
    { t: 'list', items: [
      'Phải **nhắc đến cả 3 bức tranh** và nối chúng thành một câu chuyện có đầu – giữa – cuối.',
      'Dùng thì quá khứ đơn (went, saw, was) hoặc hiện tại, nhưng **thống nhất một thì**.',
      'Dùng từ nối: first, then, after that, but, so, because, in the end.' ] },
    { t: 'model', title: 'Bài mẫu Part 7 (tự soạn)', prompt: 'Tranh 1: một bạn nhỏ đứng ngoài trời mưa, không có ô. Tranh 2: một cô gái đưa ô cho bạn. Tranh 3: hai bạn cùng đi học dưới một chiếc ô.',
      text: 'One morning it was raining and Tom had no umbrella. He was cold and wet. Then a girl called Lisa saw him and gave him her umbrella. They walked to school together and became good friends.',
      notes: ['Mỗi bức tranh được kể bằng 1 câu rõ ràng → đủ **3 tranh**, khoảng 40 từ.', 'Từ nối: then, and, together giúp 3 ý dính với nhau.', 'Dùng thì quá khứ đơn nhất quán.'] },
    { t: 'mistakes', title: 'Lỗi hay gặp của học sinh Việt Nam', items: [
      ['I very like animals.', 'I like animals very much. / I really like animals.', 'Trạng từ very không đứng trước động từ.'],
      ['I go to the zoo yesterday.', 'I went to the zoo yesterday.', 'Có “yesterday” → dùng quá khứ đơn.'],
      ['He have a dog.', 'He has a dog.', 'Chủ ngữ số ít ở hiện tại → has.'],
      ['I will bring sandwiches, apple.', 'I will bring sandwiches and an apple.', 'Thiếu “and” và mạo từ “an”.'] ] },
    { t: 'check', title: 'Tự kiểm tra trước khi nộp', items: ['Đã làm đúng chức năng của cả 3 ý chưa?', 'Số từ có đạt tối thiểu (25 / 35) không?', 'Có mở – kết (Part 6) hoặc đủ đầu – giữa – cuối (Part 7)?', 'Có từ nối cơ bản (and, but, so, because)?', 'Chấm câu, viết hoa, chính tả có ổn không?'] },
    { t: 'src', items: [SRC_A2] }
  ] } } };

  G.pet = { name: 'PET · B1 Preliminary', skills: { writing: { title: 'Writing', blocks: [
    { t: 'p', text: 'Writing của B1 Preliminary có **2 phần**, mỗi phần **20 điểm**, khoảng **100 từ**. Bài được chấm theo **4 tiêu chí, mỗi tiêu chí 25%**: Content, Communicative Achievement, Organisation, Language. Ngoài ngữ pháp, bạn còn được điểm cho việc **đủ ý, đúng văn phong** và **có tổ chức**.' },
    { t: 'h', text: 'Part 1 — Email (bắt buộc, khoảng 100 từ)' },
    { t: 'list', items: [
      'Đề đưa một email của bạn bè/thầy cô kèm ghi chú (notes). Bài trả lời phải **đáp ứng tất cả các ý** trong đề (checklist hiện hành của Cambridge nói đến 4 ý) bằng đúng chức năng: đồng ý, không đồng ý, nêu ý kiến, giải thích, đề nghị…',
      '**Văn phong:** thân thiện với bạn bè (informal), lịch sự hơn với thầy cô (semi-formal). Không cần Dear Sir or Madam.',
      '**Tổ chức:** mở đầu (cảm ơn/nhắc lại email), 2–3 đoạn nhỏ trả lời các ý, kết thư. Mỗi ý nên có thêm 1 lý do hoặc chi tiết ngắn.',
      '**Ngôn ngữ:** thể hiện cả cấu trúc đơn giản đúng và **một vài cấu trúc phức tạp** (mệnh đề quan hệ, bị động, modal, đối chiếu thì). Sai nhỏ vẫn chấp nhận được nếu người đọc hiểu.' ] },
    { t: 'steps', title: 'Cách làm (khoảng 20 phút)', items: [
      'Đọc email gốc, gạch chân từng ghi chú và ghi chức năng cần làm.',
      'Lập dàn ý 1–2 phút: mở đầu → ý 1 → ý 2 → ý 3 → ý 4 → kết.',
      'Viết, mỗi ý 1–2 câu có lý do; dùng linking words (because, although, so that, however).',
      'Soát: đủ ý? đúng giọng? khoảng 100 từ? chính tả và dấu câu?' ] },
    { t: 'phrases', title: 'Mẫu câu', items: [
      ['Thanks for your email. It was great to hear from you.', 'Mở đầu thân thiện'], ['I’d love to … but …', 'Muốn … nhưng …'],
      ['I think … would be a good idea because …', 'Nêu ý kiến + lý do'], ['Instead of …, we could …', 'Thay vì …, mình có thể …'],
      ['I’m not sure about …, as …', 'Không chắc về … vì …'], ['Let me know what you think.', 'Cho mình biết bạn nghĩ gì nhé.'] ] },
    { t: 'model', title: 'Bài mẫu Part 1 (tự soạn, khoảng 100 từ)', prompt: 'Email từ bạn Alex: “We’re planning a surprise party for our teacher. Shall we have it at school or at a café? What present should we buy? Can you help with the food? When is the best time?” Ghi chú của bạn: chọn trường, đề xuất quà, đồng ý giúp, đề nghị thời gian.',
      text: 'Hi Alex,\nThanks for your email. A surprise party for Mr Brown is a great idea!\nI think we should have it at school because it’s free and we won’t need to book anything. Perhaps we could use the library after lessons.\nFor the present, I’d suggest a big card signed by everyone and a book about football, which he loves.\nI’d be happy to help with the food. I can make a chocolate cake, if you like.\nWhat about next Friday at four o’clock? That way, nobody will have homework.\nLet me know what you think!\nLinh',
      notes: ['Đủ **4 ý** theo thứ tự câu hỏi, mỗi ý có **lý do** hoặc chi tiết (because it’s free…).', 'Có **cấu trúc phức tạp**: mệnh đề quan hệ (which he loves), điều kiện (if you like), mệnh đề giải thích (That way, nobody will…).', 'Văn phong thân thiện, có mở và kết thư; chia đoạn rõ.'] },
    { t: 'h', text: 'Part 2 — Article hoặc Story (chọn 1, khoảng 100 từ)' },
    { t: 'list', items: [
      '**Article:** viết cho tạp chí trường/câu lạc bộ. Nên có **tiêu đề**, mở đầu nêu chủ đề, trình bày ý kiến cá nhân, **nói trực tiếp với người đọc** (Have you ever…?) và kết ngắn.',
      '**Story:** đề cho **câu mở đầu** → câu chuyện phải **bắt đầu bằng đúng câu đó**, có đầu – giữa – cuối, dùng **thì quá khứ**, có thể thêm lời thoại và từ nối thời gian (suddenly, after that, in the end).',
      'Chọn đề bạn **có nhiều từ vựng nhất để viết**, không chỉ chọn đề bạn thấy quen.' ] },
    { t: 'model', title: 'Bài mẫu Story (tự soạn, khoảng 100 từ)', prompt: 'Câu mở đầu: “Maria opened the door and could not believe what she saw.”',
      text: 'Maria opened the door and could not believe what she saw. Her little brother was sitting on the kitchen floor, covered in flour, and there was a huge cake on the table.\n“Happy birthday!” he shouted proudly. “I made it for you!”\nMaria started to laugh. The cake looked terrible, but she knew he had worked very hard. “It’s the best present ever,” she said, and gave him a big hug.\nThen they both sat down and ate a piece together while their parents came home. It tasted much better than it looked, and Maria promised to bake the next cake with him!',
      notes: ['Bắt đầu **đúng câu cho sẵn**; có đầu – giữa – cuối.', 'Thì quá khứ nhất quán, có lời thoại (direct speech) tạo sinh động.', 'Đa dạng cấu trúc: mệnh đề quan hệ (what she saw), so sánh (better than it looked), V-ing (covered in flour).'] },
    { t: 'mistakes', title: 'Lỗi hay gặp', items: [
      ['I am agree with you.', 'I agree with you.', '“Agree” là động từ, không đi với am.'],
      ['I look forward to see you.', 'I look forward to seeing you.', 'Sau “look forward to” dùng V-ing.'],
      ['Although it is expensive, but I like it.', 'Although it is expensive, I like it.', 'Không dùng although và but cùng lúc.'],
      ['The informations are useful.', 'The information is useful.', 'Information không đếm được.'] ] },
    { t: 'check', title: 'Tự kiểm tra', items: ['Đã trả lời đủ mọi ý trong đề (Part 1)?', 'Đúng thể loại và giọng văn (email / article / story)?', 'Có mở – thân – kết, chia đoạn hợp lý?', 'Có dùng ít nhất vài cấu trúc phức tạp và nhiều từ nối khác nhau?', 'Khoảng 100 từ; chính tả và dấu câu ổn?'] },
    { t: 'src', items: [SRC_B1, ['Cambridge — B1 Preliminary Writing overview (teacher’s notes)', 'https://www.cambridgeenglish.org/Images/563292-b1-preliminary-writing-overview.pdf']] }
  ] } } };
})();
