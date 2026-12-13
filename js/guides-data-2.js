/* Cẩm nang kỹ năng — FCE (B2 First) và IELTS Writing. Tự biên soạn; đối chiếu tài liệu chính thức (xem "Nguồn"). */
(function () {
  var G = (window.EWT_GUIDES = window.EWT_GUIDES || {});
  var SRC_B2 = ['Cambridge — B2 First Overview of the Writing Paper', 'https://cambridgeenglish.org/images/167893-Cambridge-English-B2-First-writing-overview.pdf'];
  var SRC_B2H = ['Cambridge — B2 First Handbook for teachers', 'https://www.cambridgeenglish.org/images/167791-b2-first-handbook.pdf'];
  var SRC_B2A = ['Cambridge — Assessing Writing Performance at Level B2', 'https://www.cambridgeenglish.org/pl/Images/290476-cambridge-english-assessing-writing-performance-at-level-b2.pdf'];
  var SRC_T2 = ['IELTS — Task 2 Writing band descriptors (public version, hosted by British Council)', 'https://takeielts.britishcouncil.org/sites/default/files/IELTS_task_2_Writing_band_descriptors'];
  var SRC_BCW = ['British Council — IELTS Academic Writing', 'https://takeielts.britishcouncil.org/prepare/ielts-academic/writing'];
  var SRC_BCT = ['British Council — IELTS Writing Task 2 tips', 'https://takeielts.britishcouncil.org/blog/ielts-writing-task-2-tips'];

  G.fce = { name: 'FCE · B2 First', skills: { writing: { title: 'Writing', blocks: [
    { t: 'p', text: 'Bài Writing của B2 First gồm **2 phần, tổng 80 phút**, mỗi bài **140–190 từ**, hai phần có trọng số như nhau. Mỗi bài được chấm theo **4 tiêu chí, mỗi tiêu chí thang 0–5**: Content (đủ ý, đúng yêu cầu), Communicative Achievement (đúng thể loại, giọng văn, thuyết phục người đọc), Organisation (bố cục, liên kết), Language (từ vựng và ngữ pháp rộng và chính xác).' },
    { t: 'h', text: 'Part 1 — Essay (bắt buộc)' },
    { t: 'list', items: [
      'Đề cho một chủ đề và **hai ý gợi ý**; bạn phải **viết về cả hai ý và thêm một ý thứ ba của riêng mình**. Thiếu ý hoặc không giải thích lý do sẽ mất điểm Content.',
      'Giọng **trang trọng vừa phải (neutral/formal)**, không dùng từ viết tắt và từ lóng.',
      'Essay không chỉ liệt kê: mỗi ý cần **lý do hoặc ví dụ**, và bạn nên **nêu quan điểm** hoặc cân nhắc hai phía trước khi kết luận.' ] },
    { t: 'steps', title: 'Cách làm (khoảng 40 phút / bài)', items: [
      '5 phút: đọc đề, chọn quan điểm, ghi 3 ý (2 ý cho + 1 ý của bạn) kèm lý do ngắn.',
      'Dàn bài 4–5 đoạn: Introduction (nêu vấn đề) → Ý 1 → Ý 2 → Ý 3 (của bạn) → Conclusion (khẳng định quan điểm).',
      'Viết 30 phút, dùng từ nối đa dạng (firstly, moreover, on the other hand, as a result, in conclusion).',
      '5 phút soát: đủ 3 ý? có 140–190 từ? lỗi thì, chủ-vị, mạo từ, giới từ?' ] },
    { t: 'phrases', title: 'Mẫu câu cho essay', items: [
      ['It is often argued that …', 'Người ta thường cho rằng … (mở bài)'], ['One major advantage of … is that …', 'Một lợi ích lớn của … là …'],
      ['On the other hand, some people believe …', 'Mặt khác, một số người tin rằng …'], ['A further point worth considering is …', 'Một điểm đáng cân nhắc nữa là …'],
      ['For this reason, / As a result, …', 'Vì lý do đó / Kết quả là …'], ['To sum up, I am convinced that …', 'Tóm lại, tôi tin chắc rằng …'] ] },
    { t: 'model', title: 'Bài mẫu Part 1 (tự soạn, khoảng 160 từ)', prompt: 'Your class has had a discussion about whether students should wear a school uniform. Write an essay discussing TWO of these: • comfort • cost • appearance. You should explain which idea you think is more important and give reasons. (Bạn thêm ý thứ ba của riêng mình nếu đề yêu cầu.)',
      text: 'Many schools require students to wear a uniform, but not everyone agrees that this is a good idea. In my opinion, cost and comfort are the two most important issues.\nFirstly, uniforms can save families money. Parents do not have to buy a large number of fashionable clothes, which is a great help when they have several children. However, a good uniform can be expensive, so schools should keep prices low.\nSecondly, comfort matters because students spend most of the day at their desks. A uniform made of heavy material is unpleasant in hot weather, and this can make it much harder to concentrate during long afternoon lessons.\nAs for appearance, a uniform gives the school a smart image, but I do not think this is as important as the other two points, because a student’s learning should not depend on how they look.\nIn conclusion, I believe a school uniform is acceptable provided it is cheap and comfortable.',
      notes: ['Nêu rõ **quan điểm** ngay mở bài và nhắc lại ở kết bài.', 'Mỗi đoạn có **ý chính + lý do + nhận xét đối lập** (However…) → điểm Content và Communicative Achievement.', 'Cấu trúc đa dạng: mệnh đề quan hệ, provided, As for…; từ nối: firstly, secondly, in conclusion.', 'Lưu ý: đề thật có thể yêu cầu thêm ý của riêng bạn — luôn đọc kỹ đề.'] },
    { t: 'h', text: 'Part 2 — Chọn 1 trong các đề (article, email/letter, report, review)' },
    { t: 'p', text: 'Thể loại có thể thay đổi giữa các đề: hãy luôn xem đề mẫu mới nhất trong handbook. Nguyên tắc chung: **xác định người đọc là ai** để chọn giọng văn đúng, và **trả lời đủ mọi yêu cầu** trong đề.' },
    { t: 'list', items: [
      '**Article:** tiêu đề thu hút, mở bài gợi tò mò (câu hỏi, con số), đưa ví dụ/trải nghiệm, kết bằng lời khuyên hay suy nghĩ. Giọng sinh động, có thể informal tuỳ tạp chí.',
      '**Email/Letter:** theo sát yêu cầu trong thư gốc; informal với bạn, formal với người lạ/cơ quan. Mở – thân – kết rõ ràng, đúng lời chào và lời kết (Dear Mr Lee … Yours sincerely).',
      '**Report:** chia **tiêu đề từng phần** (Introduction, Findings, Recommendations), giọng khách quan, đưa **đề xuất** dựa trên dữ kiện.',
      '**Review:** mô tả ngắn (phim/sách/nơi chốn), **ưu và nhược điểm**, ý kiến cá nhân, và **lời khuyên có nên xem/đến hay không**.' ] },
    { t: 'model', title: 'Bài mẫu Review (tự soạn, khoảng 160 từ)', prompt: 'You recently visited a local café and saw an advertisement for new reviewers on a website. Write a review of the café for the website: describe the place, what you ordered and say whether you would recommend it.',
      text: 'A hidden gem in the city centre\nTucked away in a quiet side street, Bean & Leaf is the kind of café you could easily walk past without noticing. That would be a mistake.\nThe interior is small but warm, with wooden tables, plants on every window sill and soft music playing in the background. It was the perfect place to escape the noise outside.\nI ordered a cappuccino and a slice of lemon cake. The coffee was rich and smooth, and the cake, which is baked every morning, was easily the best I have ever tasted. Prices are reasonable, although the service was rather slow at lunchtime, when a long queue had formed by the door, so I had to wait nearly twenty minutes for my order.\nOverall, I would highly recommend Bean & Leaf to anyone who wants a relaxing break from shopping. Just go in the morning, before it gets crowded, and ask for a seat by the window.',
      notes: ['Có **tiêu đề** hấp dẫn và giọng sinh động đúng thể loại review.', 'Có cả **ưu và nhược điểm** (service was slow) và **lời khuyên cuối bài**.', 'Từ vựng miêu tả phong phú (tucked away, warm, rich and smooth) → điểm Language.'] },
    { t: 'mistakes', title: 'Lỗi hay gặp ở B2', items: [
      ['The number of students are increasing.', 'The number of students is increasing.', '“The number of” + động từ số ít.'],
      ['I am interesting in music.', 'I am interested in music.', 'Phân biệt -ed (cảm xúc) và -ing (tính chất).'],
      ['In my opinion, I think …', 'In my opinion, … / I think …', 'Không lặp hai cụm nêu ý kiến.'],
      ['This is a good for health.', 'This is good for your health.', 'Thừa mạo từ “a”, “good” là tính từ.'] ] },
    { t: 'check', title: 'Tự kiểm tra', items: ['Đủ mọi yêu cầu trong đề (kể cả ý do mình thêm vào ở Part 1)?', 'Giọng văn có hợp với người đọc và thể loại?', 'Bố cục rõ, mỗi đoạn một ý chính, có từ nối đa dạng?', 'Từ vựng và cấu trúc có phong phú, không lặp từ?', '140–190 từ; đã soát lỗi thì, chủ-vị, mạo từ?'] },
    { t: 'src', items: [SRC_B2, SRC_B2H, SRC_B2A] }
  ] } } };

  G.ielts = G.ielts || { name: 'IELTS', skills: {} };
  G.ielts.skills.task1 = { title: 'Writing Task 1', blocks: [
    { t: 'p', text: 'Task 1 chiếm khoảng **một phần ba** điểm Writing; khuyến nghị dành **khoảng 20 phút**, viết **tối thiểu 150 từ** (thiếu từ bị trừ điểm). Bài được chấm 4 tiêu chí bằng nhau: **Task Achievement**, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy.' },
    { t: 'h', text: 'Academic Task 1 — mô tả biểu đồ / bảng / quy trình / bản đồ' },
    { t: 'list', items: [
      '**Không đưa ý kiến cá nhân, không giải thích nguyên nhân** nếu đề không cho thông tin đó. Chỉ **báo cáo** dữ liệu.',
      'Bắt buộc có **Overview** (2–3 câu tóm tắt xu hướng/điểm nổi bật chung, không đưa số liệu chi tiết). Thiếu overview thường bị giới hạn ở điểm Task Achievement.',
      'Chọn **các đặc điểm chính (key features)** để so sánh và minh hoạ bằng số liệu; **không cố tả mọi con số**.',
      'Dùng đúng **thì** theo mốc thời gian (quá khứ / hiện tại / tương lai) và đúng **đơn vị**.' ] },
    { t: 'steps', title: 'Bố cục 4 đoạn', items: [
      '**Đoạn 1 – Introduction:** diễn đạt lại đề bằng từ của bạn (The graph shows… → The line graph illustrates…).',
      '**Đoạn 2 – Overview:** 2–3 điểm nổi bật nhất (xu hướng chung, cao nhất/thấp nhất, thay đổi lớn nhất).',
      '**Đoạn 3 – Body 1:** nhóm ý thứ nhất + số liệu minh hoạ.',
      '**Đoạn 4 – Body 2:** nhóm ý thứ hai + so sánh với nhóm đầu.' ] },
    { t: 'phrases', title: 'Từ vựng mô tả xu hướng và so sánh', items: [
      ['rise / increase / grow', 'tăng'], ['fall / decline / decrease', 'giảm'], ['fluctuate', 'dao động'], ['remain stable / level off', 'giữ ổn định'],
      ['peak at … / reach a peak of …', 'đạt đỉnh ở …'], ['account for … %', 'chiếm … %'], ['a significant / slight / sharp rise', 'tăng đáng kể / nhẹ / mạnh'],
      ['whereas / while / in contrast', 'trong khi / ngược lại'], ['the highest / lowest proportion', 'tỷ lệ cao nhất / thấp nhất'] ] },
    { t: 'model', title: 'Bài mẫu Academic Task 1 (tự soạn, khoảng 165 từ)', prompt: 'Biểu đồ đường cho thấy % hộ gia đình ở nước X sở hữu 3 thiết bị từ 2000 đến 2020. Số liệu: Điện thoại di động: 5% (2000) → 40% (2005) → 85% (2010) → 98% (2020). Máy tính cá nhân: 20% → 45% → 70% → 80%. Điện thoại bàn: 90% → 85% → 60% → 25%.',
      text: 'The line graph illustrates the percentage of households in Country X that owned three types of device between 2000 and 2020.\nOverall, ownership of mobile phones and personal computers rose over the period, whereas landline telephones became far less common. Mobile phones overtook the other two devices to become the most widespread by the end of the period.\nIn 2000, landlines were the most popular device, found in 90% of homes, compared with only 20% for computers and just 5% for mobile phones. Over the next decade, mobile ownership grew dramatically, reaching 85% in 2010, while landline ownership fell steadily to 60%, which meant that mobile phones had already overtaken them by 2010.\nBy 2020, almost every household (98%) had a mobile phone. Computer ownership increased more gradually, from 20% to 45% by 2005 and then to 70% in 2010, before levelling off at 80%. By contrast, the proportion of homes with a landline dropped sharply to only 25%, the lowest figure for landlines in the whole period.',
      notes: ['Có **Overview** rõ ràng (đoạn 2), không dùng số liệu chi tiết.', 'Số liệu được **nhóm và so sánh**, không liệt kê từng mốc máy móc.', 'Từ vựng xu hướng đa dạng (rose, overtook, levelling off, dropped sharply); không đưa ý kiến.', 'Đây là bài tự soạn nhằm minh hoạ cấu trúc, không phải bài thi có điểm xác nhận.'] },
    { t: 'h', text: 'General Training Task 1 — viết thư' },
    { t: 'list', items: [
      'Đề cho **3 gạch đầu dòng**: phải **đáp ứng đủ cả 3** (đây là trọng tâm Task Achievement). Mỗi ý nên có 2–3 câu.',
      'Xác định **mục đích** (phàn nàn, xin thông tin, xin lỗi, mời…) và **mối quan hệ với người nhận** để chọn giọng văn.',
      '**Formal:** Dear Sir or Madam → Yours faithfully. **Quen biết nhưng trang trọng:** Dear Mr/Ms Brown → Yours sincerely. **Informal:** Dear Sam → Best wishes / Take care.' ] },
    { t: 'phrases', title: 'Mẫu câu theo mục đích', items: [
      ['I am writing to complain about …', 'Tôi viết thư để phàn nàn về … (formal)'], ['I would be grateful if you could …', 'Tôi sẽ rất biết ơn nếu ông/bà có thể … (formal)'],
      ['I am writing to enquire about …', 'Tôi viết để hỏi thông tin về …'], ['I’m sorry to hear that …', 'Mình rất tiếc khi nghe … (informal)'],
      ['I look forward to hearing from you.', 'Mong sớm nhận được hồi âm của ông/bà.'], ['Let me know if you can make it.', 'Cho mình biết bạn có đến được không nhé.'] ] },
    { t: 'mistakes', title: 'Lỗi hay gặp ở Task 1', items: [
      ['The graph shows about the percentage of …', 'The graph shows the percentage of …', 'Không có “about” sau show.'],
      ['The number of sales was increased.', 'The number of sales increased.', '“Increase” trong mô tả xu hướng dùng chủ động.'],
      ['In 2010, it rose to 85%. It’s a surprising result.', 'In 2010, it rose to 85%.', 'Không bình luận cảm xúc trong Academic Task 1.'],
      ['(thiếu overview)', 'Overview 2–3 câu ở đoạn 2', 'Overview là yêu cầu then chốt.'] ] },
    { t: 'check', title: 'Tự kiểm tra', items: ['Đã diễn đạt lại đề ở mở bài (không chép nguyên)?', 'Có Overview rõ, không chứa số liệu chi tiết?', 'Số liệu có được nhóm và so sánh, có đơn vị và mốc thời gian đúng?', 'Đúng thì và không có ý kiến cá nhân (Academic)? / đủ 3 ý và đúng giọng (General)?', 'Từ 150 từ trở lên; dành ~20 phút?'] },
    { t: 'src', items: [SRC_BCW, ['British Council — IELTS General Training Task 1', 'https://takeielts.britishcouncil.org/take-ielts/prepare/writing/general-training/task-1']] }
  ] };

  G.ielts.skills.task2 = { title: 'Writing Task 2', blocks: [
    { t: 'p', text: 'Task 2 chiếm khoảng **hai phần ba** điểm Writing; nên dành **khoảng 40 phút**, viết **tối thiểu 250 từ**. Bốn tiêu chí chấm bằng nhau: **Task Response**, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy. Các mô tả dưới đây dựa trên **bản công khai chính thức** của IELTS.' },
    { t: 'h', text: 'Các dạng đề thường gặp' },
    { t: 'list', items: [
      '**Opinion (To what extent do you agree or disagree?):** nêu rõ quan điểm xuyên suốt bài.',
      '**Discussion (Discuss both views and give your opinion):** trình bày cả hai phía, rồi nêu ý kiến.',
      '**Problem – Solution:** nêu nguyên nhân/vấn đề và giải pháp tương ứng.',
      '**Advantages – Disadvantages:** phân tích hai phía; có thể hỏi “có lợi hơn hại không?”.',
      '**Two-part question:** trả lời **từng câu hỏi** thật rõ, mỗi câu một đoạn.' ] },
    { t: 'p', text: '**Quy tắc vàng:** trả lời **tất cả các phần của câu hỏi**. British Council lưu ý: nên xử lý từng phần của câu hỏi **riêng biệt** thay vì trộn lẫn.' },
    { t: 'steps', title: 'Quy trình 40 phút', items: [
      '**Phân tích đề (2 phút):** gạch dưới từ khoá và xác định dạng đề.',
      '**Lập dàn ý (5 phút):** quan điểm + 2 ý chính cho thân bài, mỗi ý có lý do và ví dụ.',
      '**Viết (28 phút):** Introduction (paraphrase + quan điểm) → Body 1 → Body 2 → Conclusion.',
      '**Soát (5 phút):** số từ, thì, chủ-vị, mạo từ, chính tả, từ nối.' ] },
    { t: 'h', text: 'Điều gì phân biệt Band 6 và Band 7 (theo mô tả công khai)' },
    { t: 'list', items: [
      '**Task Response:** Band 6 trả lời đủ các phần nhưng có phần phát triển chưa đầy đủ; kết luận có thể mờ hoặc lặp. **Band 7** đáp ứng đủ các phần, nêu **quan điểm rõ ràng xuyên suốt**, ý chính được **mở rộng và hỗ trợ** (có thể hơi khái quát quá mức).',
      '**Coherence & Cohesion:** Band 6 có tiến trình rõ ràng nhưng liên kết đôi khi **máy móc**, phân đoạn chưa luôn hợp lý. **Band 7** sắp xếp ý **logic**, dùng nhiều phương tiện liên kết **phù hợp**, mỗi đoạn có **một ý trung tâm rõ ràng**.',
      '**Lexical Resource:** Band 6 vốn từ vừa đủ, cố dùng từ ít phổ biến nhưng còn lỗi. **Band 7** đủ rộng để **linh hoạt và chính xác**, dùng từ ít gặp có ý thức về **văn phong và collocation**.',
      '**Grammar:** Band 6 pha trộn câu đơn và phức, có lỗi nhưng ít cản trở. **Band 7** dùng **nhiều cấu trúc phức**, **thường xuyên có câu không lỗi**, kiểm soát tốt ngữ pháp và dấu câu.' ] },
    { t: 'phrases', title: 'Cụm từ giúp triển khai ý', items: [
      ['It is widely believed that …', 'Nhiều người cho rằng … (mở bài)'], ['I firmly believe that …', 'Tôi tin chắc rằng … (nêu quan điểm)'],
      ['One reason for this is that …', 'Một lý do là …'], ['For instance, / For example, …', 'Ví dụ, …'],
      ['This can lead to …', 'Điều này có thể dẫn đến …'], ['Admittedly, … However, …', 'Đúng là …, tuy nhiên …'],
      ['Taking everything into account, …', 'Xét mọi mặt, … (kết bài)'] ] },
    { t: 'model', title: 'Bài mẫu Opinion Essay (tự soạn, khoảng 255 từ, mục tiêu band 7)', prompt: 'Some people believe that students should be required to do unpaid community work as part of their school programme. To what extent do you agree or disagree?',
      text: 'It is widely argued that secondary school students should carry out unpaid community work as part of their education. I largely agree with this view, because such experience benefits both the students and society.\nThe main advantage is that community work develops practical skills that classrooms rarely teach. A student who helps in a care home, for example, learns to communicate patiently with elderly people and to work as part of a team. These abilities are valued by employers and are difficult to acquire from textbooks alone. Moreover, regular contact with people from different backgrounds can make young people more tolerant and responsible, and it often helps them discover what kind of career they would enjoy.\nCommunities also gain from the arrangement. Local charities often lack funds to employ enough staff, so volunteers can help them reach more people and run services that would otherwise be cut. If every student gave just a few hours a month, parks could be kept clean and lonely residents could receive regular visits.\nNevertheless, there are legitimate concerns. Compulsory work may feel like a burden to students who already face heavy academic pressure, and forcing them to take part could reduce their enthusiasm. To avoid this, schools should offer a wide choice of activities and limit the time required, so that the programme remains manageable and enjoyable rather than stressful.\nIn conclusion, although compulsory community service needs careful organisation and a flexible timetable, I firmly believe its benefits for students’ personal development and for local communities outweigh the drawbacks.',
      notes: ['**Task Response:** quan điểm rõ (“largely agree”), nhắc lại ở kết bài; có **nhượng bộ** (Nevertheless…) rồi đưa giải pháp.', '**Coherence:** mỗi đoạn một ý trung tâm; từ nối đa dạng (Moreover, Nevertheless, In conclusion) nhưng không lạm dụng.', '**Lexical:** collocation tự nhiên (carry out community work, legitimate concerns, outweigh the drawbacks).', '**Grammar:** câu điều kiện, mệnh đề quan hệ, bị động, đảo trật tự nhấn mạnh.', 'Bài do người soạn tự viết để minh hoạ; **không phải bài có điểm xác nhận của IELTS**.'] },
    { t: 'mistakes', title: 'Lỗi hay gặp ở Task 2', items: [
      ['Nowadays, technology is very important in our life.', 'Technology plays an increasingly important role in modern life.', 'Tránh mở bài sáo rỗng, thiếu chủ đề cụ thể.'],
      ['Firstly, … Secondly, … Thirdly, …', 'Dùng từ nối linh hoạt, gắn với nội dung', 'Liệt kê máy móc làm liên kết bị “cơ học” (band 6).'],
      ['People nowadays is …', 'People nowadays are …', '“People” là danh từ số nhiều.'],
      ['(ý chính không có ví dụ)', 'Thêm ví dụ cụ thể sau mỗi ý chính', 'Ý được mở rộng và hỗ trợ là yêu cầu của band 7.'] ] },
    { t: 'check', title: 'Tự kiểm tra', items: ['Đã trả lời mọi phần của câu hỏi, giữ một quan điểm xuyên suốt?', 'Mỗi đoạn thân bài có 1 ý trung tâm + lý do + ví dụ?', 'Bố cục: mở bài – 2 thân bài – kết bài; có từ nối nhưng không lạm dụng?', 'Từ vựng đa dạng, ít lặp; có collocation đúng?', 'Ít nhất 250 từ; đã soát lỗi chủ-vị, mạo từ, chính tả?'] },
    { t: 'src', items: [SRC_T2, SRC_BCT, SRC_BCW] }
  ] };
})();
