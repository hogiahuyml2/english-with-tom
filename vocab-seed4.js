// Kho từ bổ sung đợt 4 (mở rộng chủ đề cho KET/PET/FCE/IELTS) — tự biên soạn cho English With Tom, không sao chép danh sách từ của tổ chức nào.
// Mỗi dòng: cấp độ | chủ đề | từ | loại từ | nghĩa tiếng Việt | câu ví dụ | dịch câu ví dụ
// Câu ví dụ PHẢI chứa nguyên từ khoá (để game điền từ tạo được chỗ trống). Chỉ chèn từ chưa có (INSERT OR IGNORE).
const { parseSeed } = require('./vocab-seed');
const RAW = `
KET|Clothes|jacket|n|áo khoác|I put on my jacket because it was cold.|Tôi mặc áo khoác vào vì trời lạnh.
KET|Clothes|trousers|n|quần dài|These trousers are too long for me.|Chiếc quần dài này quá dài với tôi.
KET|Clothes|dress|n|váy liền|She wore a red dress to the party.|Cô ấy mặc một chiếc váy đỏ đến bữa tiệc.
KET|Clothes|shoes|n|giày|I need new shoes for school.|Tôi cần giày mới để đi học.
KET|Clothes|scarf|n|khăn quàng|My grandmother made this warm scarf.|Bà tôi đã làm chiếc khăn quàng ấm này.
KET|Clothes|uniform|n|đồng phục|Students wear a blue uniform at our school.|Học sinh mặc đồng phục màu xanh ở trường chúng tôi.
KET|Clothes|wear|v|mặc, đội, đeo|What are you going to wear tonight?|Tối nay bạn định mặc gì?
KET|Clothes|pocket|n|túi áo, túi quần|He put the key in his pocket.|Anh ấy bỏ chìa khoá vào túi.
KET|Body|arm|n|cánh tay|She broke her arm when she fell.|Cô ấy bị gãy tay khi ngã.
KET|Body|leg|n|chân|My legs are tired after the long walk.|Chân tôi mỏi sau chuyến đi bộ dài.
KET|Body|finger|n|ngón tay|He cut his finger with a knife.|Anh ấy bị dao cứa vào ngón tay.
KET|Body|stomach|n|bụng, dạ dày|I have a pain in my stomach.|Tôi bị đau bụng.
KET|Body|throat|n|cổ họng|I have a sore throat and I cannot talk.|Tôi bị đau họng và không nói được.
KET|Body|tooth|n|răng|The dentist looked at my tooth.|Nha sĩ đã xem cái răng của tôi.
KET|Body|hair|n|tóc|She has long black hair.|Cô ấy có mái tóc đen dài.
KET|Body|face|n|khuôn mặt|Wash your face before breakfast.|Hãy rửa mặt trước khi ăn sáng.
KET|House & Home|kitchen|n|nhà bếp|My father is cooking in the kitchen.|Bố tôi đang nấu ăn trong bếp.
KET|House & Home|bedroom|n|phòng ngủ|I share a bedroom with my sister.|Tôi ở chung phòng ngủ với chị gái.
KET|House & Home|bathroom|n|phòng tắm|The bathroom is next to my room.|Phòng tắm ở cạnh phòng tôi.
KET|House & Home|sofa|n|ghế sô-pha|The cat is sleeping on the sofa.|Con mèo đang ngủ trên ghế sô-pha.
KET|House & Home|garden|n|vườn|We have lunch in the garden in summer.|Chúng tôi ăn trưa ngoài vườn vào mùa hè.
KET|House & Home|furniture|n|đồ nội thất|They bought some new furniture for the living room.|Họ đã mua đồ nội thất mới cho phòng khách.
KET|House & Home|stairs|n|cầu thang|Our flat is at the top of the stairs.|Căn hộ của chúng tôi ở cuối cầu thang.
KET|House & Home|window|n|cửa sổ|Please open the window. It is hot.|Làm ơn mở cửa sổ. Trời nóng.
KET|House & Home|lamp|n|đèn bàn|I turned off the lamp and went to sleep.|Tôi tắt đèn bàn rồi đi ngủ.
KET|House & Home|flat|n|căn hộ|They live in a small flat near the park.|Họ sống trong một căn hộ nhỏ gần công viên.
KET|Animals|rabbit|n|con thỏ|The rabbit ate all the carrots.|Con thỏ đã ăn hết những củ cà rốt.
KET|Animals|bird|n|con chim|A small bird is singing in the tree.|Một chú chim nhỏ đang hót trên cây.
KET|Animals|horse|n|con ngựa|She learned to ride a horse last summer.|Cô ấy học cưỡi ngựa vào mùa hè năm ngoái.
KET|Animals|fish|n|con cá|We have two fish in a big bowl.|Chúng tôi có hai con cá trong một cái bể lớn.
KET|Animals|monkey|n|con khỉ|The monkey took the banana from my hand.|Con khỉ giật quả chuối khỏi tay tôi.
KET|Animals|farm|n|nông trại|My uncle has a farm with many cows.|Chú tôi có một nông trại với nhiều con bò.
KET|Transport|bus stop|n|trạm xe buýt|I wait at the bus stop every morning.|Mỗi sáng tôi đứng chờ ở trạm xe buýt.
KET|Transport|taxi|n|xe taxi|We took a taxi to the station.|Chúng tôi đi taxi đến nhà ga.
KET|Transport|train|n|tàu hoả|The train to London leaves at nine.|Chuyến tàu đi London khởi hành lúc chín giờ.
KET|Transport|bicycle|n|xe đạp|He goes to work by bicycle.|Anh ấy đi làm bằng xe đạp.
KET|Transport|drive|v|lái xe|My mother drives me to school.|Mẹ tôi lái xe đưa tôi đến trường.
KET|Transport|ride|v|cưỡi, đi (xe đạp, xe máy)|Can you ride a motorbike?|Bạn có biết đi xe máy không?
KET|Transport|station|n|nhà ga, trạm|The station is five minutes from here.|Nhà ga cách đây năm phút.
KET|Directions|turn left|v phr|rẽ trái|Turn left at the traffic lights.|Rẽ trái ở chỗ đèn giao thông.
KET|Directions|straight|adv|thẳng|Go straight and you will see the bank.|Đi thẳng và bạn sẽ thấy ngân hàng.
KET|Directions|corner|n|góc đường|The shop is on the corner of the street.|Cửa hàng ở góc phố.
KET|Directions|opposite|prep|đối diện|The cinema is opposite the post office.|Rạp chiếu phim ở đối diện bưu điện.
KET|Directions|near|prep|gần|Is there a bank near here?|Gần đây có ngân hàng không?
KET|Directions|between|prep|ở giữa|The café is between the bank and the school.|Quán cà phê nằm giữa ngân hàng và trường học.
KET|Directions|crossroads|n|ngã tư|Turn right at the crossroads.|Rẽ phải ở ngã tư.
KET|Time & Dates|calendar|n|lịch|I wrote the party date on the calendar.|Tôi đã ghi ngày tiệc lên cuốn lịch.
KET|Time & Dates|birthday|n|sinh nhật|My birthday is in March.|Sinh nhật tôi vào tháng Ba.
KET|Time & Dates|yesterday|adv|hôm qua|I saw him yesterday.|Hôm qua tôi đã gặp anh ấy.
KET|Time & Dates|tomorrow|adv|ngày mai|We have an English test tomorrow.|Ngày mai chúng tôi có bài kiểm tra tiếng Anh.
KET|Time & Dates|midnight|n|nửa đêm|The film finished at midnight.|Bộ phim kết thúc lúc nửa đêm.
KET|Time & Dates|early|adv|sớm|I get up early on school days.|Tôi dậy sớm vào những ngày đi học.
KET|Time & Dates|late|adj|muộn, trễ|Sorry, I am late for the lesson.|Xin lỗi, em đến lớp trễ.
KET|Jobs|nurse|n|y tá|My aunt is a nurse at the hospital.|Dì tôi là y tá ở bệnh viện.
KET|Jobs|farmer|n|nông dân|The farmer gets up at five o'clock.|Người nông dân dậy lúc năm giờ.
KET|Jobs|driver|n|tài xế|The bus driver was very kind.|Bác tài xế xe buýt rất tử tế.
KET|Jobs|chef|n|đầu bếp|The chef made a delicious cake.|Đầu bếp đã làm một chiếc bánh rất ngon.
KET|Jobs|policeman|n|cảnh sát|The policeman helped us find the road.|Chú cảnh sát đã giúp chúng tôi tìm đường.
KET|Jobs|engineer|n|kỹ sư|He wants to be an engineer.|Cậu ấy muốn trở thành kỹ sư.
KET|Jobs|artist|n|hoạ sĩ, nghệ sĩ|The artist painted a picture of the sea.|Hoạ sĩ đã vẽ một bức tranh về biển.
KET|Hobbies|painting|n|hội hoạ, bức tranh|Painting is my favourite hobby.|Vẽ tranh là sở thích yêu thích của tôi.
KET|Hobbies|reading|n|việc đọc sách|Reading before bed helps me relax.|Đọc sách trước khi ngủ giúp tôi thư giãn.
KET|Hobbies|collect|v|sưu tầm|He likes to collect old coins.|Cậu ấy thích sưu tầm tiền xu cũ.
KET|Hobbies|photograph|n|bức ảnh|I took a photograph of the mountain.|Tôi đã chụp một bức ảnh ngọn núi.
KET|Hobbies|chess|n|cờ vua|My grandfather taught me to play chess.|Ông tôi đã dạy tôi chơi cờ vua.
KET|Hobbies|sing|v|hát|She likes to sing in the shower.|Cô ấy thích hát trong lúc tắm.
KET|Feelings|happy|adj|vui, hạnh phúc|I am happy because it is my birthday.|Tôi vui vì hôm nay là sinh nhật tôi.
KET|Feelings|angry|adj|tức giận|Dad was angry because we were late.|Bố tức giận vì chúng tôi về muộn.
KET|Feelings|tired|adj|mệt|I am too tired to do my homework.|Tôi quá mệt để làm bài tập.
KET|Feelings|afraid|adj|sợ|Many children are afraid of the dark.|Nhiều đứa trẻ sợ bóng tối.
KET|Feelings|surprised|adj|ngạc nhiên|I was surprised to see her at the party.|Tôi ngạc nhiên khi thấy cô ấy ở bữa tiệc.
KET|Feelings|worried|adj|lo lắng|My mother is worried about my exam.|Mẹ tôi lo lắng về kỳ thi của tôi.
KET|Communication|phone|v|gọi điện|I will phone you when I arrive.|Tôi sẽ gọi điện cho bạn khi tôi đến nơi.
KET|Communication|message|n|tin nhắn|I sent her a message this morning.|Sáng nay tôi đã gửi cho cô ấy một tin nhắn.
KET|Communication|email|n|thư điện tử|Please send me an email tomorrow.|Ngày mai hãy gửi cho tôi một email nhé.
KET|Communication|answer|v|trả lời|Can you answer my question, please?|Bạn trả lời câu hỏi của tôi được không?
KET|Communication|tell|v|nói cho biết|Tell me your phone number.|Hãy cho tôi biết số điện thoại của bạn.
KET|Communication|ask|v|hỏi|Why did you ask him that question?|Sao bạn hỏi anh ấy câu đó?
KET|School Things|pencil|n|bút chì|Can I borrow your pencil?|Tôi mượn bút chì của bạn được không?
KET|School Things|rubber|n|cục tẩy|I need a rubber to correct my mistake.|Tôi cần cục tẩy để sửa lỗi.
KET|School Things|ruler|n|thước kẻ|Draw a line with a ruler.|Hãy kẻ một đường bằng thước.
KET|School Things|notebook|n|vở ghi chép|Write the new words in your notebook.|Hãy ghi từ mới vào vở của bạn.
KET|School Things|blackboard|n|bảng đen|The teacher wrote a word on the blackboard.|Cô giáo viết một từ lên bảng đen.
KET|School Things|bag|n|cặp, túi|My school bag is very heavy today.|Hôm nay cặp sách của tôi rất nặng.
KET|Describing|tall|adj|cao|My brother is taller than my father.|Anh trai tôi cao hơn bố tôi.
KET|Describing|short|adj|thấp, ngắn|She has short brown hair.|Cô ấy có mái tóc nâu ngắn.
KET|Describing|young|adj|trẻ|The young teacher is very popular.|Cô giáo trẻ rất được yêu thích.
KET|Describing|kind|adj|tốt bụng|The old man was very kind to us.|Ông cụ rất tốt bụng với chúng tôi.
KET|Describing|clever|adj|thông minh|She is a clever girl who loves maths.|Cô bé thông minh và yêu môn toán.
KET|Describing|funny|adj|hài hước|My uncle tells very funny stories.|Chú tôi kể những câu chuyện rất hài hước.
KET|Describing|quiet|adj|yên tĩnh, ít nói|The library is a quiet place.|Thư viện là nơi yên tĩnh.
KET|Describing|noisy|adj|ồn ào|The classroom is noisy at lunchtime.|Lớp học ồn ào vào giờ ăn trưa.
KET|Everyday Verbs|carry|v|mang, xách|Can you carry this bag for me?|Bạn xách giúp tôi cái túi này được không?
KET|Everyday Verbs|open|v|mở|Please open your books at page ten.|Hãy mở sách ra trang mười.
KET|Everyday Verbs|close|v|đóng|Close the door when you leave.|Hãy đóng cửa khi bạn đi.
KET|Everyday Verbs|wash|v|rửa, giặt|I wash my hands before dinner.|Tôi rửa tay trước bữa tối.
KET|Everyday Verbs|visit|v|thăm|We visit our grandparents every Sunday.|Chủ nhật nào chúng tôi cũng thăm ông bà.
KET|Everyday Verbs|meet|v|gặp|Let's meet outside the cinema at six.|Chúng ta hãy gặp nhau trước rạp chiếu phim lúc sáu giờ.
KET|Everyday Verbs|buy|v|mua|I want to buy a present for my mother.|Tôi muốn mua quà cho mẹ.
KET|Everyday Verbs|wait|v|chờ|Please wait here for a moment.|Xin hãy chờ ở đây một lát.
KET|Everyday Verbs|find|v|tìm thấy|I cannot find my keys anywhere.|Tôi không tìm thấy chìa khoá ở đâu cả.
KET|Everyday Verbs|forget|v|quên|Don't forget your homework tomorrow.|Đừng quên bài tập về nhà vào ngày mai.
KET|Everyday Verbs|remember|v|nhớ|Do you remember her name?|Bạn có nhớ tên cô ấy không?
KET|Everyday Verbs|use|v|sử dụng|You can use my phone to call her.|Bạn có thể dùng điện thoại của tôi để gọi cho cô ấy.
KET|Food & Drink|butter|n|bơ|Do you want butter on your bread?|Bạn có muốn bơ trên bánh mì không?
KET|Food & Drink|cheese|n|phô mai|I like cheese on my pizza.|Tôi thích phô mai trên bánh pizza.
KET|Food & Drink|biscuit|n|bánh quy|She ate a biscuit with her tea.|Cô ấy ăn một chiếc bánh quy với trà.
KET|Food & Drink|juice|n|nước ép|Would you like a glass of orange juice?|Bạn có muốn một cốc nước cam ép không?
KET|Food & Drink|salad|n|món rau trộn|We had a salad with our fish.|Chúng tôi ăn salad với cá.
PET|Communication|argument|n|cuộc tranh cãi|They had an argument about money.|Họ đã tranh cãi về tiền bạc.
PET|Communication|opinion|n|ý kiến|In my opinion, the film was too long.|Theo ý kiến của tôi, bộ phim quá dài.
PET|Communication|explain|v|giải thích|Can you explain how this machine works?|Bạn giải thích giúp cái máy này hoạt động thế nào được không?
PET|Communication|suggest|v|đề nghị, gợi ý|I suggest we leave before it rains.|Tôi đề nghị chúng ta đi trước khi trời mưa.
PET|Communication|complain|v|phàn nàn|He complained about the noise in the hotel.|Anh ấy phàn nàn về tiếng ồn trong khách sạn.
PET|Communication|advice|n|lời khuyên|My teacher gave me some good advice.|Cô giáo đã cho tôi vài lời khuyên hay.
PET|Communication|agree|v|đồng ý|I agree with you about the film.|Tôi đồng ý với bạn về bộ phim.
PET|Communication|mention|v|đề cập|She did not mention the problem to anyone.|Cô ấy không đề cập vấn đề đó với ai.
PET|Housing|rent|v|thuê|They rent a small flat in the city.|Họ thuê một căn hộ nhỏ trong thành phố.
PET|Housing|landlord|n|chủ nhà cho thuê|The landlord wants to raise the rent.|Chủ nhà muốn tăng tiền thuê.
PET|Housing|neighbourhood|n|khu phố|It is a quiet and friendly neighbourhood.|Đó là một khu phố yên tĩnh và thân thiện.
PET|Housing|balcony|n|ban công|We had breakfast on the balcony.|Chúng tôi ăn sáng trên ban công.
PET|Housing|decorate|v|trang trí|We decorated the room with flowers.|Chúng tôi trang trí căn phòng bằng hoa.
PET|Housing|repair|v|sửa chữa|He is repairing the bathroom door.|Anh ấy đang sửa cánh cửa phòng tắm.
PET|Housing|suburb|n|vùng ngoại ô|They live in a suburb of the city.|Họ sống ở vùng ngoại ô của thành phố.
PET|Housing|apartment|n|căn hộ|Their apartment has two bedrooms.|Căn hộ của họ có hai phòng ngủ.
PET|Money|savings|n|tiền tiết kiệm|She spent all her savings on a trip.|Cô ấy tiêu hết tiền tiết kiệm cho một chuyến đi.
PET|Money|lend|v|cho vay, cho mượn|Could you lend me your umbrella?|Bạn cho tôi mượn ô được không?
PET|Money|owe|v|nợ|I owe my brother twenty pounds.|Tôi nợ anh trai hai mươi bảng.
PET|Money|bank account|n|tài khoản ngân hàng|I opened a bank account last week.|Tuần trước tôi đã mở một tài khoản ngân hàng.
PET|Media|newspaper|n|báo|My grandfather reads the newspaper every morning.|Ông tôi đọc báo mỗi sáng.
PET|Media|magazine|n|tạp chí|She bought a fashion magazine at the station.|Cô ấy mua một cuốn tạp chí thời trang ở nhà ga.
PET|Media|channel|n|kênh truyền hình|Which channel is the football match on?|Trận bóng đá chiếu trên kênh nào?
PET|Media|article|n|bài báo|I read an interesting article about space.|Tôi đã đọc một bài báo thú vị về không gian.
PET|Media|review|n|bài đánh giá|The review said the film was excellent.|Bài đánh giá nói rằng bộ phim rất xuất sắc.
PET|Media|series|n|loạt phim|We watched a new series on TV.|Chúng tôi xem một loạt phim mới trên TV.
PET|Safety|crime|n|tội phạm|Crime in the city has fallen this year.|Tội phạm trong thành phố đã giảm năm nay.
PET|Safety|thief|n|kẻ trộm|The thief ran away with her bag.|Tên trộm chạy mất cùng chiếc túi của cô ấy.
PET|Safety|dangerous|adj|nguy hiểm|It is dangerous to swim in this river.|Bơi ở con sông này rất nguy hiểm.
PET|Safety|emergency|n|tình huống khẩn cấp|Call this number in an emergency.|Hãy gọi số này trong trường hợp khẩn cấp.
PET|Safety|warn|v|cảnh báo|The sign warns drivers about the ice.|Biển báo cảnh báo tài xế về băng trơn.
PET|Safety|rescue|v|cứu hộ|The firefighters rescued two children from the house.|Lính cứu hoả đã cứu hai đứa trẻ khỏi ngôi nhà.
PET|Safety|steal|v|ăn cắp|Thieves often try to steal bicycles outside shops.|Kẻ trộm thường tìm cách lấy trộm xe đạp trước cửa hàng.
PET|Safety|seat belt|n|dây an toàn|Always wear a seat belt in the car.|Luôn thắt dây an toàn khi ngồi trong xe.
PET|Describing People|confident|adj|tự tin|She felt confident before the speaking test.|Cô ấy cảm thấy tự tin trước bài thi nói.
PET|Describing People|shy|adj|nhút nhát|He is shy and does not talk much in class.|Cậu ấy nhút nhát và ít nói trong lớp.
PET|Describing People|lazy|adj|lười|My cat is lazy and sleeps all day.|Con mèo của tôi lười và ngủ cả ngày.
PET|Describing People|honest|adj|trung thực|An honest person always tells the truth.|Một người trung thực luôn nói sự thật.
PET|Describing People|stubborn|adj|cứng đầu|My brother is too stubborn to say sorry.|Em trai tôi quá cứng đầu để nói lời xin lỗi.
PET|Describing People|cheerful|adj|vui vẻ|The cheerful waiter smiled at everyone.|Anh phục vụ vui vẻ mỉm cười với mọi người.
PET|Describing People|ambitious|adj|đầy tham vọng|She is ambitious and wants to become a doctor.|Cô ấy đầy tham vọng và muốn trở thành bác sĩ.
PET|Events|ceremony|n|buổi lễ|The graduation ceremony was held in the main hall.|Lễ tốt nghiệp được tổ chức ở hội trường chính.
PET|Events|invitation|n|lời mời, thiệp mời|I got an invitation to her wedding.|Tôi nhận được thiệp mời đám cưới của cô ấy.
PET|Events|anniversary|n|ngày kỷ niệm|They celebrated their wedding anniversary in Paris.|Họ đã kỷ niệm ngày cưới ở Paris.
PET|Events|decoration|n|đồ trang trí|The decorations on the tree were beautiful.|Những đồ trang trí trên cây thật đẹp.
PET|Events|guest|n|khách mời|Each guest brought a small present.|Mỗi vị khách mang theo một món quà nhỏ.
PET|Events|schedule|n|lịch trình|The schedule for the trip is on the wall.|Lịch trình của chuyến đi dán trên tường.
PET|Events|organise|v|tổ chức|Our class will organise a party for the teacher.|Lớp chúng tôi sẽ tổ chức một bữa tiệc cho cô giáo.
PET|Verbs|manage|v|xoay xở, quản lý|She managed to finish the test on time.|Cô ấy xoay xở hoàn thành bài kiểm tra đúng giờ.
PET|Verbs|prefer|v|thích hơn|I prefer tea to coffee.|Tôi thích trà hơn cà phê.
PET|Verbs|decide|v|quyết định|We decided to take the early train.|Chúng tôi quyết định đi chuyến tàu sớm.
PET|Verbs|choose|v|chọn|You can choose any book from this shelf.|Bạn có thể chọn bất kỳ cuốn sách nào trên kệ này.
PET|Verbs|notice|v|nhận ra|I noticed that he was wearing a new watch.|Tôi nhận ra anh ấy đeo một chiếc đồng hồ mới.
PET|Verbs|realise|v|nhận ra, hiểu ra|I suddenly realised I had left my wallet at home.|Tôi chợt nhận ra mình để quên ví ở nhà.
FCE|Society|prejudice|n|định kiến|Prejudice against older workers is still common.|Định kiến với người lao động lớn tuổi vẫn còn phổ biến.
FCE|Society|charity|n|tổ chức từ thiện|She works for a charity that helps homeless people.|Cô ấy làm việc cho một tổ chức từ thiện giúp người vô gia cư.
FCE|Society|volunteer|n|tình nguyện viên|The festival needs volunteers to help at weekends.|Lễ hội cần tình nguyện viên giúp đỡ vào cuối tuần.
FCE|Society|citizen|n|công dân|Every citizen has the right to vote.|Mọi công dân đều có quyền bầu cử.
FCE|Society|lifestyle|n|lối sống|A healthy lifestyle includes sleep and exercise.|Lối sống lành mạnh bao gồm ngủ đủ và tập thể dục.
FCE|Society|opportunity|n|cơ hội|Studying abroad is a great opportunity.|Du học là một cơ hội tuyệt vời.
FCE|Society|duty|n|nghĩa vụ|It is our duty to help people in danger.|Giúp người gặp nguy hiểm là nghĩa vụ của chúng ta.
FCE|Psychology|anxious|adj|lo âu|He felt anxious before the interview.|Anh ấy cảm thấy lo âu trước buổi phỏng vấn.
FCE|Psychology|motivation|n|động lực|Lack of motivation made her give up.|Thiếu động lực khiến cô ấy bỏ cuộc.
FCE|Psychology|confidence|n|sự tự tin|Practice will give you more confidence.|Luyện tập sẽ giúp bạn tự tin hơn.
FCE|Psychology|concentrate|v|tập trung|I cannot concentrate when the radio is on.|Tôi không thể tập trung khi đài đang bật.
FCE|Psychology|determined|adj|quyết tâm|She was determined to win the competition.|Cô ấy quyết tâm giành chiến thắng trong cuộc thi.
FCE|Psychology|reluctant|adj|miễn cưỡng|He was reluctant to talk about his past.|Anh ấy miễn cưỡng nói về quá khứ của mình.
FCE|Psychology|curious|adj|tò mò|The children were curious about the old box.|Lũ trẻ tò mò về chiếc hộp cũ.
FCE|Psychology|overwhelmed|adj|choáng ngợp|I felt overwhelmed by all the homework.|Tôi cảm thấy choáng ngợp trước đống bài tập.
FCE|Law & Order|fine|n|tiền phạt|He had to pay a fine for parking there.|Anh ấy phải trả tiền phạt vì đỗ xe ở đó.
FCE|Law & Order|witness|n|nhân chứng|The witness described the man to the police.|Nhân chứng đã mô tả người đàn ông cho cảnh sát.
FCE|Law & Order|arrest|v|bắt giữ|The police arrested two men at the airport.|Cảnh sát đã bắt giữ hai người đàn ông ở sân bay.
FCE|Law & Order|punish|v|trừng phạt|Teachers should not punish pupils unfairly.|Giáo viên không nên trừng phạt học sinh một cách bất công.
FCE|Law & Order|illegal|adj|bất hợp pháp|It is illegal to drive without a licence.|Lái xe không có bằng là bất hợp pháp.
FCE|Law & Order|rule|n|quy tắc|Breaking the rules can lead to a fine.|Vi phạm quy tắc có thể dẫn đến bị phạt.
FCE|Law & Order|trial|n|phiên toà|The trial lasted for three weeks.|Phiên toà kéo dài ba tuần.
FCE|Money & Finance|invest|v|đầu tư|They invested their savings in a small business.|Họ đã đầu tư tiền tiết kiệm vào một doanh nghiệp nhỏ.
FCE|Money & Finance|mortgage|n|khoản vay thế chấp|They are paying off a mortgage on the house.|Họ đang trả khoản vay thế chấp mua nhà.
FCE|Money & Finance|debt|n|khoản nợ|Many students leave university with large debts.|Nhiều sinh viên ra trường với những khoản nợ lớn.
FCE|Money & Finance|wage|n|tiền lương theo giờ|The minimum wage has risen this year.|Mức lương tối thiểu đã tăng năm nay.
FCE|Money & Finance|expense|n|chi phí|Food is our biggest monthly expense.|Đồ ăn là khoản chi lớn nhất hằng tháng của chúng tôi.
FCE|Money & Finance|credit card|n|thẻ tín dụng|I paid for the tickets by credit card.|Tôi đã trả tiền vé bằng thẻ tín dụng.
FCE|Work & Jobs|permanent|adj|dài hạn, cố định|She finally got a permanent contract.|Cuối cùng cô ấy cũng có hợp đồng dài hạn.
FCE|Work & Jobs|part-time|adj|bán thời gian|He has a part-time job at a bookshop.|Cậu ấy có công việc bán thời gian ở một hiệu sách.
FCE|Work & Jobs|overtime|n|giờ làm thêm|Nurses often work overtime during the winter.|Các y tá thường làm thêm giờ vào mùa đông.
FCE|Work & Jobs|retire|v|nghỉ hưu|My father will retire next year.|Bố tôi sẽ nghỉ hưu vào năm sau.
FCE|Work & Jobs|candidate|n|ứng viên|There were ten candidates for the position.|Có mười ứng viên cho vị trí này.
FCE|Work & Jobs|skill|n|kỹ năng|Good communication is an important skill.|Giao tiếp tốt là một kỹ năng quan trọng.
FCE|Science & Tech|breakthrough|n|bước đột phá|Scientists announced a breakthrough in cancer research.|Các nhà khoa học công bố một bước đột phá trong nghiên cứu ung thư.
FCE|Science & Tech|upgrade|v|nâng cấp|I need to upgrade my laptop soon.|Tôi cần sớm nâng cấp máy tính xách tay.
FCE|Science & Tech|virtual|adj|ảo|We had a virtual meeting instead of travelling.|Chúng tôi họp trực tuyến thay vì đi lại.
FCE|Science & Tech|solution|n|giải pháp|The engineers found a simple solution.|Các kỹ sư đã tìm ra một giải pháp đơn giản.
FCE|Science & Tech|prototype|n|mẫu thử|The company showed a prototype of the new car.|Công ty đã trình làng mẫu thử của chiếc xe mới.
FCE|Health|recovery|n|sự hồi phục|Her recovery after the operation was quick.|Sự hồi phục của cô ấy sau ca mổ rất nhanh.
FCE|Health|balanced|adj|cân bằng|A balanced diet includes fruit and vegetables.|Chế độ ăn cân bằng bao gồm trái cây và rau.
FCE|Health|addiction|n|chứng nghiện|Phone addiction is a growing problem among teenagers.|Nghiện điện thoại là vấn đề ngày càng lớn ở thanh thiếu niên.
FCE|Health|therapy|n|liệu pháp|She went to therapy to deal with her stress.|Cô ấy đi trị liệu để đối phó với căng thẳng.
FCE|Health|vaccinate|v|tiêm chủng|All the children were vaccinated against measles.|Tất cả trẻ em đều được tiêm phòng sởi.
FCE|Health|dehydrated|adj|mất nước|After the race, he felt dizzy and dehydrated.|Sau cuộc đua, anh ấy thấy chóng mặt và mất nước.
FCE|Health|fitness|n|thể lực|Swimming is a good way to improve your fitness.|Bơi lội là cách tốt để cải thiện thể lực.
FCE|Travel|insurance|n|bảo hiểm|Remember to buy travel insurance before you go.|Nhớ mua bảo hiểm du lịch trước khi đi.
FCE|Travel|passenger|n|hành khách|The passengers waited for two hours at the gate.|Các hành khách đã chờ hai tiếng ở cổng.
FCE|Travel|abroad|adv|ở nước ngoài|Many students dream of studying abroad.|Nhiều sinh viên mơ ước được du học nước ngoài.
FCE|Education|essay|n|bài luận|Write a short essay about your hometown.|Hãy viết một bài luận ngắn về quê hương bạn.
FCE|Education|boarding school|n|trường nội trú|He went to a boarding school at the age of eleven.|Cậu ấy vào trường nội trú năm mười một tuổi.
FCE|Environment|species|n|loài|Many species are in danger of disappearing.|Nhiều loài đang có nguy cơ biến mất.
FCE|Environment|resource|n|tài nguyên|Water is our most valuable resource.|Nước là tài nguyên quý giá nhất của chúng ta.
FCE|Environment|shortage|n|sự thiếu hụt|The country has a shortage of fresh water.|Đất nước đang thiếu nước ngọt.
FCE|Environment|campaign|n|chiến dịch|The campaign persuaded people to use less plastic.|Chiến dịch đã thuyết phục mọi người dùng ít nhựa hơn.
FCE|Environment|threaten|v|đe doạ|Rising seas threaten many coastal villages.|Nước biển dâng đe doạ nhiều ngôi làng ven biển.
FCE|Verbs & Phrases|achieve|v|đạt được|She worked hard to achieve her goal.|Cô ấy làm việc chăm chỉ để đạt được mục tiêu.
FCE|Verbs & Phrases|encourage|v|khuyến khích|My parents always encourage me to read.|Bố mẹ luôn khuyến khích tôi đọc sách.
FCE|Verbs & Phrases|persuade|v|thuyết phục|I persuaded him to come to the party.|Tôi đã thuyết phục anh ấy đến dự tiệc.
FCE|Verbs & Phrases|admit|v|thừa nhận|She admitted that she had made a mistake.|Cô ấy thừa nhận rằng mình đã mắc lỗi.
FCE|Verbs & Phrases|refuse|v|từ chối|He refused to answer any questions.|Anh ấy từ chối trả lời bất kỳ câu hỏi nào.
FCE|Verbs & Phrases|postpone|v|hoãn|They postponed the match because of rain.|Họ đã hoãn trận đấu vì trời mưa.
FCE|Verbs & Phrases|cope|v|đối phó|How do you cope with so much stress?|Bạn đối phó thế nào với nhiều căng thẳng như vậy?
FCE|Verbs & Phrases|depend|v|phụ thuộc|It depends on the weather.|Điều đó phụ thuộc vào thời tiết.
FCE|Verbs & Phrases|provide|v|cung cấp|The hotel provides free breakfast for guests.|Khách sạn cung cấp bữa sáng miễn phí cho khách.
FCE|Verbs & Phrases|prevent|v|ngăn ngừa|Regular exercise can prevent many illnesses.|Tập thể dục đều đặn có thể ngăn ngừa nhiều bệnh.
FCE|Verbs & Phrases|compare|v|so sánh|Let us compare the prices before we buy.|Hãy so sánh giá trước khi chúng ta mua.
FCE|Adjectives|ordinary|adj|bình thường|It was just an ordinary day at school.|Đó chỉ là một ngày bình thường ở trường.
FCE|Adjectives|enormous|adj|khổng lồ|They live in an enormous house by the sea.|Họ sống trong một ngôi nhà khổng lồ bên biển.
FCE|Adjectives|fortunate|adj|may mắn|We were fortunate to find a cheap hotel.|Chúng tôi may mắn tìm được một khách sạn rẻ.
FCE|Adjectives|suitable|adj|phù hợp|This film is not suitable for young children.|Bộ phim này không phù hợp với trẻ nhỏ.
FCE|Adjectives|typical|adj|điển hình|A typical day for her starts at six.|Một ngày điển hình của cô ấy bắt đầu lúc sáu giờ.
IELTS|Academic Verbs|analyse|v|phân tích|Researchers analysed data from over ten thousand students.|Các nhà nghiên cứu đã phân tích dữ liệu của hơn mười nghìn học sinh.
IELTS|Academic Verbs|assess|v|đánh giá|Teachers assess students through exams and projects.|Giáo viên đánh giá học sinh qua bài thi và dự án.
IELTS|Academic Verbs|contribute|v|đóng góp|Cars contribute significantly to air pollution.|Xe hơi góp phần đáng kể vào ô nhiễm không khí.
IELTS|Academic Verbs|establish|v|thành lập, xác lập|The university was established in the nineteenth century.|Trường đại học được thành lập vào thế kỷ mười chín.
IELTS|Academic Verbs|indicate|v|chỉ ra|Recent figures indicate a fall in unemployment.|Số liệu gần đây chỉ ra tỷ lệ thất nghiệp giảm.
IELTS|Academic Verbs|reveal|v|tiết lộ, cho thấy|The survey revealed that most people prefer online shopping.|Cuộc khảo sát cho thấy hầu hết mọi người thích mua sắm trực tuyến.
IELTS|Academic Verbs|undertake|v|đảm nhận, thực hiện|The government will undertake a review of the law.|Chính phủ sẽ thực hiện việc rà soát luật.
IELTS|Academic Verbs|enhance|v|nâng cao|Good lighting can enhance the learning environment.|Ánh sáng tốt có thể nâng cao môi trường học tập.
IELTS|Academic Verbs|undermine|v|làm suy yếu|Constant criticism can undermine a child's confidence.|Sự chỉ trích liên tục có thể làm suy yếu sự tự tin của trẻ.
IELTS|Academic Verbs|constitute|v|cấu thành|Women constitute over half of the university's students.|Phụ nữ chiếm hơn một nửa số sinh viên của trường.
IELTS|Academic Nouns|approach|n|cách tiếp cận|A new approach to teaching languages is needed.|Cần có một cách tiếp cận mới trong dạy ngôn ngữ.
IELTS|Academic Nouns|consequence|n|hệ quả|One consequence of rising prices is lower spending.|Một hệ quả của giá cả tăng là chi tiêu giảm.
IELTS|Academic Nouns|factor|n|yếu tố|Cost is the main factor in many decisions.|Chi phí là yếu tố chính trong nhiều quyết định.
IELTS|Academic Nouns|trend|n|xu hướng|There is a growing trend towards working from home.|Đang có xu hướng làm việc tại nhà ngày càng tăng.
IELTS|Academic Nouns|phenomenon|n|hiện tượng|Urban growth is a global phenomenon.|Đô thị hoá là một hiện tượng toàn cầu.
IELTS|Academic Nouns|perspective|n|góc nhìn|Travel gives you a different perspective on life.|Du lịch cho bạn một góc nhìn khác về cuộc sống.
IELTS|Academic Nouns|criterion|n|tiêu chí|Experience is one criterion for choosing a candidate.|Kinh nghiệm là một tiêu chí để chọn ứng viên.
IELTS|Academic Nouns|alternative|n|giải pháp thay thế|Cycling is a healthy alternative to driving.|Đạp xe là một lựa chọn lành mạnh thay cho lái xe.
IELTS|Academic Nouns|implication|n|hàm ý, tác động|The study has serious implications for public health.|Nghiên cứu có tác động nghiêm trọng đến sức khoẻ cộng đồng.
IELTS|Academic Nouns|priority|n|ưu tiên|Education should be a priority for every government.|Giáo dục nên là ưu tiên của mọi chính phủ.
IELTS|Academic Nouns|trade-off|n|sự đánh đổi|Higher salaries often come with a trade-off in free time.|Lương cao thường đi kèm sự đánh đổi về thời gian rảnh.
IELTS|Academic Nouns|dilemma|n|tình thế tiến thoái lưỡng nan|Many parents face a dilemma between work and family.|Nhiều bậc cha mẹ đối mặt tình thế khó xử giữa công việc và gia đình.
IELTS|Academic Adjectives|substantial|adj|lớn, đáng kể|The company made a substantial profit last year.|Công ty đã có khoản lợi nhuận đáng kể năm ngoái.
IELTS|Academic Adjectives|negligible|adj|không đáng kể|The cost of the change is negligible.|Chi phí cho sự thay đổi là không đáng kể.
IELTS|Academic Adjectives|controversial|adj|gây tranh cãi|The plan to ban cars is highly controversial.|Kế hoạch cấm xe hơi gây rất nhiều tranh cãi.
IELTS|Academic Adjectives|inevitable|adj|không thể tránh khỏi|Some change is inevitable as technology develops.|Một số thay đổi là không thể tránh khỏi khi công nghệ phát triển.
IELTS|Academic Adjectives|adequate|adj|đầy đủ, thoả đáng|Rural areas often lack adequate healthcare.|Vùng nông thôn thường thiếu dịch vụ y tế đầy đủ.
IELTS|Academic Adjectives|prevalent|adj|phổ biến|Obesity is increasingly prevalent among young people.|Béo phì ngày càng phổ biến ở giới trẻ.
IELTS|Academic Adjectives|persistent|adj|dai dẳng|Persistent noise can affect your health.|Tiếng ồn dai dẳng có thể ảnh hưởng đến sức khoẻ.
IELTS|Academic Adjectives|vulnerable|adj|dễ bị tổn thương|Elderly people are especially vulnerable to the cold.|Người cao tuổi đặc biệt dễ bị tổn thương vì lạnh.
IELTS|Task 1 Language|fluctuate|v|dao động|Prices fluctuated between ten and twenty dollars.|Giá dao động trong khoảng mười đến hai mươi đô la.
IELTS|Task 1 Language|remain stable|v phr|giữ ổn định|Prices are likely to remain stable next year.|Giá cả có khả năng giữ ổn định vào năm sau.
IELTS|Task 1 Language|proportion|n|tỷ lệ|The proportion of older workers has grown steadily.|Tỷ lệ người lao động lớn tuổi đã tăng đều.
IELTS|Task 1 Language|account for|v phr|chiếm|Rent can account for a third of the average salary.|Tiền thuê nhà có thể chiếm một phần ba mức lương trung bình.
IELTS|Task 1 Language|peak|v|đạt đỉnh|Sales peaked in December before falling in January.|Doanh số đạt đỉnh vào tháng Mười hai rồi giảm vào tháng Giêng.
IELTS|Task 1 Language|steady|adj|đều đặn|There was a steady increase in the number of visitors.|Có sự gia tăng đều đặn về số lượng du khách.
IELTS|Task 1 Language|overall|adv|nhìn chung|Overall, the number of students rose over the period.|Nhìn chung, số sinh viên đã tăng trong giai đoạn đó.
IELTS|Task 1 Language|significantly|adv|đáng kể|Unemployment fell significantly between 2010 and 2015.|Thất nghiệp giảm đáng kể từ năm 2010 đến 2015.
IELTS|Task 1 Language|decline|n|sự suy giảm|The graph shows a sharp decline in newspaper sales.|Biểu đồ cho thấy doanh số báo giấy giảm mạnh.
IELTS|Essay Linking|furthermore|adv|hơn nữa|Furthermore, public transport reduces traffic jams.|Hơn nữa, giao thông công cộng giúp giảm kẹt xe.
IELTS|Essay Linking|nevertheless|adv|tuy nhiên|The plan is expensive. Nevertheless, it should go ahead.|Kế hoạch này tốn kém. Tuy nhiên, nó vẫn nên được thực hiện.
IELTS|Essay Linking|in contrast|adv phr|ngược lại|In contrast, rural areas have seen their population fall.|Ngược lại, các vùng nông thôn thấy dân số của mình giảm.
IELTS|Essay Linking|as a result|adv phr|kết quả là|Fuel became expensive. As a result, fewer people drove.|Nhiên liệu trở nên đắt đỏ. Kết quả là ít người lái xe hơn.
IELTS|Essay Linking|on the other hand|adv phr|mặt khác|On the other hand, online courses can be less engaging.|Mặt khác, các khoá học trực tuyến có thể kém hấp dẫn hơn.
IELTS|Essay Linking|to some extent|adv phr|ở một mức độ nào đó|To some extent, I agree with this view.|Ở một mức độ nào đó, tôi đồng ý với quan điểm này.
IELTS|Essay Linking|in conclusion|adv phr|tóm lại|In conclusion, the benefits outweigh the drawbacks.|Tóm lại, lợi ích lớn hơn nhược điểm.
IELTS|Essay Linking|whereas|conj|trong khi|Some people prefer cities, whereas others prefer villages.|Một số người thích thành phố, trong khi những người khác thích làng quê.
IELTS|Essay Linking|consequently|adv|do đó|Costs rose; consequently, many shops closed.|Chi phí tăng; do đó, nhiều cửa hàng đóng cửa.
IELTS|Essay Linking|outweigh|v|nặng hơn, lớn hơn|The advantages of the scheme outweigh the disadvantages.|Ưu điểm của chương trình lớn hơn nhược điểm.
IELTS|Society|poverty line|n|chuẩn nghèo|Millions of families live below the poverty line.|Hàng triệu gia đình sống dưới chuẩn nghèo.
IELTS|Society|gap|n|khoảng cách|The gap between rich and poor is growing.|Khoảng cách giàu nghèo đang ngày càng lớn.
IELTS|Society|welfare|n|phúc lợi|The government spends billions on welfare.|Chính phủ chi hàng tỷ cho phúc lợi.
IELTS|Society|crime rate|n|tỷ lệ tội phạm|The crime rate fell after more police were hired.|Tỷ lệ tội phạm giảm sau khi tuyển thêm cảnh sát.
IELTS|Society|community service|n|lao động công ích|Young offenders may do community service instead of prison.|Người phạm tội trẻ có thể lao động công ích thay vì ngồi tù.
IELTS|Society|retirement|n|sự nghỉ hưu|Many people save for retirement from their twenties.|Nhiều người tiết kiệm cho việc nghỉ hưu từ tuổi hai mươi.
IELTS|Society|gender|n|giới tính|Companies should not discriminate on the basis of gender.|Các công ty không nên phân biệt đối xử dựa trên giới tính.
IELTS|Society|aged|adj|cao tuổi|Care for the aged is a growing concern.|Việc chăm sóc người cao tuổi là mối quan tâm ngày càng lớn.
IELTS|Education|tuition fee|n|học phí|Tuition fees have doubled in ten years.|Học phí đã tăng gấp đôi trong mười năm.
IELTS|Education|lifelong learning|n|học tập suốt đời|Lifelong learning keeps the mind active.|Học tập suốt đời giữ cho trí óc hoạt động.
IELTS|Education|rote learning|n|học vẹt|Rote learning is less effective than understanding.|Học vẹt kém hiệu quả hơn việc hiểu bài.
IELTS|Education|peer pressure|n|áp lực từ bạn bè|Teenagers often feel peer pressure to follow trends.|Thanh thiếu niên thường chịu áp lực từ bạn bè để chạy theo xu hướng.
IELTS|Education|distance learning|n|học từ xa|Distance learning allows people to study while working.|Học từ xa cho phép mọi người vừa học vừa làm.
IELTS|Education|extracurricular|adj|ngoại khoá|Extracurricular activities help students develop teamwork.|Hoạt động ngoại khoá giúp học sinh phát triển tinh thần đồng đội.
IELTS|Education|illiteracy|n|nạn mù chữ|Illiteracy remains a problem in some regions.|Nạn mù chữ vẫn là vấn đề ở một số vùng.
IELTS|Education|mature student|n|sinh viên lớn tuổi|The university has many mature students.|Trường đại học có nhiều sinh viên lớn tuổi.
IELTS|Technology|dependence|n|sự phụ thuộc|Our dependence on smartphones is increasing.|Sự phụ thuộc của chúng ta vào điện thoại thông minh đang tăng.
IELTS|Technology|surveillance|n|sự giám sát|Public surveillance cameras raise privacy concerns.|Camera giám sát nơi công cộng gây lo ngại về quyền riêng tin.
IELTS|Technology|misinformation|n|thông tin sai lệch|Social media can spread misinformation quickly.|Mạng xã hội có thể lan truyền thông tin sai lệch rất nhanh.
IELTS|Technology|cutting-edge|adj|tiên tiến nhất|The hospital uses cutting-edge equipment.|Bệnh viện sử dụng thiết bị tiên tiến nhất.
IELTS|Technology|virtual reality|n|thực tế ảo|Virtual reality is used to train pilots.|Thực tế ảo được dùng để huấn luyện phi công.
IELTS|Technology|data breach|n|rò rỉ dữ liệu|The bank apologised after a data breach.|Ngân hàng đã xin lỗi sau vụ rò rỉ dữ liệu.
IELTS|Technology|e-commerce|n|thương mại điện tử|E-commerce has changed how we shop.|Thương mại điện tử đã thay đổi cách chúng ta mua sắm.
IELTS|Environment|climate change|n|biến đổi khí hậu|Climate change is affecting crops worldwide.|Biến đổi khí hậu đang ảnh hưởng đến mùa màng trên toàn thế giới.
IELTS|Environment|conservation|n|sự bảo tồn|Wildlife conservation needs international cooperation.|Việc bảo tồn động vật hoang dã cần sự hợp tác quốc tế.
IELTS|Environment|fossil fuels|n|nhiên liệu hoá thạch|We must reduce our use of fossil fuels.|Chúng ta phải giảm việc sử dụng nhiên liệu hoá thạch.
IELTS|Environment|carbon emissions|n|khí thải carbon|Carbon emissions from flights are rising.|Khí thải carbon từ các chuyến bay đang tăng.
IELTS|Environment|overpopulation|n|dân số quá đông|Overpopulation puts pressure on natural resources.|Dân số quá đông gây áp lực lên tài nguyên thiên nhiên.
IELTS|Health|mental health|n|sức khoẻ tinh thần|Schools should teach students about mental health.|Nhà trường nên dạy học sinh về sức khoẻ tinh thần.
IELTS|Health|public health|n|y tế công cộng|Clean water is vital for public health.|Nước sạch rất quan trọng với y tế công cộng.
IELTS|Health|balanced diet|n|chế độ ăn cân bằng|A balanced diet reduces the risk of heart disease.|Chế độ ăn cân bằng làm giảm nguy cơ bệnh tim.
IELTS|Health|vaccination|n|việc tiêm chủng|Vaccination has almost wiped out some diseases.|Việc tiêm chủng đã gần như xoá sổ một số bệnh.
`;

const SEED4 = parseSeed(RAW);
module.exports = { SEED4 };
