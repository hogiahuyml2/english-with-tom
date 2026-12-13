// Kho từ bổ sung đợt 5 (B1 – PET, thêm FCE/IELTS) — tự biên soạn cho English With Tom.
// Mỗi dòng: cấp độ | chủ đề | từ | loại từ | nghĩa tiếng Việt | câu ví dụ | dịch câu ví dụ
// Câu ví dụ PHẢI chứa nguyên từ khoá. Chỉ chèn từ chưa có (INSERT OR IGNORE). Lọc trùng bằng scripts/vocab-filter.js.
const { parseSeed } = require('./vocab-seed');
const RAW = `
PET|Cooking|boil|v|đun sôi, luộc|Boil the eggs for ten minutes.|Hãy luộc trứng trong mười phút.
PET|Cooking|fry|v|chiên, rán|My father likes to fry fish with garlic.|Bố tôi thích chiên cá với tỏi.
PET|Cooking|chop|v|thái, chặt nhỏ|Chop the onions into small pieces.|Hãy thái hành thành những miếng nhỏ.
PET|Cooking|slice|n|lát mỏng|Would you like a slice of cake?|Bạn có muốn một lát bánh không?
PET|Cooking|stir|v|khuấy|Stir the soup so that it does not burn.|Hãy khuấy súp để nó không bị cháy.
PET|Cooking|raw|adj|sống, chưa nấu|You should not eat raw meat.|Bạn không nên ăn thịt sống.
PET|Cooking|fresh|adj|tươi|Fresh bread smells wonderful.|Bánh mì tươi có mùi thơm tuyệt vời.
PET|Cooking|tasty|adj|ngon|The soup was cheap and very tasty.|Món súp vừa rẻ vừa rất ngon.
PET|Cooking|bitter|adj|đắng|This coffee is too bitter for me.|Cà phê này quá đắng với tôi.
PET|Cooking|sour|adj|chua|These lemons are very sour.|Những quả chanh này rất chua.
PET|Weather|forecast|n|dự báo thời tiết|The forecast says it will snow tomorrow.|Dự báo thời tiết nói ngày mai sẽ có tuyết.
PET|Weather|fog|n|sương mù|Thick fog caused many flight delays.|Sương mù dày gây ra nhiều chuyến bay bị hoãn.
PET|Weather|breeze|n|làn gió nhẹ|A cool breeze came from the sea.|Một làn gió mát thổi từ biển vào.
PET|Weather|damp|adj|ẩm ướt|The cellar was cold and damp.|Căn hầm vừa lạnh vừa ẩm ướt.
PET|Weather|shower|n|cơn mưa rào|We were caught in a heavy shower.|Chúng tôi bị kẹt trong một cơn mưa rào lớn.
PET|Weather|heatwave|n|đợt nắng nóng|The heatwave lasted for two weeks.|Đợt nắng nóng kéo dài hai tuần.
PET|School Life|syllabus|n|chương trình học|The syllabus includes poetry and short stories.|Chương trình học bao gồm thơ và truyện ngắn.
PET|School Life|detention|n|phạt ở lại trường|He got detention for forgetting his homework.|Cậu ấy bị phạt ở lại trường vì quên bài tập.
PET|School Life|playground|n|sân chơi|The children ran around in the playground.|Lũ trẻ chạy khắp sân chơi.
PET|School Life|break|n|giờ giải lao|We eat a snack at break.|Chúng tôi ăn nhẹ vào giờ giải lao.
PET|School Life|term|n|học kỳ|The summer term starts in April.|Học kỳ mùa hè bắt đầu vào tháng Tư.
PET|School Life|headteacher|n|hiệu trưởng|The headteacher spoke to the whole school.|Thầy hiệu trưởng đã nói chuyện với toàn trường.
PET|School Life|marks|n|điểm số|She got good marks in biology.|Cô ấy được điểm cao môn sinh học.
PET|School Life|attendance|n|sự có mặt|Attendance at the lessons is very high.|Tỷ lệ có mặt ở các buổi học rất cao.
PET|Hobbies|knit|v|đan len|My grandmother likes to knit in the evening.|Bà tôi thích đan len vào buổi tối.
PET|Hobbies|gardening|n|làm vườn|Gardening is a relaxing hobby.|Làm vườn là một thú vui thư giãn.
PET|Hobbies|fishing|n|câu cá|My uncle goes fishing every Sunday.|Chú tôi đi câu cá vào mỗi Chủ nhật.
PET|Hobbies|hiking|n|đi bộ đường dài|We went hiking in the mountains.|Chúng tôi đã đi bộ đường dài trên núi.
PET|Hobbies|skateboard|n|ván trượt|He rides his skateboard to school.|Cậu ấy đi ván trượt đến trường.
PET|Hobbies|puzzle|n|trò xếp hình, câu đố|We spent the evening doing a puzzle.|Chúng tôi dành buổi tối chơi xếp hình.
PET|Hobbies|crafts|n|đồ thủ công|She sells her crafts at the weekend market.|Cô ấy bán đồ thủ công ở chợ cuối tuần.
PET|Hobbies|board game|n|trò chơi bàn cờ|We played a board game after dinner.|Chúng tôi chơi một trò chơi bàn cờ sau bữa tối.
PET|Phrasal Verbs|give up|v phr|từ bỏ|Don't give up. You are nearly there.|Đừng bỏ cuộc. Bạn gần tới nơi rồi.
PET|Phrasal Verbs|turn off|v phr|tắt|Please turn off the lights when you leave.|Hãy tắt đèn khi bạn rời đi.
PET|Phrasal Verbs|find out|v phr|tìm ra, biết được|I want to find out what happened.|Tôi muốn biết chuyện gì đã xảy ra.
PET|Phrasal Verbs|set off|v phr|khởi hành|We set off early to avoid the traffic.|Chúng tôi khởi hành sớm để tránh kẹt xe.
PET|Phrasal Verbs|put on|v phr|mặc vào, bật lên|Put on your coat. It is cold outside.|Hãy mặc áo khoác vào. Ngoài trời lạnh.
PET|Phrasal Verbs|take off|v phr|cất cánh, cởi ra|The plane will take off in ten minutes.|Máy bay sẽ cất cánh trong mười phút nữa.
PET|Phrasal Verbs|get on with|v phr|hoà thuận với|I get on with all my classmates.|Tôi hoà thuận với tất cả bạn cùng lớp.
PET|Phrasal Verbs|carry on|v phr|tiếp tục|Please carry on with your work.|Xin hãy tiếp tục công việc của bạn.
PET|Phrasal Verbs|work out|v phr|tìm ra, giải ra|I cannot work out the answer to this question.|Tôi không giải ra được đáp án của câu này.
PET|People|stranger|n|người lạ|Never open the door to a stranger.|Đừng bao giờ mở cửa cho người lạ.
PET|People|teenager|n|thiếu niên|Many teenagers spend hours on their phones.|Nhiều thiếu niên dành hàng giờ cho điện thoại.
PET|People|adult|n|người lớn|Children must go with an adult.|Trẻ em phải đi cùng người lớn.
PET|People|elderly|adj|cao tuổi|The elderly lady crossed the road slowly.|Bà cụ cao tuổi băng qua đường chậm rãi.
PET|People|twin|n|người sinh đôi|She has a twin sister.|Cô ấy có một chị gái sinh đôi.
PET|People|spokesperson|n|người phát ngôn|The spokesperson answered questions from reporters.|Người phát ngôn đã trả lời câu hỏi của các phóng viên.
FCE|Phrasal Verbs|put up with|v phr|chịu đựng|I cannot put up with this noise any longer.|Tôi không thể chịu đựng tiếng ồn này thêm nữa.
FCE|Phrasal Verbs|sort out|v phr|giải quyết|We need to sort out this problem quickly.|Chúng ta cần giải quyết vấn đề này nhanh chóng.
FCE|Phrasal Verbs|catch up with|v phr|bắt kịp|I have to catch up with my homework.|Tôi phải bắt kịp bài tập về nhà.
FCE|Collocations|take advantage of|v phr|tận dụng|Take advantage of the good weather and go out.|Hãy tận dụng thời tiết đẹp và ra ngoài.
FCE|Collocations|keep in touch|v phr|giữ liên lạc|We promised to keep in touch after school.|Chúng tôi hứa giữ liên lạc sau khi ra trường.
FCE|Personality|sociable|adj|hoà đồng|Sociable people make friends easily.|Người hoà đồng dễ kết bạn.
FCE|Personality|arrogant|adj|kiêu ngạo|His arrogant attitude annoyed everyone.|Thái độ kiêu ngạo của anh ta làm mọi người khó chịu.
FCE|Personality|modest|adj|khiêm tốn|The winner was modest about her success.|Người chiến thắng khiêm tốn về thành công của mình.
FCE|Personality|impatient|adj|thiếu kiên nhẫn|The impatient customers started to complain.|Những khách hàng thiếu kiên nhẫn bắt đầu phàn nàn.
FCE|Personality|thoughtful|adj|chu đáo|It was thoughtful of you to bring flowers.|Bạn mang hoa đến thật chu đáo.
FCE|Personality|broad-minded|adj|có tư tưởng cởi mở|My parents are broad-minded about my choices.|Bố mẹ tôi cởi mở với những lựa chọn của tôi.
FCE|Personality|ambitious|adj|đầy tham vọng|The ambitious young manager worked late every night.|Người quản lý trẻ đầy tham vọng làm việc muộn mỗi đêm.
IELTS|Academic Verbs|allocate|v|phân bổ|The council allocated more money to schools.|Hội đồng đã phân bổ thêm tiền cho các trường học.
IELTS|Academic Verbs|restrict|v|hạn chế|The law restricts the use of plastic bags.|Luật hạn chế việc dùng túi nhựa.
IELTS|Academic Verbs|reinforce|v|củng cố|Regular practice reinforces what you have learned.|Luyện tập đều đặn củng cố những gì bạn đã học.
IELTS|Academic Verbs|exploit|v|khai thác, lợi dụng|Some companies exploit cheap labour overseas.|Một số công ty lợi dụng lao động giá rẻ ở nước ngoài.
IELTS|Academic Verbs|diminish|v|giảm bớt|The importance of letters has diminished with email.|Tầm quan trọng của thư tay đã giảm bớt vì email.
IELTS|Academic Verbs|advocate|v|ủng hộ|Many experts advocate a shorter working week.|Nhiều chuyên gia ủng hộ tuần làm việc ngắn hơn.
IELTS|Academic Verbs|mitigate|v|giảm nhẹ|Trees can mitigate the effects of heat in cities.|Cây xanh có thể giảm nhẹ tác động của nắng nóng ở thành phố.
IELTS|Academic Nouns|infrastructure|n|cơ sở hạ tầng|Poor infrastructure slows economic growth.|Cơ sở hạ tầng kém làm chậm tăng trưởng kinh tế.
IELTS|Academic Nouns|initiative|n|sáng kiến|The school launched an initiative to reduce waste.|Nhà trường đưa ra một sáng kiến giảm rác thải.
IELTS|Academic Nouns|disparity|n|sự chênh lệch|There is a disparity in wages between regions.|Có sự chênh lệch về tiền lương giữa các vùng.
IELTS|Academic Nouns|scarcity|n|sự khan hiếm|The scarcity of clean water affects millions.|Sự khan hiếm nước sạch ảnh hưởng đến hàng triệu người.
IELTS|Academic Nouns|prosperity|n|sự thịnh vượng|Trade brought prosperity to the port city.|Thương mại mang lại sự thịnh vượng cho thành phố cảng.
IELTS|Academic Nouns|workload|n|khối lượng công việc|Teachers complain about their heavy workload.|Giáo viên phàn nàn về khối lượng công việc nặng nề.
IELTS|Academic Nouns|outcome|n|kết quả|The outcome of the experiment surprised everyone.|Kết quả của thí nghiệm khiến mọi người ngạc nhiên.
IELTS|Academic Nouns|constraint|n|ràng buộc, hạn chế|Time is the biggest constraint on this project.|Thời gian là hạn chế lớn nhất của dự án này.
PET|Phrasal Verbs|look after|v phr|chăm sóc|I have to look after my little brother after school.|Tôi phải chăm sóc em trai sau giờ học.
PET|Phrasal Verbs|run out of|v phr|hết sạch|Hurry up, or we will run out of time.|Nhanh lên, không thì chúng ta sẽ hết thời gian.
PET|Phrasal Verbs|look forward to|v phr|mong chờ|I look forward to seeing you next week.|Tôi mong được gặp bạn vào tuần sau.
FCE|Phrasal Verbs|come up with|v phr|nghĩ ra|Can you come up with a better idea?|Bạn có nghĩ ra ý tưởng nào hay hơn không?
FCE|Phrasal Verbs|turn down|v phr|từ chối, vặn nhỏ|I had to turn down the invitation.|Tôi đã phải từ chối lời mời.
FCE|Phrasal Verbs|bring up|v phr|nuôi dạy|It is not easy to bring up three children.|Nuôi dạy ba đứa con không hề dễ.
FCE|Phrasal Verbs|take up|v phr|bắt đầu (một sở thích)|I want to take up the guitar this year.|Năm nay tôi muốn bắt đầu học guitar.
FCE|Phrasal Verbs|call off|v phr|huỷ bỏ|They had to call off the picnic because of rain.|Họ phải huỷ buổi dã ngoại vì trời mưa.
FCE|Collocations|make progress|v phr|tiến bộ|You will make progress if you practise every day.|Bạn sẽ tiến bộ nếu luyện tập mỗi ngày.
FCE|Collocations|reach a decision|v phr|đi đến quyết định|It took a long time to reach a decision.|Phải mất nhiều thời gian mới đi đến được quyết định.
FCE|Collocations|make an effort|v phr|nỗ lực|Please make an effort to arrive on time.|Xin hãy cố gắng đến đúng giờ.
`;
const SEED5 = parseSeed(RAW);
module.exports = { SEED5 };
