# Phòng luyện Listening
- `bank.json` — 25 bài VOA Learning English (A2 7, B1 9, B2 9). Chỉ máy chủ đọc; đáp án/lời thoại gửi về sau khi nộp.
- `audio/*.m4a` — AAC mono 32k, chuyển từ MP3 của VOA Learning English (giọng người thật).
- **Chính sách chất lượng (quyết định 2026-12-13):** KHÔNG dùng giọng đọc tổng hợp (TTS) cho bài chính thức. Chỉ dùng nguồn miễn phí, uy tín, được phép dùng lại.
  Đã gỡ 23 bài TTS cũ. Hiện chưa có nguồn miễn phí đủ chất lượng cho A1 và C1 (VOA không có văn bản đi kèm cho Let's Learn English; VOA gốc chỉ đến khoảng B2) nên hai mức này để trống; giáo viên có thể tự soạn bằng `teacher-listening.html` với âm thanh giáo viên có quyền dùng.
- **Bản quyền:** văn bản & âm thanh do VOA tự sản xuất thuộc phạm vi công cộng, ghi nguồn learningenglish.voanews.com (https://learningenglish.voanews.com/p/6861.html).
  KHÔNG dùng bài có nội dung AP/Reuters/AFP (bài "adapted … Associated Press", "told AFP"…). Đã rà soát 18 bài cũ: không có bài nào thuộc loại này (2026-12-13).
- Câu hỏi do English With Tom soạn (diễn đạt lại, 1 đáp án đúng, giải thích tiếng Việt). `from`/`to` (giây đoạn nghe lại) của 7 bài thêm ngày 2026-12-13 được ước lượng theo độ dài chữ, có thể lệch vài giây.
- Công cụ: `node scripts/voa-fetch.js list|get` (quét/tải bài VOA, đổi m4a, lấy văn bản) và `node scripts/voa-add.js <thư-mục> <file-câu-hỏi.js>` (thêm vào bank, xáo thứ tự đáp án).
