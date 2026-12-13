/* Cẩm nang kỹ năng — APTIS (cấu trúc đối chiếu trang chính thức của British Council) và NGỮ PHÁP theo từng kỳ thi.
   Tự biên soạn; bài mẫu và câu ví dụ do English With Tom tự viết. Ngữ pháp tham chiếu thang CEFR (A2/B1/B2) và dạng bài của từng kỳ thi. */
(function () {
  var G = (window.EWT_GUIDES = window.EWT_GUIDES || {});
  var BC = ['British Council — Prepare for Aptis General (cấu trúc đề và mẹo chính thức)', 'https://www.britishcouncil.org/exam/english/aptis/prepare-general'];
  var EGP = ['Cambridge — English Grammar Profile (ngữ pháp theo từng mức CEFR)', 'https://www.englishprofile.org/english-grammar-profile'];

  G.aptis = { name: 'APTIS', skills: {
    overview: { title: 'Tổng quan', blocks: [
      { t: 'p', text: 'Aptis General gồm **5 phần**: một phần lõi **Grammar & Vocabulary** và 4 kỹ năng **Listening, Reading, Speaking, Writing**. Bạn có thể thi từng kỹ năng riêng hoặc cả bốn, tuỳ yêu cầu của đơn vị tổ chức. Speaking và Writing do giám khảo chấm.' },
      { t: 'phrases', title: 'Cấu trúc từng phần (theo British Council)', items: [
        ['Grammar & Vocabulary', '2 phần, 25 câu ngữ pháp + 25 câu từ vựng, 25 phút; điểm 0–50 (không cấp CEFR riêng, dùng để xếp mức cho các kỹ năng khác)'],
        ['Listening', '17 bài tập, 20 đoạn ghi âm, khoảng 40 phút, mỗi đoạn nghe 2 lần'],
        ['Reading', '4 phần, tối đa 35 phút'],
        ['Speaking', '4 phần, khoảng 12 phút, được ghi âm và chấm'],
        ['Writing', '4 phần cùng một chủ đề (bạn là thành viên một câu lạc bộ/khoá học/nhóm)'] ] },
      { t: 'list', items: ['Hãy kiểm tra thông tin mới nhất trên trang chính thức trước khi thi, vì thời gian và số câu có thể được cập nhật.', 'Trang web có sẵn **luyện Writing APTIS** và **luyện Speaking**; hãy xem mục APTIS để làm bài và nhận chấm AI.'] },
      { t: 'src', items: [BC] }
    ] },
    gv: { title: 'Grammar & Vocabulary', blocks: [
      { t: 'p', text: 'Phần lõi gồm **25 câu ngữ pháp** (chọn từ/cụm đúng điền vào câu) và **25 câu từ vựng**. Bạn có **25 phút cho 50 câu**, trung bình **30 giây/câu**. Điểm của phần này giúp hệ thống xếp mức độ cho các kỹ năng còn lại.' },
      { t: 'list', items: [
        '**Từ vựng gồm 4 dạng:** định nghĩa (nối từ với nghĩa), cặp từ (nối từ đồng nghĩa gần), cách dùng (chọn từ hợp ngữ cảnh), kết hợp từ (collocation).',
        '**Đọc hết các lựa chọn** trước khi chọn; sau khi chọn, đọc lại cả câu để kiểm tra.',
        'Có thể **đánh dấu câu khó** và quay lại sau; đừng mất quá nhiều thời gian cho một câu.' ] },
      { t: 'steps', title: 'Cách luyện', items: ['Ôn ngữ pháp theo mục **Ngữ pháp** của KET, PET, FCE (câu của Aptis trải từ A1 đến B2 trở lên).', 'Học từ theo **cụm từ đi cùng nhau** (make a decision, heavy rain) trong mục Góc Từ Vựng.', 'Làm đề giới hạn thời gian: 50 câu trong 25 phút.'] },
      { t: 'check', title: 'Tự kiểm tra', items: ['Đã đọc hết các lựa chọn trước khi chọn?', 'Có dùng cờ đánh dấu cho câu khó?', 'Có còn thời gian soát lại các câu đã đánh dấu?'] },
      { t: 'src', items: [BC] }
    ] },
    reading: { title: 'Reading', blocks: [
      { t: 'p', text: 'Reading có **4 phần, tối đa 35 phút**, độ khó tăng dần.' },
      { t: 'phrases', title: 'Các phần', items: [
        ['Phần 1 — Sentence comprehension', 'Đọc ghi chú/email ngắn, chọn từ điền vào 5 câu'],
        ['Phần 2 — Text cohesion', '2 văn bản, mỗi văn bản 6 câu; chỉ câu đầu đúng chỗ, sắp xếp 5 câu còn lại'],
        ['Phần 3 — Opinion matching', '4 đoạn ý kiến của 4 người, nối với 7 phát biểu'],
        ['Phần 4 — Long text comprehension', 'Bài khoảng 750 từ, 8 đoạn, 8 tiêu đề; chọn tiêu đề cho 7 đoạn (có 1 tiêu đề thừa)'] ] },
      { t: 'steps', title: 'Chiến lược', items: [
        '**Phần 1:** đọc cả câu và mọi lựa chọn; chú ý ngữ pháp quanh chỗ trống.',
        '**Phần 2:** tìm **từ liên kết** (then, however, this, they, because) và đại từ chỉ ngược lại câu trước để xếp thứ tự; chỉ có một cách sắp xếp đúng.',
        '**Phần 3:** đọc từng đoạn, nắm quan điểm từng người trước, rồi mới đọc 7 phát biểu.',
        '**Phần 4:** đọc nhanh cả bài và cả tiêu đề trước; với mỗi đoạn chọn tiêu đề **tóm ý chính** (không chọn theo một từ khoá).' ] },
      { t: 'check', title: 'Tự kiểm tra', items: ['Phần 2: đã kiểm tra đại từ và từ nối để chắc thứ tự?', 'Phần 4: đã dùng tiêu đề thừa để loại trừ?', 'Có kịp 35 phút không?'] },
      { t: 'src', items: [BC] }
    ] },
    listening: { title: 'Listening', blocks: [
      { t: 'p', text: 'Listening gồm **17 bài tập, 20 đoạn ghi âm, khoảng 40 phút**. **Mỗi đoạn được nghe 2 lần.**' },
      { t: 'phrases', title: 'Các phần', items: [
        ['Phần 1 — Information recognition', 'Nghe tin nhắn/đối thoại ngắn, nhận ra thông tin cụ thể (số điện thoại, giờ, địa điểm)'],
        ['Phần 2 — Information matching', 'Nghe 4 người nói về cùng chủ đề, nối từng người với thông tin'],
        ['Phần 3 — Inference (discussion)', 'Một nam và một nữ thảo luận; xác định ai nêu ý kiến nào'],
        ['Phần 4 — Inference (longer monologues)', '2 bài nói dài; xác định quan điểm của người nói về hai khía cạnh'] ] },
      { t: 'steps', title: 'Chiến lược', items: ['Đọc kỹ câu hỏi và **gạch từ khoá** trước khi nghe.', 'Chú ý **từ đồng nghĩa**: câu hỏi và bản ghi thường dùng từ khác nhau cho cùng một ý.', 'Lần nghe thứ hai dùng để **kiểm tra/xác nhận** đáp án.', 'Nghe hết đoạn trước khi chọn, vì người nói có thể đổi ý.'] },
      { t: 'check', title: 'Tự kiểm tra', items: ['Đã dự đoán loại thông tin trước khi nghe?', 'Có tận dụng lần nghe thứ hai?', 'Luyện thêm với mục Listening của website.'] },
      { t: 'src', items: [BC] }
    ] },
    speaking: { title: 'Speaking', blocks: [
      { t: 'p', text: 'Speaking có **4 phần, khoảng 12 phút**; câu trả lời được ghi âm và giám khảo chấm.' },
      { t: 'phrases', title: 'Các phần và thời lượng', items: [
        ['Phần 1', '3 câu hỏi về bản thân, mỗi câu nói khoảng 30 giây'],
        ['Phần 2', 'Tả một bức ảnh + 2 câu hỏi (trải nghiệm riêng và nhận xét chung), mỗi câu khoảng 45 giây'],
        ['Phần 3', 'Tả và so sánh hai bức ảnh + 2 câu hỏi (so sánh, ý kiến/suy đoán), mỗi câu khoảng 45 giây'],
        ['Phần 4', '3 câu hỏi về một chủ đề trừu tượng; 1 phút chuẩn bị (được ghi chú), nói khoảng 2 phút'] ] },
      { t: 'steps', title: 'Khung trả lời', items: [
        '**Phần 1:** trả lời trực tiếp + 1 lý do + 1 ví dụ ngắn cho mỗi câu (đủ 30 giây).',
        '**Phần 2 – tả ảnh:** nói tổng quát (This photo shows…), rồi chi tiết (In the foreground… In the background…), rồi cảm nhận (It looks like…). Sau đó trả lời 2 câu hỏi bằng kinh nghiệm thật.',
        '**Phần 3 – so sánh:** dùng cụm so sánh (Both photos show… / In the first photo…, whereas in the second…).',
        '**Phần 4:** ghi 3–4 ý chính trong 1 phút; mở đầu → từng ý + ví dụ → kết ngắn.' ] },
      { t: 'phrases', title: 'Mẫu câu hữu ích', items: [
        ['This photo shows …', 'Bức ảnh này chụp …'], ['In the foreground / background, there is …', 'Ở phía trước / phía sau có …'],
        ['They seem to be … / It looks as if …', 'Họ có vẻ đang … / Trông như thể …'], ['Both photos show …, but …', 'Cả hai ảnh đều … nhưng …'],
        ['Personally, I would prefer … because …', 'Cá nhân tôi thích … hơn vì …'], ['I think this is important because …', 'Tôi nghĩ điều này quan trọng vì …'] ] },
      { t: 'mistakes', title: 'Lỗi thường gặp', items: [
        ['Nói chưa đủ thời gian (10 giây rồi dừng)', 'Thêm lý do + ví dụ để nói đủ thời gian', 'Giám khảo cần đủ ngôn ngữ để đánh giá.'],
        ['Chỉ liệt kê vật trong ảnh', 'Tả, rồi suy đoán và nêu cảm nhận', 'Cần thể hiện nhiều chức năng ngôn ngữ.'],
        ['Không dùng 1 phút chuẩn bị ở phần 4', 'Ghi sẵn 3–4 ý', 'Giúp bài nói có tổ chức.'] ] },
      { t: 'p', text: 'Luyện bằng mục **Luyện Speaking** của website (ghi âm, nhận chấm AI) và ghi âm chính mình khi nói 1–2 phút để nghe lại ngữ pháp, từ vựng, phát âm, ngập ngừng.' },
      { t: 'src', items: [BC] }
    ] },
    writing: { title: 'Writing', blocks: [
      { t: 'p', text: 'Writing có **4 phần cùng một chủ đề**: bạn đã tham gia một câu lạc bộ, khoá học hoặc nhóm, và trả lời tin nhắn, câu hỏi và viết email. Thời gian tối đa **50 phút**. Bài do giám khảo chấm; nên **lập kế hoạch**, **giữ đúng số từ** (có bộ đếm từ), **tập trung độ chính xác** và soát lại từng phần trước khi sang phần sau.' },
      { t: 'phrases', title: 'Các phần', items: [
        ['Phần 1', 'Trả lời 5 tin nhắn bằng từ đơn hoặc cụm ngắn'],
        ['Phần 2', 'Trả lời yêu cầu thông tin bằng câu, 20–30 từ'],
        ['Phần 3', 'Trả lời 3 câu hỏi trên mạng xã hội, khoảng 40 từ mỗi câu'],
        ['Phần 4', 'Email thân mật cho bạn (40–50 từ) và email trang trọng cho người có thẩm quyền (120–150 từ), cùng một chủ đề'] ] },
      { t: 'model', title: 'Bài mẫu Phần 2 (tự soạn, 20–30 từ)', prompt: 'Bạn mới tham gia một câu lạc bộ nhiếp ảnh. Quản lý hỏi: “Tell us about yourself and why you joined the club.”',
        text: 'My name is Linh and I am a student. I joined the club because I love taking photos of nature and want to learn more.',
        notes: ['Khoảng **30 từ**, câu đầy đủ, đúng chủ đề.', 'Có **lý do** (because) và mục tiêu, thể hiện dùng liên từ.'] },
      { t: 'model', title: 'Bài mẫu Phần 4 — email thân mật (tự soạn, 40–50 từ)', prompt: 'Câu lạc bộ sẽ đổi giờ họp sang tối thứ Sáu. Viết email cho bạn trong câu lạc bộ để nói bạn nghĩ gì và bạn muốn làm gì.',
        text: 'Hi Sam,\nHave you heard about the new meeting time? Friday evening is fine for me, but I usually have a piano lesson at six o’clock. Could we start a bit later, maybe at seven? Let me know what you think!\nLinh',
        notes: ['Giọng **thân mật**: Hi Sam, Let me know…', 'Ngắn gọn, đúng khoảng 40–50 từ; có câu hỏi và đề nghị.'] },
      { t: 'model', title: 'Bài mẫu Phần 4 — email trang trọng (tự soạn, 120–150 từ)', prompt: 'Cùng chủ đề: viết email cho người quản lý câu lạc bộ để phàn nàn và đề xuất.',
        text: 'Dear Ms Taylor,\nI am writing about the decision to move our weekly meeting to Friday evenings. I have been a member of the photography club for six months, and I have always enjoyed the sessions.\nUnfortunately, the new time is difficult for many members. Most of us have homework or family plans on Friday evenings, and several students who travel from other parts of the city will have to return home very late. As a result, I am worried that fewer people will attend.\nI would therefore like to suggest two alternatives. We could hold the meeting on Saturday mornings, or keep the original time on Wednesday afternoons. Either option would allow more members to join.\nI would be grateful if you could consider my suggestion and let me know your decision.\nYours sincerely,\nLinh Nguyen',
        notes: ['Giọng **trang trọng**: Dear Ms Taylor, I am writing about…, I would be grateful if…, Yours sincerely.', 'Có **lý do, hậu quả và đề xuất** cụ thể, dùng từ nối (Unfortunately, As a result, therefore).', 'Bài tự soạn minh hoạ cấu trúc, không phải bài thi có điểm xác nhận.'] },
      { t: 'mistakes', title: 'Lỗi thường gặp', items: [
        ['Dùng cùng một giọng văn cho cả hai email', 'Email 1 thân mật, email 2 trang trọng', 'Đề kiểm tra sự khác biệt về ngôn ngữ giữa hai email.'],
        ['I want you give me a refund.', 'I would like to request a refund.', 'Dùng cấu trúc lịch sự trong email trang trọng.'],
        ['Viết quá ít hoặc quá dài', 'Bám đúng giới hạn số từ', 'Vượt hoặc thiếu đều ảnh hưởng điểm.'] ] },
      { t: 'check', title: 'Tự kiểm tra', items: ['Đã trả lời đúng điều được hỏi trong từng phần?', 'Email trang trọng có lời chào/kết đúng và từ nối?', 'Đủ số từ từng phần, soát chính tả, dấu câu?'] },
      { t: 'src', items: [BC] }
    ] }
  } };

  /* ---------- NGỮ PHÁP THEO KỲ THI ---------- */
  G.ket.skills.grammar = { title: 'Ngữ pháp', blocks: [
    { t: 'p', text: 'A2 Key kiểm tra ngữ pháp **cơ bản nhưng chính xác**. Các điểm dưới đây xuất hiện thường xuyên trong Reading & Writing, Listening và Speaking.' },
    { t: 'h', text: '1. Hiện tại đơn và hiện tại tiếp diễn' },
    { t: 'list', items: ['**Hiện tại đơn** (thói quen, sự thật): *She plays tennis on Mondays.* Ngôi 3 số ít thêm -s/-es; câu hỏi/phủ định dùng do/does.', '**Hiện tại tiếp diễn** (đang xảy ra): *He is reading now.* = am/is/are + V-ing.', 'Dấu hiệu: usually, every day → đơn; now, at the moment, today → tiếp diễn.'] },
    { t: 'h', text: '2. Quá khứ đơn' },
    { t: 'list', items: ['Động từ có quy tắc thêm -ed (*visited*); bất quy tắc phải thuộc (*go–went, see–saw, buy–bought, have–had*).', 'Phủ định/nghi vấn dùng **did + V nguyên mẫu**: *Did you go?* *I didn’t go.* (không viết *didn’t went*).', 'Dấu hiệu: yesterday, last week, ago, in 2020.'] },
    { t: 'h', text: '3. So sánh' },
    { t: 'list', items: ['Tính từ ngắn: *taller than, the tallest*. Tính từ dài: *more interesting than, the most interesting*.', 'Bất quy tắc: *good–better–best, bad–worse–worst*.', '*as … as*: *This bag is as heavy as that one.*'] },
    { t: 'h', text: '4. Tương lai: going to / will' },
    { t: 'list', items: ['**be going to** cho kế hoạch/dự định: *We are going to visit Hue.*', '**will** cho quyết định tức thời, lời hứa, dự đoán: *I’ll help you.*'] },
    { t: 'h', text: '5. Động từ khuyết thiếu' },
    { t: 'list', items: ['*can/can’t* (khả năng, xin phép), *could* (lịch sự), *must* (bắt buộc), *have to*, *should* (lời khuyên).', 'Sau modal luôn là **V nguyên mẫu không to**: *You must wear a helmet.*'] },
    { t: 'h', text: '6. Danh từ đếm được/không đếm được; some, any, much, many' },
    { t: 'list', items: ['*many* + đếm được số nhiều; *much* + không đếm được (thường trong phủ định/nghi vấn).', '*some* trong câu khẳng định; *any* trong phủ định và nghi vấn.', 'Không đếm được: *water, money, advice, information* (không thêm -s).'] },
    { t: 'h', text: '7. Giới từ thời gian và nơi chốn' },
    { t: 'list', items: ['*at* + giờ/điểm (at 6 o’clock, at the station); *on* + ngày (on Monday); *in* + tháng/năm/buổi (in May, in the morning).'] },
    { t: 'mistakes', title: 'Lỗi hay gặp', items: [
      ['She don’t like fish.', 'She doesn’t like fish.', 'Ngôi 3 số ít → doesn’t.'],
      ['I didn’t went to school.', 'I didn’t go to school.', 'Sau didn’t dùng V nguyên mẫu.'],
      ['He is more tall than me.', 'He is taller than me.', 'Tính từ ngắn dùng -er.'],
      ['I have many money.', 'I have a lot of money. / I have much money.', 'Money không đếm được.'],
      ['I’ll to help you.', 'I’ll help you.', 'Sau will là V nguyên mẫu không to.'] ] },
    { t: 'quiz', title: 'Làm thử (tự chấm)', items: [
      ['My brother ___ football every Saturday.', ['play', 'plays', 'is play'], 1, 'Thói quen ở hiện tại đơn, chủ ngữ ngôi 3 số ít → plays.'],
      ['We ___ to the beach last weekend.', ['go', 'goed', 'went'], 2, 'Quá khứ bất quy tắc của go là went.'],
      ['This book is ___ than that one.', ['more interesting', 'interestinger', 'most interesting'], 0, 'Tính từ dài dùng more … than.'],
      ['Look! It ___ now.', ['rains', 'is raining', 'rained'], 1, 'Đang xảy ra ngay lúc nói → hiện tại tiếp diễn.'],
      ['There isn’t ___ milk in the fridge.', ['some', 'any', 'many'], 1, 'Phủ định + danh từ không đếm được → any.'] ] },
    { t: 'src', items: [EGP] }
  ] };

  G.pet.skills.grammar = { title: 'Ngữ pháp', blocks: [
    { t: 'p', text: 'B1 Preliminary yêu cầu bạn dùng được **cả cấu trúc đơn giản đúng và một số cấu trúc phức** (theo checklist Cambridge: mệnh đề quan hệ, bị động, modal, đối chiếu thì). Đây là các điểm ưu tiên.' },
    { t: 'h', text: '1. Hiện tại hoàn thành' },
    { t: 'list', items: ['**have/has + V3**: kinh nghiệm (*I have visited Hue*), kết quả hiện tại (*She has lost her keys*), việc kéo dài (*We have lived here for five years*).', '**for** + khoảng thời gian; **since** + mốc; **just, already, yet, ever, never**.', 'Không dùng với mốc quá khứ xác định (*yesterday, in 2019*) → dùng quá khứ đơn.'] },
    { t: 'h', text: '2. Quá khứ tiếp diễn và quá khứ đơn' },
    { t: 'list', items: ['*I was walking home when it started to rain.* (hành động đang diễn ra bị cắt ngang).', 'Dùng **while** + tiếp diễn, **when** + đơn.'] },
    { t: 'h', text: '3. Câu điều kiện loại 0, 1, 2' },
    { t: 'list', items: ['Loại 1: *If it rains, we will stay home.* (khả năng thật).', 'Loại 2: *If I had more time, I would learn Spanish.* (không có thật ở hiện tại).', '*unless* = if … not.'] },
    { t: 'h', text: '4. Bị động hiện tại đơn và quá khứ đơn' },
    { t: 'list', items: ['*is/are + V3*: *English is spoken in many countries.*', '*was/were + V3*: *The bridge was built in 1990.*', 'Dùng *by* khi cần nêu người thực hiện.'] },
    { t: 'h', text: '5. Mệnh đề quan hệ' },
    { t: 'list', items: ['*who* (người), *which* (vật), *that* (cả hai), *where* (nơi chốn).', '*The man who lives next door is a doctor.*'] },
    { t: 'h', text: '6. Câu gián tiếp cơ bản' },
    { t: 'list', items: ['Lùi thì: *“I am tired”* → *She said (that) she was tired.*', 'Câu hỏi: *He asked me where I lived.* (không đảo trợ động từ).'] },
    { t: 'h', text: '7. V-ing / to V, used to, modal' },
    { t: 'list', items: ['*enjoy, avoid, finish* + V-ing; *want, decide, hope* + to V; *look forward to* + V-ing.', '*used to* + V (thói quen trong quá khứ): *I used to play football.*', '*should* (khuyên), *must* (bắt buộc), *don’t have to* (không cần thiết), *mustn’t* (cấm).'] },
    { t: 'mistakes', title: 'Lỗi hay gặp', items: [
      ['I have seen him yesterday.', 'I saw him yesterday.', 'Mốc quá khứ xác định → quá khứ đơn.'],
      ['If I will have time, I will come.', 'If I have time, I will come.', 'Mệnh đề if không dùng will (loại 1).'],
      ['She said me that she was tired.', 'She told me that she was tired. / She said that she was tired.', 'say không có tân ngữ người trực tiếp.'],
      ['The book what I read was great.', 'The book that/which I read was great.', 'Không dùng what làm đại từ quan hệ.'],
      ['I enjoy to swim.', 'I enjoy swimming.', 'Sau enjoy dùng V-ing.'] ] },
    { t: 'quiz', title: 'Làm thử (tự chấm)', items: [
      ['I ___ in Hanoi since 2018.', ['live', 'lived', 'have lived'], 2, 'since + mốc thời gian → hiện tại hoàn thành.'],
      ['If it ___ tomorrow, we will cancel the picnic.', ['rains', 'will rain', 'rained'], 0, 'Điều kiện loại 1: mệnh đề if dùng hiện tại đơn.'],
      ['This church ___ in 1850.', ['built', 'was built', 'is built'], 1, 'Bị động quá khứ đơn.'],
      ['The girl ___ sits next to me is very kind.', ['who', 'which', 'where'], 0, 'who thay cho người.'],
      ['He asked me where ___.', ['did I live', 'I lived', 'do I live'], 1, 'Câu hỏi gián tiếp: không đảo, lùi thì.'] ] },
    { t: 'src', items: [EGP, ['Cambridge — Checklist for assessing writing: B1 Preliminary for Schools', 'https://www.cambridgeenglish.org/Images/652769-b1-preliminary-for-schools-writing-checklist-for-teachers.pdf']] }
  ] };

  G.fce.skills.grammar = { title: 'Ngữ pháp', blocks: [
    { t: 'p', text: 'B2 First có phần **Reading and Use of English** gồm 7 phần (bài điền từ, biến đổi từ, viết lại câu…). Ngữ pháp B2 tập trung vào cấu trúc **linh hoạt và phức tạp hơn**.' },
    { t: 'h', text: '1. Câu điều kiện loại 2, 3 và hỗn hợp' },
    { t: 'list', items: ['Loại 3: *If I had studied, I would have passed.* (không có thật trong quá khứ).', 'Hỗn hợp: *If I had taken the job, I would be rich now.*', 'Đảo ngữ trang trọng: *Had I known, I would have called.*'] },
    { t: 'h', text: '2. Wish / if only' },
    { t: 'list', items: ['Hiện tại: *I wish I knew the answer.* (quá khứ đơn).', 'Quá khứ: *I wish I had listened.* (quá khứ hoàn thành).', 'Phàn nàn: *I wish you would stop talking.*'] },
    { t: 'h', text: '3. Bị động nâng cao' },
    { t: 'list', items: ['Với động từ báo cáo: *It is said that…* / *He is said to be…*', 'Bị động với modal: *The report must be finished today.*', 'Thể sai khiến: *have/get something done* — *I had my car repaired.*'] },
    { t: 'h', text: '4. Câu gián tiếp với động từ tường thuật' },
    { t: 'list', items: ['*suggest + V-ing*, *advise sb to V*, *admit/deny + V-ing*, *promise to V*, *insist on V-ing*, *accuse sb of V-ing*.'] },
    { t: 'h', text: '5. Modal phỏng đoán' },
    { t: 'list', items: ['Chắc chắn: *must have gone*. Có thể: *might have forgotten*. Không thể: *can’t have said*.'] },
    { t: 'h', text: '6. Mệnh đề quan hệ xác định/không xác định; mệnh đề phân từ' },
    { t: 'list', items: ['Không xác định có dấu phẩy: *My brother, who lives in Da Nang, is a chef.*', 'Rút gọn: *The man waiting outside is my uncle.* (= who is waiting).'] },
    { t: 'h', text: '7. Đảo ngữ và nhấn mạnh' },
    { t: 'list', items: ['*Not only did she win, but she also broke the record.*', '*Hardly had we arrived when it began to rain.*', '*Never have I seen such a view.*'] },
    { t: 'h', text: '8. Biến đổi từ và cụm động từ (Use of English)' },
    { t: 'list', items: ['Học họ từ: *decide → decision → decisive*; chú ý tiền tố phủ định (*un-, im-, dis-*).', 'Phrasal verbs: học theo ngữ cảnh (*give up, look into, put off, come across*).', 'Dạng “key word transformation”: viết lại câu có cùng nghĩa với từ cho sẵn, **2–5 từ**, không đổi từ cho sẵn.'] },
    { t: 'mistakes', title: 'Lỗi hay gặp', items: [
      ['If I would have known, I would have told you.', 'If I had known, I would have told you.', 'Mệnh đề if loại 3 dùng quá khứ hoàn thành.'],
      ['I wish I would have more time.', 'I wish I had more time.', 'Wish + quá khứ đơn cho hiện tại.'],
      ['He suggested me to go.', 'He suggested that I go. / He suggested going.', 'suggest không đi với sb to V.'],
      ['She must have went home.', 'She must have gone home.', 'Sau must have dùng V3.'] ] },
    { t: 'quiz', title: 'Làm thử (tự chấm)', items: [
      ['If she ___ harder, she would have passed the exam.', ['studied', 'had studied', 'would study'], 1, 'Loại 3: if + quá khứ hoàn thành.'],
      ['I wish I ___ more free time these days.', ['have', 'had', 'would have'], 1, 'Wish cho hiện tại → quá khứ đơn.'],
      ['He denied ___ the window.', ['to break', 'breaking', 'to have break'], 1, 'deny + V-ing.'],
      ['Not only ___ late, but he also forgot the tickets.', ['he was', 'was he', 'he is'], 1, 'Not only đứng đầu câu → đảo ngữ.'],
      ['They ___ their house painted last week.', ['had', 'have', 'made'], 0, 'have something done (quá khứ).'] ] },
    { t: 'src', items: [EGP, ['Cambridge — B2 First Handbook for teachers', 'https://www.cambridgeenglish.org/images/167791-b2-first-handbook.pdf']] }
  ] };

  G.ielts.skills.grammar = { title: 'Ngữ pháp', blocks: [
    { t: 'p', text: 'Trong IELTS Writing và Speaking, tiêu chí **Grammatical Range & Accuracy** yêu cầu bạn dùng **đa dạng cấu trúc câu** và hạn chế lỗi. Dưới đây là các điểm giúp nâng điểm từ band 6 lên 7.' },
    { t: 'h', text: '1. Câu phức với mệnh đề phụ' },
    { t: 'list', items: ['Nhượng bộ: *Although/Whereas/While…* — *Although the cost is high, the benefits are clear.*', 'Nguyên nhân – kết quả: *because, since, as a result, consequently*.', 'Mục đích: *so that, in order to*.'] },
    { t: 'h', text: '2. Mệnh đề quan hệ và cụm phân từ' },
    { t: 'list', items: ['*Cities that offer free public transport attract more visitors.*', 'Rút gọn: *Students living abroad often face cultural shock.*', '*which* bổ nghĩa cả mệnh đề: *Prices have risen, which makes housing unaffordable.*'] },
    { t: 'h', text: '3. Bị động (Task 1 quy trình, Task 2 nêu thực trạng)' },
    { t: 'list', items: ['*The water is filtered and then stored in tanks.*', '*It is widely believed that…*'] },
    { t: 'h', text: '4. Thì động từ trong Task 1' },
    { t: 'list', items: ['Mốc quá khứ → quá khứ đơn (*rose, fell*); đến hiện tại → hiện tại hoàn thành (*has increased since 2000*); dự báo → *is expected to / will*.'] },
    { t: 'h', text: '5. So sánh và nhấn mạnh số liệu' },
    { t: 'list', items: ['*twice as high as*, *considerably lower than*, *the second most popular*, *by far the largest*.'] },
    { t: 'h', text: '6. Điều kiện và thận trọng khi khái quát' },
    { t: 'list', items: ['*If governments invested more, public transport would improve.*', 'Giảm mức tuyệt đối: *tend to, may, could, in many cases, are likely to* — tránh khẳng định quá mạnh (*always, everyone*).'] },
    { t: 'h', text: '7. Danh hoá và mạo từ' },
    { t: 'list', items: ['Danh hoá: *People are becoming more aware* → *There is growing awareness.*', 'Mạo từ: *the* khi đã xác định; không dùng *the* khi nói chung với danh từ số nhiều (*Children need…*).'] },
    { t: 'mistakes', title: 'Lỗi hay gặp', items: [
      ['Although it is expensive, but many people buy it.', 'Although it is expensive, many people buy it.', 'Không dùng although và but cùng lúc.'],
      ['Many people thinks that…', 'Many people think that…', 'Hoà hợp chủ–vị.'],
      ['The number of cars have risen.', 'The number of cars has risen.', '“The number of” + số ít.'],
      ['A research shows…', 'Research shows… / A study shows…', 'Research không đếm được.'],
      ['In 2010, the rate has risen.', 'In 2010, the rate rose.', 'Mốc quá khứ xác định → quá khứ đơn.'] ] },
    { t: 'quiz', title: 'Làm thử (tự chấm)', items: [
      ['___ the population is growing, resources are limited.', ['Although', 'Because', 'Despite of'], 0, 'Nhượng bộ → Although.'],
      ['The number of students ___ increased since 2010.', ['have', 'has', 'are'], 1, '“The number of” + động từ số ít.'],
      ['The liquid ___ and then poured into moulds.', ['heats', 'is heated', 'heating'], 1, 'Mô tả quy trình dùng bị động.'],
      ['Nowadays, children ___ more screen time than before.', ['has', 'have', 'is having'], 1, 'Children là danh từ số nhiều.'],
      ['Computer use ___ sharply in 2005.', ['rose', 'has risen', 'rises'], 0, 'Mốc quá khứ 2005 → quá khứ đơn.'] ] },
    { t: 'src', items: [EGP, ['British Council — IELTS Academic Writing', 'https://takeielts.britishcouncil.org/prepare/ielts-academic/writing']] }
  ] };
})();
