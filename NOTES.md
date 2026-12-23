# Ghi chú dự án — The Cozy French animation

File này ghi lại các quyết định đã chốt để làm tiếp trên máy khác (hoặc với một phiên Claude mới).
Claude: đọc file này trước khi sửa gì trong repo.

## Kênh & khán giả
- Kênh: https://www.youtube.com/@TheCozyFrench — podcast tiếng Pháp B1–B2, hội thoại 2 người, 17–23 phút/tập, đăng mỗi ngày.
- Khán giả học bằng tiếng Anh → phụ đề dịch, nghĩa từ và câu ví dụ viết bằng **tiếng Anh**.
- Trước đây: ảnh minh hoạ tĩnh (nét bút chì màu, áo len vàng, quần jeans) + phụ đề cứng. Chuyển sang animation có highlight từ vựng.

## Phong cách đã chốt
- **Kiểu A — nhân vật cozy cố định**: 2 nhân vật ngồi bên bàn, chớp mắt, thở, mấp máy miệng theo từng chữ, nghiêng đầu khi nói. Từ 2026-11-21 xen thêm **cảnh kể chuyện bằng hoạt hình** (stories, xem cuối file) — ngắn, dùng lại thư viện, không phải hoạt hình đầy đủ.
- **Nhân vật**: **Léa** (nữ, tóc nâu ngang vai) và **Mathieu** (nam, tóc xoăn, kính tròn). Không còn tên Hugo.
- **Chất liệu**: viền rung kiểu vẽ tay + hạt bút chì (SVG filter `#pencil`) + lớp grain giấy phủ toàn cảnh, để gần với nét minh hoạ cũ của kênh.
- **Bảng màu**: kem `#f6eddc`, mực `#3a2e28`, cam đất `#b8552a`/`#d9774b`, vàng bơ `#f3c96b`, xanh sage `#8fae8b`.
- **Font**: Nunito (phụ đề, thẻ), Playfair Display (tiêu đề từ, logo). Bản demo trình duyệt dùng Fraunces, bản video dùng Playfair Display vì HyperFrames có sẵn.
- Bối cảnh, trang phục, đồ trên bàn, kiểu bảng: danh sách đầy đủ ở README (hiện 31 cảnh ngồi + 11 cảnh đi dạo, 16 trang phục mỗi người). Chọn trang phục khác tông với bối cảnh (vd. tránh bếp xanh + đồ xanh) — luật nằm trong `tools/pick-setup.mjs`.

## Highlight từ vựng
- Phụ đề karaoke: chữ xám nâu → sáng dần đúng lúc được đọc; từ khoá đổi màu cam đất + gạch chân vàng chạy.
- Thẻ từ: loại từ, từ, IPA, nghĩa tiếng Anh, câu ví dụ **mới** (không lặp câu trong hội thoại) + dịch.
- Mỗi tập khoảng **8–15 từ** B1–B2. Thẻ hiện ~4,5 s; nếu 2 từ quá sát nhau (< ~3 s) thì chọn từ khác (ví dụ tập thử đã đổi *déranger* → *il me faudra*).
- Bộ đếm "Mots clés n / N" góc trái; cuối video có màn "Aujourd'hui, on a appris…" ôn lại các từ.

## Biểu cảm & minh hoạ
- **Biểu cảm** (8 loại: rire, surpris, idee, question, coeur, gene, triste, fatigue): mặt đổi (mắt, lông mày, miệng, má) + biểu tượng nhỏ ở góc trên đầu, phía ngoài. Đặt bằng `emote`/`react` trong từng đoạn phụ đề.
- **Bong bóng minh hoạ** (24 chủ đề): giữa phía trên, cùng chỗ thẻ từ nên không bao giờ hiện cùng lúc; có nhãn tiếng Pháp. Đặt bằng `illus` + `label`.
- Hình + chuyển động nằm trong `demo-animation-style.html` (khối EMOTE-RUNTIME / ILLUS-RUNTIME được build chép nguyên văn vào video). Xem thử bằng nút "Biểu cảm" / "Minh hoạ" trong demo.

## Quy trình một tập
Tự động: skill `skills/cozy-french-episode` (người dùng chỉ gửi voice). Bằng tay:
0. `node tools/new-episode.mjs voice.mp3` (gốc repo) tạo `cozy-epNN/` rồi chạy bước 1.
1. `node tools/transcribe.mjs voice.mp3` → `assets/voice.mp3`, `assets/words.json`, `episode.draft.json` (đã đoán người nói).
2. Duyệt `episode.draft.json`: sửa người nói nếu sai, viết `en`, bọc từ vựng bằng `[ ]`, thêm mục `vocab`, lưu thành `episode.json`. Mỗi đoạn phụ đề nên ≤ 1 dòng (~10 chữ).
3. `node tools/build.mjs` → `npx hyperframes check` → `npx hyperframes snapshot --at …` → `npx hyperframes preview --background` (gửi link Studio, chờ người dùng duyệt) → `npx hyperframes render`.

## Chi tiết kỹ thuật cần nhớ
- **Nhận diện người nói** bằng cao độ giọng: Mathieu ~115–170 Hz, Léa ~180–230 Hz; ngưỡng mặc định 175 Hz (`--threshold`). Đây chỉ là đoán — luôn nghe lại các câu nối tiếp (vd. "Et que le repos…" là Léa nói tiếp ý của Mathieu).
- Máy: iMac Apple M1. Whisper `large-v3-turbo` (mặc định) ~0,7× thời lượng audio; `medium` chậm hơn. Render HyperFrames (draft) ~2× thời lượng video (42 s → 83 s), tập 20 phút ≈ 40+ phút.
- Từ vựng: `vocab-help.mjs candidates` (FLELex, CC BY-NC-SA — phi thương mại, chỉ để ở `~/.cache/cozy-french`, không commit) và `vocab-help.mjs ipa` (WikiPron, `data/`).
- Whisper: `whisper-cli` + model đa ngôn ngữ `ggml-medium.bin`, `-l fr -ml 1 -sow -oj` để có mốc từng chữ. Model không nằm trong repo.
- `tools/build.mjs` lấy hình nhân vật + bối cảnh từ `../demo-animation-style.html` (nguồn duy nhất). Sửa hình ở file demo, rồi build lại.
- Chữ trong `episode.json` phải khớp đúng thứ tự chữ trong `words.json` (build báo lỗi nếu lệch).
- HyperFrames: mọi chuyển động phải seek được (không `Math.random` không seed, không `repeat:-1`). Các cảnh báo còn lại của `check` là cố ý: chữ chưa đọc có tương phản thấp (hiệu ứng karaoke), thẻ từ ~4,4 s.

## Cử động & nhận diện kênh (2026-11-07)
- Khi nói: người lắc lư nhẹ (`.sway`, xoay quanh ghế 180,431) và tay ngoài làm 1 trong 5 cử chỉ (`ARM_UP` trong demo): `beat` nắm tay gõ theo từng chữ · `palm` ngửa lòng bàn tay · `up` giơ tay xoè · `point` chỉ về người kia (nhiều hơn khi câu có tu/toi/ton…) · `think` chống cằm (khi đặt câu hỏi). Không lặp cùng kiểu liền nhau, dài 1,6–3 s, nghỉ ngẫu nhiên (seed cố định), luôn bắt đầu đúng một chữ.
- Khi nghe: thỉnh thoảng nhấp cà phê (~35–70 s/lần mỗi người; `.cupGrp` dịch + `.cupTilt` nghiêng, `.armSip`, hơi nóng tắt). Không làm trong lúc có bảng giải thích hay biểu cảm.
- GSAP: tâm xoay SVG (`svgOrigin`) chỉ đặt MỘT lần ở t=0; truyền lại trong từng tween làm GSAP bù x/y → hình trôi dần.
- Bỏ khung "The Cozy French / Mots clés" góc trái; logo kênh (`brand/logo.png`, 320 px) ở góc trên phải, 132 px, nhúng base64 vào video.
- Màn ôn tập tự chuyển 3 cột + 7 s khi > 8 từ.
- **Bảng ghim gỗ** (cảnh giải thích): đánh dấu `board` / `boardEnd` trong đoạn phụ đề (xem skill). Bảng phủ bối cảnh, hai nhân vật thu về góc dưới (scale .7) và vẫn nói/cử động; kiểu `word` (giấy + note + polaroid) hoặc `sketch` (bong bóng thoại đóng vai). Mã nằm trong `tools/build.mjs` (khối "explanation board").

## Thêm 2026-11-07 (chiều)
- 5 bối cảnh mới + 5 trang phục mới mỗi nhân vật (hoa văn `pois`/`check`/`cord` ở `<defs>` ẩn đầu demo; build tự lấy mọi `<pattern>` ở đó).
- Cử chỉ mới `wave`/`shrug`/`count`/`scratch` + gật đầu `nod`, tự chọn theo lời thoại (danh sách cụm từ `AUTO_ACT`, `NOD_START` trong `tools/build.mjs`), ép bằng `"act"`. Chuyển động nằm ở khối GEST-RUNTIME của demo (dùng chung demo ↔ video).
- Bảng giải thích có 3 nền (`liege` gỗ, `craie` bảng phấn rơi xuống + bộ lọc `#chalk`, `carnet` sổ tay trượt lên) và 5 kiểu mới (`compare`, `steps`, `conjug`, `mindmap`, `quiz`). Màu theo nền dùng biến CSS (`--paper`, `--ink`, `--acc`…) trên `.bseg.th-<nền>`.
- Các tập cũ build lại vẫn chạy (mặc định nền `liege`), nhưng cử chỉ ngẫu nhiên sẽ khác lần trước vì có thêm hành động tự động.

## Chế độ đi dạo (2026-11-07)
- Hai chế độ: **ngồi** (bàn) và **đi dạo** (cảnh có `walk:true`, hiện có `promenade`). Chế độ do bối cảnh quyết định. Một bộ build chung; phần riêng mỗi chế độ ở `cozy-ep01/tools/staging.mjs`.
- Đi dạo: nhân vật đứng giữa khung (Léa sau-trái nhưng vẽ lớp trên, Mathieu trước-phải), chân bước + gập gối + tay đánh + nhún (kiểu 3/4: sải ngắn ±10°, nhấc gối khi vung chân, người ngả trước 2°; `WALK_P` 0,6 s/bước), nền trôi nhiều lớp (`data-roll="ô,tốc độ"`, mặt đất `WALK_SPEED` 112 px/s khớp bàn chân). Mathieu nhìn đường, quay đầu kiểu "flip" (co 88 % → đổi hướng 1 khung → nảy) khi mình nói. Có thẻ từ / bong bóng → camera lia 380 px (parallax theo lớp: xa .15, giữa .4, sông .6, gần 1), thẻ rơi xuống phía kia; các mục cách nhau < 2,5 s dùng chung một lần lia.
- Không uống cà phê, không lắc lư; 10 cử chỉ tay riêng khi đi; người nghe thỉnh thoảng đút tay túi (`poche`).
- Mỗi tập bốc ngẫu nhiên chế độ/bối cảnh/trang phục bằng `tools/pick-setup.mjs` lúc tạo tập (seed theo tên tập → build lại vẫn y hệt). Luật tránh trùng tông nằm trong script.
- 6 cảnh đi dạo: `promenade`, `ruelle`, `automne`, `corniche`, `village`, `jardin`. Cảnh mới dùng khung `WALK_SCENE({sky, far, mid, river, near, ground, groundFill, top})` trong demo (lớp `river` đứng yên, `top` = lá/tuyết rơi) + `walkAmb(tl)`.
- Tay khi đi: tay sau nằm sau thân (tối hơn), tay trước vung ±26°; hai người cách nhau 320 px để tay vung không chạm nhau.

## Thêm cảnh (2026-11-07)
- 18 cảnh ngồi (+ bistrot, verriere, peniche), 11 cảnh đi dạo (+ canal, noel, vignoble, pluie, port). Chuyển động chung `walkAmb` (= `sitAmb`) trong demo; cây treo dùng `data-pivot="top"`.
- Khi ngồi luôn cầm cốc cà phê; người nghe nhấp cà phê bằng `sipTL` (khối SIP-RUNTIME trong demo, build chép nguyên văn). Đã thử đạo cụ khác (micro podcast + tai nghe, sổ tay, ly vang) và cảnh studio / nhà ga — chủ kênh bỏ hết.
- `assemble.mjs` chép cả trường `act` của đoạn phụ đề sang `episode.json`.

## Thêm cảnh, trang phục, bảng (2026-11-07 tối)
- 21 cảnh ngồi (+ `toits` mái nhà Paris ban đêm, tháp Eiffel lấp lánh · `cinema` ciné-club rétro, màn chiếu chữ cổ + bỏng ngô · `fleuriste` tiệm hoa, xô hoa + bảng phấn). Chỉ dùng class chuyển động có sẵn (`.star .glow .bulbg .mote .curtain`, `#leaves`).
- 13 trang phục mỗi người: Léa + `rose` (blouse hồng cổ Claudine) · `tartan` (váy yếm kẻ ô xanh, hoa văn `#tartan`) · `torsade` (len vặn thừng xanh nhạt); Mathieu + `raye` (sơ mi sọc, hoa văn `#raye`) · `chale` (cardigan cổ choàng đỏ rượu) · `bomber` (bomber kaki). Luật tránh trùng tông đã thêm trong `pick-setup.mjs`.
- Bảng giải thích thêm 5 kiểu: `timeline` (dòng thời gian), `truefalse` (Vrai ou faux + con dấu), `fill` (điền từ vào chỗ trống), `mistake` (lỗi sai bị gạch → câu đúng), `scale` (thang sắc thái yếu → mạnh). Hiệu ứng mới `rise`, `strike`; biến màu `--bad`.

## Cảnh mới, đồ trên bàn, bảng mới (2026-11-09)
- 23 cảnh ngồi (+ `musee` galerie tường xanh, khung vàng, đèn tranh, dây nhung đỏ · `disquaire` tiệm đĩa than, giấy dán tường vàng mù tạt, biển neon "Vinyles", máy quay đĩa có đĩa quay `.spin`).
- **Đồ trang trí trên bàn** (`DECOR` trong demo, dùng chung mọi cảnh ngồi): `drapeau` cờ Pháp nhỏ bay (`.fanion`, 4 khung sóng) · `macarons` · `boule` boule à neige tháp Eiffel (`.gflake`) · `bougie` nến cắm chai rượu bọc rơm (`.cflame` + quầng sáng riêng) · `croissants` · `fleurs` bình tulip (`.tige` đung đưa) · `livres` chồng sách + kính tròn · `theiere` ấm trà chấm bi (`.vapeur` hơi nước). Đặt giữa hai nhân vật: ô trái x 770, ô phải x 1130, ô giữa x 960 — cảnh có `busy:true` (`biblio` đèn, `bureau` laptop, `cinema` bỏng ngô) chỉ có 2 ô. `episode.json` `"decor": [...]`; `pick-setup.mjs` tự bốc 2 món (không trùng cặp tập trước), `--decor a,b` / `--decor none`.
- Bảng giải thích thêm 2 kiểu: `idiom` (expression imagée: mot à mot → en vrai, mũi tên vẽ ra) và `order` (Remets dans l'ordre : chữ xáo trộn rồi câu ghép dần từng chữ).

## Cảnh, trang phục, bảng mới (2026-11-13)
- 26 cảnh ngồi (+ `fromagerie` tiệm phô mai, bảng phấn "Fromages du jour", tủ kính · `guinguette` quán ven sông hoàng hôn, dây đèn, cờ đuôi nheo, thuyền đèn lồng `.boat`, đom đóm `.firefly`, bàn khăn `url(#gingham)` · `laverie` tiệm giặt, máy giặt quay đồ `.spin`, neon, đồng hồ `.clockhand`, bọt `.mote`). Chỉ dùng class chuyển động có sẵn.
- 16 trang phục mỗi người: Léa + `vichy` (váy vichy đỏ, hoa văn `#gingham`) · `fleurs` (blouse hoa nhí, hoa văn mới `#fleurette`) · `camel` (cổ lọ camel + dây chuyền); Mathieu + `rouille` (len cổ khoá kéo gỉ sắt) · `canard` (sơ mi lanh xanh cổ vịt) · `jacquard` (len Fair Isle). Có chân/giày khi đi dạo; luật tránh trùng tông trong `pick-setup.mjs`.
- Bảng giải thích thêm 5 kiểu: `gender` (le/la hai cột), `falsefriend` (faux ami gạch ✗ → nghĩa thật ✓), `pronounce` (âm tiết + IPA + chữ câm "muet" + nảy theo nhịp), `register` (bậc thang familier/courant/soutenu), `match` (nối cặp Pháp–Anh). Hiệu ứng mới `slideL`, `pulse`.

## Xem trước bảng, hiệu ứng âm thanh (2026-11-13)
- `node tools/board-preview.mjs [--snapshot|--preview]`: tập giả trong `board-preview/` (gitignore) với đủ mọi kiểu bảng, dựng bằng `cozy-ep01/tools/build.mjs` thật → sửa bảng xong chạy lại là thấy. Bảng nằm trong build.mjs (không có trong demo).
- **Không nhạc nền** (chủ kênh bỏ). Có **hiệu ứng âm thanh**: `cozy-ep01/tools/sfx.mjs` tự tổng hợp 14 tiếng (không file mẫu, không bản quyền), build gom mốc thời gian (bảng vào/ra theo nền, từng chi tiết hiện ra theo hiệu ứng, đúng = ding, sai = buzz, thẻ từ, bong bóng, màn ôn) → `assets/sfx.mp3` (cần ffmpeg), `<audio id="sfx">` volume 0.35. Âm cùng loại cách < 70 ms gộp lại, tối đa 3 tiếng trong 120 ms.
- `check` không còn cảnh báo console: chỉ đặt svgOrigin cho cử chỉ có thật (cử chỉ đi dạo vắng khi ngồi), bảng `word` không có polaroid/note thì bỏ qua.

## Thêm 5 cảnh + 5 kiểu bảng (2026-11-20)
- 31 cảnh ngồi (+ `creperie` crêperie Bretagne: tường đá granite, bảng phấn "Galettes & Crêpes", cờ Gwenn ha Du `.flag`, chảo billig bốc hơi `.vapeur`, bàn caro xanh `#bzhcheck` · `cave` hầm rượu vòm đá: thùng gỗ, giá chai, nến `.flame` · `camping` cắm trại đêm: trăng, sao, núi tuyết, thông, lều sáng, lửa trại `.flame`, dây đèn `.bulbg`, đom đóm `.firefly` · `piscine` bể bơi Art déco: hai tầng cabin xanh, mái kính, dây phao làn bơi, gợn nước `.ripple`, phao cứu sinh, cọ `.lav` · `potager` vườn rau nắng: mây `#clouds`, chim `.bird`, hướng dương `.tige`, luống bắp cải / cà rốt / cà chua, nhà kính nhỏ). Luật trang phục trong `pick-setup.mjs` (doudoune được phép ở `camping`).
- Bảng giải thích thêm 5 kiểu (tổng 24): `formula` (cấu trúc câu bằng khối màu + « + », ví dụ rơi vào dưới từng khối), `transform` (câu trước → câu sau, *sao* đánh dấu phần đổi, nhãn quy tắc trên mũi tên), `family` (họ từ: từ gốc + cây nhánh, tô phần `root` chung), `dodont` (À faire ✓ / À éviter ✗), `fact` (bưu thiếp « Le saviez-vous ? »: tem, dấu bưu điện, số lớn, minh hoạ). Mẫu thử trong `tools/board-preview.mjs`.
- `board-preview.mjs`: câu mẫu dài 52 ký tự vượt giới hạn phụ đề 50 → đã rút ngắn (công cụ chạy lại được).

## Trạng thái (2026-11-06)
- 2026-11-06: thêm 4 bối cảnh (chalet, boulangerie, train, quai), `new-episode.mjs`, `assemble.mjs`, skill `cozy-french-episode`; build cảnh báo khi 2 từ vựng < 3 s. Sau đó: model turbo, `vocab-help.mjs` (IPA + cấp độ CEFR), biểu cảm (8) + bong bóng minh hoạ (24).
- Xong: demo trình duyệt (10 bối cảnh, 10 trang phục), video thử 34 s đầu của voice `4f.mp3` (`cozy-ep01-test-30s.mp4`), script transcribe + build.
- Chưa làm (nhạc nền: chủ kênh không muốn, 2026-11-13): tự động chia đoạn + dịch + chọn từ vựng cho tập 20 phút (nên để Claude làm từ `episode.draft.json`); intro/outro kênh; thumbnail.

## Camera khi ngồi (2026-11-21)
- Cảnh ngồi có camera tự động: cả `#talk-world` (bối cảnh + bảng + nhân vật + bảng tên) dịch/zoom như máy quay. Lịch nằm ở `sit.plan` trong `cozy-ep01/tools/staging.mjs`, thay cho cú zoom 1 → 1,05 cũ.
- Khung: `W` rộng · `M` hai người (×1,16) · `lean` nghiêng về người nói (×1,42) · `close` cận sát đầu + vai người nói (×1,9; 75 % cận, 25 % nghiêng). Cận/nghiêng bắt đầu đúng lúc đổi người nói (lượt ≥ 7 s, tối đa 18 s), rút ra ở phụ đề kế tiếp; phần còn lại đổi W ↔ M mỗi 10–22 s, luôn đúng đầu một đoạn phụ đề. Mỗi khung trôi zoom chậm thêm 2,5 %.
- Luôn rộng: 5 s đầu, bảng giải thích, màn ôn. Không cận khi có thẻ từ, bong bóng hay biểu cảm của người nghe (để không che mặt / không bỏ lỡ phản ứng). Seed cố định → build lại y hệt.
- Tắt: `"camera": false` trong `episode.json`.

## Outro kênh (2026-11-21)
- `cozy-ep01/tools/bookends.mjs`. **Không có intro** — đã thử (logo xoay vào 3,6 s), chủ kênh bỏ; video vào thẳng cảnh.
- **Outro** 20 s sau màn ôn, nằm trong talk.html (lớp `#outro` trong `#talk-world`, dưới nhân vật): « Merci d'avoir écouté ! », 2 ô video 620×349 (trái x300, phải x1000, y312) cho phần tử video của Màn hình kết thúc YouTube, logo 210 px giữa dưới cho nút Đăng ký, nhân vật thu về góc (như bảng) và vẫy tay 3 lượt (đi dạo: giơ ngón cái). Màn ôn mờ đi lộ outro. Camera dừng trôi ở mốc màn ôn.
- `tools/youtube-seo.mjs` cộng `data-start` của `#talk` trong `index.html` vào outline + SRT (hiện luôn 0; để sẵn nếu sau này có intro).
- Tắt: `"outro": false` trong `episode.json`.

## Cảnh kể chuyện bằng hoạt hình — "stories" (2026-11-21)
- Chủ kênh muốn video thu hút hơn: ngoài cảnh ngồi nói, **diễn điều họ đang nói bằng chuyển động**. Không nhất thiết có nhân vật — chữ, icon, danh sách, bản đồ mini, lịch… miễn là chuyển động.
- **2 phút đầu phải dày** (~5–6 cảnh trong 0–120 s, để giữ người xem), sau đó thưa dần (~1 cảnh mỗi giai thoại).
- Bộ máy: `cozy-ep01/tools/story.mjs` (build.mjs gọi `buildStories`). Cắt thẳng bàn → cảnh → bàn, **không hiệu ứng chuyển cảnh** (đã thử mây suy nghĩ, chủ kênh bỏ). Lớp `#story` nằm ngoài `#talk-world` (camera không kéo theo), dưới phụ đề / thẻ từ / logo. Camera tự rộng trong cảnh (cửa sổ cảnh được đưa vào `sessions` khi gọi `STAGE.plan`). Âm thanh vào chung `sfx.mp3`.
- Dữ liệu: `episode.json` `"stories"` (assemble lấy từ `work/stories.json`). Nơi chốn riêng (`papier carte chambre bureau cuisine rue`) + mọi nơi của Books (`books:<tên>`, import `../../books/scenes.mjs` → thư mục tập phải nằm ở gốc repo). Nhân vật đứng: đầu chép từ demo, màu áo lấy `OUT_LEA/OUT_MAT` của bộ đồ tập (sandbox build export thêm hai biến này).
- Xem thử: `node tools/story-preview.mjs intro|guitar|map` (cắt một đoạn tập 17, build thật vào `story-preview/`, git-ignored). `intro` = chuẩn mật độ 2 phút đầu.
- Luật: không trùng bảng, không có bong bóng `illus` trong cảnh, không chạm màn ôn, hai cảnh không chồng nhau. Không dùng `clip-path`/CSS filter cho phần tử động (khung đen khi render). `svgOrigin` chỉ đặt một lần ở t=0.

## Hoạt hình dùng lại được (2026-11-21, tối)
- Chủ kênh muốn ưu tiên hoạt hình tái sử dụng. Đã thêm vào `story.mjs`: hình **vẽ dần ra** (ILLUS/Books: viền mực rồi tô màu; Excalidraw: chính nét bút), khung hộp phác tay bằng **rough.js** (`cozy-ep01/tools/rough.esm.js`, MIT, vendored; seed tăng dần → build lại y hệt), **rung nét vẽ tay** (boil: `.st-bo` lệch ~1 px mỗi 0,1 s qua `tl.eventCallback('onUpdate')` — HyperFrames seek bằng player nên onUpdate có chạy, đã thử), beat mới `arrow circle underline write draw flap wheel`, `mark` (bút dạ) cho title/text.
- Hình Excalidraw: `tools/excalidraw-import.mjs` chuyển thư viện libraries.excalidraw.com (MIT) sang `data/excalidraw/items.json` bằng rough.js; tên dùng được ở `data/excalidraw/names.json` (`x:<tên>`), nguồn ở `CREDITS.md`. Font viết tay Caveat (OFL) ở `brand/fonts/`, nhúng base64 chỉ khi cảnh có chữ viết tay.
- **Chỉ Léa & Mathieu** — đã thử Open Peeps (người vẽ tay CC0) và bộ hình người Excalidraw, chủ kênh bỏ vì kênh chỉ có hai nhân vật. Không đưa người lạ vào cảnh.
- Thư viện HyperFrames (`hyperframes catalog`, nhóm `handwritten`) là nguồn tham khảo cho chuyển động mới; đã làm lại theo kiểu của mình thay vì nhúng nguyên khối (để hợp chung một timeline).

## Bộ beat "cảm xúc & trò chơi" (2026-11-24, ep26)
- Chủ kênh muốn mỗi tập code thêm cảnh giải thích/animation mới cho vào bộ dùng chung. Ep26 (Action ou vérité) thêm 8 beat vào `cozy-ep01/tools/story.mjs`: `cards`, `meter`, `announce`, `voice`, `karaoke`, `mixed`, `status`, `notif` (tham số ở đầu khối BEATS). Lật thẻ/điện thoại bằng scaleX 2D (không 3D, không clip-path). `meter` đặt `svgOrigin` một lần ở t=0.
- 3 âm tổng hợp mới trong `sfx.mjs`: `dingdong` (hai nốt chung chung, không phải nhạc hiệu của hãng nào), `vibrate`, `flip`.
- `tools/story-preview.mjs kit` = 7 cảnh mẫu trên audio ep17 để soát bố cục.
- Ep26 làm theo quy trình script → words của ep25 (`work/align.mjs`, `chunk.mjs`, `merge.mjs`, `fixchunks.mjs`, `extras.mjs`, `combine.mjs`): người nói lấy từ script nên không phải đoán theo cao độ.

## Bộ beat "một ngày cảm xúc" (2026-11-24, ep27)
- Chủ kênh muốn mỗi tập thêm animation mới dùng lại được. Ep27 (Talk about your feelings) thêm 8 beat vào `cozy-ep01/tools/story.mjs`: `moodline`, `letter`, `unveil`, `swarm`, `window`, `call`, `tug`, `pocket` (tham số ở đầu khối BEATS). `call` đếm giờ bằng tween trên object + onUpdate (seek được). Tất cả 2D, không clip-path/filter động.
- Bộ hình đồ vật `k:<tên>` (`KICON` trong story.mjs, khung -40..40 như icon Books, tự vẽ dần ra): bol, bolpenche, manteau, chaussure, basket, cle (USB), dossier, four (lò nung), gateau, jardin, lunettes, cuillere, boite (hộp cơm), mot (mảnh giấy), photo (máy ảnh), carton, train, tasses, lampe. Hình nền trắng sẽ chìm vào giấy — tô màu nhạt (đã sửa `basket`, `mot`).
- Âm mới `ring` (tiếng chuông điện thoại chung chung) trong `sfx.mjs`.
- `tools/story-preview.mjs day` = 6 cảnh mẫu trên audio ep17. Lưu ý `arrow.bend` là tỉ lệ (−0,2…0,3), không phải pixel.
- Ep27 làm theo quy trình script → words của ep26 (`work/align.mjs` …), thêm `work/rebuild.sh` (extras → combine → assemble → build một lệnh). `extras.mjs` tra chữ → số đoạn cho cả `checks`, `points`, `revealAt`, `orderAt`, `litAt`, `acceptAt`, `msg`.
- Cảnh kể chuyện phải cách bảng giải thích ≥ 0,8 s và cách nhau ít nhất một đoạn (build báo lỗi) — nên để trống một câu ở bàn giữa hai cảnh liền nhau.
- Ep27 dùng ảnh thật (thư viện `data/photos/`, thêm 12 ảnh mới, xem CREDITS.md): atelier-poterie, four-potier, bol-bleu, tour-potier, cle-usb, tgv, chocolat-chaud, paris-nuit (full). Ảnh CC BY cần ghi công trong mô tả YouTube: bol-bleu, tour-potier, atelier-poterie, four-potier, tgv. Còn để dành: boite-dejeuner, chalet-nuit, gateau-pommes, tisane.
- Chữ trên ảnh `full` (ảnh tối/nhiều chi tiết): dùng `note` / `stamp` (có nền giấy), không dùng `write`/`quote` trơn — khó đọc.

## Bộ beat "lạc lối & tìm đường" (2026-11-25, ep28)
- Ep28 (Feeling lost in life) thêm 11 beat vào `cozy-ep01/tools/story.mjs` (tham số ở đầu khối BEATS): `maze` (mê cung hàng rào sinh theo seed, chấm đi vào cùng một ngõ cụt nhiều lần + "?", `exitAt` tìm lối ra) · `compass` (kim la bàn quay loạn rồi chỉ từng hướng `steps: [{deg, text}]`) · `loading` (video không tải nổi: vòng xoay, thanh dừng, mỗi lần `refresh` màn hình nháy + ↻ ×n) · `sunrise` (cửa sổ đêm → trời sáng · thấy mái nhà · có màu, 3 pha) · `bridge` (cây cầu vào sương, đèn lồng bước từng bước, sương tan, `pause`) · `signpost` (cột biển chỉ đường 2–4 tấm, `pick`) · `stairs` (ghim nhảy từng bậc, `landing` = nghỉ, `lift` = thang máy bị gạch) · `ledger` (trang sổ chia đôi, chữ viết tay hai cột, ô trống "…") · `momentum` (bánh xe đạp: đạp nặng rồi quay đà) · `drift` (đường dự định vs đường lệch vài độ → làng khác) · `chorus` (ai cũng góp ý: bong bóng to dần + rung, `quietAt` im lặng).
- `extras.mjs` của tập tra chữ → số đoạn cho thêm `quietAt exitAt pushAt goAt liftAt pauseAt`, mảng `refresh`, `rows` (cả `rc`). Nội dung tập để riêng ở `work/data.mjs`.
- Ảnh mới (CC0/PD, không cần ghi công): labyrinthe, boussole, piano, tarte-pommes, tram.

## Bộ beat "bình tĩnh" (2026-11-25, ep29)
- Ep29 (Be so calm it makes people nervous) thêm 7 beat vào `cozy-ep01/tools/story.mjs`: `wall`, `glass`, `roots`, `breathe`, `noise`, `lid`, `pause` (tham số ở đầu khối BEATS, mục "calm kit"). Tất cả 2D; `glass` tween `attr:{d}` của mặt nước (cùng số điểm); `roots` đặt `svgOrigin` tán cây một lần ở t=0; `wall` dùng góc xoay tuyệt đối (giá trị tương đối `+=` bị `check` báo lỗi khi có hai tween cùng thuộc tính).
- 10 hình `k:` mới: table, vis, placard, soupe, bus, verre, agenda, fromage, balle, recu.
- `tools/story-preview.mjs calm` = 6 cảnh mẫu trên audio ep17.
- Ảnh mới trong `data/photos/` (CREDITS.md): table-pliante, bus-interieur, soupe-casserole, racines-arbre, assiette-fromage. CC BY cần ghi công: table-pliante, soupe-casserole, racines-arbre, assiette-fromage.
- Ep29 làm theo quy trình script → words của ep27 (`work/align.mjs` … `rebuild.sh`); `extras.mjs` tra chữ → số đoạn thêm `windAt rootAt vanishAt pauseAt playAt popAt calm pushes`.

## Bộ beat "regard des autres" (2026-11-25, ep30)
- Ep30 (Why you care so much what others think) thêm 6 beat vào `cozy-ep01/tools/story.mjs` (mục "regard des autres kit"): `spotlight`, `zoomout`, `eggs`, `brush`, `tally`, `scroll`. Tất cả 2D; `zoomout` đặt `transformOrigin` + scale một lần ở t=0 rồi tween về scale 1; `eggs` lắc trứng bằng `svgOrigin` trong chính tween (mỗi quả một lần).
- 3 hình `k:` mới: bouilloire, coude, bougies. `tools/story-preview.mjs gaze` = 5 cảnh mẫu trên audio ep17.
- Ep30 làm theo quy trình script → words của ep29 (`work/align.mjs` … `rebuild.sh`); `extras.mjs` tra chữ → số đoạn thêm `dimAt outAt cutAt`, mảng `marks strokes others`. Ảnh dùng lại: corbeille-pain, cinema-salle.

## Bộ beat "routine" (2026-11-25, ep31)
- Ep31 (My daily routine) thêm 7 beat vào `cozy-ep01/tools/story.mjs` (mục "routine kit"): `alarm` (đồng hồ báo thức kim chỉ đúng `time`, rung + sóng âm mỗi `rings`, `offAt` tắt) · `toaster` (cần gạt xuống, khe đỏ rực, bánh bật lên ở `popAt`) · `pomodoro` (vòng tròn cạn dần, số đếm ngược bằng `textContent`, `breakAt` = ding + vòng xanh + pause) · `daycycle` (vòng cung 6 h → 22 h, mặt trời/trăng đi theo giờ từng `steps`, màu trời đổi, nhãn giờ tự né mặt đất) · `lamp` (phòng khách tối: `offAt` tắt đèn trần, `onAt` đèn nhỏ toả quầng ấm) · `fridge` (cửa tủ lạnh mở — `svgOrigin` một lần ở t=0 — đồ ăn hiện lên kệ) · `seek` (kính lúp nhảy qua từng đồ vật, `foundAt` khoanh + ✓ đồ cần tìm).
- 15 hình `k:` mới: reveil tartine oreiller pyjama chaussette chaussons gourde carnet pomme plante bocal casserole grillepain poireau omelette. `tools/story-preview.mjs routine` = 5 cảnh mẫu trên audio ep17.
- Ep31: voice thiếu một đoạn của script (sau « Moi, je regarde » mất câu omelette + lượt của Léa về pâtes aux poireaux) → whisper/align dồn 50 chữ vào 1 s. Đã sửa `work/script.txt` cho khớp audio. Mẹo kiểm: tìm chuỗi ≥ 3 chữ có `s` cách nhau < 0,05 s trong `assets/words.json` sau `align.mjs`.
- Lưu ý `extras.mjs`: mảng con dạng `[[r,c]]` (vd. `others` của `window`) bị hàm `sub` biến thành object — để mặc định hoặc thêm ngoại lệ.

## Cảnh `conservatoire` + bộ beat "discipline" (2026-12-02, ep33)
- Ep33 (How to be more disciplined) thêm cảnh ngồi `conservatoire` (label "44. Salle de musique"): giấy dán tường kem có khuông nhạc mờ, ốp gỗ, cửa sổ vòm nhìn mái nhà đêm (sao `.star`), rèm nhung đỏ `.curtain`, piano đứng + bản nhạc + cây `.tige`, máy đếm nhịp với class mới **`.metro`** (con lắc ±22°, 0,5 s/nhịp, `svgOrigin` 442 318 — thêm ở `walkAmb` của demo và khối scene ambience của `build.mjs`), violon, guitar, kệ bìa nhạc, poster « Récital », nốt nhạc bay `.mote`. Luật trang phục: tránh Léa `camel cardigan vichy`, Mathieu `velours rouille chale jacquard`.
- 6 beat mới trong `cozy-ep01/tools/story.mjs` (mục "discipline kit"): `habitloop`, `streak`, `growth`, `sprout`, `focus`, `handoff` (tham số ở đầu khối BEATS). Tất cả 2D; chấm của `habitloop` chạy bằng keyframes lặp hữu hạn; `sprout` đặt `svgOrigin` từng nấc một lần ở t=0. `tools/story-preview.mjs discipline` = 6 cảnh mẫu trên audio ep17.
- Ep33 làm theo quy trình script → words (`work/align.mjs`, `chunk.mjs`, `merge.mjs`, `fixchunks.mjs`, `extras.mjs`, `combine.mjs`, `rebuild.sh`); `extras.mjs` tra chữ → số đoạn thêm `handAt thanksAt sortAt` và object `cue routine reward swap`.
- Lưu ý: hai phiên Claude cùng chạy `new-episode.mjs` một lúc sẽ cùng lấy một số tập (đã xảy ra với ep32) — chạy lần lượt. Tập tạo trước khi sửa `cozy-ep01/tools/*` thì phải chép lại file công cụ vào `cozy-epNN/tools/`.


## Bối cảnh `balcon` + bộ beat "maison" (2026-12-02, ep32)
- Cảnh ngồi mới `balcon` (43. Balcon au crépuscule): ban công Paris lúc chạng vạng, mặt tiền Haussmann đối diện (cửa sổ sáng `.glow`, một rèm đỏ `.curtain`), mái kẽm + ống khói, chim `.bird`, dây đèn `.bulbg`, lan can sắt uốn, bồn hoa phong lữ `.tige`, rèm voan cửa sổ nhà mình `.curtain`, chậu cây treo `#leaves` (pivot top), chậu cây `.lav`, sàn gạch nung, bàn xanh rêu. Chỉ dùng class chuyển động có sẵn. Luật tránh trùng tông (đồ cam/đỏ/xanh rêu) trong `pick-setup.mjs`.
- 9 beat mới trong `cozy-ep01/tools/story.mjs` (mục "maison kit", tham số ở đầu khối BEATS): `snooze` (đồng hồ báo thức số, SNOOZE bấm từng bước, `lateAt` = màn đỏ + dấu "En retard !") · `poll` (câu hỏi A/B/C cho khán giả, một thẻ được chọn, bong bóng bình luận gõ từng chữ) · `clutter` (sàn bừa bộn: chấm nhảy qua từng món tới đích; `clearAt` = đồ dạt sang hai bên, lối đi vẽ ra) · `curtains` (rèm kéo ra lúc `openAt`, ánh sáng tràn vào, mái nhà, chú thích viết tay) · `feed` (điện thoại cuộn bài "đời hoàn hảo", ♥ tăng; `me` = thẻ thật của mình; `downAt` = úp điện thoại) · `wash` (máy giặt: lo lắng rơi vào lồng quay; `doneAt` = ding, mảnh giấy gấp ✓) · `drain` (vòi sen: từng nỗi bực xoáy xuống lỗ thoát nước) · `converge` (2–5 con đường trong ngày đi về một bàn) · `hanger` (biển "Ne pas déranger" đung đưa trên tay nắm cửa, `flipAt` lật mặt).
- 6 hình `k:` mới: couverture sac clef panier serviette assiette. `tools/story-preview.mjs maison` = 7 cảnh mẫu trên audio ep17.
- Ep32 làm theo quy trình script → words (align 98,5 %); `work/extras.mjs` của tập này dùng thẳng số đoạn (chunks3.json đã chốt) thay vì tra chữ.
- Cùng ngày phiên "discipline" (ep33) thêm bộ beat riêng + cảnh `conservatoire` song song — hai bộ nằm ở khối riêng trong story.mjs.

## Cảnh `primeur` + bộ beat "habitudes saines" (2026-12-02, ep34)
- Ep34 (Healthy habits) thêm cảnh ngồi `primeur` (label "45. Primeur du coin"): tiệm rau quả buổi sáng — gạch men trắng trên ốp gỗ xanh sage, cửa kính lớn nhìn ra phố (mái hiên sọc xanh-trắng `.flag`, mặt tiền nắng), giá gỗ với cagettes táo / lê / cam / tỏi tây bên trái, bảng phấn "Fruits de saison" + cân đồng hồ bên phải, túi giấy + chuỗi tỏi treo `.flag`, chậu húng `.tige`, đèn thả `.glow`, bụi trong nắng `.mote`, sàn gạch caro. Chỉ dùng class chuyển động có sẵn. Luật trang phục: tránh Léa `chemise tartan vichy`, Mathieu `pull bomber carreaux` (xanh lá / đỏ).
- 6 beat mới trong `cozy-ep01/tools/story.mjs` (mục "habitudes saines kit", tham số ở đầu khối BEATS): `route` (bản đồ khu phố: vòng lớn vẽ qua từng điểm, `crossAt` mờ đi + dấu, `short` = tuyến ngắn màu xanh, chấm đi đi lại lại) · `lids` (hộp + nắp: vừa ✓ / to / nhỏ rơi ✗; nhãn dán) · `thread` (kim khâu mỗi ngày một mũi, ngày `gap` chỉ võng xuống, hôm sau thắt nút khâu tiếp — reprendre le fil) · `fallback` (bản dài vs bản ngắn: năng lượng cạn, thẻ dài mờ, thẻ ngắn tiến lên, dấu "ça compte !") · `unplug` (décrocher: laptop báo liên tục, rút phích + tia lửa, màn tắt, `relapseAt` bật lại một chút, `after` vật ấm áp hiện ra) · `buffer` (marge de manœuvre: thanh thời gian tới lá cờ, khối trễ rơi vào, các khối sau trượt vào vùng marge ✓; `tight` = thanh không marge tràn ✗).
- `tools/story-preview.mjs sante` = 6 cảnh mẫu trên audio ep17; cờ mới `--scene=<tên>` để thử bàn ở bối cảnh khác.
- Ep34 làm theo quy trình script → words (align 99,4 %); `extras.mjs` thêm khoá tra chữ `crossAt short tiredAt doneAt pullAt relapseAt delay` và mảng `stops tries days pings blocks`.
- Beat `daycycle` không hợp với các mốc giờ buổi tối sát nhau (nhãn chồng) → dùng `flow` cho một buổi tối.

## Cảnh `observatoire` + bộ beat "pensées" (2026-12-03, ep35)
- Ep35 (How to discipline your thinking) thêm cảnh ngồi `observatoire` (label "46. Observatoire"): mái vòm xanh đêm có gân + vòng đồng, chòm sao vẽ vàng, khe mái mở nhìn trời sao `.star` + trăng khuyết + sao băng (class mới **`.shoot`**: timeline con lặp mỗi 9 s), kính thiên văn đồng chĩa vào khe (giữa, sau bàn), bản đồ sao khung gỗ (trái), bảng tuần trăng (phải), mô hình hệ mặt trời có 3 hành tinh quay (class mới **`.orbit`**, `data-o` = tâm xoay SVG, `data-p` = giây/vòng — `svgOrigin` đặt trong đúng một tween mỗi phần tử), kệ sách thấp + quả địa cầu, đèn banker xanh `.glow`, bụi vàng `.mote`, sàn gỗ tối. `.orbit`/`.shoot` có ở `walkAmb` của demo và khối scene ambience của `build.mjs`. Luật trang phục: tránh Léa `pois jean torsade`, Mathieu `colroule blazer velours canard` (tối/xanh đậm chìm vào vòm).
- 5 beat mới trong `cozy-ep01/tools/story.mjs` (mục "pensées kit", tham số ở đầu khối BEATS): `film` (fait vs film: máy chiếu + màn, cuộn phim quay bằng `svgOrigin` một lần ở t=0), `inspect` (kính lúp + chi tiết nhấp nháy; vị trí chi tiết ước lượng theo số ký tự — tin nhắn ngắn ≤ 16 ký tự cỡ 110 px, dài hơn 76 px), `tabs` (cửa sổ trình duyệt, tab đang mở đổi màu nền), `rewind` (máy phát ⏪, thanh tiến trình scaleX, bộ đếm ×n bằng các `<b>` bật/tắt), `triage` (2–3 khay). Tiền tố CSS `st-q*`. Tất cả 2D, không clip-path/filter động.
- `tools/story-preview.mjs pensees` = cảnh mẫu trên audio ep35.
- Ep35 làm theo quy trình script → words (align 98,9 %); `extras.mjs` thêm khoá tra chữ `cutAt answerAt backAt stopAt note` và mảng `scenes clues tabs replays`. Nhiều cụm của tập đã là từ vựng tập trước (se faire des films, tirer des conclusions, ressasser, prendre du recul, reprendre le fil, mettre de côté, un brouillon) → chỉ đưa lên bảng, thẻ từ chọn từ mới.

## Cảnh `cloitre` + bộ beat "silence" (2026-12-03, ep36)
- Ep36 (Le pouvoir du silence) thêm cảnh ngồi `cloitre` (label "47. Cloître (abbaye)"): sân tu viện buổi chiều — tường đá vàng với 5 vòm tròn cột đôi (hoa văn mạch đá là `<pattern>` tô theo hình tường để không đè lên ô vòm), vườn giữa có đài phun nước (`.ripple`), hàng cây hộp + cây bách + oải hương (`.tige`), bồ câu (`.bird`), lá rơi (`.leaf`), đèn lồng nến (`.cflame` + `.glow`), biển gỗ « Silence, s'il vous plaît », bụi nắng (`.mote`). Chỉ dùng class ambience có sẵn, không sửa build.mjs. Luật trùng tông trong pick-setup: tránh `chemise tartan camel fleurs` (Léa), `pull bomber velours canard` (Mathieu).
- 6 beat mới trong `cozy-ep01/tools/story.mjs` (tham số ở đầu khối BEATS): `gap`, `shield`, `fire`, `seedling`, `hum`, `draft`; hình `k:frigo k:buche k:graine`. `tools/story-preview.mjs silence` = 6 cảnh mẫu trên audio ep17.
- Lưu ý: tên class CSS của beat phải mới hẳn — `.st-fi` đã có (thẻ ghi chú cũ, bị `opacity:0`), nên `fire` dùng `.st-fr*`. Đường vẽ dần dùng `stroke-dasharray="1 1.2"` + `dashoffset 1.1` để không lộ chấm đầu nét tròn.
- Ep36 làm song song với phiên ep35 (cùng sửa story.mjs / demo / pick-setup): chèn bằng anchor duy nhất, không ghi đè cả file.

## Cảnh `phare` + bộ beat "force mentale" (2026-12-04, ep37)
- Ep37 (12 things mentally strong people don't do, 34 phút) thêm cảnh ngồi `phare` (label "48. Phare (salle de veille)"): phòng trực hải đăng đêm bão — dải cửa kính khung sắt nhìn biển: mây `#clouds` trôi, mưa `.drop`, sóng `.wave`, thuyền `.boat` có đèn `.glow`, đèn bờ xa `.star`, tia đèn biển quét trời bằng class mới **`.sweep`** (xoay ±30° quanh `data-o`, 5 s/nhịp — thêm ở `walkAmb` của demo và khối scene ambience của `build.mjs`); bên trong: lăng kính Fresnel trên chân đồng giữa sau bàn (`.glow`), bánh lái tàu + phong vũ biểu « TEMPÊTE » + áo mưa vàng + cuộn dây bên trái, bàn « Journal de bord » + đèn dầu `.cflame` + « Carte marine » bên phải, cầu thang xoắn, bụi `.mote`, thảm đỏ, bàn xanh xám. Luật trang phục: tránh Léa `pois jean`, Mathieu `denim colroule blazer canard` (xanh đậm chìm vào ốp tường).
- 8 beat mới trong `cozy-ep01/tools/story.mjs` (mục "force mentale kit", tham số ở đầu khối BEATS): `remote`, `honk`, `pie`, `seats`, `detour`, `oven`, `steer`, `tent`. Tất cả 2D, chạy vòng bằng `repeat` hữu hạn tính theo độ dài cảnh. Âm tổng hợp mới `honk` (còi xe chung chung), `click` trong `sfx.mjs`. `tools/story-preview.mjs force` = 8 cảnh mẫu trên audio ep17.
- Lưu ý tên class: `.st-rc` (receipt), `.st-sr`, `.st-pz` (pause) đã có → bộ mới dùng `st-tv*` (remote), `st-cr*` (steer), `st-pi*` (pie), `st-hk* st-se* st-dt* st-ov* st-tn*`. Kiểm tra bằng `git show HEAD:cozy-ep01/tools/story.mjs | grep -oE "\.st-${p}[a-z0-9]*"` (zsh: phải viết `${p}`, `$p[...]` bị hiểu là chỉ số mảng).
- Ep37 làm theo quy trình script → words (align 98,9 %), `fixchunks.mjs` đọc `work/fix.json`; `extras.mjs` của tập này dùng thẳng số đoạn của chunks3.txt (không tra chữ) cho bảng, biểu cảm và cảnh. Whisper dồn 4 chữ « Tu as réussi à » vào 1435 s → đã giãn tay trong words.json.

## Bộ beat "argent" (2026-12-05, ep38)
- Ep38 (Save money or enjoy now?, 23,5 phút, cảnh `balcon`) thêm 6 beat vào `cozy-ep01/tools/story.mjs` (mục "argent kit", tham số ở đầu khối BEATS): `bank` (app ngân hàng: dòng giao dịch trượt vào, số dư đếm tới giá trị mới, xanh khi tiền vào / đỏ khi ra) · `advisors` (hai giọng trong đầu bằng đồ vật: máy tính "le comptable" vs bóng bay "l'organisateur de fêtes"; bong bóng thoại; `winAt` bên thắng chiếm giữa + dấu; `bothAt` cả hai ngồi chung một bàn nhỏ) · `cart` (mua online: thẻ sản phẩm → "Ajouter au panier" → bay vào giỏ, badge + tổng; `buyAt` Commander + dấu; `delivery`; `total: false` để ẩn tổng khi lời thoại không nói giá) · `cushion` (matelas de sécurité: imprévus rơi xuống đệm, đệm lún, vật nảy) · `jars` (hũ ngân sách: đồng xu rơi, mức vàng dâng) · `balance` (cân pour/contre nghiêng theo số nhãn; `third` = lựa chọn thứ ba ✓). Tiền tố CSS `st-bk st-av st-kt st-mz st-ja st-bz`.
- Hình `k:` mới: `velo lavelinge tirelire billet`. Âm tổng hợp mới `coin` trong `sfx.mjs`. Thành phố `Arles` trong `CITIES`. `handoff` nhận `thanks: false` (không hiện tim + « merci ! »).
- Ep38 làm theo quy trình script → words (align 98,5 %), `extras.mjs` dùng thẳng số đoạn của chunks3.

## Bộ beat "patience" (2026-12-06, ep39)
- Ep39 (Be patient or stop waiting?, 23,5 phút, cảnh `parc`) thêm 5 beat vào `cozy-ep01/tools/story.mjs` (mục "patience kit", tham số ở đầu khối BEATS): `seen` (chat: ✓ → « Vu ✓✓ », « … » hiện/tắt, đồng hồ chờ quay, trả lời + ♥) · `postpone` (« le bon moment » bị dời từng tháng trên lịch, rồi trôi khỏi lịch + « Pas de date ! ») · `loop` (vòng tròn ×n vs đường đi lên có mốc ✓) · `circles` (vòng trong « dépend de moi » / vòng ngoài « ne dépend pas de moi », dấu « J'ai fait ma part ✓ ») · `doors` (cửa mở « dans ma tête » → đóng sầm « dans la réalité »). Tiền tố CSS `st-vu st-pp st-sl st-ci st-do`. Tất cả 2D; `svgOrigin` đặt một lần ở t=0 (cánh cửa, kim đồng hồ, chấm vòng tròn), phần tử động dùng `xPercent` thay cho CSS transform; cửa dùng id riêng (không dùng `:nth-of-type` vì các nhãn cũng là `div`).
- Ep39 làm theo quy trình script → words (align 99,5 %), `extras.mjs` dùng thẳng số đoạn của chunks3. Nhiều cụm của tập đã là từ vựng tập trước (tourner en rond, faire le point, s'y prendre, remettre à plus tard, peser le pour et le contre) → chỉ đưa lên bảng, thẻ từ chọn từ mới.


## Bộ beat "belle vie" (2026-12-07, ep41)
- Ep41 (What makes a good life, 30,7 phút, cảnh `cloitre`) thêm 4 beat vào `cozy-ep01/tools/story.mjs` (mục "belle vie kit"): `cheque` (tấm séc to trượt vào, số tiền nảy, điều kiện ✱ đóng dấu dưới séc; `voidAt` gạch đỏ + dấu `voidText`) · `payslip` (bulletin de paie: dòng trượt vào, `missing` = dòng viết tay nét đứt với « ? » nhấp nháy) · `daybars` (thước giờ `from`→`to` + 1–3 thanh ngày, từng đoạn dài dần — so sánh trajet / travail / temps libre) · `web` (« tisser des liens »: nút quanh tâm, mỗi nút một sợi chỉ vẽ ra + sợi nhạt nối nút trước). Tiền tố CSS `st-cq st-ps st-db st-wb`. Tất cả 2D, không clip-path/filter động.
- Ep41 làm theo quy trình script → words (align 98,5 %, whisper chạy bằng `ggml-small.bin` vì không thấy model turbo), `fixchunks.mjs` đọc `work/fix.json`, `extras.mjs` dùng thẳng số đoạn của chunks3. Tập dài 30 phút → 15 từ vựng, 11 bảng, 24 cảnh. `daycycle`: các mốc giờ gần nhau (≤ 2 h) hoặc 18/20 h bị đè nhãn — để mốc cách xa nhau.

## Bộ beat "voie" (2026-12-10, ep42)
- Ep42 (How to find your purpose, 23,7 phút, cảnh `biblio`) thêm 2 beat vào `cozy-ep01/tools/story.mjs` (mục "voie kit"): `metro` (sơ đồ tuyến métro: tàu nhảy từng ga đúng chữ; `change` = nhãn « Changement » + tuyến thứ hai vẽ xuống, tàu đi tiếp) · `cone` (plot de chantier rơi + lắc cạnh rào công trường; thẻ viết tay từng dòng; `sign` = bảng « par ici, pour l'instant ➜ »; `gap` giãn khoảng cách khi có thẻ từ ở giữa). Tiền tố CSS `st-mt st-cn`.
- Sửa lỗi: beat `flap` (bảng giờ tàu) vỡ thành cột dọc từ ep36 vì class `.st-fr` trùng với beat `fire` → đổi thành `.st-fprow`.
- Whisper chạy bằng `ggml-small.bin` (không có turbo/medium) → mốc chữ trôi ~3 s ở 4:36–6:20 và 13:30–13:50. Công cụ mới trong `cozy-ep42/work/`: `pitch.mjs` (cắt audio theo khoảng lặng + cao độ → `segall.txt`), `turnfix.mjs` (khớp từng lượt thoại script vào lượt giọng nam/nữ đo được, `--apply`), `remap.mjs` (sửa tay vài đoạn), `timefix.mjs` (chữ bị whisper dồn vào 0 s). Thứ tự: align → timefix → turnfix --apply → remap.

## Bộ beat "growth" + cảnh `classe` (2026-12-10, ep43)
- Ep43 (How to build a growth mindset, 22,8 phút) thêm cảnh ngồi mới `classe` (lớp học Pháp xưa, `demo-animation-style.html`, đã thêm vào luật tránh trùng tông trong `tools/pick-setup.mjs`: Léa chemise/tartan/camel, Mathieu pull/bomber/canard/velours/rouille) và 8 beat vào `cozy-ep01/tools/story.mjs` (mục "growth kit"): `yet brain petitpas toise iceberg lesson zone reframe`. Preset xem thử `growth` trong `tools/story-preview.mjs`.
- Beat cầu thang mới đặt tên `petitpas` vì `stairs` đã có (case cũ đứng trước sẽ bắt mất). Tween `left` bị check báo `gsap_non_transform_motion` → cục tẩy của `reframe` dùng wrapper rộng 100 % + `xPercent`.

## Beat `jar` + tập "rester positif" (2026-12-12, ep44)
- Ep44 (How to stay positive every day, 27,9 phút, cảnh `phare`, Léa `mariniere`, Mathieu `raye`) thêm beat `jar` vào `cozy-ep01/tools/story.mjs` (mục "positivité kit"): hũ thuỷ tinh đầy mảnh giấy gấp; mỗi `draws` (1–4) nắp bật, hũ rung, một mảnh giấy bay ra và mở thành thẻ « câu »; `fix` + `fixAt` = gạch đỏ câu cũ, viết tay câu mới (xanh ✓). Tham số `jar` (nhãn trên hũ), `title`, `label`. Tiền tố CSS `st-bj*`. Dùng cho bocal à messages, bocal de gratitude, résolutions.
- Ep44 làm theo quy trình script → words (whisper `ggml-small.bin`, align 98,6 %), `turnfix --apply --only=…` cho 6 lượt lệch (bỏ lượt 496 vì cao độ 178 Hz mơ hồ), `work/chunkpitch.mjs` mới = cao độ trung vị từng đoạn để soát người nói. `extras.mjs` dùng thẳng số đoạn của chunks3.
- Bảng bắt đầu ngay sau một thẻ từ (thẻ 4,4 s) thì thẻ đè lên bảng → lùi bảng 1–2 đoạn. Ở ep44 `k:reveil` trong beat `icons` hiện trống → đã đổi sang `x:clock` (chưa rõ nguyên nhân).

## Cảnh `poterie` + 3 bảng mới + bộ beat "neuroplasticité" (2026-12-12, ep46)
- Ep46 (How to rewire your brain, 24,8 phút, Léa `vichy`, Mathieu `hoodie`, decor croissants + livres) thêm cảnh ngồi `poterie` (atelier de poterie) vào `demo-animation-style.html` (bàn xoay dùng `data-roll="40,45"`, không dùng `.orbit` vì bị nghiêng); luật tránh trùng tông trong `tools/pick-setup.mjs`: Léa foulard/torsade/camel, Mathieu velours/gilet/raye/jacquard.
- 3 kiểu bảng mới trong `cozy-ep01/tools/build.mjs`: `connect` (từ nối ghép hai nửa câu), `starter` (« À vous ! » câu mở đầu + ví dụ viết tay), `sort` (thẻ bay vào hai cột). FX mới `out`, `write` (clip-path), `sortL`/`sortR`. Mẫu trong `tools/board-preview.mjs`.
- 5 beat mới trong `story.mjs` (mục "neuroplasticité kit"): `pathway autopilot inflate boxed keys`; hình `k:croissant baguette cerveau bolrate piano`. Preset `rewire` trong `tools/story-preview.mjs`.
- Quy trình script → words (whisper `ggml-small.bin`, align 99,1 %, `turnfix --apply` 68 lượt). Lưu ý: tools của tập được chép lúc `new-episode` — sửa `cozy-ep01/tools` sau đó thì phải chép lại `build.mjs`/`story.mjs` vào tập.

## Cảnh `lac` + 2 bảng mới + bộ beat "stress" (2026-12-12, ep47)
- Ep47 (How to make stress your friend, 20,8 phút, Léa `rose`, Mathieu `rouille`, decor theiere + fleurs) thêm cảnh ngồi `lac` (51. Ponton au lac, matin) vào `demo-animation-style.html`: hồ núi lúc bình minh, `#clouds` trôi, `.glow` (mặt trời, cửa sổ nhà thuyền, đèn lồng), `.ripple` (ánh nắng trên mặt hồ), `.boat` (thuyền buồm, vịt, thuyền chèo), `.bird`, `.tige` (sậy). Đã thêm vào luật tránh trùng tông trong `tools/pick-setup.mjs` (tránh đồ xanh nhạt / xanh jean: lea chemise torsade tartan jean, mat denim pull canard bomber raye).
- 2 kiểu bảng mới trong `cozy-ep01/tools/build.mjs`: `innervoice` (bong bóng « la petite voix » + cột câu trả lời bình tĩnh ✓, bong bóng co dần theo `shrink1..4`) và `rescue` (hộp cứu thương, nắp `lid` bật, thẻ « phrases de secours » `flyout`). FX mới `shake shrink1..4 lid flyout`. Mẫu trong `tools/board-preview.mjs`.
- 3 beat mới trong `story.mjs` (mục "stress kit"): `spiral` (vòng luẩn quẩn quanh khuôn mặt, chấm đỏ chạy vòng elip — chấm nằm trong `<g scale(rx/ry,1)>` nên quay theo elip), `shrink` (mây thảm hoạ → thẻ vấn đề thật nhỏ), `load` (hộp chồng lên ba lô → chia cho người giúp). Preset `stress` trong `tools/story-preview.mjs`.
- Sửa `rewind`: chữ nhấn phóng 1,4× đè lên chữ bên cạnh → giờ 1,25× + `gap:.6em`. Không dùng tween `fontSize` (check báo `gsap_non_transform_motion`).
- Quy trình script → words như ep45 (whisper `ggml-small.bin`, align 98,4 %, không lượt nào cần sửa người nói). Mốc `[a, b]` trong `V` của `extras.mjs` phải viết không có dấu câu cuối (combine so sánh sau khi bỏ dấu). Story cách bảng ≥ 0,8 s, bảng liền nhau < 1,5 s gộp một lần chuyển (innervoice → rescue).

## Tập "se faire confiance à nouveau" — chỉ dùng lại thư viện (2026-12-13, ep48)
- Ep48 (How to trust yourself again, 21,6 phút, cảnh `phare`, Léa `chemise`, Mathieu `carreaux`, decor fleurs + macarons): chủ kênh yêu cầu **không vẽ mới** — chỉ phối lại ảnh cũ (`lampe-table` là running gag, `table-pliante`, `carnet-stylo`, `boussole`, `fauteuil-jaune`) và beat có sẵn. 15 từ vựng, 10 bảng (10 kiểu khác nhau), 31 cảnh. Ảnh CC BY cần ghi công: table-pliante.
- Sửa lỗi thư viện: beat `quote` dùng class `.st-qt` trùng với beat `tabs` (bộ "pensées", flex dọc) → chữ trích dẫn xếp mỗi từ một dòng từ ep35. Đổi class của `quote` thành `.st-qtx`.
- `inspect` với tin nhắn ngắn vẫn phóng chữ `detail` đè lên chữ bên cạnh → tập này thay bằng `quote` + `stamp`.
- Quy trình script → words như ep47 (whisper `ggml-small.bin`, align 98,2 %, cao độ khớp hết người nói).

## Tập "faire l'impossible" — chỉ dùng lại thư viện (2026-12-13, ep49)
- Ep49 (Do the impossible, 20,6 phút + outro, cảnh `piscine`, Léa `torsade`, Mathieu `bomber`, decor boule + livres): 12 từ vựng, 9 bảng (9 kiểu khác nhau: innervoice compare word steps rescue sort sketch starter idiom), 17 cảnh — không vẽ mới, ảnh xe đạp có sẵn (`velo-electrique`, `pompe-velo`, `roue-velo`). Ảnh CC BY cần ghi công: plaque-rue.
- Chủ kênh yêu cầu bỏ sàn kẻ caro của cảnh `piscine` cho đỡ rối mắt → sàn giờ là màu kem trơn trong `demo-animation-style.html` (áp dụng cho mọi tập dùng piscine về sau).
- Bối cảnh `atelier` (xưởng) có trong demo nhưng không có trong `pick-setup.mjs` → không chọn được.
- Quy trình script → words như ep48 (whisper `ggml-small.bin`, align 98,4 %, cao độ khớp người nói trừ 5 đoạn Mathieu nhại giọng / câu ngắn).

## Cảnh `secret` (jardin secret) — chỉ dùng lại thư viện animation (2026-12-13, ep50)
- Ep50 (Why keep your life private, 20,4 phút + outro, Léa `rose`, Mathieu `jacquard`, decor boule + macarons) thêm cảnh ngồi `secret` (52. Jardin secret) vào `demo-animation-style.html`: vườn kín sau bức tường đá vàng phủ thường xuân, cửa gỗ xanh vòm hé mở có nắng lọt qua (`.glow`), hoa hồng leo quanh vòm, biển « Privé » trên cánh cửa, chìa khoá treo đinh (`.flag`), tử đằng + dây thường xuân rủ (`.flag`), cánh hoa rơi (`.leaf`), bụi nắng (`.mote`), chậu tắm chim (`.ripple`), cẩm tú cầu, đèn lồng nến (`.cflame` + `.glow`), mao địa hoàng (`.tige`), bãi cỏ + đá lát, bàn vườn trắng, mây `#clouds` trôi. Chỉ dùng class ambience có sẵn. Luật trùng tông trong `tools/pick-setup.mjs`: tránh Léa `chemise tartan lilas fleurs`, Mathieu `pull bomber canard`.
- Story chỉ dùng beat có sẵn (draw, write, stamp, count, title, vs, map, photo, list, chat, zoomout, call, note, dream) + ảnh `corbeille-pain carnet-croquis tarte-pommes levain`. 15 từ vựng, 9 bảng (8 kiểu), 18 cảnh. Không có ảnh CC BY cần ghi công mới.
- Lưu ý: icon `x:smartphone` hiện trống trong `draw` → dùng `telephone` (ILLUS). Beat `arrow` với `from/to` ngang vẽ ra hai nét dọc từ mép trên (chưa rõ) → đã bỏ. Trong cảnh có thẻ từ, thẻ chiếm khoảng x 700–1240 → nội dung bên phải đặt x ≥ 1500; `stamp` chữ dài phóng rất to, giữ ≤ 15 ký tự.
- Quy trình script → words như ep49 (whisper turbo, align 98,5 %, cao độ khớp người nói trừ 5 câu ngắn của Mathieu).

## Cảnh `dessin` + 2 bảng mới + bộ beat "comeback" (2026-12-14, ep51)
- Ep51 (Make 2027 your comeback year, 21,5 phút + outro, Léa `camel`, Mathieu `colroule`, decor livres + fleurs) thêm cảnh ngồi `dessin` (53. Atelier de dessin) vào `demo-animation-style.html`: tường kem + ốp xanh xám, cửa sổ tuyết (`.snow` trong clipPath `#adwin`), dây tranh ghim (`.flag`, một bức « tasse ? » là running gag với beat `easel`), bụi nắng `.mote`, hai đèn `.glow`, đồng hồ `.clockhand`, giá vẽ + cốc, sàn xương cá. `tools/pick-setup.mjs`: tránh Léa `jean pois torsade`, Mathieu `denim blazer raye`.
- 2 kiểu bảng mới trong `build.mjs`: `between` (hai câu cực đoan ở hai đầu, câu thật ở giữa ✓) và `swap` (câu mẫu thành khối màu + bảng thay thế). Mẫu trong `tools/board-preview.mjs`. Một bảng `word` có thể ghi đè `word/tag/ipa/mean/ex/exEn` để giải thích cụm không phải thẻ từ (vd. « s'y remettre » ngay sau `swap`).
- 6 beat mới trong `story.mjs` (mục "comeback kit"): `form easel slots yearbar excuse later`.
- Lỗi đã gặp: `R2()` trả về **chuỗi** → cộng dồn vị trí bằng R2 bị nối chuỗi thành NaN (nhãn yearbar dồn về góc trái). Tính bằng số, chỉ R2 khi in ra. Streak không nhận `counter: false` (hiện « false : 0 »).
- Quy trình script → words như ep50 (whisper turbo, align 98,5 %, 11 chỗ gộp lại đoạn trong `fix.json`). Cao độ báo 5 đoạn Mathieu bắt đầu lượt bị đọc thành Léa (39, 318, 457, 476, 549) — để chủ kênh nghe lại.

## Bộ beat "vie privée" + bảng `trust` / `tone` (2026-12-14, ep50)
- Ep50 (Why keep your life private, cảnh `secret`) bổ sung theo yêu cầu chủ kênh "thêm cảnh, thêm cách giải thích": 4 beat mới trong `story.mjs` (mục "vie privée kit"): `ripple hops profile share` (CSS `st-vp*`); 2 kiểu bảng mới trong `build.mjs`: `trust` (cercles de confiance) và `tone` (trop froid ↔ trop flou). Ep50 dùng lại `detour` cho « le droit de changer de direction ».
- Sửa thư viện: `detour` `.st-dte` hạ xuống 452 px (trước đè nhãn « Route barrée »); hai biển `signs` dài vẫn có thể đè nhau → dùng 1 biển hoặc nhãn ngắn.

## Cảnh `gite` — chỉ dùng lại thư viện animation (2026-12-15, ep53)
- Ep53 (Can AI really be your new French teacher?, 21,6 phút + outro, Léa `lilas`, Mathieu `velours`, decor theiere + croissants) thêm cảnh ngồi `gite` (54. Gîte breton) vào `demo-animation-style.html`: phòng gîte quét vôi, đá granite hai mép, xà gỗ; cửa sổ chớp xanh (clipPath `#gtwin`) nhìn ra tường nhà hàng xóm + bụi cẩm tú cầu, chỉ một góc biển nhỏ trên trái có thuyền buồm `.boat`, `.ripple`, hải âu `.bird`, mây `#clouds`; phong lữ `.tige`, bụi nắng `.mote`, đèn `.glow`; ảnh « Vue sur mer ! », kệ « Livre d'or » + hải đăng nhỏ, giường hộp chăn caro (`#gtquilt`), giấy note « Pour voir la mer : monter sur le lit, se pencher à gauche » (running gag của tập), phao « Ty Mor », marinière treo `.flag`. `tools/pick-setup.mjs`: tránh Léa `mariniere torsade jean foulard`, Mathieu `raye denim gilet`.
- Không thêm beat mới: 33 cảnh dùng lại thư viện (scroll, chat, voice, karaoke, rewind, zoomout, letter, tally, pause, unveil, noise, notif, excuse, bars, map, count…), 11 bảng 11 kiểu (falsefriend sketch pronounce compare mistake fill gender quiz dodont rescue match). 15 từ vựng.
- Lưu ý bố cục: `rewind` câu > 5 chữ tràn khỏi khung player; `quote` dài tự xuống dòng « ? » lẻ; `letter` cần `width` ≥ 520 cho dòng ~20 ký tự; `stamp` chữ > 18 ký tự tràn mép phải khi x ≥ 1400; `fill` câu > ~35 ký tự tràn tờ giấy.
- Quy trình script → words như ep52 (whisper `ggml-small.bin`, align 98,2 %, 44 chỗ gộp lại đoạn trong `fix.json`). Cao độ báo 5 đoạn Mathieu mở lượt bị đọc thành Léa (274, 343, 427, 434, 510).

## Cảnh `bal` + bộ beat "bal" (2026-12-16, ep54)
- Ep54 (Make 2027 your hottest year yet, ~21,9 phút + outro, Léa `cardigan`, Mathieu `jacquard`, decor bougie + fleurs) thêm cảnh ngồi `bal` (55. Salle des fêtes) vào `demo-animation-style.html` và 7 beat `outfit wardrobe mirror catch bal dig fete` vào `cozy-ep01/tools/story.mjs` (xem SKILL.md). `pick-setup.mjs`: tránh Léa `pull camel vichy pois`, Mathieu `polo velours chale carreaux blazer rouille`.
- Bài học: beat `write` viết từng chữ khá chậm — bắt đầu ở chữ đầu đoạn, đừng đặt ở chữ cuối cảnh. Bảng `transform` lệch chữ với câu dài → đổi sang `tone`. Thẻ từ vựng (giữa trên) không đặt trong cảnh kể chuyện có nội dung giữa màn hình (bal, list giữa) — tách cảnh quanh mốc thẻ (ep54 tách `bal` thành 3 cảnh, dùng `start: 'pairs'`).

## Cảnh `asso` — chỉ dùng lại thư viện animation (2026-12-16, ep55)
- Ep55 (Take charge of your life, 20,4 phút + outro, Léa `mariniere`, Mathieu `polo`, decor livres + macarons) thêm cảnh ngồi `asso` (56. Salle de l'association, jeudi soir) vào `demo-animation-style.html`: tường kem + ốp chân tường xanh ngọc xám, hai đèn tuýp (`.glow`), cửa sổ đêm mưa (`.drop` trong clipPath `#aswin`, `.star`, đèn đường `.glow`), lò sưởi gang + giấy note « Chauffage ?? » (running gag), bảng ghim bần (`#ascork`) với tờ « Balade sonore », « Réunion de rentrée » (`.flag`), ảnh cinéma REX, « 1er jeudi du mois »; đồng hồ `.clockhand`; bảng « CLÉS » với chùm chìa « SALLE » đung đưa (`.flag`); xe đẩy cà phê: bình percolateur bốc hơi (`.vapeur`), cốc giấy, tarte aux mirabelles; áp phích « Cinéma Le Rex », kệ hộp « Lettres des spectateurs » + máy ghi âm + tai nghe, micro trên chân; chồng ghế xếp đỏ/xanh; sàn lino trơn. `pick-setup.mjs`: tránh Léa `chemise torsade`, Mathieu `canard pull`.
- Không thêm beat mới: 39 cảnh dùng lại thư viện (title, icons, quote, calendar, count, stamp, draw, write, text, petitpas, unveil, list, form, heart, status, clock, scroll, load (+shareAt), tug, dream, flap, chat, call, voice, hide…), 12 bảng 10 kiểu (word ×2, compare, sort, steps, idiom, starter ×2, rescue → sketch, mistake, match). 14 từ vựng.
- Lưu ý: bảng `rescue` tự thêm « » — không ghi « » trong `phrases`. `tug` nhãn dài tràn mép → nhãn ≤ 15 ký tự. `starter` mỗi ví dụ phải có đúng số dòng = số `starters`. Story phải kết thúc ≥ 0,8 s trước bảng (cảnh 1:00 rút còn c27–28).
- Quy trình script → words như ep54 (whisper `ggml-small.bin` — không có model turbo trên máy, align 98,2 %, 31 chỗ gộp lại đoạn trong `fix.json`). Cao độ báo 2 câu ngắn của Mathieu bị đọc thành Léa (59,8 s « Aujourd'hui, on parle », 862,6 s « Non, ça va. ») — người nói lấy theo script.

## Cảnh `papeterie` — chỉ dùng lại thư viện animation (2026-12-20, ep56)
- Ep56 (How to increase happiness, ~21,2 phút gồm outro, Léa `chemise`, Mathieu `gilet`, decor `fleurs` + `macarons`) thêm cảnh ngồi `papeterie` (57. Papeterie de quartier) vào `demo-animation-style.html`: tường kem sọc nhạt + ốp gỗ đất nung, hai đèn đồng `.glow`; cửa sổ vòm bên trái (`#ppwin`) có mây `#clouds`, chim `.bird`, mái hiên sọc `.flag`, bồn hoa 3 quả dâu tây `.tige` (Easter egg); giá gỗ « CARTES POSTALES » + móc chú cá giấy `.flag` (Easter egg của Sami); kệ sổ tay, hũ bút chì màu, lọ mực, bảng phấn « Petits bonheurs », đồng hồ `.clockhand`; tủ ngăn kéo gỗ bên phải có ngăn « Cartes » hé mở lộ chồng bưu thiếp (Easter egg của bà ngoại), cuộn washi tape, phong bì, chậu cây `.tige`; bụi nắng `.mote`, sàn gỗ sồi ấm. `pick-setup.mjs`: tránh Léa `cardigan camel pull`, Mathieu `velours rouille polo`.
- Không thêm beat mới: 32 cảnh dùng lại thư viện (title, clock, stamp, vs, draw, write, heart, list, call, icons, quote, count, bars, calendar, moodline, burst, tug, sprout, chat, seats, zoomout, fete, fridge, note, letter), 10 bảng 10 kiểu khác nhau (sketch, compare, rescue, word, steps, idiom, mistake, between, starter, match). 14 từ vựng B1–B2.
- Quy trình script → words như ep55 (whisper `ggml-small.bin`, align 97,1 %, 0 đoạn > 50 ký tự, 0 cụm lệch nhịp). Cao độ khớp theo script (chỉ 3 câu ngắn sát ngưỡng: 35,6 s, 686,5 s, 1006,7 s).

## Cảnh `couture` + bộ beat "réinvention" (2026-12-21, ep58)
- Ep58 (How to effortlessly reinvent yourself, ~17,9 phút gồm outro, Léa `pull`, Mathieu `pull`, decor `bougie` + `theiere`) thêm cảnh ngồi `couture` (58. Atelier de couture) vào `demo-animation-style.html`: tường linen kem sọc mảnh + ốp gỗ xanh xám, đèn đồng `.glow`; cửa sổ vòm trái (`#ctwin`) nhìn mái nhà + `#clouds` + `.bird` + chậu cây `.tige`; ma-nơ-canh gỗ mặc sơ mi xanh + thước dây vàng (Easter egg áo sơ mi Mathieu) cạnh giá treo áo len xám + thẻ giấy đung đưa `.flag`; kệ cuộn chỉ màu + xấp vải + bảng phấn « Atelier Couture / retouches · nouveaux départs »; đồng hồ `.clockhand`; kệ phải có hũ nút áo, gối kim, kéo, khung phác thảo « La chemise », thẻ giấy « Étiquette » `.flag`, chậu cây `.tige`, bụi nắng `.mote`. `pick-setup.mjs`: tránh Léa `chemise foulard camel torsade`, Mathieu `velours gilet raye canard`.
- 3 beat mới tái sử dụng trong `cozy-ep01/tools/story.mjs` (kit "réinvention", tiền tố CSS `st-rn*`): `peel` (bóc nhãn dán « Étiquette » lộ chữ viết tay xanh bên dưới + stamp), `tryon` (thử 2 lần: 1re fois lúng túng → mũi tên vẽ ra → 2e fois vững vàng ✓), `ticket` (vé tàu cổ điển Saint-Lazare ➜ Rouen, giấy note do dự bay đi, dấu « JE VIENS ! » đóng xuống góc dưới phải). Thêm `k:poire`, `k:fer` vào `KICON` và tọa độ `Rouen` vào `CITIES`.
- 14 từ vựng B1–B2 (không lặp ep01–57), 8 bảng 8 kiểu (`compare innervoice between sort sketch rescue starter steps`), 28 cảnh stories (8 cảnh dày trong 2 phút đầu), 37 biểu cảm, 10 minh hoạ. Align 98,1 %, 0 đoạn > 50 ký tự.

## Cảnh `baie` + beat `tide` (2026-12-19, ep56)
- Ep56 (Visualize the life you want, 21,9 phút + outro, Léa `tartan`, Mathieu `colroule`, decor croissants + fleurs) thêm cảnh ngồi `baie` (57. Maison à la baie vitrée, Bretagne) vào `demo-animation-style.html`: baie vitrée rất lớn (clipPath `#bvwin`) nhìn ra biển — mây `#clouds`, `.bird`, mũi đất có hải đăng nhỏ, biển `.ripple`, `.boat`, bọt sóng `.wave`, cát, đá, viên sỏi được khoanh; mưa `.drop` + vệt muối trên kính. Bên trong: rèm `.curtain`, đèn `.glow`, áo mưa vàng (`.flag`), bốt, xô + cây gạt kính, note « Les vitres : qui ?? » (running gag), kệ « Horaires des marées », ảnh sỏi « 17 h 12 », hũ vỏ sò, lan `.tige`, bánh mì bơ « SALÉ », sàn sồi + thảm bện. `pick-setup.mjs`: tránh Léa `mariniere torsade jean foulard`, Mathieu `raye denim gilet canard`.
- Beat mới `tide` trong `cozy-ep01/tools/story.mjs` (nước triều dâng): `steps: [{level 0–1, text, c, w}]` nước dâng theo từng mốc, khoanh đỏ nét đứt quanh rocher, `goneAt`/`goneText` = rocher biến mất dưới nước + dấu; `from`, `title`, `width`, `x`, `y`. Thêm CITIES `Lorient`, `Quimper`, `Blois`.
- 37 cảnh (dùng lại thư viện + `tide`), 12 bảng (word, family, starter ×2, idiom, timeline, formula, sketch ×2, rescue, compare, match). 15 từ vựng, 32 biểu cảm, 11 minh hoạ.
- Lưu ý: con dấu `stamp` rộng ~800 px với chữ dài → đặt giữa hai `draw` ở x 340 / 1570 và rút chữ (« deux élastiques »). Bản đồ: nhiều ghim gần nhau đè nhãn → mỗi map một ghim nếu nhãn dài.
- Quy trình script → words như ep55 (whisper `ggml-small.bin`, align 98,3 %, 19 chỗ gộp lại trong `fix.json`). Cao độ lệch script ở 2:16, 3:54, 7:29 — giữ người nói theo script.

## Tập "changer si vite" — chỉ dùng lại thư viện (2026-12-20, ep57)
- Ep57 (How to level up so fast they won't recognize you, 20,2 phút + outro, cảnh `conservatoire`, Léa `chemise`, Mathieu `gilet`, decor croissants + boule): không vẽ mới, không thêm beat. 24 cảnh (map, write, draw, quote, vs, receipt, stamp, growth, list, count, icons, clock, chat, dream, alarm, call, note, heart), 11 bảng 10 kiểu (timeline, tone, word ×2, scale, sketch, rescue, steps, compare, dodont, starter). 15 từ vựng, 42 biểu cảm, 8 minh hoạ.
- Lưu ý bố cục: hai cảnh ở hai đoạn liền nhau vẫn bị báo chồng nhau → chừa ít nhất một đoạn ngồi bàn ở giữa. `scale` nhãn > ~12 ký tự đè nhau → nhãn ngắn. `transform` lại đè chữ với `fromTag`/`toTag` (câu ngắn cũng bị) → thay bằng `dodont` (`doHead`/`dontHead` đã tự có ✓/✗). `quote` dài ở y 220 tràn xuống `vs` bên dưới → dùng `write` một dòng. `count` nhãn dài ("200 personnes") xuống dòng đè hình bên dưới. `stamp` gần mép phải bị cắt → chữ ngắn.
- Quy trình script → words như ep56 (whisper `ggml-small.bin`, align 97,5 %, 60 chỗ gộp lại trong `fix.json`). Cao độ lệch script ở 4:27, 5:40, 12:42, 16:34 (nhại giọng) — giữ người nói theo script.

## Cảnh `cafelivres` + bộ beat "lock-in" (2026-12-21, ep58)
- Ep58 (Lock in 2027, 18,2 phút + outro, Léa `vichy`, Mathieu `canard`, decor croissants + livres) thêm cảnh ngồi `cafelivres` (58. Café-librairie près du marché) vào `demo-animation-style.html`: cửa kính lớn (clipPath `#clwin`) nhìn sang bên kia phố lát đá — tiệm hoa mái hiên xanh « FLEURS », xô tulip trên vỉa hè, bảng « Bouquet du jour », tiệm bánh cửa cuốn kéo nửa chừng, xe giao hàng « Livraisons », chim `.bird`; bên trong: tủ sách cũ có nhãn giá + biển « Livres à vendre — pas à emprunter ! » (running gag của tập), thùng « tout à 2 € », dương xỉ treo `.tige`, quầy kẽm + máy espresso `.vapeur`, bảng « La carte », đồng hồ gần trưa `.clockhand`, đèn thả `.glow`, bụi nắng `.mote`, sàn caro đen trắng. `pick-setup.mjs`: tránh Léa `rose camel`, Mathieu `velours rouille`.
- 5 beat mới trong `cozy-ep01/tools/story.mjs` (mục "lock-in kit", CSS `.st-lkc`): `crossing` (traverser la rue — chấm « moi » ra mép đường rồi lùi lại mỗi `hesitate`, `crossAt` băng qua vạch kẻ, thẻ bên kia sáng + dấu) · `sidequest` (thẻ mục tiêu ghim + đồng hồ; mỗi `steps` một việc phụ dẫn sang việc khác theo đường chấm, kim quay, mục tiêu mờ dần; `lookAt` dấu « presque midi ! ») · `rummage` (túi thể thao rung, đồ bật ra rồi rơi lại « … » — giả vờ tìm; `invite` bong bóng tin nhắn, túi kéo khoá + dấu) · `reschedule` (dải tuần, khối việc ở `from`, giấy note `note`; `moveAt` trượt sang `to`, ngày trống sáng xanh với `keep`) · `recorder` (máy ghi âm ● REC nhấp nháy, sóng âm dài dần; mỗi `sounds` cột to lên + nhãn). Thêm CITIES `Dieppe`. Xem thử `node tools/story-preview.mjs lockin --snapshot`.
- 33 cảnh, 10 bảng 8 kiểu (idiom, compare, timeline ×2, tone, sketch, innervoice, steps, word, starter). 13 từ vựng, 30 biểu cảm, 6 minh hoạ.
- Lưu ý: story phải cách bảng ≥ 0,8 s và cách story khác ít nhất một đoạn; bong bóng minh hoạ không được đặt ngay đoạn kế sau story (3,8 s chạm vào story). Quy trình script → words như ep57 (align 96,9 %, 1 chỗ gộp trong `fix.json`).

## Cảnh `friperie` + bộ beat "réinvention" (2026-12-21, ep59)
- Ep59 (How to effortlessly reinvent yourself, 17,5 phút + outro, Léa `pull`, Mathieu `pull`, decor boule + bougie) thêm cảnh ngồi `friperie` (59. Friperie seconde main) vào `demo-animation-style.html`: cửa kính khung đỏ rượu nhìn ra phố nắng (`#clouds`, `.bird`, mặt tiền, mái hiên đỏ, xe đạp), chữ « Friperie · Seconde main »; trái: kệ mũ + áo len gấp, giá treo 7 sơ mi có mác giá đung đưa (`.flag`), một sơ mi xanh « essayez-moi ! » (running gag chiếc sơ mi của Mathieu); phải: phòng thử rèm nhung đỏ (`.curtain`) + gương + biển « Cabine d'essayage », bảng phấn « Tout à 5 € · Osez essayer ! », đồng hồ `.clockhand`, đèn thả `.glow`, cây `.tige`, bụi nắng `.mote`, sàn gỗ + thảm tròn. Không đặt gì cao ở x 1200–1500 (sau đầu Mathieu — đã bỏ giá treo mũ vì trông như Mathieu đội mũ). `pick-setup.mjs`: tránh Léa `rose vichy`, Mathieu `chale carreaux rouille`.
- 4 beat mới trong `cozy-ep01/tools/story.mjs` (mục "réinvention kit", CSS `.st-rvc`): `sticker seatpick coats dancemirror` (xem SKILL.md). Thêm CITIES `Rouen`. Preset `reinvent` trong `tools/story-preview.mjs`.
- 39 cảnh (11 cảnh trong 2 phút đầu), 8 bảng 8 kiểu (starter, innervoice, idiom, compare, sketch, rescue, word → formula). 14 từ vựng, 29 biểu cảm, 7 minh hoạ.
- Lưu ý: beat `write` chậm — đặt ở chữ đầu đoạn, chữ ngắn (< 30 ký tự); `quote` tự thêm « — » trước `by`; nhãn bản đồ hai thành phố gần nhau (Paris/Rouen) đè nhau → chỉ ghi nhãn một ghim.
- Quy trình script → words như ep58 (whisper `ggml-small.bin`, align 98,1 %, 38 chỗ gộp lại đoạn trong `fix.json`). Cao độ lệch script ở 4:08, 8:11, 12:16, 13:22, 15:08, 15:19, 16:30 (câu ngắn) — giữ người nói theo script.

## Cảnh `velos` + bộ beat "1 %" + 3 kiểu bảng mới (2026-12-22, ep60)
- Ep60 (How to think like the top 1 percent, 20,6 phút + outro, Léa `rose`, Mathieu `carreaux`, decor fleurs + boule) thêm cảnh ngồi `velos` (60. Atelier vélos au bord du canal) vào `demo-animation-style.html`. Bảng phấn đặt thấp và lệch trái để logo kênh không che chữ.
- 7 beat mới trong `cozy-ep01/tools/story.mjs` (mục "« 1 % » kit"): `samelife affiche stylos quiproquo attente micro paralleles` (xem SKILL.md). Preset `onepct` trong `tools/story-preview.mjs`.
- 3 kiểu bảng mới trong `cozy-ep01/tools/build.mjs`: `precise`, `anatomy`, `fork` (mẫu trong `tools/board-preview.mjs`).
- 47 cảnh, 9 bảng 9 kiểu (precise, idiom, timeline, dodont, rescue, fork, anatomy, innervoice, starter). 14 từ vựng, 32 biểu cảm, 9 minh hoạ.
- Lưu ý: `call` không nhận icon `x:` (vòng tròn trống) → dùng `initial`; `clock` luôn bắt đầu từ 12 h → muốn chỉ giờ cụ thể dùng `alarm` với `time`; `k:cle` là USB, chìa khoá là `k:clef`; `idiom`: `literal` + `meaning` ngắn (một dòng) để câu ví dụ không chạm phụ đề; `count` nhãn ngắn (chữ dài xuống dòng).
- Dựng lại cả tập: `sh cozy-ep60/work/rebuild.sh`; chụp nhanh nhiều mốc song song: `work/snap.sh <thư mục> t1,t2,…`.
- Quy trình script → words như ep59 (whisper `ggml-small.bin`, align 96,9 %). Cao độ lệch script ở 5:47, 8:29–8:30, 9:29, 10:01, 12:40, 13:55–13:57, 14:13, 14:38, 16:53 — giữ người nói theo script.

## Cảnh `cartons` + bộ beat "bien comme on est" + 3 kiểu bảng mới (2026-12-22, ep61)
- Ep61 (The myth of self-improvement, 20,7 phút + outro, Léa `foulard`, Mathieu `hoodie`, decor boule + bougie) thêm cảnh ngồi `cartons` (61. Appartement fraîchement emménagé) vào `demo-animation-style.html`. Đồ quan trọng đặt x < 480 hoặc x > 1590 (Léa và Mathieu che phần giữa hai bên cửa sổ). `pick-setup.mjs`: tránh Léa `cardigan camel rose`, Mathieu `velours rouille`.
- 8 beat mới trong `cozy-ep01/tools/story.mjs`: `titres etagere petanque mealprep coulisse tremble enorme croute` (preset `bien`); 4 hình `k:` mới. 3 kiểu bảng mới trong `cozy-ep01/tools/build.mjs`: `decode replay inverse`.
- 57 cảnh, 7 bảng 7 kiểu (timeline, idiom, word, inverse, compare, decode, replay). 13 từ vựng, 41 biểu cảm, 6 minh hoạ.
- Lưu ý: `calendar` cần d + 0,5 s mới lật tới tờ cuối; `hanger` chỉ chứa chữ rất ngắn; `battery` không đặt trước cửa sổ của `chambre`.
- Quy trình script → words như ep60 (align 97,7 %). Cao độ lệch script ở 1:04, 2:47, 6:50, 11:27, 14:10, 18:57 (câu ngắn) — giữ người nói theo script.

## Cảnh `quaimetro` + bộ beat "moins, mais mieux" + 2 kiểu bảng mới (2026-12-22, ep62)
- Ep62 (Live more by doing less, 21,1 phút + outro, Léa `cardigan`, Mathieu `jacquard`, decor theiere + macarons) thêm cảnh ngồi `quaimetro` (62. Quai de métro « Prends ton temps ») vào `demo-animation-style.html`. Class ambience mới `.rame` (tàu vào ga ~70 s một lần) có ở cả demo và `cozy-ep01/tools/build.mjs`. `pick-setup.mjs`: tránh Léa `torsade chemise tartan`, Mathieu `canard bomber pull gilet`.
- 7 beat mới trong `cozy-ep01/tools/story.mjs`: `rame enface defile moitie vases housse plateau` (preset `moins`), 13 hình `k:` mới. 2 kiểu bảng mới trong `build.mjs`: `subtext remaining`.
- 60 cảnh, 9 bảng 9 kiểu (compare, word, idiom, remaining, replay, formula, sketch, starter, subtext). 15 từ vựng, 31 biểu cảm, 6 minh hoạ. Ảnh CC BY cần ghi công: levain.
- Quy trình script → words như ep61 (align 97,7 %). Cao độ lệch script ở 7:07, 12:56, 15:38, 16:07, 20:28, 21:02 (câu ngắn) — giữ người nói theo script.

## Cảnh `papeterie` + bộ beat "tenir un journal" + 2 kiểu bảng mới (2026-12-22, ep63)
- Ep63 (How to change your life by journaling in 2027, 21,6 phút + outro, Léa `pull`, Mathieu `blazer`, decor livres + theiere) thêm cảnh ngồi `papeterie` (63. Papeterie « Carnets & plumes ») vào `demo-animation-style.html`: tiệm giấy bút tối cuối tháng 12, tuyết ngoài cửa kính, dây « 2027 », carnet xanh có hoá đơn thò ra, ghế đẩu « bancal », bộ polar 1–8, « Point relais ». `pick-setup.mjs`: tránh Léa `jean torsade camel`, Mathieu `denim canard rouille`.
- 9 beat mới trong `cozy-ep01/tools/story.mjs` (giữa hai mốc `« tenir un journal » kit` … `<end ep63 kit>`): `journal tabouret relecture gobelet polar relais enveloppe stylo comte` (preset `journal`), 7 hình `k:` mới. 2 kiểu bảng mới trong `build.mjs`: `trait niveaux`.
- 67 cảnh, 7 bảng 7 kiểu (idiom, formula, decode, trait, anatomy, niveaux, starter). 13 từ vựng, 36 biểu cảm, 4 minh hoạ.
- Lưu ý: chữ viết tay từng ký tự phải có class `st-write` (nếu không chữ hiện sẵn từ đầu cảnh); `journal` ~30 ký tự một dòng.
- Quy trình script → words như ep62 (align 97,2 %). Cao độ lệch script ở 12:47, 15:28, 19:33, 20:50 (câu ngắn / nhại giọng) — giữ người nói theo script.
- Ep63 và ep64 làm song song, cùng sửa thư viện: chỉ chèn theo mốc (`work/patch_lib.py`), không ghi đè cả file.

## Cảnh `fenetre` + bộ beat "la vie est simple" + 2 kiểu bảng mới (2026-12-22, ep64)
- Ep64 (Life is simple, why do we complicate it?, 21,3 phút + outro, Léa `torsade`, Mathieu `colroule`, decor theiere + croissants) thêm cảnh ngồi `fenetre` (64. La table près de la fenêtre) vào `demo-animation-style.html`. Class ambience mới `.creneau` (xe đỗ mãi không vào, ~33 s) và `.livreur` (xe đạp giao hàng, ~38 s) có ở cả demo và `cozy-ep01/tools/build.mjs`. `pick-setup.mjs`: tránh Léa `pull camel`, Mathieu `polo velours`.
- 6 beat mới trong `cozy-ep01/tools/story.mjs`: `ponctu raccompagne memebruit descente rayon creneau` (preset `simple`), 7 hình `k:` mới. 2 kiểu bảng mới trong `build.mjs`: `moities contourner`.
- 55 cảnh, 8 bảng 7 kiểu (anatomy ×2, sort, moities, idiom, contourner, starter, formula). 15 từ vựng, 36 biểu cảm, 7 minh hoạ. Không dùng ảnh thật.
- Quy trình script → words như ep62 (align 97,1 %). Cao độ lệch script ở 4:05, 6:50, 10:00, 12:32, 13:32, 13:53, 21:00 (câu ngắn) — giữ người nói theo script.
- Ep63 do một phiên khác làm cùng lúc; hai phiên sửa chung `story.mjs`/`build.mjs`/demo → chèn bằng script vá, không ghi đè cả file.

## Đổi tên cảnh ep63: `papeterie` → `carnets` (2026-12-22)
- Hai máy cùng đặt tên cảnh `papeterie`: `papeterie` = 57. Papeterie de quartier; cảnh của ep63 (63. Papeterie « Carnets & plumes ») nay là `carnets`.
- GitHub chỉ giữ thư viện cảnh + animation; thư mục tập và mp3 ở lại trên máy.

## Cảnh `alcove` + bộ beat "introvertis" + 2 kiểu bảng mới (2026-12-23, ep65)
- Ep65 (The Power of Introverts, 20,6 phút + outro, Léa `vichy`, Mathieu `velours`, decor drapeau + livres) thêm cảnh ngồi `alcove` (65. Le coin tranquille) vào `demo-animation-style.html`. Class ambience mới `.fete .discolum .araignee` có ở cả demo và `cozy-ep01/tools/build.mjs`. `pick-setup.mjs`: tránh Léa `chemise tartan jean`, Mathieu `colroule blazer pull bomber canard denim`.
- 8 beat mới trong `cozy-ep01/tools/story.mjs`: `bulletin double chaises decalage chevauche initiales refuge seuil`, 5 hình `k:` mới. 2 kiểu bảng mới trong `build.mjs`: `trio sonde`.
- 59 cảnh, 8 bảng 8 kiểu (word, trio, replay, compare, sonde, rescue, anatomy, formula). 15 từ vựng, 44 biểu cảm, 6 minh hoạ. Không dùng ảnh thật.
- Quy trình script → words như ep64 (whisper `ggml-small.bin`, align 97,6 %). Cao độ lệch script ở 6:51 và 20:29 (câu rất ngắn) — giữ người nói theo script.
- Dựng lại: `sh cozy-ep65/work/rebuild.sh`; vá thư viện: `work/patch_{story,scene,build}.py` (chèn theo mốc, vì ep66 làm cùng lúc).

## Cảnh `brocante` + bộ beat "s'en faire moins" + 2 kiểu bảng mới (2026-12-23, ep66)
- Ep66 (The less you care, the happier you'll be, 21 phút + outro, Léa `fleurs`, Mathieu `denim`, decor theiere + livres) thêm cảnh ngồi `brocante` (66. Brocante du dimanche) vào `demo-animation-style.html`. Class ambience mới `.pigeon` có ở cả demo và `cozy-ep01/tools/build.mjs`. `pick-setup.mjs`: tránh Léa `cardigan camel jean`, Mathieu `velours rouille gilet`.
- 7 beat mới trong `cozy-ep01/tools/story.mjs` (giữa hai mốc `« s'en faire moins » kit` … `<end ep66 kit>`): `souvenir remarque grille girouette fanfare dehors regards` (preset `moinssoucis`), 14 hình `k:` mới. 2 kiểu bảng mới trong `build.mjs`: `touche coupure`.
- 72 cảnh, 8 bảng 8 kiểu (moities, anatomy, decode, tone, trait, coupure, rescue, touche). 13 từ vựng, 38 biểu cảm, 2 minh hoạ. Không dùng ảnh thật.
- Quy trình script → words như ep64 (align 97,7 %). Cao độ lệch script ở 2:38, 5:47, 6:06, 8:09, 13:35, 14:24 (câu ngắn) — giữ người nói theo script.
- Ep65 do một phiên khác làm cùng lúc: chèn thư viện bằng script vá (`work/patch_*.py`), không ghi đè cả file.

## 20 cảnh ngồi + 20 kiểu bảng mới (2026-12-23)
- Cảnh 67–86 trong `demo-animation-style.html`: `chocolaterie rucher telepherique aquarium manege horloger bouquinistes parfumerie moulin montgolfieres verger imprimerie loge patinoire salonthe jouets aeroport calanque camargue coiffeur`. Vẽ bằng bộ hàm chung `Z.*` (ngay trước `const SCENES`): chữ `Z.T`, viền `Z.o`, sàn, mây, đèn, cây, kệ, khung, nhà, dây đèn. Vẽ cảnh mới thì dùng lại.
- Chuyển động mới, có ở cả demo và `cozy-ep01/tools/build.mjs`: thuộc tính `data-va="dx,dy,giây,trễ"` (đi qua đi lại: ong, khinh khí cầu, người trượt băng…; đặt trên `<g>` con, không đặt trên `<g>` đã có `transform` — dùng `Z.va`) và class `.decolle` (máy bay cất cánh, ~48 s một lần).
- Bố cục: Léa che x 350–625, Mathieu x 1265–1550; đồ quan trọng đặt x 40–340, 640–1250, 1560–1880 (cảnh zoom 4 % nên sát mép sẽ bị cắt); đồ trên bàn che quanh x 770 và 1130.
- 20 kiểu bảng trong file riêng `cozy-ep01/tools/boards-kit.mjs` (mỗi kiểu một mục `check / reveal / html`, CSS + hiệu ứng ở cuối file): `iceberg balance montagne meteo frequence puzzle axe francophonie texto oral liaison accent intrus devinette recette domino position nombre heure pronom`. Hiệu ứng nhận tham số `"tên:số"` (`rot:-4`, `ty:12`, `clk:240`). Xem thử: `node tools/board-preview.mjs --modes iceberg,axe --snapshot`.
- `pick-setup.mjs`: đã thêm luật tránh trùng tông cho 20 cảnh; `doudoune` được mặc thêm ở `patinoire`, `telepherique`.

## Đợt 2 cùng ngày: thêm 20 cảnh + 20 kiểu bảng (2026-12-23)
- Cảnh 87–106: `glacier cirque luthier vitrail galerie poste pharmacie escalade cabane oliveraie montsaintmichel etretat colmar pontdugard eiffel bowling antilles sucre riad bruxelles` (có 4 cảnh Pháp ngữ ngoài nước Pháp: Martinique, Québec, Marrakech, Bruxelles). Không thêm class chuyển động mới; vẫn dùng `Z.*` và `data-va`.
- Bảng: `cozy-ep01/tools/boards-kit3.mjs` — `certitude loupe feu decision lettres croises podium camembert jours regions corps immeuble email panneaux roue bd contraires homophones intonation retenir`. `build.mjs` gộp `KIT = { ...KIT2, ...KIT3 }`; thêm bộ sau thì làm y như vậy.
- Chữ trên quầy bên phải: đặt y ≤ 700 nếu x < 1690, vì mặt bàn che từ y 716.
- `pick-setup.mjs`: đã có luật tránh trùng tông cho 20 cảnh này; `doudoune` được mặc thêm ở `sucre`.
