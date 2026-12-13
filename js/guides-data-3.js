/* Cẩm nang kỹ năng — IELTS Reading / Listening / Speaking và chiến lược chung (Cambridge A2–B2).
   Tự biên soạn; thông tin cấu trúc đề đối chiếu trang chính thức của IELTS / British Council / Cambridge. */
(function () {
  var G = (window.EWT_GUIDES = window.EWT_GUIDES || {});
  G.ielts = G.ielts || { name: 'IELTS', skills: {} };
  var BC = ['British Council — IELTS preparation', 'https://takeielts.britishcouncil.org/prepare'];
  var IELTS_ORG = ['IELTS.org — Test format và tài liệu chính thức', 'https://ielts.org/'];

  G.ielts.skills.reading = { title: 'Reading', blocks: [
    { t: 'p', text: 'Phần Reading có **3 bài đọc, 40 câu, trong 60 phút** — và **không có thời gian riêng để chép đáp án**, nên bạn phải điền thẳng vào phiếu trong 60 phút. Trung bình khoảng 20 phút cho mỗi bài; bài cuối thường khó nhất.' },
    { t: 'steps', title: 'Quy trình cho mỗi bài đọc', items: [
      '**Lướt nhanh (skim) 1–2 phút:** đọc tiêu đề, câu đầu mỗi đoạn để nắm chủ đề và cấu trúc.',
      '**Đọc câu hỏi trước**, gạch từ khoá (tên riêng, số liệu, danh từ đặc trưng).',
      '**Tìm thông tin (scan)** trong bài: tìm vị trí từ khoá hoặc **từ đồng nghĩa/paraphrase** của chúng.',
      '**Đọc kỹ quanh vị trí đó** để chọn đáp án; ghi đáp án ngay và đừng sa lầy quá 1,5 phút vào một câu.' ] },
    { t: 'h', text: 'Các dạng câu hỏi thường gặp và mẹo' },
    { t: 'list', items: [
      '**True / False / Not Given:** True = bài viết nói **cùng ý**; False = bài nói **ngược lại**; Not Given = bài **không đề cập**. Đừng dùng kiến thức bên ngoài để trả lời.',
      '**Matching Headings:** đọc cả đoạn rồi tìm **ý chính**, đừng chọn theo một từ khoá xuất hiện. Gạch bỏ tiêu đề đã dùng.',
      '**Sentence / Summary Completion:** để ý **giới hạn số từ** và **dạng từ** (danh từ, tính từ, số nhiều…); đáp án phải **chép đúng từ trong bài**.',
      '**Multiple Choice:** loại các đáp án sai trước; chú ý các “bẫy” dùng đúng từ trong bài nhưng sai ý.',
      '**Matching Information:** nhiều khi một đoạn chứa hơn một đáp án; không cần theo thứ tự trong bài.' ] },
    { t: 'mistakes', title: 'Lỗi thường gặp', items: [
      ['Đọc kỹ toàn bộ bài trước khi làm câu hỏi', 'Skim + đọc câu hỏi + scan', 'Mất rất nhiều thời gian, không đủ cho bài 3.'],
      ['Điền đáp án vượt số từ cho phép', 'Đếm lại số từ tối đa', 'Sai giới hạn từ → mất điểm dù đúng ý.'],
      ['Chọn False khi bài không nhắc tới', 'Chọn Not Given', 'Phân biệt False (mâu thuẫn) với Not Given (không có thông tin).'],
      ['Bỏ trống câu khó', 'Luôn điền một đáp án', 'Không bị trừ điểm khi sai.'] ] },
    { t: 'check', title: 'Tự kiểm tra sau mỗi bài luyện', items: ['Câu sai thuộc dạng nào? (T/F/NG, heading, completion…)', 'Sai vì thiếu từ vựng, hiểu sai paraphrase, hay vì hết giờ?', 'Đã ghi lại các cặp từ đồng nghĩa mới gặp chưa?'] },
    { t: 'src', items: [BC, IELTS_ORG] }
  ] };

  G.ielts.skills.listening = { title: 'Listening', blocks: [
    { t: 'p', text: 'Phần Listening gồm **4 phần, 40 câu**, bản ghi **chỉ phát một lần**, kéo dài khoảng 30 phút. Độ khó tăng dần: phần 1–2 là tình huống đời sống, phần 3–4 là bối cảnh học thuật (phần 4 là một bài giảng, không có người đối thoại).' },
    { t: 'steps', title: 'Quy trình', items: [
      '**Trước khi nghe:** tận dụng thời gian đọc câu hỏi — gạch từ khoá, đoán **loại từ** và nội dung cần điền (số, tên, danh từ…).',
      '**Khi nghe:** theo dõi đáp án theo thứ tự câu hỏi; chú ý **tín hiệu chuyển ý** (however, actually, on the other hand…).',
      '**Cẩn thận “bẫy sửa lời”:** người nói thường nói số/giờ/tên rồi **sửa lại** — đáp án là phiên bản cuối cùng.',
      '**Sau khi nghe:** soát **chính tả**, số ít/số nhiều, viết hoa tên riêng và dạng số (ghi chữ hay số theo yêu cầu).' ] },
    { t: 'list', items: [
      '**Chính tả được tính:** sai chính tả = sai câu. Luyện các từ hay viết sai (accommodation, necessary, separate…).',
      '**Điền đúng giới hạn số từ** trong đề (ví dụ NO MORE THAN TWO WORDS).',
      '**Luyện nghe có phiên âm:** làm bài chép chính tả (dictation) và đối chiếu lời thoại giúp bắt âm nuốt, âm nối.' ] },
    { t: 'mistakes', title: 'Lỗi thường gặp', items: [
      ['Mải nghĩ một câu và lỡ mất câu sau', 'Bỏ qua câu đã lỡ, bắt kịp câu kế', 'Bản ghi không dừng lại.'],
      ['Điền “car park” thành “carpark” hoặc “car-park” tuỳ ý', 'Theo đúng cách viết chuẩn', 'Sai dạng từ/ chính tả bị tính sai.'],
      ['Quên chữ “s” số nhiều', 'Kiểm tra số ít/số nhiều', 'Mất điểm dù nghe đúng.'] ] },
    { t: 'check', title: 'Tự kiểm tra', items: ['Đoán được loại từ cần điền trước khi nghe chưa?', 'Có để ý các tín hiệu sửa lời không?', 'Đã soát chính tả và số nhiều?', 'Sau khi chấm, nghe lại đoạn sai cùng lời thoại để rút kinh nghiệm?'] },
    { t: 'src', items: [BC, IELTS_ORG] }
  ] };

  G.ielts.skills.speaking = { title: 'Speaking', blocks: [
    { t: 'p', text: 'Speaking kéo dài khoảng **11–14 phút**, **ghi âm và nói trực tiếp với giám khảo**, gồm 3 phần. Bốn tiêu chí chấm ngang nhau: **Fluency & Coherence** (trôi chảy, mạch lạc), **Lexical Resource** (từ vựng), **Grammatical Range & Accuracy** (ngữ pháp), **Pronunciation** (phát âm).' },
    { t: 'list', items: [
      '**Part 1 – Interview (4–5 phút):** câu hỏi quen thuộc về bản thân, quê hương, sở thích. Trả lời **2–3 câu**: đáp án + lý do + ví dụ ngắn.',
      '**Part 2 – Long turn:** nhận thẻ đề, được **chuẩn bị khoảng 1 phút**, rồi nói **1–2 phút**. Bám các gợi ý trên thẻ, kể chuyện có đầu – giữa – cuối.',
      '**Part 3 – Discussion (4–5 phút):** câu hỏi trừu tượng, mở rộng từ chủ đề Part 2; cần nêu ý kiến, so sánh, dự đoán, giải thích nguyên nhân.' ] },
    { t: 'steps', title: 'Công thức trả lời ngắn (PREP)', items: [
      '**P**oint — nêu câu trả lời hoặc ý kiến ngay.',
      '**R**eason — giải thích vì sao.',
      '**E**xample — đưa ví dụ cá nhân hoặc thực tế.',
      '**P**oint — nhắc lại ngắn gọn (khi cần, nhất là ở Part 3).' ] },
    { t: 'phrases', title: 'Cụm từ giúp nói trôi chảy', items: [
      ['Well, I’d say that …', 'À, tôi cho rằng … (mở lời tự nhiên)'], ['The main reason is that …', 'Lý do chính là …'], ['To be honest, …', 'Thành thật mà nói, …'],
      ['That’s an interesting question. Let me think …', 'Câu hỏi thú vị, để tôi nghĩ… (câu giờ)'], ['What I mean is …', 'Ý tôi là … (diễn đạt lại khi vấp)'], ['On the whole, …', 'Nhìn chung, …'] ] },
    { t: 'mistakes', title: 'Lỗi thường gặp', items: [
      ['Học thuộc câu trả lời mẫu', 'Luyện ý và từ vựng, nói tự nhiên', 'Giám khảo nhận ra câu học thuộc, bị ảnh hưởng điểm.'],
      ['Trả lời một từ: “Yes.”', 'Yes, because … For example …', 'Cần phát triển ý để thể hiện ngôn ngữ.'],
      ['Im lặng quá lâu để tìm từ hoàn hảo', 'Dùng từ đơn giản hơn hoặc paraphrase', 'Mất trôi chảy (Fluency).'] ] },
    { t: 'check', title: 'Tự kiểm tra sau mỗi lần luyện nói', items: ['Mỗi câu trả lời có lý do và ví dụ chưa?', 'Có lặp một từ quá nhiều lần?', 'Đã nghe lại bản ghi để bắt lỗi phát âm và ngập ngừng?', 'Part 2: đã nói đủ ít nhất khoảng 1 phút rưỡi chưa?'] },
    { t: 'p', text: 'Mẹo luyện: dùng mục **Luyện Speaking** của website để ghi âm và nhận chấm AI theo đúng 4 tiêu chí trên.' },
    { t: 'src', items: [BC, IELTS_ORG] }
  ] };

  G.general = { name: 'Chiến lược chung', skills: {
    reading: { title: 'Đọc hiểu', blocks: [
      { t: 'p', text: 'Các bài thi Cambridge (A2 Key, B1 Preliminary, B2 First) và IELTS đều có chung vài nguyên tắc làm bài đọc: **hiểu ý chính trước, tìm chi tiết sau**, và **luôn kiểm tra đáp án bằng bằng chứng trong bài**.' },
      { t: 'steps', title: '4 bước làm bài đọc', items: ['Đọc tiêu đề và lướt qua bài để biết chủ đề.', 'Đọc câu hỏi, gạch từ khoá.', 'Tìm trong bài vị trí có **từ khoá hoặc từ đồng nghĩa**.', 'Chọn đáp án có **bằng chứng**; loại các đáp án chỉ “giống từ” nhưng sai ý.'] },
      { t: 'list', items: ['**Đoán nghĩa từ mới** qua ngữ cảnh: từ loại, từ đi kèm, câu trước/sau.', '**Chú ý từ nối** (but, however, because) để hiểu quan hệ ý.', '**Đừng dịch từng chữ sang tiếng Việt**; đọc theo cụm ý.', 'Luyện thường xuyên bằng mục **Đọc hiểu A1–C1** của website, bấm vào từ lạ để tra theo ngữ cảnh.'] },
      { t: 'check', title: 'Tự kiểm tra', items: ['Mỗi đáp án đã tìm được bằng chứng trong bài chưa?', 'Có bỏ trống câu nào không? (luôn điền một đáp án)', 'Còn thời gian để rà lại câu chưa chắc không?'] }
    ] },
    listening: { title: 'Nghe hiểu', blocks: [
      { t: 'p', text: 'Nghe thi khác nghe đời thường: bản ghi **chỉ phát một hoặc hai lần**, có **nhiễu thông tin** và các đáp án “gây nhầm”. Chuẩn bị trước khi nghe quan trọng không kém việc nghe.' },
      { t: 'steps', title: 'Cách làm', items: ['**Dùng thời gian đọc đề:** đoán chủ đề, loại từ, số/giờ/tên cần điền.', '**Nghe ý chính trước**, chi tiết sau; đừng cố hiểu từng từ.', '**Chú ý từ nối và ngữ điệu** báo hiệu sửa lời hoặc đổi ý.', 'Nếu được nghe lần hai: **kiểm tra** đáp án, đừng bắt đầu lại từ đầu.'] },
      { t: 'list', items: ['**Luyện chép chính tả (dictation)** để quen âm nối, âm nuốt và cách viết đúng.', 'Dùng mục **Listening** (A1–C1) của website: làm xong xem lời thoại và nghe lại từng đoạn câu sai.', 'Nghe nhiều giọng khác nhau (Anh, Mỹ, Úc) vì đề thi dùng nhiều giọng.'] },
      { t: 'check', title: 'Tự kiểm tra', items: ['Đã đoán trước loại từ cần điền?', 'Soát chính tả, số nhiều, viết hoa?', 'Nghe lại đoạn sai cùng lời thoại để rút kinh nghiệm?'] }
    ] },
    speaking: { title: 'Nói', blocks: [
      { t: 'p', text: 'Ở mọi kỳ thi, giám khảo quan tâm: bạn **nói đủ ý, có tổ chức, dùng từ và cấu trúc phù hợp, phát âm dễ hiểu và biết tương tác**. Không cần giọng “chuẩn như bản xứ”; cần **rõ ràng và tự nhiên**.' },
      { t: 'steps', title: 'Cách trả lời một câu hỏi', items: ['Trả lời **trực tiếp** ngay câu đầu.', 'Thêm **lý do** (because…).', 'Thêm **ví dụ** hoặc trải nghiệm cá nhân.', 'Giữ nhịp tự nhiên; nếu vấp, nói “What I mean is…” rồi nói lại.'] },
      { t: 'list', items: ['Khi **chưa hiểu câu hỏi**, hãy lịch sự yêu cầu nhắc lại: “Could you say that again, please?”.', 'Với thi theo cặp (Cambridge), **lắng nghe bạn thi** và phản hồi (I agree… / That’s a good point…).', 'Luyện bằng mục **Luyện Speaking** của website: ghi âm và nhận chấm AI theo tiêu chí của từng kỳ thi.'] },
      { t: 'check', title: 'Tự kiểm tra', items: ['Mỗi câu trả lời có lý do + ví dụ?', 'Có lặp từ nhiều lần?', 'Nghe lại bản ghi để bắt lỗi phát âm và ngập ngừng?'] }
    ] },
    vocab: { title: 'Học từ vựng', blocks: [
      { t: 'p', text: 'Học từ **theo cụm và theo ngữ cảnh** hiệu quả hơn học từ đơn lẻ: mỗi từ mới nên học kèm **1 câu ví dụ**, **từ loại** và **các từ hay đi cùng (collocations)**.' },
      { t: 'steps', title: 'Vòng học từ', items: ['**Gặp từ:** đọc/nghe trong bài, đoán nghĩa theo ngữ cảnh.', '**Ghi lại:** từ + nghĩa + ví dụ + từ đi kèm (make a decision, heavy rain).', '**Ôn lặp lại ngắt quãng:** ôn sau 1 ngày, 3 ngày, 1 tuần (SRS) — mục **Góc Từ Vựng** làm việc này tự động.', '**Dùng lại:** đặt câu và dùng từ trong bài viết/nói của mình.'] },
      { t: 'list', items: ['Học theo **chủ đề thi** (môi trường, giáo dục, công nghệ…) để dùng được cho Writing và Speaking.', 'Phân biệt **các cặp dễ nhầm** (affect/effect, economic/economical).', 'Mỗi tuần chọn **5–10 từ ưu tiên** thay vì học dồn nhiều.'] },
      { t: 'check', title: 'Tự kiểm tra', items: ['Mỗi từ mới đã có ví dụ và collocation?', 'Có lịch ôn lặp lại không?', 'Tuần này đã dùng từ mới trong bài viết/nói chưa?'] }
    ] }
  } };
})();
