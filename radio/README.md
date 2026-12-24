# Cozy French Radio — animation

Kênh chị em của The Cozy French: **chỉ có Léa**, nói về phát triển bản thân, podcast kèm học tiếng Pháp. Léa dùng chung rig với kênh chính (`../demo-animation-style.html`), nên mọi trang phục, nhép miệng, chớp mắt, cử chỉ đều có sẵn.

## File

| Đường dẫn | Là gì |
|---|---|
| `scenes.mjs` | **Nguồn duy nhất** của các cảnh Radio: vẽ nền (`bg`), tiền cảnh (`fg`), vị trí Léa, kiểu phụ đề, logo. Thêm hoặc sửa cảnh ở đây. |
| `tools/build.mjs` | Dựng video HyperFrames của một tập: `node radio/tools/build.mjs radio/epNN` (Léa một mình, một cảnh cả tập, phụ đề karaoke, thẻ từ, màn ôn tập, nhạc nền, sfx). Quy trình đầy đủ: skill `cozy-radio-episode`. |
| `tools/pick-setup.mjs` | Bốc ngẫu nhiên cảnh + trang phục của tập (không trùng 2 tập trước, tránh trùng tông): `node radio/tools/pick-setup.mjs radio/epNN --write` |
| `tools/align-script.mjs`, `tools/chunk.mjs`, `tools/assemble.mjs` | Chạy trong `radio/epNN/`: sửa lời whisper theo script · chia phụ đề · ghép `episode.json` |
| `tools/explain.mjs` | Bảng giải thích ("animation giải thích") dùng lại được: thẻ giấy hiện dưới cột chữ của cảnh chia đôi, mục hiện dần theo lời Léa. Kiểu `vs` (hai cột ≠), `list` (tick dần; `plain` = gạch đầu dòng), `phrase` (câu mẫu lớn + ví dụ), `path` (chặng đường từ điểm xuất phát lên đích, `toAt` = lúc tới đích). Từ ep10 thêm 8 kiểu: `icons` (icon mọc theo từng ý), `talk` (bong bóng đối thoại), `bars` (hai độ lớn chênh nhau), `swap` (gạch ý cũ, viết ý mới), `web` (sơ đồ ý quanh một từ), `balance` (cái cân nghiêng rồi thăng bằng), `loop` (vòng lặp 3–4 bước), `door` (cánh cửa mở ra các ý phía sau). Từ ep11 thêm 7 kiểu: `flip` (thẻ lật ✓ / ✗ / ?), `split` (xé đôi một câu), `curve` (đường cong theo thời gian), `tracks` (đường chạy, vạch xuất phát khác nhau), `fork` (ngã rẽ), `domino` (đổ dây chuyền), `days` (ô lịch ✓ ● ✗ zz). Từ ep12 thêm 4 kiểu: `letter` (đổi một chữ cái), `chat` (hội thoại trên điện thoại, có dòng hệ thống), `echo` (câu của người khác thành câu của mình), `rewind` (tua lại băng cassette). Từ ep13 thêm 7 kiểu: `clock` (đồng hồ chạy tới giờ), `moins` (bớt đi một, để lại ô trống), `sms` (tin nhắn đang gõ; `draft` = chưa gửi), `tri` (phân loại vào hai giỏ), `frise` (dòng thời gian), `iceberg` (nói ra / giấu bên dưới), `coeur` (trái tim vỡ hoặc được vá vàng) + 7 icon riêng của Radio (`EXTRA`: painchoco, fenetre, parapluie, soleil, radio, oignon, goutte). Từ ep14 thêm 11 kiểu: `ticket` (hoá đơn in dần), `loupe` (kính lúp soi vào một câu), `volume` (vặn to dần; `less` = thanh ngắn lại), `piano` (nốt nhạc theo `notes`), `polaroid` (ảnh lấy ngay hiện dần), `menu` (thực đơn + `off` = điều không có trong thực đơn), `echappee` (khoảng hở giữa hai toà nhà mở ra rồi khép lại), `vocal` (tin nhắn thoại), `table` (bày dần lên bàn), `visages` (khuôn mặt đổi dần), `trou` (điền vào chỗ trống, `open` = để ngỏ) + 11 icon (clementine, chien, fleuve, cornichons, brosseadents, canape, gratin, cadeau, sonnette, oeil, voiturejaune). `at` nhận số lẻ: `92.5` = giữa đoạn 92. Icon lấy từ `KICON` trong `cozy-ep01/tools/story.mjs` (chung với kênh chính). Khai báo trong `work/plan.json` → `"explain": [{ at, end, type, head, items:[{ t, at, open?, me? }] … }]`; vị trí lấy từ `ex: { x, y, w }` của cảnh. |
| `tools/explain-demo.mjs` | Dựng `explain-demo.html` — xem thử mọi kiểu bảng giải thích (42 kiểu, chạy lặp) kèm đoạn JSON để chép vào `plan.json`, và toàn bộ icon dùng cho `ic`. Chạy: `node radio/tools/explain-demo.mjs` |
| `tools/quick-shots.mjs` | Chụp nhanh nhiều mốc của tập đã build (nạp trang một lần) hoặc `--measure` = đo tràn/đè chữ của mọi phụ đề, bảng, thẻ (~30 s): `node radio/tools/quick-shots.mjs radio/epNN <thư mục> t1,t2,…`. Mẫu ghép ảnh + chạy song song: `ep14/work/snap.sh`. Vẫn cần `hyperframes check` trước khi render. |
| `tools/build-demo.mjs` | Dựng `radio-demo.html` từ `scenes.mjs` và hình Léa trong demo kênh chính. Chạy: `node radio/tools/build-demo.mjs` |
| `epNN/` | Thư mục từng tập Radio (riêng, không dùng chung số tập với `cozy-epNN/`). |
| `../skills/cozy-radio-episode/` | Skill riêng của Radio. Cài: `ln -s "$PWD/skills/cozy-radio-episode" ~/.claude/skills/cozy-radio-episode` (chạy ở gốc repo). |
| `../skills/cozy-radio-thumbnail/` | Skill thumbnail riêng của Radio: giống hệt thumbnail The Cozy French, chỉ khác badge cam "Cozy French Radio". |
| `assets/music/` | Nhạc nền "Meditation Impromptu 03" (Kevin MacLeod, CC BY 4.0) + `CREDIT.txt` — khối ghi công **bắt buộc** ở cuối mô tả mọi video Radio. Nhạc để nhỏ: −15 dB dưới mức gốc (≈ −38 LUFS). |
| `radio-demo.html` | Thư viện cảnh để xem thử (file sinh ra, không sửa tay). Mở qua web server cục bộ vì file lớn: `python3 -m http.server -d radio 8766` rồi vào `http://localhost:8766/radio-demo.html`. Có ô chọn trang phục Léa. |

## Cảnh

| id | Tên | Loại | Trang phục mặc định | Ghi chú |
|---|---|---|---|---|
| `studio` | Studio de nuit | dẫn | `cardigan` + tai nghe | Phòng thu ban đêm, đèn ON AIR, micro cổ điển, kim VU, mưa ngoài cửa sổ |
| `grenier` | La chambre sous les toits | dẫn | `torsade` | Gác mái hoàng hôn kiểu lofi, đĩa than, bụi nắng, mèo ngủ; phụ đề nền tối |
| `matin` | Le balcon du matin | dẫn | `mariniere` | Ban công Paris buổi sáng, bàn bistro, croissant, chim bay, chậu hoa |
| `train` | Le train du matin | dẫn | `trench` | Khoang tàu, cảnh ngoài cửa sổ trôi nhiều lớp (đồi, oải hương, cột điện) |
| `cheminee` | Soir d'hiver | dẫn | `doudoune` | Phòng khách mùa đông, lửa lò sưởi bập bùng, tuyết rơi ngoài cửa sổ |
| `carnet` | Carnet radio | chuyển | `pull` + tai nghe | Đồ hoạ: Léa trong khung tròn trên đĩa than, chữ lớn, sóng âm, thanh tiến độ 4 phần |
| `tsf` | La radio TSF | chuyển | `lilas` | Léa trong ô cửa vòm của chiếc radio cổ; mặt dò đài tần số là thanh tiến độ, kim đỏ chỉ phần đang phát. Hợp lúc đổi phần |
| `metro` | Station Léa | chuyển | `camel` | Ga métro Paris: tường gạch men trắng, Léa trong biển tròn viền xanh, câu chữ trên bảng men xanh; bản đồ tuyến "Ligne L" với 4 ga là thanh tiến độ, đoàn tàu nhỏ chạy giữa các ga. Hợp lúc đổi phần ("Prochaine station : …") |
| `journal` | À la une | chuyển | `chemise` + tai nghe | Trang nhất "Le Petit Journal de Léa": Léa trong ảnh báo có chấm in, dấu "À LA UNE", câu nói là tít lớn, cột chữ bên dưới. Hợp mở đầu tập / câu chốt của Le thème |
| `aube` | L'heure bleue | chuyển | `mariniere` | Léa trong khung cửa sổ vòm (trái), chữ lớn cột phải. Trời rạng đông sáng dần, mặt trời mọc chậm và đồng hồ báo thức chạy từ 5:00 theo thời gian thật suốt cả đoạn. Làm cho ep06 (5AM Mindset), dùng cả tập |
| `polaroid` | Polaroïd du mot | chuyển | `rose` | Léa trong ảnh polaroid; bên phải chữ "mot du jour" thật lớn + IPA + nghĩa, câu ví dụ chạy chữ, tab 4 phần ở trên. Dành cho **Le mot du jour** |
| `lettre` | Le courrier | chuyển | `foulard` | Léa trên con tem dán phong bì, dấu bưu điện; lá thư bên phải chữ viết tay (Caveat) với "Chère Léa," và tên người gửi. Dành cho **Le courrier** |
| `agenda` | L'agenda à moi | chuyển | `pois` | Sổ kế hoạch mở trên bàn gỗ: Léa trong ảnh dán băng keo (trang trái), chữ lớn trang phải kẻ dòng, bảng giải thích hiện dưới chữ. Danh sách "Aujourd'hui" tự tick dần cả tập, ô cuối "un moment pour moi ♡" được tick + tô vàng gần cuối. Làm cho ep09 (Une place pour toi), dùng cả tập |
| `miroir` | Le miroir des pensées | chuyển | `rose` | Léa trong gương oval trên bàn trang điểm (trái), chữ lớn cột phải. Bong bóng suy nghĩ bay lên từ gương, mây giấy treo đung đưa, giấy nhớ "pas encore…"; chậu cây lớn dần suốt đoạn, lá mọc từng chiếc, nở hoa gần cuối. Làm cho ep08 (Tu deviens ce à quoi tu penses), dùng cả tập |
| `ardoise` | La porte et l'ardoise | chuyển | `fleurs` | Trái: Léa ngồi bàn trước cửa đôi xanh, cửa mở dần suốt tập, vườn và nắng tràn vào. Phải: bảng phấn xanh, chữ lớn màu phấn (`kin.cls: 'chalk'`), thẻ giải thích ghim nửa dưới; 5 hình phấn góc trên tự vẽ dần theo tập. Đổi chữ tiêu đề + hình bằng `ctx.board = { head, icons }` (khoá của `CHALK`: note, livre, oiseau, bouton, aiguille, porte, etoile, coeur, question, ampoule, plante). Làm cho ep10, dùng cả tập |
| `sommet` | Le sentier du sommet | chuyển | `tartan` | Trái: Léa ở sân nhà nghỉ trên núi; người leo núi nhỏ đi theo đường mòn suốt cả tập, tới mỗi khúc cua một lá cờ vàng bung ra, cờ lớn tung bay trên đỉnh đúng câu kết; trời từ bình minh sang ngày. Phải: bảng thông tin có bản đồ đường mức + la bàn, chữ lớn (`kin.cls: 'map'`), bảng giải thích ghim nửa dưới. Đổi chữ viết tay bằng `ctx.route = { head }`. Làm cho ep11, dùng cả tập |
| `entree` | Le double des clés | chuyển | `torsade` | Trái: tối mưa ở nhà, Léa ngồi bàn ngoài hành lang (ngăn kéo mở, cặp kính, micro, chú dê, đèn bàn); mưa tạnh dần, trăng và sao lên suốt tập, chiếc chìa khoá dự phòng có trái tim hiện ra gần cuối. Phải: bảng ghim với dây kẹp 5 mẩu giấy, mỗi lời khó nghe lật thành một lời dịu dàng. Đổi chữ + giây lật bằng `ctx.notes = { items: [{ from, to, t }] }`. Làm cho ep12, dùng cả tập |
| `cuisine` | La cuisine du soir | chuyển | `torsade` | Trái: Léa ngồi bàn gỗ lớn trong bếp buổi tối; đồng hồ tường chạy 18:20 → 20:30 suốt tập, mưa tạnh dần, trăng lên, cửa sổ nhà đối diện sáng từng ô, mèo ngủ trên bệ cửa, radio có nốt nhạc bay. Phải: cửa tủ lạnh cổ, chữ lớn (`kin.cls: 'map'`), bảng giải thích ở nửa dưới; trái tim giấy vỡ 4 mảnh trên tủ ghép lại dần, cuối tập hiện đường vá vàng (`tools/heart.mjs`, dùng chung với bảng `coeur`). Đổi chữ viết tay bằng `ctx.fridge = { head }`. Làm cho ep13, dùng cả tập |
| `ticket` | Le ticket des petits plaisirs | chuyển | `chemise` | Trái: Léa ngồi bàn trong căn phòng Lisbonne tường vàng, ốp gạch azulejos; cửa sổ nhìn ra khoảng hở giữa hai ngôi nhà có mặt sông lấp lánh, thuyền buồm trôi, ô tô vàng chạy qua; trời từ sáng sang hoàng hôn, cửa sổ hàng xóm sáng đèn dần. Đồ vật hiện ra khi Léa nhắc tới: ảnh chú chó Gérard, đĩa gratin, 4 hũ dưa chuột muối, bánh mì. Phải: tờ hoá đơn dài, chữ lớn (`kin.cls: 'map'`), bảng giải thích ở nửa dưới; trên đầu mỗi niềm vui được đóng dấu « 0 € », cuối tập hiện TOTAL. Đổi bằng `ctx.ticket = { head, total, totalT, items: [{ ic, t }], photoT, gratinT, potsT, painT }` (giây). Làm cho ep14, dùng cả tập |

## Cách dùng cảnh trong một tập

- **Le thème** (phần chính): một **cảnh dẫn**. Đổi luân phiên giữa các tập, không lặp cảnh của 2 tập gần nhất. Chọn theo chủ đề và giờ đăng (sáng: `matin`, `train`; tối: `studio`, `cheminee`; thư giãn: `grenier`).
- **Mở tập / câu chốt của Le thème**: `journal`.
- **Đổi phần**: chen `carnet`, `tsf` hoặc `metro` vài giây, thanh tiến độ / kim dò đài / đoàn tàu nhảy sang phần mới.
- **Le mot du jour**: `polaroid` (hoặc `carnet` với tờ note vàng).
- **Le courrier**: `lettre`; tên người gửi và lời chào lấy từ bình luận được đọc.
- **La question de la semaine**: quay lại cảnh dẫn, hoặc đổi sang `grenier` cho đoạn kết nhẹ nhàng.
- Livestream 24/7 sau này: ưu tiên `grenier` (Léa nhỏ trong khung, phòng là nhân vật chính).
- Trang phục: lấy mặc định của cảnh hoặc chọn bộ khác tông với nền (tương tự luật trong `tools/pick-setup.mjs` của kênh chính).

## Cử chỉ tay

Léa dùng chung bộ cử chỉ của kênh chính (`gestTL` trong khối GEST-RUNTIME của demo): tay ngoài lần lượt `palm`, `up`, `count`, `think`, `beat`, `shrug`, `wave`, xen nghỉ. Cảnh có khung cắt hẹp đặt `gest: [...]` để chỉ dùng cử chỉ mà bàn tay nằm trong khung (vd. `tsf`, `lettre`). Trang demo chạy bằng gsap như video thật.

## Thêm cảnh mới

1. Thêm một mục vào `SCENES` trong `scenes.mjs` (xem chú thích các trường ở đầu file). Dùng tiền tố riêng cho id của `<defs>` (vd. `mt-`, `tr-`) để không trùng cảnh khác.
   Cảnh chuyển có thể đặt `kin: { x, y, w, cls }` để dời khối chữ lớn (`cls: 'hand'` = chữ viết tay) và `lea.clip` (CSS `clip-path`, toạ độ trong hộp 360×480 của Léa, vd. `path('…')`) để cắt Léa theo khung.
2. Chuyển động: đặt class (`.rain`, `.flame`, `.scroll`…) và viết keyframes trong `SCENE_CSS`. Đây mới là CSS cho bản xem thử; khi dựng video bằng HyperFrames, mỗi class sẽ được viết lại thành tween GSAP seek được (không `repeat:-1`, không `Math.random`; hình đã dùng seed cố định).
3. `node radio/tools/build-demo.mjs`, mở demo kiểm tra: Léa không bị bàn/micro che mặt, phụ đề không đè vật quan trọng.

## Tập đã làm

| Tập | Chủ đề | Cảnh | Léa |
|---|---|---|---|
| ep01 | Rien ne change si rien ne change | `lettre` (chủ kênh chọn) | `camel` |
| ep02 | Être positif, chaque jour | `studio` | `rose` |
| ep03 | Investis en toi-même | `train` | `pois` |
| ep04 | Mentalité riche, mentalité pauvre | `grenier` | `lilas` |
| ep05 | Sois reconnaissant pour ce que tu as | `journal` (chủ kênh chọn layout Léa trái, chữ phải) | `trench` |
| ep06 | L'esprit de 5 heures du matin | `aube` (cảnh mới, Léa trái, chữ phải) | `mariniere` |
| ep07 | Ne te compare à personne | `matin` (bốc lại, lần đầu là `train`) | `camel` |
| ep08 | Tu deviens ce à quoi tu penses | `miroir` (cảnh mới theo yêu cầu: chữ một bên) | `rose` |
| ep09 | Une place pour toi, chaque jour | `agenda` (cảnh mới theo yêu cầu: Léa một bên, chữ một bên + 11 bảng giải thích) | `pois` |
| ep10 | Il n'est jamais trop tard pour apprendre | `ardoise` (cảnh mới theo yêu cầu: Léa một bên, chữ một bên + 21 bảng giải thích) | `foulard` |
| ep11 | Je vais y arriver | `sommet` (cảnh mới theo yêu cầu: Léa một bên, chữ một bên + 40 bảng giải thích) | `vichy` |
| ep12 | Arrêter de se détester | `entree` (cảnh mới theo yêu cầu: Léa một bên, chữ một bên + 43 bảng giải thích) | `mariniere` |
| ep13 | Un cœur brisé | `cuisine` (cảnh mới theo yêu cầu: Léa một bên, chữ một bên + 47 bảng giải thích, 7 kiểu mới) | `torsade` |
| ep14 | Les petits plaisirs | `ticket` (cảnh mới theo yêu cầu: Léa một bên, chữ một bên + 57 bảng giải thích, 11 kiểu mới) | `chemise` |

## Chưa làm

- Bong bóng minh hoạ, biểu cảm cho Radio (bảng giải thích đã có từ ep09: `tools/explain.mjs`, chỉ hợp cảnh chia đôi `sub: 'kin'`).
