# The Cozy French: hướng "video giải thích" (ảnh thật + chữ động)

Bản phân tích ngày 24/11/2026. Đã áp dụng lần đầu ở cozy-ep23 (8 beat mới trong cozy-ep01/tools/story.mjs, thư viện ảnh data/photos/).

## Hiện trạng
- Engine: `cozy-ep01/tools/story.mjs` (các tập copy sang `cozy-epNN/tools/`). Mỗi tập có khoảng 16 cảnh story vẽ tay, chiếm khoảng 15% thời lượng, gần như dồn hết vào 0–2 phút.
- Đã có sẵn 39 beat: chữ (`title`, `text`, `write`, `note`, `stamp`), đồ thị (`bars`, `count`, `wheel`, `flap`, `map`, `calendar`), nét vẽ tay (`arrow`, `circle`, `underline`, `draw`), nhân vật…
- Chưa có: ảnh thật, chuyển động camera, thẻ giải nghĩa, sơ đồ nhân quả.
- Books đã có luồng ảnh thật chạy được (`books/tools/build.mjs`: kiểu ảnh in dán băng keo, hoặc sticker tách nền, kèm `CREDITS.md` và khối ghi công cho mô tả YouTube). Copy cách làm này sang.

## Quy tắc đã chốt
- Ảnh thật + animation chữ viết bằng code. **Không dùng clip video thật.**
- Mọi thứ mới phải là **beat có tham số, dùng lại được** trong `story.mjs`. Không vẽ riêng cho từng tập.
- Hạn chế ảnh có người lạ nhận ra được mặt. Ưu tiên cảnh vật, đồ vật, đồ ăn, con vật.
- Phụ đề và thẻ từ vựng luôn nằm trên cùng, dễ đọc.

## Các beat mới (dự kiến)
| Beat | Tham số | Dùng khi |
|---|---|---|
| `photo` | `src, kind: print\|polaroid\|cutout\|full, x, y, w, rot, caption, kb` (kb = Ken Burns) | minh hoạ danh từ cụ thể, địa danh, giai thoại |
| `label` | `text, at:[x,y], x, y` (đường dẫn vẽ tay chỉ vào ảnh) | gọi tên từng thứ trong ảnh bằng tiếng Pháp, "dạy từ qua ảnh" |
| `zoom` | `x, y, scale, d` (camera đẩy vào một vùng trên trang) | nhấn vào một chi tiết, tạo chuyển động cho cảnh tĩnh |
| `define` | `word, gender?, ipa?, def (tiếng Pháp dễ), en?, ex?` (thẻ từ điển, chữ hiện dần, highlight) | giải nghĩa một ý hoặc thành ngữ (không trùng với thẻ vocab) |
| `flow` | `items:[{text, icon?, photo?, c?, w?}], loop?` (ô nối mũi tên, hiện theo lời nói) | nhân quả, chuỗi: "1 tin nhắn → 1 video → 30 phút" |
| `quote` | `text, by?, mark?` (ngoặc kép lớn, từ hiện dần, highlight) | câu chốt của tập, câu đáng nhớ |
| `collage` | `photos:[…]` 2–4 polaroid ghim lên bảng, từng ảnh rơi xuống | liệt kê nhiều thứ (ví dụ: xe đạp, cánh cửa xanh, con mèo) |

Ảnh được lồng vào khung giấy, băng keo và cùng một tông màu ấm để khớp với nét vẽ tay. Các beat vẽ tay có sẵn (`arrow`, `circle`, `write`) vẽ đè lên ảnh được.

## Nguồn ảnh và giấy phép
- Chỉ dùng: **Public domain / CC0 / CC BY** (bắt buộc ghi công), cùng giấy phép của Pexels, Unsplash, Pixabay. **Tránh CC BY-SA** (ràng buộc share-alike) và tuyệt đối không lấy từ Google Images.
- Wikimedia Commons API: tìm bằng **từ khoá tiếng Anh** (tìm bằng tiếng Pháp cho kết quả kém, toàn tranh khắc cũ).
- Openverse API (`api.openverse.org/v1/images/?license=cc0,pdm,by`): gom cả Flickr và Commons, không cần key.
- Pexels / Unsplash: ảnh đẹp nhất, không bắt ghi công, nhưng cần API key miễn phí (chủ kênh tự tạo).
- Thư viện dùng chung `data/photos/` (Paris, café, tàu, chợ, mùa, đồ vật…) kèm `CREDITS.md`. Ảnh ghi công tự động gộp vào khối "Photo credits", nằm trước khối nhạc ở cuối mô tả.

## Nhịp
- 0–2 phút: dày như hiện tại (hook).
- Sau đó khoảng 45–60 giây đổi cảnh một lần, tổng 25–35% thời lượng. **Cần chủ kênh chốt**, vì quy tắc cũ là "sau 2 phút thì thưa".

## Quy trình mỗi tập (khi làm thật)
1. Từ script, chọn ra các "khoảnh khắc minh hoạ": vật, nơi chốn, giai thoại, ý cần giải thích, câu chốt.
2. Mỗi khoảnh khắc chọn một beat: `photo`/`collage` (vật thật), `flow`/`define`/`quote` (ý trừu tượng), `map`/`bars` (số liệu, địa điểm).
3. Lấy ảnh: thư viện chung trước, thiếu thì tìm Commons/Openverse, tải về `assets/photos/src`, cắt hoặc tách nền, ghi vào CREDITS.
4. Build bằng `story-preview`, gửi link Studio duyệt, rồi build cả tập.

## Ví dụ ứng với ep22 (đã thử lập kế hoạch)
- ch 79–82 (điện thoại): `photo` cutout điện thoại + `flow` "un message → une vidéo → une autre → 30 minutes" + `wheel` 30.
- ch 119–128 (repos ≠ distraction): `define` "le repos" + `collage` giường / lối đi trong rừng / hồ yên tĩnh, mỗi ảnh một `label`.
- ch 145–151 (dự án hoãn lại): `flow` "moins de travail → je voyagerai", "mieux organisé → la photographie" + `stamp` "UN JOUR…".
- ch 170–177 (đi chụp ảnh): `photo full` xe đạp trước boulangerie (Ken Burns) + `label` "des vélos", "une boulangerie", rồi `collage` cánh cửa xanh cũ và con mèo ngủ trên cửa sổ.
- ch 183–184: `quote` "Une simple promenade peut déjà nous apporter beaucoup de plaisir."
