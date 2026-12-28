---
name: cozy-french-episode
description: Biến một file voice podcast của kênh The Cozy French (Léa & Mathieu nói tiếng Pháp) thành video hoạt hình hoàn chỉnh — transcribe, chia phụ đề, dịch tiếng Anh, chọn từ vựng B1–B2, chọn bối cảnh + trang phục, build HyperFrames và render MP4. Dùng khi người dùng gửi/chỉ đường dẫn một file voice (mp3, m4a, wav) cho The Cozy French, hoặc nói "làm tập mới", "làm video từ voice này", "tập Cozy French mới". Không dùng để sửa hình nhân vật/bối cảnh (sửa trực tiếp demo-animation-style.html). Không dùng cho kênh Cozy French Radio (chỉ có Léa nói một mình) — cái đó là cozy-radio-episode.
---

# The Cozy French — từ voice ra video

Người dùng chỉ gửi voice. Bạn tự làm hết, chỉ hỏi lại khi thật sự không đoán được (ví dụ không tìm thấy file).
Trả lời người dùng bằng tiếng Việt. Nội dung trong video (dịch, nghĩa từ, câu ví dụ) bằng **tiếng Anh**.

## 0. Chuẩn bị

- Repo: `~/Desktop/Claude French/cozy-french-animation` (nếu không có, tìm thư mục chứa `demo-animation-style.html` + `cozy-ep01/`). Đọc `NOTES.md` trước.
- `git pull` nếu repo sạch.
- Mọi lệnh shell: `export PATH=/opt/homebrew/bin:$PATH` (không đặt `WHISPER_MODEL`: `transcribe.mjs` tự chọn `~/ggml-large-v3-turbo.bin`, rồi mới tới `~/ggml-medium.bin`).
- Thiếu `ffmpeg`/`whisper-cli`/model → dừng lại, chỉ người dùng các bước cài trong `README.md`.
- Dữ liệu từ vựng: `data/fra_latn_broad.tsv` (IPA, có trong repo); FLELex ở `~/.cache/cozy-french/` (không có trong repo — thiếu thì tải theo README; vẫn làm tiếp được nếu không có, chỉ mất bước lọc theo cấp độ).

## 1. Tạo tập + transcribe

```bash
node tools/new-episode.mjs "<đường dẫn voice>"          # chạy ở gốc repo
```

- Tạo `cozy-epNN/` (số kế tiếp), chép công cụ từ `cozy-ep01`, chạy whisper → `assets/voice.mp3`, `assets/words.json`, `episode.draft.json`.
- Whisper turbo trên iMac M1 chạy ~0,7× thời lượng audio (tập 20 phút ≈ 14 phút) → chạy nền (`run_in_background`), báo người dùng một câu là đang chép lời.
- Script in ra bối cảnh/trang phục/từ vựng của các tập trước, rồi chạy `tools/pick-setup.mjs` để bốc ngẫu nhiên chế độ + bối cảnh + trang phục vào `work/setup.json`.

## 2. Viết nội dung (trong `cozy-epNN/work/`)

Đọc `episode.draft.json` (mỗi đoạn có `who` đoán theo cao độ `hz`, `fr`).

**Người nói.** Mathieu ~115–170 Hz, Léa ~180–230 Hz. Đoán theo cao độ dễ sai ở đoạn ngắn, đoạn nối tiếp hoặc khi `hz` = 0 → sửa theo mạch hội thoại (ai hỏi, ai trả lời, xưng hô, giống của tính từ: *fatiguée* → Léa). Ghi lại những chỗ bạn không chắc để báo người dùng.

**Chia đoạn phụ đề.** Được gộp/tách lại đoạn tuỳ ý, nhưng:
- Chữ trong `fr` phải là **đúng các chữ của `assets/words.json`, đúng thứ tự, không thêm/bớt** (dấu câu dính vào chữ giữ nguyên). Mỗi chữ thuộc đúng một đoạn.
- Mỗi đoạn **≤ 50 ký tự tiếng Pháp** (tính cả dấu cách, dấu câu; nhắm 30–50 để các dòng dài gần bằng nhau), một dòng; ngắt ở dấu câu; không để chữ lẻ loi ở đầu/cuối. Không gộp hai người nói vào một đoạn. Hộp phụ đề rộng cố định, cỡ chữ cố định 44px cho cả Pháp lẫn Anh — không có co chữ, nên `build.mjs` báo lỗi và liệt kê mọi đoạn vượt giới hạn.
- Whisper nghe sai một chữ → sửa `t` của chữ đó trong `assets/words.json` **và** trong `fr`.

**Dịch `en`.** Tiếng Anh tự nhiên, sát nghĩa, ngắn gọn (người học B1–B2 đọc kịp), **≤ 56 ký tự** để vừa một dòng; dài hơn thì rút gọn câu dịch hoặc tách đoạn.

**Từ vựng.** Bọc cụm từ trong `fr` bằng `[ ]` (vd. `[garder pour toi.]`, ngoặc mở ở chữ đầu, đóng ở chữ cuối).
- Bắt đầu từ danh sách gợi ý theo cấp độ CEFR (FLELex), trong `cozy-epNN/`:
  ```bash
  node tools/vocab-help.mjs candidates            # B1–C1, kèm mốc thời gian + số lần xuất hiện
  node tools/vocab-help.mjs level "se débrouiller" "davantage"
  ```
  Đây là gợi ý (ghép lemma theo kiểu đoán) — tự đánh giá lại; cụm thành ngữ hay mà FLELex không có vẫn được chọn.
- IPA lấy từ Wiktionary, không tự viết:
  ```bash
  node tools/vocab-help.mjs ipa "garder pour soi" "un accompagnement"    # → /ɡaʁ.de puʁ swa/
  ```
  Chữ nào báo `missing` thì mới tự viết; kiểm tra nối âm (liaison) trong cụm từ (vd. *les_amis* /le.z‿a.mi/).
- Số lượng: ~1 từ / 1,5–2 phút, tổng **8–15** cho tập 17–23 phút (tập ngắn thì ít hơn, tối thiểu 2).
- Chọn từ/cụm B1–B2 hữu ích: động từ, thành ngữ, cụm cố định, từ nối. Không chọn từ quá dễ (A1–A2) hay tên riêng. Không lặp từ của các tập trước.
- Rải đều cả tập; hai từ cách nhau **≥ 3 s** (tốt nhất ≥ 20 s). Quá sát → chọn từ khác.
- Mỗi mục `work/vocab.json`, đúng thứ tự xuất hiện:
  ```json
  { "tag": "verbe | adjectif | adverbe | nom masculin | nom féminin | expression | connecteur",
    "word": "dạng từ điển (động từ nguyên mẫu, danh từ kèm un/une)",
    "ipa": "/…/", "mean": "English meaning",
    "ex": "Câu ví dụ MỚI, ngắn (không lấy câu trong hội thoại).", "exEn": "Its English translation." }
  ```

**Biểu cảm** (thêm vào đoạn phụ đề): `"emote": "<loại>"` = người nói biểu cảm khi nói câu đó; `"react": "<loại>"` = người nghe phản ứng gần cuối câu.
- `rire` (câu đùa, chuyện buồn cười) · `surpris` (tin bất ngờ, "Ah bon ?", "Sérieux ?") · `idee` ("Ah, je vois", vừa hiểu ra, có ý tưởng) · `question` (thắc mắc, phân vân) · `coeur` (ấm áp, cảm ơn, quan tâm) · `gene` (ngại, khó xử, lo lắng) · `triste` (buồn, tin xấu) · `fatigue` (mệt, buồn ngủ).
- Chỉ đặt khi lời thoại thật sự có cảm xúc đó; khoảng 1 lần / 45–90 s mỗi nhân vật (tập 20 phút ≈ 15–25 lần). Build báo lỗi nếu cùng một người có hai biểu cảm cách nhau < ~3 s.

**Minh hoạ** (bong bóng giữa phía trên): `"illus": "<loại>"`, `"label": "<chữ tiếng Pháp>"` — hiện 3,8 s từ đầu đoạn.
- Loại có sẵn (nhãn mặc định): `travail` le travail · `pluie` la pluie · `soleil` le soleil · `argent` l'argent · `telephone` le téléphone · `sommeil` le sommeil · `sante` la santé · `voyage` le voyage · `cafe` le café · `repas` le repas · `sport` le sport · `lecture` la lecture · `etudes` les études · `famille` la famille · `amis` les amis · `temps` le temps · `stress` le stress · `musique` la musique · `paris` Paris · `nature` la nature · `hiver` l'hiver · `courses` les courses · `rendezvous` le rendez-vous · `voiture` la voiture.
- Đặt ở đoạn mà chủ đề được **nhắc rõ**; `label` dùng đúng từ trong câu, kèm mạo từ (vd. câu nói *le boulot* → `"label": "le boulot"`). Khoảng 1 lần / 1–2 phút (tập 20 phút ≈ 10–15).
- Bong bóng nằm cùng chỗ với thẻ từ: build báo lỗi nếu trùng thời gian với thẻ hoặc hai bong bóng cách nhau < 10 s → chuyển sang đoạn khác.
- Cần chủ đề chưa có: vẽ thêm vào `ILLUS` + `ILLUS_ANIM` trong `demo-animation-style.html` (hình 300×200, nét `#3a2e28` dày 5, bảng màu của kênh, chuyển động chỉ dùng gsap, không random), xem trước bằng nút "Minh hoạ" trong demo, rồi báo người dùng đã thêm loại mới.

**Bảng giải thích**: khi một người giải thích một cách nói, so sánh, liệt kê, chia động từ, đố vui, hoặc hai người đóng vai một tình huống, chuyển sang cảnh bảng (nhân vật thu nhỏ ở hai góc dưới, phụ đề vẫn chạy).
- Nền (`"bg"`, mặc định `liege` hoặc `"boardBg"` ở đầu `episode.json`): `liege` bảng ghim gỗ (hiện mờ dần) · `craie` bảng phấn xanh (rơi từ trên xuống, chữ phấn) · `carnet` trang sổ tay kẻ dòng (trượt từ dưới lên, mực xanh + băng dính washi). Đổi nền giữa các lần trong tập cho đỡ đơn điệu (vd. từ vựng → `liege`, ngữ pháp/chia động từ → `carnet`, so sánh/sơ đồ → `craie`).
- Mở ở đoạn đầu: `"board": { "mode": "word", "note": "= giải thích ngắn bằng tiếng Pháp (lấy từ lời thoại)", "icon": "<loại minh hoạ, tuỳ chọn>" }`; đóng ở đoạn cuối: `"boardEnd": true`.
  - `word`: tờ giấy ghi cụm từ (tự lấy từ thẻ từ vựng nằm trong đoạn, thẻ nhỏ không hiện nữa) + giấy note vàng + ảnh polaroid nếu có `icon`. Có thể ghi đè `word`, `tag`, `ipa`, `mean`, `ex`, `exEn`.
  - `sketch`: `{ "mode": "sketch", "title": "En situation : …" }` — mỗi câu trong đoạn thành một bong bóng thoại ghim lên bảng (4 bong bóng một trang; câu cùng người bị cắt đôi tự ghép lại).
  - `compare`: `{ "mode": "compare", "title": "tu ou vous ?", "left": { "head": "tu", "sub": "informel", "items": ["un ami", "la famille"] }, "right": { "head": "vous", "sub": "poli", "items": [...] } }` — hai cột, tiêu đề cột hiện trước, các dòng hiện xen kẽ trái/phải.
  - `steps`: `{ "mode": "steps", "title": "Ma routine du soir", "items": ["…", "…"] }` — 2–6 bước đánh số hiện lần lượt, bước trước mờ đi.
  - `conjug`: `{ "mode": "conjug", "verb": "se changer", "tense": "présent", "rows": [["je","me chang|e"], ["tu","te chang|es"], …], "note": "…" }` — bảng chia động từ, phần sau `|` (đuôi) được tô màu; 2–8 dòng.
  - `mindmap`: `{ "mode": "mindmap", "word": "la routine", "icon": "<minh hoạ, tuỳ chọn>", "items": ["…", …] }` — từ ở giữa, 2–6 nhánh từ liên quan vẽ ra lần lượt.
  - `quiz`: `{ "mode": "quiz", "q": "Câu hỏi ?", "options": ["…","…","…"], "answer": 0, "reveal": 3, "explain": "…" }` — 2–4 lựa chọn, đáp án đúng sáng xanh + dấu ✓ ở đoạn `reveal` (số thứ tự đoạn tính từ đoạn mở bảng, 0 = đoạn đầu; mặc định đoạn cuối), `explain` hiện ngay sau.
  - `timeline`: `{ "mode": "timeline", "title": "Ma journée", "items": [{ "label": "7h", "text": "je me réveille" }, …] }` — dòng thời gian trái → phải, 2–6 mốc (giờ, ngày, "hier/aujourd'hui/demain"…), nhãn trên chấm, chữ dưới chấm. Hợp với kể lại một ngày, một câu chuyện.
  - `truefalse`: `{ "mode": "truefalse", "q": "Câu khẳng định.", "answer": false, "reveal": 2, "explain": "…" }` — "Vrai ou faux ?": câu khẳng định + hai nút Vrai/Faux, đến đoạn `reveal` con dấu VRAI ✓ / FAUX ✗ đập lên, `explain` hiện sau.
  - `fill`: `{ "mode": "fill", "sentence": "Je ___ le bus tous les matins.", "answer": "prends", "hint": "verbe prendre", "en": "I take the bus every morning.", "reveal": 3 }` — câu có đúng một chỗ trống `___`, đáp án rơi vào lúc `reveal` (mặc định đoạn cuối), `hint` là giấy note, `en` dịch hiện sau đáp án. `title` mặc định "Complète la phrase !".
  - `mistake`: `{ "mode": "mistake", "wrong": "Je suis allé à la maison de mon ami.", "right": "Je suis allé chez mon ami.", "rightAt": 2, "note": "chez + personne" }` — lỗi hay gặp: câu sai hiện với ✗, bị gạch đỏ, rồi câu đúng ✓ trượt vào ở đoạn `rightAt` (mặc định giữa bảng). `title` mặc định "Attention, erreur fréquente !".
  - `scale`: `{ "mode": "scale", "title": "Content… ou ravi ?", "low": "un peu", "high": "très", "items": ["content", "heureux", "ravi", "aux anges"] }` — thang sắc thái: mũi tên màu từ yếu → mạnh, 2–6 từ hiện lần lượt, chữ to dần.
  - `idiom`: `{ "mode": "idiom", "expr": "poser un lapin", "literal": "to put down a rabbit", "meaning": "to stand someone up", "icon": "<minh hoạ, tuỳ chọn>", "ex": "Il m'a posé un lapin hier.", "exEn": "He stood me up yesterday.", "meaningAt": 2 }` — expression imagée: tờ giấy "Mot à mot" (dịch từng chữ sang tiếng Anh, buồn cười càng tốt) → mũi tên vẽ ra → "En vrai" (nghĩa thật) hiện ở đoạn `meaningAt` (mặc định giữa bảng), câu ví dụ `ex` + `exEn` hiện sau. `tag` mặc định "expression".
  - `order`: `{ "mode": "order", "sentence": "Nous allons parler lentement.", "en": "We are going to speak slowly.", "reveal": 2 }` — "Remets dans l'ordre !": 3–9 chữ của câu hiện xáo trộn (cố định theo câu), đến đoạn `reveal` (mặc định đoạn cuối) câu đúng ghép lại từng chữ, chữ đã dùng mờ đi, `en` hiện sau. Câu lấy từ lời thoại, ngắn gọn. `title` đổi được.
  - `gender`: `{ "mode": "gender", "items": ["le problème", "la plage", { "text": "l'eau", "g": "f" }, "un musée"] }` — "Masculin ou féminin ?": hai cột le/un · la/une, từng danh từ trượt vào cột của nó (mạo từ tô màu). Giống tự lấy từ `le`/`un`/`la`/`une`; `l'`/`les`/không mạo từ phải ghi `"g": "m"|"f"`. 2–10 mục, tối đa 5 mỗi cột. `title` đổi được.
  - `falsefriend`: `{ "mode": "falsefriend", "word": "la librairie", "looks": "library", "means": "bookshop", "fr": "la bibliothèque", "ex": "…", "exEn": "…", "meaningAt": 2 }` — faux ami: từ tiếng Pháp to ở trên, thẻ "On croit…" với từ tiếng Anh na ná bị gạch đỏ ✗, thẻ "En vrai" nghĩa thật ✓ hiện ở đoạn `meaningAt` (mặc định giữa bảng); `fr` = từ Pháp đúng cho nghĩa tiếng Anh kia (tuỳ chọn), `ex`/`exEn` hiện sau.
  - `pronounce`: `{ "mode": "pronounce", "parts": ["beau", "cou(p)"], "ipa": "/bo.ku/", "en": "a lot", "tip": "Le « p » final ne se prononce pas." }` — "Comment ça se prononce ?": từng âm tiết hiện lần lượt, IPA, chữ câm (trong ngoặc) mờ đi + nhãn "muet", rồi các âm tiết nảy theo nhịp đọc; `tip` là giấy note cuối. 1–6 âm tiết.
  - `register`: `{ "mode": "register", "items": ["bouffer", "manger", "se restaurer"], "en": "to eat" }` — bậc thang familier → courant → soutenu (đúng 3 từ, theo thứ tự đó), mỗi bậc nhô lên kèm từ; `subs` đổi 3 dòng chú thích nhỏ (mặc định "entre amis" / "tous les jours" / "à l'écrit, au travail").
  - `match`: `{ "mode": "match", "pairs": [["la boulangerie", "the bakery"], ["une chaise", "a chair"], ["le quai", "the platform"]], "reveal": 3 }` — "Relie les paires !": cột trái tiếng Pháp, cột phải tiếng Anh xáo trộn (cố định theo nội dung), đến đoạn `reveal` (mặc định đoạn cuối) các đường nối vẽ ra từng cặp và ô sáng xanh. 2–5 cặp.
    - `formula`: `{ "mode": "formula", "title": "La négation", "parts": ["sujet", "ne", "verbe", "pas"], "ex": ["Je", "ne", "mange", "pas"], "en": "I am not eating.", "note": "…", "exAt": 3 }` — "La structure": 2–6 khối màu nối bằng « + » hiện lần lượt, rồi ví dụ rơi vào dưới từng khối (cùng màu) ở đoạn `exAt` (mặc định giữa bảng). `ex` là mảng cùng số phần tử với `parts`, hoặc một câu (hiện thành một tờ giấy). Hợp với công thức ngữ pháp: ne…pas, venir de + infinitif, il faut que + subjonctif.
  - `transform`: `{ "mode": "transform", "title": "Au passé composé", "from": "Je *mange* une crêpe.", "to": "J'*ai mangé* une crêpe.", "fromTag": "présent", "toTag": "passé composé", "label": "avoir + participe", "en": "I ate a crêpe.", "changeAt": 2 }` — câu trước → mũi tên + nhãn quy tắc → câu sau ở đoạn `changeAt` (mặc định giữa bảng); phần đổi bọc trong `*…*` được tô màu. Hợp với đổi thì, khẳng định → phủ định, tu → vous, câu nói thường → câu lịch sự.
  - `family`: `{ "mode": "family", "word": "heureux", "tag": "adjectif", "root": "heur", "items": [["nom", "le bonheur", "happiness"], ["adverbe", "heureusement", "luckily"], ["contraire", "malheureux", "unhappy"]], "note": "…" }` — "famille de mots": từ gốc trên cùng, cây nhánh vẽ xuống 2–5 thẻ (nhãn loại từ, từ, nghĩa Anh tuỳ chọn); `root` được tô trong mọi từ. Mục dạng `{ "tag", "text", "en", "at" }` cũng được.
  - `dodont`: `{ "mode": "dodont", "title": "Bien dormir", "do": ["se coucher tôt", "lire un livre"], "dont": ["regarder son téléphone"] }` — hai cột "À faire ✓" / "À éviter ✗", mỗi bên 1–4 mục hiện xen kẽ, dấu ✓ / ✗ đập lên; đổi tiêu đề cột bằng `doHead` / `dontHead`.
  - `fact`: `{ "mode": "fact", "text": "En France, il y a plus de mille fromages.", "number": "1 000", "numberLabel": "fromages", "icon": "repas", "en": "…", "stamp": "FRANCE", "textAt": 1 }` — bưu thiếp « Le saviez-vous ? »: thẻ rơi xuống, tem + dấu bưu điện, minh hoạ `icon` (hoặc dòng địa chỉ nếu không có), số lớn đập vào + nảy, rồi câu chuyện văn hoá và bản dịch. `title` đổi được.
  - `connect`: `{ "mode": "connect", "title": "Un connecteur : pourtant", "left": "Il pleuvait,", "conn": "pourtant", "right": "je suis allé me promener.", "sense": "= mais, malgré ça", "en": "…", "connAt": 2, "more": [{ "text": "… *pourtant* …", "at": 4 }] }` — từ nối: hai nửa câu tách rời, ô từ nối rơi vào giữa (`connAt`), câu ghép lại, `sense` giấy note, `more` 0–2 câu ví dụ thêm (từ nối bọc `*…*`).
  - `starter`: `{ "mode": "starter", "title": "À vous !", "starters": ["Jusqu'à présent, je pensais que…", "Maintenant, je me demande si…"], "examples": [{ "lines": ["…", "…"], "at": 4 }] }` — mẫu câu cho người xem tự nói: 1–3 câu mở đầu, mỗi ví dụ (1–3) viết tay nối đuôi từng câu, ví dụ sau thay ví dụ trước. Hợp với « essayez de dire… », bài tập cuối tập.
  - `sort`: `{ "mode": "sort", "title": "Ce que je sais / ce que j'imagine", "left": { "head": "Je sais", "sub": "un fait", "sym": "✓" }, "right": { "head": "J'imagine", "sub": "une supposition", "sym": "?" }, "items": [{ "text": "…", "side": "l", "at": 2 }] }` — phân loại: thẻ bật ra giữa rồi bay vào cột trái/phải; 2–8 thẻ, ≤ 4 mỗi bên. Hợp với fait / supposition, contrôle / pas contrôle.
  - `precise`: `{ "mode": "precise", "vague": { "q": "Il y a souvent des heures supplémentaires ?", "a": "« Ça dépend. »", "note": "la question de Léa" }, "sharp": { "q": "Mardi dernier, vous êtes rentrée à quelle heure ?", "a": "…", "note": "…" }, "vagueAt": 1, "sharpAt": 4, "tip": "un jour précis, une heure précise" }` — « Une question floue… ou précise ? »: câu hỏi mơ hồ nhoè mờ → câu trả lời mơ hồ ✗; câu hỏi chính xác rõ nét dần → câu trả lời dùng được ✓; `tip` viết tay cuối bảng. Hợp với cách đặt câu hỏi cho đúng.
  - `anatomy`: `{ "mode": "anatomy", "title": "Interrompre poliment", "parts": [{ "text": "« Je vous interromps un instant. »", "role": "j'annonce", "at": 0 }, …] }` — « L'anatomie d'une phrase »: mỗi dòng = phần câu → mũi tên → vai trò của nó (báo trước / nói lý do / đề nghị). Hợp với câu lịch sự nhiều bước, mail, lời xin lỗi.
  - `fork`: `{ "mode": "fork", "title": "Un petit regret", "start": "un atelier de poterie", "real": { "head": "ce que j'ai fait", "text": "…" }, "other": { "head": "j'aurais mieux fait de…", "text": "…" }, "realAt": 6, "otherAt": 1, "note": "j'aurais mieux fait de + infinitif" }` — ngã rẽ: một điểm xuất phát, đường liền đỏ = điều đã làm, đường nét đứt xanh = điều đáng lẽ nên làm. Hợp với hối tiếc, conditionnel passé.
  - `subtext`: `{ "mode": "subtext", "saidBy": "Léa demande", "said": "…", "saidAt": 1, "heard": { "who": "ce que Mathieu comprend", "text": "…" }, "heardAt": 6, "meant": { "who": "ce que Léa voulait dire", "text": "…" }, "meantAt": 10, "note": "…" }` — « Ce qu'on dit… ce qu'on veut dire »: câu nói → điều người kia hiểu ✗ và điều thật sự muốn nói ♥. Hợp với hiểu lầm, lời nói bóng gió.
  - `remaining`: `{ "mode": "remaining", "tasks": [{ "text": "…", "at": 5 }], "offer": "…", "offerAt": 10, "left": "…", "leftAt": 12, "done": [] }` — « Et il reste quoi ? »: 2–6 việc vô hình, một lời đề nghị giúp, rồi phần việc còn lại (`done` = số thứ tự việc được tick). Hợp với charge mentale, cách giúp đỡ.
  - `decode`: `{ "mode": "decode", "expr": "Tu lui as *fichu la paix* ?", "plain": "Tu l'as *laissé tranquille* ?", "plainAt": 1, "en": "…", "ok": "entre amis", "no": "avec votre chef", "useAt": 2 }` — « En clair… »: câu thân mật → câu tiếng Pháp chuẩn, rồi dùng được với ai ✓ / tránh với ai ✗.
  - `replay`: `{ "mode": "replay", "news": "…", "takes": [{ "head": "un conseil", "reply": "…", "effect": "…", "ok": false, "at": 7, "effectAt": 12 }, { … "ok": true }] }` — « On rejoue la scène »: cùng một tin, hai cách đáp (đúng 2) và tác động lên người kia.
  - `inverse`: `{ "mode": "inverse", "me": { "head": "ce que je me dis", "text": "…" }, "flip": "et si c'était elle ?", "other": { "head": "ce que je lui dirais", "text": "…" }, "meAt": 2, "flipAt": 6, "otherAt": 16 }` — « Et si c'était l'autre ? »: khắt khe với mình → sẽ nói gì với người mình thương.
  - `innervoice`: `{ "mode": "innervoice", "voice": "Je vais tout oublier.", "replies": [{ "text": "J'ai mes idées sur une feuille.", "at": 2 }, "Je ne pars pas de rien."], "end": "…" }` — « répondre à la petite voix »: bong bóng suy nghĩ tím (lời tự nói tiêu cực) rơi xuống rung; mỗi câu trả lời bình tĩnh trượt vào cột phải + dấu ✓ và bong bóng co nhỏ dần, mờ đi; 1–4 câu; `voiceLabel` đổi nhãn "la petite voix", `end`/`endAt` dấu kết. Hợp với đóng vai tự trấn an, nói chuyện với nỗi sợ.
  - `rescue`: `{ "mode": "rescue", "kit": "en cas de trou", "phrases": [{ "text": "Excusez-moi, je reprends mon idée.", "when": "si je perds le fil", "at": 2 }] }` — « phrases de secours »: hộp cứu thương rơi xuống, nắp bật, 1–4 thẻ câu dự phòng bay ra (dòng nhỏ `when` = dùng khi nào). `title` mặc định "Phrases de secours". Hợp với câu cứu nguy khi nói, câu lịch sự dự phòng.
  - `between`: `{ "mode": "between", "q": "Alors, comment va le dessin ?", "left": "Très bien !", "right": "J'ai tout raté.", "items": [{ "text": "Je suis content d'être inscrit…", "at": 7 }, "… et un peu nerveux."], "label": "un peu de place entre les deux" }` — « Entre les deux »: câu hỏi, hai câu trả lời cực đoan ở hai đầu một đường kẻ, rồi 1–3 câu trả lời thật (ở giữa) nhô lên ✓ trong khi hai đầu mờ đi + ✗. Hợp với « pas tout ou rien », trả lời thật lòng thay vì phóng đại.
  - `swap`: `{ "mode": "swap", "parts": ["Je n'ai pas pu", "cette semaine,", "je reprends", "jeudi prochain."], "alts": [[], ["samedi,"], ["je reviens"], ["la semaine prochaine."]], "altAt": [3], "en": "…", "note": "…" }` — « Une phrase, plein de variantes »: câu mẫu thành 2–5 khối màu, bên dưới mỗi khối hiện 0–3 phương án thay thế theo hàng (`altAt` = đoạn của từng hàng). Hợp với câu mẫu dùng được nhiều kiểu (xin dời lịch, từ chối lịch sự).
  - `trust`: `{ "mode": "trust", "title": "…", "rings": ["moi", "ma sœur", "mes collègues"], "items": [{ "text": "…", "ring": 1, "at": 2 }], "note": "…", "noteAt": 8 }` — « cercles de confiance »: vòng tròn đồng tâm (vòng 0 = đĩa giữa), mỗi mục = chấm đóng trên vòng của nó + đường kẻ nét tới thẻ ở cột phải; 2–4 vòng, 1–6 mục, `note` giấy note. Hợp với « je parle de ça avec X mais pas avec Y », ai được biết gì.
  - `tone`: `{ "mode": "tone", "title": "Clair, mais pas froid", "low": "trop froid", "high": "trop flou", "zone": "clair et aimable", "items": [{ "text": "« … »", "v": 50, "at": 0 }, { "text": "…", "v": 8 }, { "text": "« Vraiment, … »", "v": 50, "same": true }] }` — thang giọng điệu: thanh băng giá → sương mù, vùng xanh ở giữa; mỗi câu trả lời hiện thành thẻ đánh số + ghim rơi lên thanh ở `v` (0–100), ✓ nếu 30–70, ✗ ngoài; `same` = lặp lại câu cũ (ghim « ×2 »). Hợp với cách từ chối / đặt giới hạn lịch sự.
  - `trust`: `{ "mode": "trust", "title": "…", "rings": ["moi", "ma sœur", "mes collègues"], "items": [{ "text": "…", "ring": 1, "at": 2 }], "note": "…", "noteAt": 8 }` — « cercles de confiance »: vòng tròn đồng tâm (vòng 0 = đĩa giữa), mỗi mục = chấm đóng trên vòng của nó + đường kẻ nét tới thẻ ở cột phải; 2–4 vòng, 1–6 mục, `note` giấy note. Hợp với « je parle de ça avec X mais pas avec Y », ai được biết gì.
  - `tone`: `{ "mode": "tone", "title": "Clair, mais pas froid", "low": "trop froid", "high": "trop flou", "zone": "clair et aimable", "items": [{ "text": "« … »", "v": 50, "at": 0 }, { "text": "…", "v": 8 }, { "text": "« Vraiment, … »", "v": 50, "same": true }] }` — thang giọng điệu: thanh băng giá → sương mù, vùng xanh ở giữa; mỗi câu trả lời hiện thành thẻ đánh số + ghim rơi lên thanh ở `v` (0–100), ✓ nếu 30–70, ✗ ngoài; `same` = lặp lại câu cũ (ghim « ×2 »). Hợp với cách từ chối / đặt giới hạn lịch sự.
  - `moities`: `{ "mode": "moities", "said": "…", "saidBy": "ce que Léa a dit", "hidden": "Ça me fait de la peine.", "hiddenBy": "l'autre moitié", "askAt": 6, "hiddenAt": 8, "whole": "…" }` — « La moitié qu'on dit… et l'autre »: câu nói đùa bên trái, nửa không nói bên phải (« ? » → hiện ra ♥), `whole` tuỳ chọn. Hợp với plaisanter à moitié, lời nói giấu cảm xúc.
  - `contourner`: `{ "mode": "contourner", "word": "se précipiter", "blockAt": 1, "ways": [{ "text": "Je suis parti très vite.", "at": 7 }], "tip": "…", "tipAt": 9 }` — « Un mot vous manque ? »: từ bí bị ✗, 1–4 cách nói đơn giản ✓. Hợp với mẹo diễn đạt khi thiếu từ.
  - **Bộ bảng 2 (từ 2026-12-23, mã ở `tools/boards-kit.mjs`, đầu file ghi đủ tuỳ chọn)** — 20 kiểu, dùng y như trên (`items` nhận `"chữ"` hoặc `{ "text", "at" }`; mọi `xxxAt` = số thứ tự đoạn; `title` đổi được):
    - `iceberg`: `{ "top": "« Ça va, merci. »", "items": ["Je dors mal.", "J'ai trop de travail."], "topLabel": "ce qu'on dit", "label": "ce qu'on ne dit pas" }` — phần nổi / phần chìm, 2–4 mục chìm.
    - `balance`: `{ "left": { "head": "pour" }, "right": { "head": "contre" }, "items": [{ "text": "le calme", "side": "l", "w": 1 }], "note": "…" }` — cân nghiêng theo từng lý lẽ; 2–6 mục, ≤ 3 mỗi bên, chữ ≤ 24 ký tự, `w` 1–3 = nặng.
    - `montagne`: `{ "items": ["écouter un podcast", "…"], "goal": "une vraie conversation !", "goalAt": 6 }` — 2–5 chặng leo tới đỉnh, chữ ≤ 30 ký tự.
    - `meteo`: `{ "items": [{ "w": "orage", "text": "Il y a de l'orage dans l'air.", "mean": "une dispute arrive" }] }` — 2–4 thẻ; `w`: `soleil nuage eclaircie pluie orage vent neige brouillard`.
    - `frequence`: `{ "items": [{ "adv": "souvent", "n": 5, "ex": "le métro" }] }` — 2–5 trạng từ, `n` = số ngày trong tuần (0–7).
    - `puzzle`: `{ "parts": [{ "text": "in", "role": "préfixe", "sense": "= pas" }, …], "word": "incroyable", "en": "unbelievable" }` — 2–4 mảnh ghép thành từ.
    - `axe`: `{ "items": [{ "text": "Je *dormais*…", "type": "duree", "x": 6, "to": 48, "tag": "imparfait" }, { "text": "le téléphone *a sonné*.", "type": "point", "x": 36, "tag": "passé composé" }] }` — trục thời gian ngữ pháp, 1–4 mục; `point` chấm · `duree` sóng · `habitude` nhiều chấm (hai loại sau cần `to`); vị trí 0–100, « maintenant » ở `nowX` 70. Hai mục gần nhau nên đứng liền nhau trong danh sách (thẻ tự so le trên/dưới).
    - `francophonie`: `{ "en": "breakfast", "items": [{ "pays": "QC", "text": "le déjeuner", "note": "puis dîner, souper" }] }` — 2–4 nước; `pays`: `FR QC BE CH LU SN CI MA`.
    - `texto`: `{ "items": [{ "sms": "tkt", "text": "T'inquiète.", "fullAt": 3 }] }` — 2–4 tin nhắn viết tắt → câu đầy đủ; `sms` ≤ 6 ký tự.
    - `oral`: `{ "items": [{ "ecrit": "Je ne sais pas.", "text": "« Chais pas. »", "oralAt": 2 }], "note": "…" }` — 1–3 cặp viết / nói.
    - `liaison`: `{ "words": ["Un", "petit", "ami", "et", "elle"], "links": [{ "i": 1, "s": "t" }, { "i": 3, "ok": false }], "en": "…", "note": "…" }` — cung nối âm sau chữ thứ `i` (từ 0); `ok: false` = cấm nối ✗. Chỉ ghi liaison chắc chắn đúng.
    - `accent`: `{ "items": [{ "l": "é", "name": "accent aigu", "ipa": "/e/", "ex": "un caf*é*" }] }` — 2–4 chữ có dấu + âm + ví dụ.
    - `intrus`: `{ "items": [4 từ], "odd": 2, "reveal": 4, "why": "…" }` — tìm từ lạc loài.
    - `devinette`: `{ "items": [2–4 gợi ý], "answer": "le café", "en": "coffee", "icon": "cafe", "reveal": 5 }` — câu đố, thẻ « ? » lật ra đáp án.
    - `recette`: `{ "title": "La recette d'une bonne amitié", "items": [{ "q": "une pincée d'", "text": "humour" }], "result": "…" }` — 2–5 nguyên liệu thả vào nồi; luyện de / d' / du và từ chỉ lượng.
    - `domino`: `{ "items": ["Je me couche tard.", "Je dors mal."], "end": "Je suis en retard !" }` — chuỗi hậu quả, 2–4 quân.
    - `position`: `{ "items": [{ "prep": "sous", "ex": "sous la table" }] }` — 2–6 giới từ: `sur sous dans devant derrière entre "à côté de" "au-dessus de" "loin de"`.
    - `nombre`: `{ "n": "92", "parts": [{ "v": "4 × 20", "text": "quatre-vingt" }, { "v": "12", "text": "douze" }], "say": "quatre-vingt-douze", "others": [{ "who": "en Belgique", "text": "nonante-deux" }] }`.
    - `heure`: `{ "items": [{ "t": "8:15", "text": "huit heures et quart", "note": "du matin" }] }` — 1–3 đồng hồ, kim tự quay tới giờ.
    - `pronom`: `{ "from": "Je mange *la pomme*.", "pron": "la", "rule": "COD, féminin", "to": "Je *la* mange.", "en": "I eat it.", "more": ["Je parle à Paul. → Je *lui* parle."] }` — danh từ bị gạch, đại từ thay vào; `more` 0–2.
  - **Bộ bảng 3 (từ 2026-12-23, mã ở `tools/boards-kit3.mjs`)** — thêm 20 kiểu, cùng quy ước:
    - `certitude`: `{ "items": [{ "text": "Sans doute.", "p": 75, "mean": "probablement !" }] }` — độ chắc chắn 0–100 %, 2–5 dòng.
    - `loupe`: `{ "sentence": "Il est *plutôt* sympa.", "en": "…", "items": ["plutôt = assez"], "zoomAt": 1 }` — kính lúp vào một từ, 1–3 nhận xét.
    - `feu`: `{ "items": [{ "c": "vert", "text": "…", "why": "…" }] }` — đèn giao thông `vert orange rouge`, 2–3 mục, mỗi màu một câu.
    - `decision`: `{ "items": [{ "q": "C'est un enfant ?", "oui": "tu" }], "end": "vous" }` — 1–3 câu hỏi; mỗi câu chỉ ghi `oui` **hoặc** `non`, nhánh kia đi tiếp xuống dưới, cuối cùng là `end`.
    - `lettres`: `{ "word": "dépaysement", "clue": "…", "show": [0, 4], "reveal": 5, "en": "…" }` — đoán từ, chữ hiện dần; từ 3–12 chữ.
    - `croises`: `{ "across": "bonjour", "down": "soir", "clueA": "…", "clueD": "…" }` — hai từ cắt nhau, phải có chung một chữ cái.
    - `podium`: `{ "items": [{ "text": "le comté", "note": "…" }, "2e", "3e"] }` — đúng 3 mục theo thứ hạng, hiện 3 → 2 → 1.
    - `camembert`: `{ "items": [{ "text": "dormir", "p": 45 }], "note": "…" }` — 2–5 phần, tổng `p` = 100. Con số phải do lời thoại nói ra.
    - `jours`: `{ "items": [{ "d": -1, "text": "J'*ai fait* ma valise." }] }` — avant-hier (-2) … après-demain (2).
    - `regions`: `{ "items": [{ "r": "sudouest", "text": "une chocolatine" }], "note": "…" }` — bản đồ Pháp, 2–5 mục; `r`: `nord est ouest sudouest sudest paris lyon bretagne alsace marseille`.
    - `corps`: `{ "items": [{ "part": "bras", "text": "baisser les bras", "mean": "abandonner" }] }` — 2–4 thành ngữ; `part`: `tete oeil nez bouche oreille coeur bras main ventre jambe pied`.
    - `immeuble`: `{ "items": [{ "n": 0, "text": "la boulangerie" }] }` — tầng 0 (rez-de-chaussée) đến 5.
    - `email`: `{ "items": [{ "part": "l'objet", "text": "Demande de rendez-vous", "tip": "court et clair" }] }` — 3–5 phần của một mail.
    - `panneaux`: `{ "items": [{ "s": "interdit", "text": "Défense de fumer", "mean": "…" }] }` — 2–4 biển; `s`: `interdit stop danger obligation info sortie`.
    - `roue`: `{ "verb": "prendre", "items": [{ "text": "prendre froid", "en": "to catch a cold" }] }` — bánh xe quay tới từng cụm, 3–6 mục.
    - `bd`: `{ "items": [{ "icon": "sommeil", "text": "Je dors.", "bubble": "Zzz…" }] }` — truyện tranh 2–4 khung, `icon` = loại minh hoạ có sẵn.
    - `contraires`: `{ "items": [{ "a": "bruyant", "b": "silencieux" }] }` — 2–4 cặp trái nghĩa.
    - `homophones`: `{ "ipa": "/vɛʁ/", "items": [{ "text": "un verre", "mean": "pour boire" }] }` — một âm, 2–5 cách viết.
    - `intonation`: `{ "items": [{ "text": "Tu viens ?", "shape": "monte", "mean": "une question" }] }` — 1–3 câu; `shape`: `monte descend plat bosse`.
    - `retenir`: `{ "items": ["On dit *vous* à…"] }` — 2–4 điều cần nhớ, đánh dấu ✓ (cuối phần hoặc cuối tập).
  - **Bộ bảng 4 (từ 2026-12-24, mã ở `tools/boards-kit4.mjs`, đầu file ghi đủ tuỳ chọn)** — 20 kiểu có một vật chuyển động kể ý, cùng quy ước. Mỗi bảng nên dài ≥ 8 s để kịp xem chuyển động:
    - `phrasetrain`: `{ "items": [{ "text": "Hier soir,", "role": "quand ?" }, …], "en": "…" }` — đoàn tàu ghép câu, 2–5 toa (chữ ≤ 14 ký tự).
    - `parapluie`: `{ "word": "les transports", "items": ["le métro", "…"] }` — từ chung che các từ con, 2–5 mục.
    - `aimant`: `{ "word": "prendre", "items": ["une douche", { "text": "une question", "ok": false }] }` — nam châm hút từ đi cùng, đẩy từ sai; 3–6 mục (≤ 4 đúng, ≤ 3 sai).
    - `tiroirs`: `{ "items": [{ "head": "le matin", "text": "…" }] }` — ngăn kéo mở ra, 2–4.
    - `ballons`: `{ "items": ["le regard des autres"], "keep": "Ce que j'aime.", "flyAt": 3 }` — bóng bay thả đi, còn lại `keep`; 2–4 bóng.
    - `pont`: `{ "left": "…", "right": "…", "items": ["écouter", "répéter"], "walkAt": 4 }` — ghép ván thành cầu rồi người đi qua; 2–4 ván, chữ ≤ 24 ký tự.
    - `sablier`: `{ "items": [{ "tag": "depuis", "text": "…", "mean": "et ça continue" }] }` — depuis / pendant / il y a / dans…, cát chảy; 2–4.
    - `appel`: `{ "items": [{ "who": "l", "text": "Allô ?" }, { "who": "r", "text": "…" }] }` — cuộc gọi, `l` = người gọi, `r` = đầu bên kia; 2–5 câu.
    - `fusee`: `{ "items": ["…", "…", "…"], "goal": "C'est lancé !", "goalAt": 4 }` — đếm ngược rồi phóng; 2–4 bước.
    - `graines`: `{ "items": [{ "text": "une page par jour", "grow": "12 livres par an", "growAt": 2 }] }` — hạt mọc thành hoa; 2–4.
    - `boussole`: `{ "items": [{ "d": "N", "text": "…" }, { "d": "E", "text": "…" }], "to": "E", "toAt": 4 }` — la bàn, kim dừng ở lựa chọn; `d`: `N E S O`, 2–4.
    - `engrenages`: `{ "items": ["Je dors mieux", "J'ai plus d'énergie"], "note": "…" }` — bánh răng kéo nhau quay; 2–3, chữ ≤ 24 ký tự.
    - `thermometre`: `{ "items": [{ "text": "Je suis agacée.", "v": 25 }] }` — cảm xúc tăng dần, `v` 0–100; 2–5.
    - `miroir`: `{ "left": { "head": "Elle dit", "text": "« *Je* suis fatiguée. »" }, "right": { "head": "Il raconte", "text": "Elle dit qu'*elle* est fatiguée." }, "items": [{ "a": "je", "b": "elle" }], "rightAt": 2 }` — lời nói trực tiếp → gián tiếp, đổi ngôi; 0–3 thay đổi.
    - `cle`: `{ "key": "-tion", "rule": "Les mots en *-tion* sont féminins.", "items": ["un bastion"], "ruleAt": 1 }` — chìa mở khoá = quy tắc, `items` = 0–3 ngoại lệ; `key` ≤ 6 ký tự.
    - `ligne`: `{ "n": "6", "items": [{ "text": "Réveil", "sub": "7 h" }] }` — các bước như ga tàu điện, tàu chạy tới từng ga; 3–6.
    - `valise`: `{ "items": ["un bon livre", "…"], "go": "En route !" }` — đồ rơi vào vali; 2–6.
    - `cible`: `{ "items": [{ "text": "C'est bien.", "ring": 3 }, { "text": "…", "ring": 0 }] }` — phi tiêu gần dần tới tâm (`ring` 0 = trúng tâm, 3 = xa); 2–4.
    - `tirelire`: `{ "items": [{ "text": "un café à la maison", "n": "+ 2 €" }], "total": "15 € par jour !", "totalAt": 4 }` — heo đất, góp ít thành nhiều; 2–4. Số phải do lời thoại nói ra.
    - `rideau`: `{ "q": "Comment dit-on… ?", "answer": "Tu me manques.", "en": "…", "reveal": 3 }` — câu hỏi, màn kéo ra lộ đáp án.
  - **Bộ bảng 5 (từ 2026-12-24, mã ở `tools/boards-kit5.mjs`)** — thêm 10 kiểu có vật chuyển động, cùng quy ước, cũng nên dài ≥ 8 s:
    - `course`: `{ "items": [{ "r": "lievre", "text": "Trois heures le dimanche.", "v": 45 }, { "r": "tortue", "text": "Dix minutes par jour.", "v": 100 }] }` — cuộc đua hai ba cách làm; `r`: `tortue lievre escargot`, `v` = đi được bao xa (100 = về đích); 2–3.
    - `poupees`: `{ "items": ["Je suis en retard.", "Je me lève trop tard.", "…"] }` — búp bê Nga, lý do nằm trong lý do, từ ngoài vào trong; 2–4, chữ ≤ 34 ký tự.
    - `declic`: `{ "before": "…", "after": "…", "onAt": 2 }` — bật đèn: cách nghĩ trước / sau.
    - `filtre`: `{ "items": ["les messages", "les listes"], "keep": "Passer du temps ensemble.", "keepAt": 4 }` — đổ nhiều thứ vào phễu, còn lại điều cốt lõi; 2–6.
    - `rythme`: `{ "items": [{ "text": "Demain matin,", "syl": 4 }, …], "en": "…" }` — nhóm nhịp của câu, bóng nảy theo âm tiết, âm cuối nhóm dài; `syl` = số âm tiết **đọc ra** (1–7); 2–4 nhóm.
    - `vague`: `{ "items": ["Le stress arrive.", "Il est très fort.", "Il redescend."] }` — cảm xúc dâng lên rồi hạ xuống, người lướt sóng; 3–4.
    - `machine`: `{ "rule": "adjectif → adverbe", "items": [{ "a": "lente", "b": "lente*ment*" }] }` — máy biến đổi từ theo một quy tắc; 2–4.
    - `bouclier`: `{ "items": [{ "a": "« Tu as un accent. »", "b": "« Bien sûr, je viens d'ailleurs ! »" }] }` — lời chê bật vào khiên, câu đáp bình tĩnh; 2–3.
    - `ephemeride`: `{ "items": [{ "day": "lundi", "text": "…" }] }` — lịch xé từng tờ; `day` ≤ 8 ký tự; 2–5.
    - `enquete`: `{ "items": ["Il regarde sa montre.", "…"], "answer": "Il veut partir !", "answerAt": 4 }` — manh mối nối dây đỏ tới kết luận; 2–4.
  - **Bộ bảng 6 (từ 2026-12-24, mã ở `tools/boards-kit6.mjs`)** — thêm 10 kiểu có vật chuyển động, cùng quy ước, nên dài ≥ 8 s (`des`, `mur`, `chateau` ≥ 10 s):
    - `funambule`: `{ "left": "Je veux tout contrôler.", "right": "Je laisse tout tomber.", "center": "Je fais de mon mieux.", "rightAt": 1, "centerAt": 3 }` — người đi dây: hai thái cực rồi điểm cân bằng.
    - `des`: `{ "items": ["Racontez votre matin.", "…"], "pick": 2, "pickAt": 4 }` — xúc xắc chọn đề nói cho người xem; 3–6 mục, `pick` = số thứ tự từ 0.
    - `batterie`: `{ "start": 50, "items": [{ "text": "une réunion", "n": -30 }, { "text": "une promenade", "n": 40 }] }` — điều lấy đi / nạp thêm năng lượng; 2–5. `n` chỉ là minh hoạ, không phải số liệu.
    - `mur`: `{ "items": ["la peur de se tromper", "…"], "behind": "Le plaisir de parler !", "breakAt": 3 }` — búa phá từng viên gạch, lộ ra điều phía sau; 2–4.
    - `papillon`: `{ "items": ["J'écoute.", "Je répète.", "Je parle !"] }` — sâu → nhộng → bướm, đúng 3 giai đoạn.
    - `aiguillage`: `{ "title": "Être ou avoir ?", "haut": "avec être", "bas": "avec avoir", "items": [{ "text": "partir", "to": "haut" }] }` — bẻ ghi, từ chạy về đúng đường ray; 3–8 (≤ 4 mỗi bên).
    - `chateau`: `{ "items": ["le sport", "le régime", "les langues"], "lesson": "Une seule chose à la fois.", "fallAt": 4 }` — ôm quá nhiều thứ, lâu đài bài đổ; 3–6, chữ ≤ 22 ký tự.
    - `echo`: `{ "items": ["Je voudrais un café."], "en": "…" }` — nghe rồi nhắc lại, tiếng vọng nhỏ dần; 1–2 câu ≤ 28 ký tự.
    - `passeport`: `{ "items": [{ "lieu": "Lyon", "text": "ma première quenelle" }] }` — đóng dấu từng nơi, từng trải nghiệm; 2–6.
    - `pingpong`: `{ "items": ["Tu as passé un bon week-end ?", "Oui ! Et toi ?", "…"] }` — hội thoại qua lại, bóng bàn; 3–5 câu, trái / phải luân phiên.
  - **Bộ bảng 7 (từ 2026-12-25, mã ở `tools/boards-kit7.mjs`)** — thêm 20 kiểu có vật chuyển động, cùng quy ước, nên dài ≥ 8 s:
    - `maison`: `{ "items": ["Écouter tous les jours.", "…", "…"] }` — xây nhà từ móng lên mái; 3–4, mục đầu = móng.
    - `noeud`: `{ "problem": "Je suis débordée !", "items": ["…"], "result": "Je respire mieux." }` — gỡ nút dây từng bước; 2–4.
    - `itineraire`: `{ "items": [{ "dir": "gauche", "text": "Tournez à gauche." }] }` — chỉ đường, xe chạy; `dir`: `droit gauche droite rondpoint demitour arrivee`; 2–5.
    - `vitesse`: `{ "items": [{ "text": "Je ne sais pas.", "v": 15 }, { "text": "Chais pas !", "v": 95 }] }` — đồng hồ tốc độ, `v` 0–100; 2–4.
    - `coffre`: `{ "items": ["la patience", "…"] }` — rương mở, mỗi viên ngọc một ý; 2–5.
    - `sandwich`: `{ "items": [{ "tag": "merci", "text": "…" }, …] }` — góp ý kiểu sandwich, từ lát bánh dưới lên lát trên; 3–5.
    - `epeler`: `{ "word": "Hélène", "en": "…" }` — đánh vần, tên chữ cái tiếng Pháp tự hiện; 2–10 chữ, không dấu cách.
    - `facture`: `{ "items": [{ "text": "chercher mes clés", "n": "20 min" }], "total": "2 h 40", "totalAt": 4 }` — hoá đơn in ra; 2–5. Số phải do lời thoại nói ra và cộng đúng.
    - `bingo`: `{ "items": [4, 6 hoặc 9 từ], "hits": [{ "i": 1, "at": 0 }] }` — khoanh từ khi nghe thấy; `i` tính từ 0.
    - `palette`: `{ "items": [{ "c": "rouge", "text": "voir rouge", "mean": "être très en colère" }] }` — thành ngữ màu sắc; `c`: `rouge bleu vert jaune noir blanc rose gris orange violet marron`; 2–4.
    - `animaux`: `{ "items": [{ "a": "loup", "text": "avoir une faim de loup", "mean": "avoir très faim" }] }` — thành ngữ con vật; `a`: `chat chien loup lapin poule cochon vache ours poisson oiseau`; 2–4.
    - `gourmand`: `{ "items": [{ "f": "salade", "text": "raconter des salades", "mean": "dire des mensonges" }] }` — thành ngữ đồ ăn, mở nắp đĩa; `f`: `pomme carotte fromage pain gateau oeuf salade poire cerise beurre`; 2–4.
    - `rumeur`: `{ "items": ["Léa est fatiguée.", "Léa est malade.", "…"] }` — tin truyền miệng biến dạng dần; 3–5.
    - `tribunal`: `{ "cause": "… ?", "items": [{ "side": "pour", "text": "…" }], "verdict": "…", "verdictAt": 4 }` — phiên toà: pour / contre rồi phán quyết; 2–6 (≤ 3 mỗi bên).
    - `chrono`: `{ "q": "Le contraire de « facile » ?", "answer": "difficile", "en": "…", "sec": 5, "goAt": 1 }` — đếm giây cho người xem trả lời; `sec` 2–9, tự rút ngắn nếu bảng không đủ dài (nên ≥ 10 s).
    - `semaine`: `{ "items": [{ "j": 0, "m": "matin", "text": "cours de français" }] }` — lịch tuần; `j` 0 = lundi … 6 = dimanche, `m`: `matin midi soir`; 2–8, chữ ≤ 24 ký tự.
    - `appartement`: `{ "items": [{ "p": "cuisine", "text": "Je prépare le café." }] }` — đi qua từng phòng; `p`: `entree salon cuisine chambre bain bureau`; 2–6.
    - `cercle`: `{ "kind": "vicieux", "items": ["Je dors mal.", "…", "…"] }` — vòng luẩn quẩn (`vicieux`) hoặc vòng tốt lên (`vertueux`); 3–4.
    - `volume`: `{ "high": "« Tu vas te tromper ! »", "low": "Et si j'essayais ?", "turnAt": 2 }` — vặn nhỏ giọng nói trong đầu.
    - `arbre`: `{ "items": [{ "r": "mere", "nom": "Anne" }] }` — cây gia phả quanh « moi »; `r`: `grandpere grandmere tante mere pere oncle soeur frere cousin`; 2–9.
  - **Bộ bảng 8 (từ 2026-12-24, mã ở `tools/boards-kit8.mjs`, đầu file ghi đủ tuỳ chọn)** — thêm 50 kiểu có vật chuyển động, cùng quy ước, nên dài ≥ 8 s (kiểu có kết luận vàng, `flash`, `piege`, `labyrinthe`, `velo`: ≥ 10 s). Từ 4 cột trở lên thì mỗi mục ≤ 25 ký tự.
    - *Ngữ pháp, âm, từ:*
    - `telescope`: `{ "items": [{ "when": "demain", "text": "Je *vais voir*…" }] }` — futur proche → futur lointain, hành tinh xa dần; 2–4.
    - `flash`: `{ "decor": ["Il pleuvait."], "action": "Quelqu'un a frappé !", "actionAt": 4 }` — imparfait = khung cảnh, máy ảnh chớp = passé composé; `decor` 1–3.
    - `levier`: `{ "items": [{ "si": "Si tu as le temps,", "alors": "on *prendra* un café." }] }` — gạt cần: si… → kết quả; 2–3.
    - `pince`: `{ "sujet": "Je", "verbe": "comprends", "neg": "pas", "suite": "tout.", "alts": ["plus", "jamais"], "en": "…" }` — hai hàm kẹp ne … pas quanh động từ; `alts` 0–3.
    - `comparer`: `{ "items": [{ "a": "le train", "b": "la voiture", "rel": "plus", "text": "…" }] }` — hai cột cao thấp; `rel`: `plus moins aussi`; 1–3.
    - `accord`: `{ "items": [{ "nom": "une robe", "adj": "vert", "fin": "e" }] }` — danh từ truyền đuôi cho tính từ; 2–3.
    - `ascenseur`: `{ "items": [{ "text": "T'as pas un stylo ?", "tag": "entre amis" }] }` — thang máy từ thân mật (dưới) lên trang trọng (trên); 2–4.
    - `fleur`: `{ "word": "le temps", "items": ["perdre son temps", …] }` — một từ, 3–6 cánh hoa.
    - `piege`: `{ "wrong": "Je suis froid.", "right": "J'ai froid.", "en": "I am cold.", "rightAt": 3 }` — câu dịch từng chữ rơi xuống hố, câu đúng đi qua cầu.
    - `fantomes`: `{ "word": "longtemps", "mutes": [3, 7, 8], "say": "On entend : « lon-tan »" }` — chữ câm hoá thành ma; `mutes` = vị trí chữ, tính từ 0; ≤ 12 chữ.
    - `grenouille`: `{ "items": ["in", "cro", "ya", "ble"], "word": "incroyable", "en": "…" }` — ếch nhảy từng âm tiết; 2–6.
    - `fusion`: `{ "items": [{ "a": "à", "b": "le", "c": "au marché" }] }` — hai từ va nhau thành một (au, du, j'ai…); 2–4.
    - `memory`: `{ "items": [{ "a": "bavarder", "b": "to chat" }] }` — lật thẻ tìm cặp; 2–4.
    - `bibliotheque`: `{ "heads": ["noms", "verbes"], "items": [{ "text": "rire", "to": 1 }] }` — xếp từ lên đúng kệ; 2–3 kệ, 3–9 từ, ≤ 4 mỗi kệ.
    - `dictionnaire`: `{ "word": "flâner", "nature": "verbe", "sens": ["…"], "ex": "…" }` — mục từ điển; `sens` 1–3.
    - `tapuscrit`: `{ "text": "…", "author": "— Léa" }` — máy chữ gõ một câu hay; ≤ 130 ký tự.
    - `gazette`: `{ "journal": "…", "head": "…", "items": ["…"] }` — trang nhất báo xoay vào; 1–3 đoạn ngắn.
    - `tuner`: `{ "items": [{ "st": "Météo", "text": "…" }] }` — radio dò đài; 2–4.
    - `nuagemots`: `{ "items": [{ "text": "le repos", "w": 3 }] }` — đám mây từ, `w` 1–3 = cỡ chữ; 4–10.
    - `jackpot`: `{ "reels": [["Je voudrais", …], ["un café", …], ["s'il vous plaît.", …]] }` — máy quay ghép câu; 3 cột dài bằng nhau 2–4. **Mọi cách ghép chéo cũng phải là câu đúng** (bảng ghi « n phrases possibles »).
    - `piano`: `{ "items": ["Il", "n'y", "a", …], "en": "…" }` — câu nói từng phím đàn; 3–7 từ.
    - `fuseaux`: `{ "items": [{ "ville": "Hanoï", "h": "19:30", "text": "…" }] }` — giờ ở các thành phố; 2–4. Phải đúng chênh lệch múi giờ.
    - `menu`: `{ "resto": "Chez Gérard", "items": [{ "tag": "entrée", "text": "…", "prix": "7 €" }] }` — thực đơn mở ra; 2–4.
    - `panier`: `{ "items": [{ "q": "un kilo de", "text": "tomates" }] }` — lượng + đồ rơi vào xe đẩy; 3–6.
    - `penderie`: `{ "items": [{ "v": "pull", "text": "…" }] }` — quần áo trên giá; `v`: `pull robe pantalon manteau chemise jupe echarpe chapeau`; 2–5.
    - `saisons`: `{ "items": [{ "s": "printemps", "text": "…" }] }` — cây đổi theo mùa; `s`: `printemps ete automne hiver`; 2–4.
    - `photomaton`: `{ "items": [{ "e": "joie", "text": "Je suis aux anges !" }] }` — gương mặt cảm xúc; `e`: `joie tristesse colere peur surprise fatigue fierte gene`; 2–4.
    - *Ý, cảm xúc, thói quen:*
    - `plongee`: `{ "items": ["Je suis énervée.", …] }` — tàu ngầm lặn từ bề mặt xuống điều sâu nhất; 3–4.
    - `marelle`: `{ "items": ["J'écoute.", …] }` — nhảy lò cò từng ô; 3–6.
    - `phare`: `{ "items": ["…"] }` — hải đăng rọi ra từng điều trong đêm; 2–4.
    - `bouteille`: `{ "text": "Chère moi dans un an…", "from": "— Léa", "openAt": 2 }` — thư trong chai.
    - `bocal`: `{ "items": ["la santé", "le travail", "les messages"] }` — đá to, sỏi, cát = thứ tự ưu tiên; đúng 3.
    - `goutte`: `{ "items": ["le bus en retard"], "drop": "plus de café !", "dropAt": 4 }` — giọt nước tràn ly; 2–4.
    - `plante`: `{ "items": [{ "text": "du temps" }, { "text": "les comparaisons", "ok": false }] }` — điều làm cây lớn / héo; 3–5.
    - `ancre`: `{ "items": ["le doute"], "ancre": "Ma marche du matin.", "ancreAt": 4 }` — bão ở trên, mỏ neo giữ lại; 2–3.
    - `masque`: `{ "items": [{ "dehors": "« Tout va bien ! »", "dedans": "Je suis épuisée." }] }` — điều cho thấy / điều cảm thấy; 1–3.
    - `cocotte`: `{ "items": ["Je ne dis rien."], "release": "J'en parle.", "releaseAt": 4 }` — nồi áp suất căng rồi xả; 2–4.
    - `velo`: `{ "items": ["les sous-titres"], "result": "Je comprends tout seul !", "offAt": 3 }` — tháo bánh phụ rồi tự đi; 2–3.
    - `lunettes`: `{ "flou": "…", "clair": "…", "clairAt": 3 }` — nhìn mờ → nhìn rõ.
    - `labyrinthe`: `{ "items": ["attendre d'être prêt"], "sortie": "…", "sortieAt": 5 }` — ngõ cụt rồi lối ra; 1–3.
    - `rebond`: `{ "chute": "J'ai raté.", "rebond": "J'ai compris.", "rebondAt": 3 }` — ngã xuống bạt rồi bật cao hơn.
    - `constellation`: `{ "items": ["une rencontre", …], "nom": "mon métier", "nomAt": 5 }` — nối các ngôi sao thành hình; 3–6, chữ ngắn.
    - `tricot`: `{ "items": ["lundi : dix minutes"], "result": "Une habitude !", "resultAt": 5 }` — đan khăn từng hàng; 2–4.
    - `avion`: `{ "items": ["Je décolle.", …] }` — các chặng của một hành trình; 3–5.
    - `orbite`: `{ "centre": "moi", "items": ["mes proches"] }` — những gì xoay quanh mình; 2–4.
    - `jongleur`: `{ "items": ["le travail"], "lesson": "Je pose une balle.", "dropAt": 4 }` — tung quá nhiều bóng, bóng rơi; 3–5.
    - `cadeau`: `{ "items": ["Il sent bon."], "gift": "le café", "en": "coffee", "giftAt": 4 }` — gợi ý rồi mở hộp quà; 1–3.
    - `ecluse`: `{ "items": ["J'attends."], "result": "…", "resultAt": 4 }` — âu thuyền: kiên nhẫn, nước nâng lên; 2–4, chữ ngắn.
    - `ombre`: `{ "peur": "…", "realite": "…", "realiteAt": 3 }` — nỗi sợ là cái bóng lớn của một điều nhỏ.
    - `corde`: `{ "left": "Je reste", "right": "Je sors", "items": [{ "text": "Il pleut.", "side": "l" }], "win": "r", "winAt": 5 }` — kéo co hai lựa chọn; 2–6, ≤ 3 mỗi bên.
  - **Bộ bảng 9 (từ 2026-12-24, mã ở `tools/boards-kit9.mjs`, đầu file ghi đủ tuỳ chọn)** — thêm 30 kiểu có vật chuyển động, cùng quy ước như bộ 8, nên dài ≥ 8 s (`virelangue`, `gomme`, `notifs`, `tapis`: ≥ 10 s). Từ 4 cột trở lên thì mỗi mục ≤ 25 ký tự.
    - *Ngữ pháp, âm, từ:*
    - `tampon`: `{ "items": [{ "art": "le", "text": "problème" }] }` — con dấu đóng mạo từ đúng lên từng từ; 2–5.
    - `photocopieuse`: `{ "items": [{ "un": "un cheval", "des": "des chev*aux*" }] }` — máy photo: số ít → số nhiều; 2–3.
    - `cassette`: `{ "now": "Je suis là !", "items": ["Je viens de garer le vélo.", "…"] }` — tua băng về việc vừa xong (venir de); 2–3, việc gần nhất trước.
    - `motsmeles`: `{ "items": ["voyage", "valise", …] }` — ô chữ tìm từ, khoanh từng từ; 3–5 từ, mỗi từ 2–9 chữ cái.
    - `bouches`: `{ "items": [{ "s": "u", "ex": "la r*u*e" }] }` — hình miệng khi phát âm; `s`: `a e i o ou u on an in`; 2–4.
    - `virelangue`: `{ "text": "…", "n": 3 }` — câu líu lưỡi, chạy chữ mỗi lượt một nhanh; ≤ 90 ký tự, `n` 2–4 lượt.
    - `ponctuation`: `{ "phrase": "Tu viens", "items": [{ "p": "?", "text": "…" }] }` — đổi dấu câu, đổi ý; `p`: `? ! … .`; 2–4.
    - `ciseaux`: `{ "items": [{ "court": "prof", "reste": "esseur", "mean": "…" }] }` — kéo cắt từ thành từ rút gọn; `court` + `reste` phải ghép lại đúng từ gốc; 2–4.
    - `verlan`: `{ "items": [{ "a": ["lou", "che"], "b": "chelou", "mean": "bizarre" }] }` — đảo âm tiết; 1–3.
    - `interjections`: `{ "items": [{ "mot": "Bof !", "sens": "…" }] }` — thán từ kiểu truyện tranh; 2–4.
    - `postale`: `{ "lieu": "Annecy", "text": "…", "de": "Léa" }` — bưu thiếp tự viết; ≤ 120 ký tự.
    - `gomme`: `{ "text": "[Du coup,] je pense [en fait] que…", "note": "Plus court, plus clair !" }` — tẩy xoá từ thừa đặt trong `[ ]` (1–4 chỗ).
    - *Ý, cảm xúc, thói quen:*
    - `montagnesrusses`: `{ "items": [{ "text": "…", "h": 80 }] }` — tàu lượn lên xuống theo `h` 0–100; 3–5.
    - `telecommande`: `{ "items": [{ "b": "pause", "text": "Je respire." }] }` — nút điều khiển; `b`: `pause play retour avance stop muet`; 2–4.
    - `notifs`: `{ "items": ["3 nouveaux messages"], "silence": "Enfin, le silence.", "silenceAt": 4 }` — thông báo dồn dập rồi tắt hết; 2–4.
    - `cerveau`: `{ "items": ["le travail", "une chanson"] }` — những gì đang chiếm đầu óc; 2–4.
    - `guirlande`: `{ "items": ["…"] }` — bóng đèn sáng dần, mỗi bóng một ý tưởng; 3–6.
    - `fourmis`: `{ "items": ["Moi, je cuisine."], "charge": "le déménagement" }` — đàn kiến cùng nhấc một việc nặng; 2–4.
    - `ricochet`: `{ "items": ["Je dis bonjour.", …] }` — ném thia lia: việc nhỏ kéo theo nhiều điều; 3–5.
    - `boomerang`: `{ "envoi": "un mot gentil", "retour": "un vrai sourire", "retourAt": 3 }` — cho đi điều gì nhận lại điều đó.
    - `pansement`: `{ "blessure": "« C'est nul. »", "items": ["« Je suis là. »"] }` — lời làm đau và lời chữa lành; 1–3.
    - `sacados`: `{ "items": ["l'avis des autres"], "leger": "Je marche plus léger.", "legerAt": 4 }` — bỏ bớt đá khỏi ba lô; 2–4.
    - `minuteur`: `{ "items": [{ "t": "25 min", "text": "Je travaille." }] }` — đồng hồ cà chua, chu kỳ làm / nghỉ; 2–4.
    - `toile`: `{ "items": [{ "text": "parler", "v": 20, "to": 65 }], "avant": "en janvier", "apres": "aujourd'hui", "apresAt": 3 }` — biểu đồ mạng nhện trước / sau; 3–6. Mức chỉ là minh hoạ.
    - `courbe`: `{ "items": [{ "text": "Le plateau.", "v": 64 }] }` — đường tiến bộ, có lúc chững; 3–5. Mức chỉ là minh hoạ.
    - `curseurs`: `{ "items": [{ "text": "sommeil", "v": 90 }] }` — bàn chỉnh âm, dành bao nhiêu cho mỗi thứ; 2–5.
    - `sondage`: `{ "q": "Plutôt matin ou soir ?", "items": [{ "text": "du matin", "n": 35 }] }` — bỏ phiếu, cột phần trăm; 2–4. Số phải do lời thoại nói ra.
    - `tapis`: `{ "items": [{ "text": "Je suis allée…" }, { "text": "J'ai allé…", "ok": false }] }` — băng chuyền kiểm tra câu đúng / sai; 2–4.
    - `chapitres`: `{ "items": [{ "n": "1", "text": "Je découvre la ville." }] }` — lật từng chương một câu chuyện; 2–4.
    - `avent`: `{ "items": [{ "n": 24, "text": "…" }] }` — mở từng ô cửa lịch Noël; 3–6.
  - **Bộ bảng 10 (từ 2026-12-28, mã ở `tools/boards-kit10.mjs`, đầu file ghi đủ tuỳ chọn)** — thêm 30 kiểu có vật chuyển động, cùng quy ước như bộ 9, nên dài ≥ 8 s (`mixeur`, `traducteur`, `aspirateur`, `marionnette`, `tortue`, `halteres`: ≥ 10 s). Từ 4 cột trở lên thì mỗi mục ≤ 25 ký tự.
    - *Ngữ pháp, âm, từ:*
    - `mixeur`: `{ "items": [{ "a": "français", "b": "anglais", "mot": "franglais", "mean": "…" }] }` — máy xay trộn hai từ thành một (mot-valise); 1–3.
    - `robot`: `{ "items": [{ "ordre": "Rang*e* ta chambre !", "fait": "Elle est rangée." }] }` — thức mệnh lệnh, robot làm theo; 2–4.
    - `traducteur`: `{ "items": [{ "en": "I miss you.", "mot": "Je manque toi.", "fr": "Tu me manques." }] }` — dịch từng chữ ✗ / tiếng Pháp thật ✓; 2–3.
    - `accordeon`: `{ "items": ["Je lis.", "Je lis un roman.", …] }` — đàn xếp kéo câu dài dần; 2–4, ngắn trước.
    - `balancoire`: `{ "items": ["Tantôt je sors.", "Tantôt je reste.", …] }` — xích đu, mục lần lượt trái rồi phải; 2–6.
    - `interphone`: `{ "items": [{ "qui": "ma voisine", "dit": "Bonjour, vous allez bien ?" }] }` — chuông cửa: nói với ai thì nói thế nào (tu / vous); 2–4.
    - `repondeur`: `{ "items": [{ "qui": "Maman", "h": "9 h 05", "msg": "Rappelle-moi." }] }` — hộp thư thoại; 2–3.
    - `departs`: `{ "items": [{ "h": "8 h 12", "dest": "Lyon", "etat": "à l'heure" }] }` — bảng giờ tàu lật chữ; 2–4.
    - `distributeur`: `{ "items": [{ "code": "A1", "text": "Ça marche !" }] }` — máy bán hàng nhả ra từng câu nói sẵn; 2–5.
    - `chapeau`: `{ "items": ["…"] }` — từ bay ra khỏi mũ ảo thuật; 2–5.
    - `peche`: `{ "items": ["…"] }` — câu từ vựng lên khỏi mặt nước; 2–4.
    - `clap`: `{ "items": ["Je suis allé au coiffeur.", "Je suis allé *chez le* coiffeur."] }` — quay lại nhiều lần, câu **cuối cùng** là câu đúng; 2–4.
    - *Ý, cảm xúc, thói quen:*
    - `parachute`: `{ "items": [{ "dur": "Tu as tort.", "doux": "Je ne suis pas sûre." }] }` — câu nặng lời đáp xuống nhẹ nhàng; 2–3.
    - `rayonsx`: `{ "items": [{ "dit": "Ça va.", "pense": "Je suis épuisé." }] }` — máy X-quang: điều nói ra / điều nghĩ; 1–3.
    - `radar`: `{ "items": ["l'odeur du pain", …] }` — những điều mình để ý quanh mình; 3–5.
    - `cardio`: `{ "items": [{ "text": "Je parle en public.", "n": 110 }] }` — nhịp tim theo tình huống, `n` 40–180; 2–4. Số chỉ là minh hoạ.
    - `aspirateur`: `{ "items": ["« Je suis nul. »"], "reste": "J'essaie, c'est tout.", "resteAt": 4 }` — hút sạch ý nghĩ xấu, còn lại một câu; 2–4.
    - `oignon`: `{ "items": ["Je dis que tout va bien.", …, "J'ai besoin de toi."] }` — bóc từng lớp, lớp cuối là điều thật; 3–4, ngoài trước.
    - `marionnette`: `{ "items": ["l'avis des autres"], "libre": "Je décide moi-même.", "libreAt": 4 }` — điều gì giật dây mình, rồi cắt dây; 2–4.
    - `grue`: `{ "items": ["dix minutes par jour", …] }` — cần cẩu xếp từng khối; 2–5, khối dưới cùng trước.
    - `etoiles`: `{ "items": [{ "text": "le petit hôtel", "n": 4 }] }` — chấm sao, `n` 1–5; 2–4.
    - `feucamp`: `{ "items": ["un but clair"], "feu": "Ma motivation revient !", "feuAt": 4 }` — mỗi khúc củi làm lửa lớn hơn; 2–4.
    - `bougies`: `{ "items": [{ "age": "6 ans", "text": "J'apprends à lire." }] }` — bánh sinh nhật, mỗi nến một tuổi; 2–5.
    - `cerfvolant`: `{ "items": ["un compliment", …] }` — diều bay cao dần; 3–5.
    - `tortue`: `{ "vite": "…", "lent": "Dix minutes chaque jour.", "fin": "La régularité gagne.", "lentAt": 2, "finAt": 5 }` — rùa và thỏ.
    - `lunes`: `{ "items": ["…"] }` — các pha trăng từ khuyết đến tròn; 3–5.
    - `oeuf`: `{ "items": ["J'y pense."], "eclos": "Je me lance !", "eclosAt": 4 }` — ý tưởng ấp rồi nở; 2–3.
    - `volcan`: `{ "items": ["Il est en retard."], "eruption": "J'en ai marre !", "eruptionAt": 4 }` — cơn giận dâng rồi phun; 2–4.
    - `chaussures`: `{ "items": [{ "qui": "lui", "text": "Je travaille de nuit." }] }` — đặt mình vào vị trí người khác; 2–3.
    - `halteres`: `{ "items": [{ "kg": "1 mot", "text": "…" }] }` — tăng tạ từng chút (`kg` không bắt buộc); 2–4.
- Mục (`items`, dòng `rows` thêm phần tử thứ 3) tự rải đều theo thời lượng bảng; muốn hiện đúng lúc được nói thì viết `{ "text": "…", "at": n }` (n = đoạn thứ n của bảng). Nội dung trên bảng bằng tiếng Pháp, lấy từ lời thoại.
- Hai đoạn bảng cách nhau < 1,5 s dùng chung một lần chuyển cảnh (vd. `word` rồi `sketch` ngay sau; dùng nền của đoạn đầu).
- Khoảng 6–10 lần mỗi tập 20 phút, mỗi lần 10–40 s; trộn nhiều kiểu (không chỉ `word`). Không đặt bong bóng minh hoạ trong lúc có bảng (build báo lỗi).
- **Chọn kiểu theo lời thoại** (đừng mặc định `word`) — nghe hai người đang làm gì:
  | Lời thoại có… | Kiểu |
  |---|---|
  | một cách nói / từ được giải thích kỹ | `word` |
  | thành ngữ có hình ảnh (« poser un lapin », « avoir le cafard ») | `idiom` |
  | từ giống tiếng Anh nhưng nghĩa khác (librairie, actuellement, éventuellement, sensible…) | `falsefriend` |
  | cùng nghĩa nhưng khác mức trang trọng (bouffer / manger / se restaurer, bagnole / voiture / automobile) | `register` |
  | hai thứ hay nhầm (tu / vous, savoir / connaître, an / année) | `compare` |
  | nhiều từ cùng một chủ đề (đồ trong bếp, cảm xúc) | `mindmap` — hoặc `gender` nếu hai người bàn le / la |
  | sắc thái mạnh yếu (content → ravi, froid → glacial) | `scale` |
  | từ khó đọc, chữ câm, nối âm (beaucoup, oignon, les amis) | `pronounce` |
  | một quy trình, công thức, lời khuyên theo bước | `steps` |
  | kể chuyện theo thời gian, một ngày | `timeline` |
  | động từ được chia hoặc hai người sửa nhau về chia động từ | `conjug` |
  | một lỗi người học hay mắc | `mistake` |
  | « vous savez ce que ça veut dire ? », câu hỏi cho người nghe | `quiz` · `truefalse` · `fill` · `order` |
  | ôn lại 3–5 từ vừa học (thường gần cuối tập) | `match` |
  | hai người đóng vai một tình huống | `sketch` |
  | một công thức / cấu trúc câu (ne…pas, venir de + inf., si + imparfait) | `formula` |
  | đổi một câu: thì, phủ định, tu → vous, nói lịch sự hơn | `transform` |
  | các từ cùng gốc (heureux → bonheur, malheureux…) | `family` |
  | lời khuyên nên / không nên (thói quen, mẹo, phép lịch sự) | `dodont` |
  | một chuyện văn hoá, con số thú vị về nước Pháp (« vous saviez que… ») | `fact` |
| một từ nối (pourtant, d'ailleurs, du coup…) được giải thích | `connect` |
| « à vous », mời người xem tự đặt câu theo mẫu | `starter` |
| đóng vai đáp lại giọng nói tiêu cực trong đầu (« je vais tout oublier ») | `innervoice` |
| câu dự phòng / câu cứu nguy để dùng khi bí | `rescue` |
| câu trả lời « ở giữa », không tất cả hoặc không gì | `between` |
| một câu mẫu + nhiều biến thể thay từng phần | `swap` |
| xếp người theo độ thân (ai được biết gì, « avec ma sœur mais pas avec mes collègues ») | `trust` |
| đánh giá một câu trả lời: quá lạnh / quá mơ hồ / vừa đủ | `tone` |
| điều nói ra / điều giấu bên dưới (nhiều lý do ẩn) | `iceberg` |
| cân nhắc, « d'un côté… de l'autre », pour / contre | `balance` |
| tiến bộ từng chặng tới một mục tiêu | `montagne` |
| tâm trạng, thành ngữ về thời tiết | `meteo` |
| toujours / souvent / parfois / jamais, thói quen trong tuần | `frequence` |
| tiền tố, hậu tố, từ ghép | `puzzle` |
| imparfait / passé composé / futur, việc nào trước việc nào sau | `axe` |
| cách nói ở Québec, Bỉ, Thuỵ Sĩ, châu Phi | `francophonie` |
| tin nhắn viết tắt | `texto` |
| tiếng Pháp nói nuốt chữ (« chais pas », « y a ») | `oral` |
| nối âm hoặc cấm nối | `liaison` |
| dấu và cách đọc (é è ê ç) | `accent` |
| trò chơi với người xem: từ lạc loài / câu đố | `intrus` · `devinette` |
| « la recette de… », de / du / un peu de | `recette` |
| chuyện này kéo theo chuyện kia | `domino` |
| vị trí, giới từ chỉ nơi chốn | `position` |
| số khó đọc (70, 80, 90) | `nombre` |
| hỏi giờ, hẹn giờ | `heure` |
| le / la / lui / y / en thay danh từ | `pronom` |
| mức độ chắc chắn (sans doute, peut-être, ça m'étonnerait) | `certitude` |
| một từ nhỏ làm đổi nghĩa cả câu | `loupe` |
| câu nào nói được / tuỳ lúc / nên tránh | `feu` |
| chọn A hay B theo vài câu hỏi | `decision` |
| đoán từ, trò chơi chữ | `lettres` · `croises` |
| top 3, sở thích xếp hạng | `podium` |
| tỉ lệ, « la moitié de mon temps » | `camembert` |
| kể theo hôm qua / hôm nay / ngày mai | `jours` |
| cách gọi khác nhau theo vùng ở Pháp | `regions` |
| thành ngữ có bộ phận cơ thể | `corps` |
| tầng nhà, hàng xóm | `immeuble` |
| viết mail, thư trang trọng | `email` |
| biển báo, điều cấm / bắt buộc | `panneaux` |
| một động từ đi với nhiều từ (prendre, faire, avoir) | `roue` |
| kể một chuyện ngắn 2–4 bước có hình | `bd` |
| từ trái nghĩa | `contraires` |
| từ đồng âm khác nghĩa | `homophones` |
| lên giọng / xuống giọng | `intonation` |
| tóm lại, điều cần nhớ | `retenir` |
| phân tích thành phần câu, trật tự từ | `phrasetrain` |
| một từ chung và các từ con | `parapluie` |
| từ nào đi với từ nào (faire / prendre / poser…) | `aimant` |
| chia theo buổi, theo loại, mỗi loại một ý | `tiroirs` |
| buông bỏ, thôi lo lắng về… | `ballons` |
| từ khó khăn tới giải pháp | `pont` |
| depuis / pendant / il y a / dans / en | `sablier` |
| gọi điện thoại | `appel` |
| chuẩn bị rồi bắt đầu, « trois, deux, un » | `fusee` |
| thói quen nhỏ, kết quả lớn | `graines` · `tirelire` (tiền, số lượng) |
| phân vân giữa nhiều hướng | `boussole` |
| điều này làm điều kia tốt lên | `engrenages` |
| cảm xúc tăng dần | `thermometre` |
| kể lại lời người khác, đổi ngôi | `miroir` |
| một quy tắc + ngoại lệ | `cle` |
| lịch trình, các bước nối tiếp | `ligne` |
| mang theo gì, chuẩn bị đi xa | `valise` |
| nói chung chung → nói trúng ý | `cible` |
| câu hỏi có đáp án bất ngờ | `rideau` |
| so hai cách làm, chậm mà đều / nhanh mà bỏ | `course` |
| « pourquoi ? parce que… », lý do sâu hơn | `poupees` |
| đổi cách nghĩ, « j'ai compris que… » | `declic` |
| bỏ bớt, giữ điều quan trọng | `filtre` |
| ngữ điệu, ngắt nhóm khi đọc | `rythme` |
| cảm xúc đến rồi đi | `vague` |
| một quy tắc tạo từ, chia giống / số | `machine` |
| đáp lại lời chê, câu khó chịu | `bouclier` |
| tiến bộ từng ngày, đếm ngược ngày | `ephemeride` |
| đoán ý người khác qua dấu hiệu | `enquete` |
| không quá nhiều, không quá ít, tìm cân bằng | `funambule` |
| ra đề nói cho người xem, trò chơi | `des` |
| điều làm mệt / điều cho năng lượng | `batterie` |
| vượt trở ngại, điều đang chờ phía sau | `mur` |
| thay đổi qua ba giai đoạn | `papillon` |
| chia từ vào hai nhóm ngữ pháp (être / avoir, c'est / il est…) | `aiguillage` |
| ôm đồm quá nhiều việc | `chateau` |
| luyện nói theo, « répétez après moi » | `echo` |
| kể các chuyến đi, trải nghiệm | `passeport` |
| giữ cuộc trò chuyện, hỏi lại « et toi ? » | `pingpong` |
| xây nền tảng rồi mới lên cao | `maison` |
| gỡ một vấn đề rối từng bước | `noeud` |
| hỏi đường, chỉ đường | `itineraire` |
| nói chậm / nói nhanh, nhịp sống | `vitesse` |
| liệt kê phẩm chất, điều quý giá | `coffre` |
| góp ý khéo, khen – chê – khích lệ | `sandwich` |
| đánh vần tên, từ khó viết | `epeler` |
| cái giá phải trả, thời gian đã mất | `facture` |
| trò chơi nghe từ | `bingo` |
| thành ngữ có màu / con vật / đồ ăn | `palette` · `animaux` · `gourmand` |
| tin đồn, hiểu lầm lan dần | `rumeur` |
| tranh luận pour / contre có kết luận | `tribunal` |
| câu hỏi nhanh cho người xem | `chrono` |
| lịch trong tuần | `semaine` |
| nhà cửa, các phòng | `appartement` |
| vòng luẩn quẩn, thói quen kéo nhau | `cercle` |
| làm nhỏ giọng nói tiêu cực | `volume` |
| gia đình, họ hàng | `arbre` |
| futur proche / futur simple | `telescope` |
| imparfait và passé composé trong cùng câu chuyện | `flash` |
| câu điều kiện với « si » | `levier` |
| ne … pas / plus / jamais / rien | `pince` |
| so sánh plus / moins / aussi | `comparer` |
| tính từ hợp giống, hợp số | `accord` |
| cùng một câu, thân mật → trang trọng | `ascenseur` |
| một từ và các cụm đi với nó | `fleur` |
| lỗi dịch từng chữ từ tiếng Anh | `piege` |
| chữ câm | `fantomes` |
| từ dài khó đọc, tách âm tiết | `grenouille` |
| au, aux, du, des, élision | `fusion` |
| ôn từ bằng trò chơi | `memory` |
| phân loại từ vào 2–3 nhóm | `bibliotheque` |
| một từ có nhiều nghĩa | `dictionnaire` |
| câu trích, câu đáng nhớ | `tapuscrit` |
| tin vui, chuyện lớn kể vui | `gazette` |
| nhiều giọng, nhiều kiểu nói | `tuner` |
| từ vựng quanh một chủ đề | `nuagemots` |
| ghép câu từ các mảnh | `jackpot` · `piano` (từng từ một) |
| giờ ở nơi khác, bạn bè ở xa | `fuseaux` |
| nhà hàng, đi chợ | `menu` · `panier` |
| quần áo, mùa | `penderie` · `saisons` |
| gọi tên cảm xúc | `photomaton` |
| điều thật sự nằm dưới cơn giận, nỗi buồn | `plongee` |
| đi từng bước nhỏ | `marelle` · `tricot` (lặp lại mỗi ngày) |
| lúc mù mờ, tìm ra điểm tựa | `phare` · `ancre` |
| thư gửi chính mình, lời nhắn cho người nghe | `bouteille` |
| ưu tiên việc quan trọng | `bocal` |
| dồn nén, mất kiên nhẫn | `goutte` · `cocotte` (có cách xả) |
| điều nuôi dưỡng / điều làm hại | `plante` |
| giấu cảm xúc, « ça va » | `masque` |
| tự làm được, bỏ dần chỗ dựa | `velo` |
| nhìn lại sự việc bằng con mắt khác | `lunettes` |
| thử nhiều cách sai rồi mới đúng | `labyrinthe` |
| thất bại rồi học được điều gì | `rebond` |
| nhìn lại, mọi thứ nối với nhau | `constellation` |
| các giai đoạn của một dự án | `avion` |
| những điều quan trọng quanh mình | `orbite` |
| làm quá nhiều việc cùng lúc | `jongleur` |
| đố vui, bất ngờ | `cadeau` |
| kiên nhẫn chờ đợi | `ecluse` |
| nỗi sợ bị phóng đại | `ombre` |
| giằng co giữa hai lựa chọn | `corde` |
| le / la / les, un / une / des | `tampon` |
| số nhiều khó (-aux, -x, yeux) | `photocopieuse` |
| venir de + infinitif | `cassette` |
| ôn từ bằng ô chữ | `motsmeles` |
| phân biệt u / ou, on / an / in | `bouches` |
| câu líu lưỡi | `virelangue` |
| cùng câu, khác giọng | `ponctuation` |
| từ rút gọn, tiếng lóng đảo chữ | `ciseaux` · `verlan` |
| bof, aïe, chut… | `interjections` |
| kể chuyến đi bằng vài dòng | `postale` |
| bỏ từ đệm, nói gọn | `gomme` |
| ngày vui ngày buồn xen kẽ | `montagnesrusses` |
| dừng lại, tiếp tục, bỏ qua | `telecommande` |
| điện thoại làm phiền, cần yên | `notifs` |
| đầu óc đầy việc | `cerveau` |
| nhiều ý tưởng nảy ra | `guirlande` |
| chia việc, giúp nhau | `fourmis` |
| hành động nhỏ, tác động dây chuyền | `ricochet` |
| cho đi rồi nhận lại | `boomerang` |
| an ủi, câu nên nói khi người khác buồn | `pansement` |
| buông gánh nặng | `sacados` |
| chia thời gian làm / nghỉ | `minuteur` |
| tiến bộ nhiều kỹ năng / tiến bộ theo thời gian | `toile` · `courbe` |
| cân chỉnh các phần của cuộc sống | `curseurs` |
| hỏi ý kiến người xem | `sondage` |
| câu đúng hay sai, nhiều câu liền | `tapis` |
| các giai đoạn trong đời, trong truyện | `chapitres` |
| tháng 12, mỗi ngày một điều nhỏ | `avent` |
| hai từ ghép thành một (franglais, courriel) | `mixeur` |
| ra lệnh, impératif | `robot` |
| lỗi dịch từng chữ từ tiếng Anh | `traducteur` |
| thêm chi tiết cho câu dài ra | `accordeon` |
| lúc thế này, lúc thế kia | `balancoire` |
| tu / vous, chào theo từng người | `interphone` |
| tin nhắn thoại, gọi điện không gặp | `repondeur` |
| du lịch, tàu xe, giờ giấc | `departs` |
| câu nói sẵn dùng ngay | `distributeur` |
| giới thiệu vài từ, vài ý bất ngờ | `chapeau` · `peche` |
| sửa một câu qua nhiều lần thử | `clap` |
| nói giảm, nói lịch sự | `parachute` |
| nói một đằng, nghĩ một nẻo | `rayonsx` |
| chú ý những điều nhỏ quanh mình | `radar` |
| hồi hộp, bình tĩnh | `cardio` |
| dọn ý nghĩ tiêu cực | `aspirateur` |
| cảm xúc thật nằm sâu bên trong | `oignon` |
| bị người khác, thói quen chi phối | `marionnette` |
| xây dự án từng bước | `grue` |
| đánh giá quán, phim, sách | `etoiles` |
| điều gì nuôi động lực | `feucamp` |
| các mốc tuổi | `bougies` |
| điều gì nâng mình lên | `cerfvolant` |
| chậm mà chắc | `tortue` |
| tiến bộ theo từng giai đoạn | `lunes` |
| ý tưởng cần thời gian | `oeuf` |
| cơn giận dồn nén | `volcan` |
| đồng cảm | `chaussures` |
| tăng độ khó dần | `halteres` |
| xếp người theo độ thân (ai được biết gì, « avec ma sœur mais pas avec mes collègues ») | `trust` |
| đánh giá một câu trả lời: quá lạnh / quá mơ hồ / vừa đủ | `tone` |
| chia ý thành hai nhóm (fait / supposition, je contrôle / je ne contrôle pas) | `sort` |
| câu hỏi mơ hồ so với câu hỏi chính xác (« ça dépend » → « mardi dernier, à quelle heure ? ») | `precise` |
| mổ xẻ một câu lịch sự: từng phần dùng để làm gì | `anatomy` |
| hối tiếc, « j'aurais mieux fait de… », « j'aurais dû… » | `fork` |
- Mỗi tập: ít nhất 4 kiểu khác nhau, không dùng cùng một kiểu quá 3 lần, không để hai bảng liền nhau cùng kiểu. Nền (`bg`) cũng xoay vòng.
- Xem thử mọi kiểu bảng (không cần tập thật): `node tools/board-preview.mjs --snapshot` ở gốc repo (in mốc giây từng bảng; `--modes a,b`, `--bg craie`, `--preview` mở Studio).

**Hành động** (tự động theo lời thoại, không cần đánh dấu): vẫy tay `wave` (bonjour, salut, au revoir, à bientôt…), đếm ngón tay `count` (d'abord, premièrement, deux choses…), nhún vai `shrug` (je sais pas, bof, ça dépend, peut-être…), gãi đầu `scratch` (euh, hmm, comment dire, bonne question…); gật đầu khi câu mở bằng *oui / exactement / voilà / d'accord…*, người nghe thỉnh thoảng gật đầu. Ép bằng `"act": "<kiểu>"` trong đoạn (`wave|shrug|count|scratch|beat|palm|up|point|think`), `"act": "nod"` = người nghe gật đầu, `"act": "none"` = tắt hành động tự động ở đoạn đó.
Khi **đi dạo** có thêm 10 cử chỉ tay (cũng tự chọn theo lời thoại, ép được bằng `"act"`): `explain` ngửa tay giải thích · `regarde` chỉ phía trước (regarde, là-bas, tiens) · `coeur` tay lên ngực (j'adore, merci, franchement) · `pouce` giơ ngón cái (génial, super, parfait) · `bof` lắc bàn tay · `pince` chụm ngón nhấn mạnh (exactement, justement) · `rire` che miệng cười · `menton` vuốt cằm (je me demande, bonne question; câu hỏi) · `poche` đút tay túi (người nghe, tự động) · `grand` dang hai tay (énorme, incroyable).
- Trong `work/src*.txt` (nếu viết dạng dòng `who|fr|en|extra`): thêm `B={json}` ở cuối phần extra để mở, `BE` để đóng; `work/convert.mjs` đổi thành `parts/*.json`.
- Snapshot ít nhất một lần cho mỗi kiểu bảng/nền đã dùng để chắc chữ không tràn khung.

**Cảnh kể chuyện bằng hoạt hình — "stories"** (từ 2026-11-21, chủ kênh yêu cầu): video cắt thẳng từ bàn ngồi sang một trang toàn màn hình, điều họ đang nói được **diễn ra bằng chuyển động** (chữ chạy, icon, danh sách, bản đồ Pháp mini, lịch, pin, đồng hồ, biểu đồ… và chỉ khi cần thì có Léa/Mathieu đứng diễn), rồi cắt thẳng về bàn. **Không có hiệu ứng chuyển cảnh** (chủ kênh bỏ mây chuyển cảnh, 2026-11-21) — cắt ngay vào/ra. Phụ đề, thẻ từ, logo vẫn nằm trên. Không bắt buộc có nhân vật: chữ hay bản đồ chuyển động cũng được, miễn là có chuyển động.
- **Mật độ — quan trọng**: **2 phút đầu phải dày** để giữ người xem: khoảng 5–6 cảnh trong 0–120 s, phủ ~50–60 % thời gian (lời chào/giới thiệu kênh, "dù bạn ở nhà, trên tàu…", câu hỏi mở đầu, giai thoại đầu tiên, câu giới thiệu chủ đề). Giữa hai cảnh để bàn hiện ít nhất một câu ngắn (phản ứng « Ah bon ? »). Sau phút 2 thưa dần: ~1 cảnh cho mỗi giai thoại ("quand j'étais…", "un jour…", "une amie…", "imagine que…"), khoảng 1 cảnh / 2–4 phút.
- Viết vào `work/stories.json` (assemble chép sang `episode.json` `"stories"`), số đoạn là số trong `episode.json`:
  ```json
  [{ "c": [19, 20], "place": "chambre", "tag": "Souvenir|Mathieu, étudiant",
     "cast": [{ "id": "m", "who": "mat", "x": 760 }],
     "beats": [ { "c": 19, "w": "lundi", "do": "face", "on": "m", "face": "star" },
                { "c": 20, "w": "vendredi", "do": "zzz", "on": "m", "d": 2.5 } ] }]
  ```
  `c` = đoạn đầu–cuối (cắt vào ngay trước đoạn đầu, cắt ra ngay sau đoạn cuối). Vì cắt thẳng, beat đầu tiên nên rơi vào chữ đầu tiên của đoạn đầu để trang không trống. Mỗi beat bắt đầu đúng chữ `w` trong đoạn `c`; `d` = số giây, `until: {c, w}` = biến mất lúc đó (mặc định ở tới hết cảnh), `id` + beat `hide` để giấu bớt.
- Nơi chốn `place`: `papier` (trang giấy trơn — hợp với chữ, icon, danh sách) · `carte` (bàn bản đồ, dùng với `map`) · `chambre` · `bureau` (bàn làm việc, `pile` chồng giấy lên bàn) · `cuisine` · `rue` · hoặc mọi nơi của Books `books:salon|rueNuit|atelier|campagne|marche|mer|…`.
- Beat chuyển động (không cần nhân vật): `title` (tiêu đề to, từng chữ bật + gạch chân vẽ) · `text` (chữ hiện từng từ) · `note` (giấy note ghim) · `stamp` (con dấu đập xuống) · `icons` (hàng huy hiệu icon: tên ILLUS `cafe sport travail lecture sante voyage famille amis…`, `b:<icon Books>` như `b:calendar b:search b:question b:heart`, hoặc một ký tự) · `list` (danh sách tick từng dòng) · `vs` (hai bên ≠) · `map` (bản đồ Pháp, ghim rơi đúng chữ, đường đi vẽ dần; thành phố trong `CITIES` của story.mjs) · `calendar` (lịch rụng trang) · `count` (số nhảy ×1 → ×99) · `clock` (kim quay) · `bars` (cột lớn dần) · `battery` (pin cạn/đầy) · `dream` (bong bóng tưởng tượng) · `heart` · `burst` (nốt nhạc/tim/sao bung ra) · `sky` (trăng qua cửa sổ = nhiều đêm) · `pile`.
  Nét vẽ tay (rough.js, vẽ dần ra): `arrow` (mũi tên `from`→`to`) · `circle` (khoanh tròn quanh một chỗ, có thể kèm `label` chữ viết tay) · `underline` (gạch chân nguệch ngoạc) · `write` (chữ viết tay Caveat hiện từng chữ cái) · `draw` (một hình vẽ dần ra ở bất kỳ đâu) · `mark: "từ"` trong `title`/`text` = bút dạ vàng quét dưới từ đó. Bảng: `flap` (bảng giờ tàu kiểu nhà ga, chữ lật từng ô) · `wheel` (số lăn như đồng hồ km).
  Hình: mọi icon/hình **tự vẽ dần ra** khi xuất hiện; khung hộp là nét phác tay (rough.js) và **rung nhẹ** như hoạt hình vẽ tay. Ngoài tên ILLUS và `b:<icon Books>` còn `x:<tên>` = hình Excalidraw nét bút chì (`data/excalidraw/names.json`): mặt cảm xúc `x:e-happy e-wow e-sad e-love e-joy e-angry e-tired e-sleepy e-cry e-star e-cool…`, đồ vật `x:home laptop smartphone clock alarm calendar mail letter parcel basket bell pencil pencils microphone headphones flag target warning yes no question…`.
  **Chỉ dùng Léa và Mathieu** — không đưa người lạ vào cảnh (chủ kênh không muốn; đã bỏ Open Peeps và bộ hình người Excalidraw). `who: person` (con rối Books) cũng không dùng cho The Cozy French.
  Beat nhân vật (khi diễn giai thoại): `cast` `who: lea|mat` (đầu giống hệt lúc ngồi, mặc bộ đồ của tập; `outfit: "#màu"` cho hồi ức) `face` (normal star happy tired flat wow sad) · `hold` (guitar book phone cup papers laptop) · `drop` · `bob` · `work` · `walk` · `enter`/`exit` · `droop` · `band` · `say` (bong bóng thoại) · `whisper` ("petite voix" — con vật tím nhỏ thì thầm) · `zzz`.
- **Bộ "video giải thích" (từ 2026-11-24, ep23)**: ảnh thật + chữ động viết bằng code, **không dùng clip video**. Beat: `photo` (`src`, `kind: print|polaroid|cut|full`, `x`, `y`, `width`, `h`, `rot`, `cap`, `kb`), `label` (chấm + đường kẻ tay chỉ vào một chỗ trên ảnh, `at: [x,y]`), `zoom` (camera đẩy vào `x,y`), `define` (thẻ từ điển), `flow` (ô nối mũi tên), `quote` (« trích dẫn »), `receipt` (tờ hoá đơn in ra, dòng `hand: true` viết tay), `chat` (điện thoại + tin nhắn + ♥). Ảnh lấy ở thư viện chung `data/photos/` (xem `CREDITS.md`; tìm thêm trên Wikimedia Commons bằng từ khoá tiếng Anh, chỉ CC0/PD/CC BY, tránh ảnh có người lạ). Ảnh CC BY → dán dòng ghi công vào mô tả YouTube. Thẻ từ vựng hiện ở giữa phía trên: trong cảnh có thẻ từ thì đặt nội dung hai bên (x ≈ 420 và x ≈ 1500), để trống giữa. Mặc định đổi cảnh ~45–60 s một lần sau 2 phút đầu (chủ kênh chưa chốt).
- **Bộ "cảm xúc & trò chơi" (từ 2026-11-24, ep26)** — 8 beat dùng lại được: `cards` (1–4 lá bài úp chia ra, lật đúng chữ, `pick` = lá được chọn nhấc lên — Action/Vérité, lựa chọn A/B) · `meter` (đồng hồ đo nửa vòng calme → à bout, kim nhảy tới từng `steps: [{v 0–100, text}]` — stress, năng lượng, tự tin) · `announce` (loa + màn hình thông báo, « ding-dong », chữ hiện từng từ — nhà ga, radio, bản tin) · `voice` (tin nhắn thoại: ▶ chạy, sóng âm tô dần, `text` = lời chép; `me: true` bong bóng cam) · `karaoke` (dòng chữ sáng + nảy từng chữ; `sync: true` + `c`/`w` = theo đúng mốc chữ thật — bài hát, virelangue, « répétez ») · `mixed` (trái tim nứt đôi, mặt + nhãn mỗi nửa — doux-amer, partagé) · `status` (bảng tình trạng tuyến: `ok` / `slow` / `stop` đóng dấu — info trafic, danh sách việc) · `notif` (điện thoại úp rung, lật lên, thông báo trượt vào — chờ tin, tin nhắn đến). Âm mới `dingdong`, `vibrate`, `flip`. Tham số đầy đủ ở đầu khối BEATS trong `story.mjs`; xem thử `node tools/story-preview.mjs kit --snapshot`.
- **Bộ "một ngày cảm xúc" (từ 2026-11-24, ep27)** — 8 beat dùng lại được: `moodline` (biểu đồ tâm trạng trong ngày: điểm rơi đúng chữ, đường vẽ nối, mặt cảm xúc tự chọn theo `v` 0–100 + nhãn — kể lại một ngày, lên xuống cảm xúc) · `letter` (mảnh giấy gấp mở ra hai nếp, từng dòng viết tay đúng chữ; `to` + `sign` — thư, lời nhắn, thiệp) · `unveil` (vật được che bởi `cover: cloche|drap|boite` rung hồi hộp rồi nhấc lên đúng `revealAt`, hình vẽ ra + sao lấp lánh + nhãn — kết quả, quà, bất ngờ) · `swarm` (2–8 thứ bay vào rung quanh tâm = quá tải, dépassé; `orderAt` = xếp thành danh sách đánh số) · `window` (toà nhà ban đêm, một cửa sổ `lit: [hàng, cột]` bật sáng đúng `litAt`, `msg` bong bóng tin nhắn, `label` viết tay — có người ở nhà, chờ dưới đường) · `call` (cuộc gọi đến: chuông + rung → bắt máy `acceptAt` → đồng hồ chạy) · `tug` (kéo co giữa hai cảm xúc/ý kiến, dây nghiêng theo `steps: [{v −1…1}]` — partagé, phân vân) · `pocket` (túi áo có mảnh giấy, mỗi lần `checks` giấy nhô lên + ✓ ×1, ×2… — kiểm tra đi kiểm tra lại). Hình đồ vật mới `k:<tên>`: `bol bolpenche manteau chaussure basket cle dossier four gateau jardin lunettes cuillere boite mot photo carton train tasses lampe`. Âm mới `ring`. Xem thử `node tools/story-preview.mjs day --snapshot`.
- **Bộ "bình tĩnh" (từ 2026-11-25, ep29)** — 7 beat dùng lại được: `wall` (quả bóng = lời khiêu khích đập vào tường bật lại; `vanishAt` = tường biến mất, bóng bay tiếp, « ? » — không phản ứng như người kia chờ) · `glass` (cốc nước trên bàn: mỗi `pushes` bàn giật, nước sóng sánh rồi yên, vẫn trong cốc — bị tác động mà vẫn vững) · `roots` (cây ngày đẹp trời; `windAt` gió thổi, tán lắc, lá bay, rễ sâu vẽ ra dưới đất + `rootLabel`) · `breathe` (vòng tròn phình/xẹp « on inspire… / on expire… » — hít thở trước khi trả lời) · `noise` (2–6 bong bóng răng cưa la hét rung lắc; `calm` = chúng co lại, một bong bóng tròn bình tĩnh nói điều đúng) · `lid` (nồi đậy nắp: mỗi `steps` nắp rung mạnh hơn + hơi nước + một dòng chữ; `popAt` nắp bật — dồn nén cảm xúc) · `pause` (thanh tiến trình hội thoại chạy → nút tạm dừng, chấm thở + `text` → ▶ chạy tiếp + `after` — xin một giây). Hình đồ vật `k:` mới: `table vis placard soupe bus verre agenda fromage balle recu`. Xem thử `node tools/story-preview.mjs calm --snapshot`.
- **Bộ "regard des autres" (từ 2026-11-25, ep30)** — 6 beat dùng lại được: `spotlight` (phòng tối, đèn rọi xuống nhân vật, mọi cái đầu quay mắt nhìn; `dimAt` đèn bật, mắt nhìn đi chỗ khác, `others` = mỗi người nghĩ chuyện riêng — cảm giác bị nhìn) · `zoomout` (một chi tiết phủ kín khung hình video đang dừng; `outAt` camera kéo ra: chi tiết chỉ là chấm nhỏ ở góc, `center` là chuyện chính — hiệu ứng "spotlight", đặt lại đúng tỉ lệ) · `eggs` (đôi giày rón rén từ quả trứng này sang quả khác ở mỗi `steps`, trứng lắc, giọt mồ hôi — marcher sur des œufs, dè dặt) · `brush` (áo khoác dán mác = lời nhận xét; mỗi `strokes` bàn chải quét, mác có `off` = lần quét đó thì rơi, mác cứng đầu ở lại — laisser glisser) · `tally` (thẻ giấy, vạch đếm vẽ tay từng lần, vạch 5 gạch chéo, ×n + chữ viết tay mỗi lần — đếm số lần thử, kiểm tra) · `scroll` (cuộn giấy dài ra theo từng dòng = bản dài; `cutAt` kéo cắt, cuộn rơi, còn một thẻ `keep` ngắn — nói ngắn gọn). Hình `k:` mới: `bouilloire coude bougies`. Xem thử `node tools/story-preview.mjs gaze --snapshot`.
- **Bộ "routine" (từ 2026-11-25, ep31)** — 7 beat dùng lại được: `alarm` (đồng hồ báo thức `time: "6:45"`, rung mỗi `rings`, `offAt` tắt) · `toaster` (máy nướng bánh, bánh bật lên ở `popAt`) · `pomodoro` (đồng hồ cà chua: vòng cạn dần + đếm ngược `minutes`, `breakAt` = ding + `pause` phút nghỉ) · `daycycle` (vòng cung một ngày 6 h → 22 h, mặt trời/trăng đi tới giờ `h` của từng `steps` + nhãn + chú thích — kể lại một ngày, tóm tắt) · `lamp` (phòng khách tối: `offAt` tắt đèn trần, `onAt` bật đèn nhỏ) · `fridge` (tủ lạnh mở `openAt`, 1–4 `items` hiện lên kệ) · `seek` (kính lúp tìm đồ: 2–5 `items`, `target`, `steps`, `foundAt` khoanh + ✓ — tìm kính, chìa khoá, chaussette…). Hình `k:` mới: `reveil tartine oreiller pyjama chaussette chaussons gourde carnet pomme plante bocal casserole grillepain poireau omelette`. Xem thử `node tools/story-preview.mjs routine --snapshot`.
- **Bộ "discipline" (từ 2026-12-02, ep33)** — 6 beat dùng lại được: `habitloop` (vòng thói quen: thẻ déclencheur → routine → récompense quanh hình elip, mũi tên vẽ ra, chấm vàng chạy vòng; `swap` = gạch routine cũ, routine mới rơi vào — đổi thói quen, giữ tín hiệu + phần thưởng) · `streak` (bảng theo dõi thói quen: ô ngày L M M J V S D đóng dấu `ok` ✓ / `x` ✗ rung / `rest` pause, xích xanh nối các ✓ liền nhau, "série : n", chú thích mỗi dấu — chuỗi ngày, bỏ lỡ rồi quay lại) · `growth` (1 % mỗi ngày: đường ngang nét đứt "sans rien changer" vs đường cong nhích lên mỗi `steps` + "+1 %", huy hiệu `end`) · `sprout` (bình tưới nghiêng, giọt nước, cây lớn thêm một nấc mỗi bước, bước cuối nở hoa — đều đặn, tiến bộ chậm) · `focus` (việc cần làm bay tán loạn + rung = se disperser; `sortAt` = mục `keep` trượt vào « Cette semaine », còn lại rơi vào « Pas maintenant ») · `handoff` (hai ô tối/sáng: đồ vật vẽ ra ô « le soir », `handAt` bay theo đường chấm sang « le matin », `thanksAt` trái tim + « merci ! » — chuẩn bị cho bản thân ngày mai). Xem thử `node tools/story-preview.mjs discipline --snapshot`. Hình `k:clef` (chìa khoá) dùng chung với bộ "maison".
- **Bộ "habitudes saines" (từ 2026-12-02, ep34)** — 6 beat dùng lại được: `route` (bản đồ khu phố: vòng lớn `stops` vẽ qua từng điểm, `crossAt` mờ đi + `crossText`, `short` = tuyến ngắn xanh, chấm cứ đi đi về về — kế hoạch quá tham vọng → phiên bản ngắn) · `lids` (1–8 hộp đựng, `sticker` nhãn dán; mỗi `tries` một cái nắp rơi xuống: `fit: true` đóng khít ✓, `big`/`small` lệch, rơi ✗ — thử mãi mới vừa) · `thread` (reprendre le fil: kim khâu mỗi ngày một mũi, `v: gap` = chỉ võng xuống "jour sans", hôm sau thắt nút khâu tiếp) · `fallback` (thẻ `long` vs `short`; `tiredAt` thanh năng lượng cạn, thẻ dài mờ, thẻ ngắn tiến lên; `doneAt` dấu "ça compte !") · `unplug` (décrocher: laptop + `pings` thông báo rung; `pullAt` rút phích, tia lửa, màn tắt; `relapseAt` màn bật lại một lúc; `after` vật ấm áp hiện ra) · `buffer` (une marge de manœuvre: `blocks` trên thanh thời gian tới cờ `deadline`, vùng marge gạch chéo; `delay` khối trễ rơi vào, các khối sau trượt vào marge ✓; `tight: true` thêm thanh không marge bị tràn ✗). Xem thử `node tools/story-preview.mjs sante --snapshot` (thêm `--scene=<tên>` để thử bối cảnh khác).
- **Bộ "silence" (từ 2026-12-03, ep36)** — 6 beat dùng lại được: `gap` (« le blanc » trong hội thoại: bong bóng `say`, ô trống nét đứt; `fills` = câu chen vào cho đỡ im lặng (rung); `waitAt` = chúng biến mất, đồng hồ cát chạy trong ô trống; `reply` = người kia trả lời ✓) · `shield` (bảo vệ năng lượng: `core` {icon,label} bên trái, `items` câu hỏi bay tới; trước `raiseAt` dồn quanh core (rung), `raiseAt` vẽ chiếc khiên, đẩy hết đi, câu sau bật ra rơi xuống) · `fire` (drama: mỗi `logs` một khúc củi rơi vào lửa, lửa to dần + tia lửa; `outAt` lửa tàn thành khói, `outText`) · `seedling` (giữ mục tiêu riêng: mỗi `steps` rễ mọc sâu dưới đất + chữ viết tay, trên mặt đất chưa có gì; `showAt` mầm nhú, hai lá mở) · `hum` (tiếng ồn liên tục: nguồn `icon` (mặc định `k:frigo`), sóng âm rung « bzzz »; `stopAt` = đường phẳng, `quiet`; `after` = âm thanh nhỏ hiện dọc đường) · `draft` (viết mà không gửi: điện thoại nhóm `to`, `msgs` có sẵn, câu trả lời tự gõ từng chữ (`text`, `typeAt`); `saveAt` = gấp vào thẻ « Brouillons », nút ➤ xám; `reply` = tin nhắn người khác, cuộc sống tiếp diễn). Hình `k:` mới: `frigo buche graine`. Xem thử `node tools/story-preview.mjs silence --snapshot`.
- **Bộ "pensées" (từ 2026-12-03, ep35)** — 5 beat dùng lại được: `film` (se faire des films: thẻ `fact` = điều thật sự đọc/nghe ở bên trái; máy chiếu bật, 1–4 `scenes` tưởng tượng chiếu lên màn, cảnh sau to hơn; `cutAt` = tắt máy chiếu, màn tối, thẻ sự thật sáng lên + dấu `cutText`) · `inspect` (enquêter sur un détail: bong bóng tin nhắn `msg`, kính lúp lượn tìm, `detail` nhấp nháy đỏ, 0–4 `clues` giấy note; `answer`/`answerAt` = dấu "nghĩa đơn giản là…") · `tabs` (perdre le fil: cửa sổ trình duyệt mở 2–6 tab lần lượt, trang hiện to nội dung tab; `note` giấy note dán lên màn = ý định thật; `backAt` các tab thừa đóng dần, về tab đầu ✓ + `backText`) · `rewind` (ressasser: máy phát lặp lại câu `quote` ⏪ ×n, mỗi lần nhấn một chữ khác `stress`; `stopAt` máy mờ đi, giấy note `question` mới) · `triage` (2–3 khay « Je sais / Je me demande / Je peux », thẻ suy nghĩ bật lên rồi rơi vào khay `col`, tối đa 3 thẻ mỗi khay). Xem thử `node tools/story-preview.mjs pensees --snapshot`.
- **Bộ "force mentale" (từ 2026-12-04, ep37)** — 8 beat dùng lại được: `remote` (télécommande de l'humeur: TV đổi kênh mỗi `channels` [{text, icon}] — click + nhiễu sóng; remote nằm trong thẻ `holder`; `takeAt` = remote bay vào « ma poche », TV hiện `mine` ✓) · `honk` (tắc đường: 5 xe, xe mình ở giữa; mỗi `honks` một bong bóng « TUUUT ! » rung, không xe nào nhích; `letAt` = bong bóng tắt, mũi tên vẽ vào ngõ bên, xe mình rẽ — `exit` = marge de manœuvre) · `pie` (một chiếc pizza 6 miếng, mỗi `slices` một miếng bị lấy + tên; `moreAt` = thêm nhiều pizza quanh đó, `moreText` — thành công người khác không lấy phần của mình) · `seats` (bàn nhìn từ trên, `chairs` 4–8; mỗi `guests` một thẻ tên + đĩa lên ghế; `keepAt` = ghế còn lại kéo ra cho « moi » + tim — dire oui à tout) · `detour` (đường tới lá cờ `goal`; `blockAt` rào « Route barrée » rơi, xe dừng rung; đường vòng xanh vẽ ra, `signs` biển chỉ đường, xe đi vòng tới cờ ✓ `endText`) · `oven` (nguyên liệu `items` rơi vào tô; `bakeAt` tô vào lò, lò sáng, đồng hồ quay, bánh nở dần sau kính; `doneAt` ding + bánh bốc hơi + dấu `doneText`) · `steer` (xe nhìn ngang đang chạy: `riders` = cảm xúc (mặt `x:e-…` + nhãn) leo lên ghế sau, `song` = nốt nhạc bay ra cửa sổ; « moi » cầm lái) · `tent` (mây mưa xám: mỗi `steps` một suy nghĩ dựng lều thêm một phần (cọc → bạt → cửa → thảm « chez moi »); `leaveAt` lều gập, ba lô đi theo đường ra chỗ nắng, `leaveText`). Âm mới `honk`, `click`. Xem thử `node tools/story-preview.mjs force --snapshot`.
- **Bộ "force mentale" (từ 2026-12-04, ep37)** — 8 beat dùng lại được: `remote` (télécommande de l'humeur: TV đổi kênh mỗi `channels` [{text, icon}] — click + nhiễu sóng; remote nằm trong thẻ `holder`; `takeAt` = remote bay vào « ma poche », TV hiện `mine` ✓) · `honk` (tắc đường: 5 xe, xe mình ở giữa; mỗi `honks` một bong bóng « TUUUT ! » rung, không xe nào nhích; `letAt` = bong bóng tắt, mũi tên vẽ vào ngõ bên, xe mình rẽ — `exit` = marge de manœuvre) · `pie` (một chiếc pizza 6 miếng, mỗi `slices` một miếng bị lấy + tên; `moreAt` = thêm nhiều pizza quanh đó, `moreText` — thành công người khác không lấy phần của mình) · `seats` (bàn nhìn từ trên, `chairs` 4–8; mỗi `guests` một thẻ tên + đĩa lên ghế; `keepAt` = ghế còn lại kéo ra cho « moi » + tim — dire oui à tout) · `detour` (đường tới lá cờ `goal`; `blockAt` rào « Route barrée » rơi, xe dừng rung; đường vòng xanh vẽ ra, `signs` biển chỉ đường, xe đi vòng tới cờ ✓ `endText`) · `oven` (nguyên liệu `items` rơi vào tô; `bakeAt` tô vào lò, lò sáng, đồng hồ quay, bánh nở dần sau kính; `doneAt` ding + bánh bốc hơi + dấu `doneText`) · `steer` (xe nhìn ngang đang chạy: `riders` = cảm xúc (mặt `x:e-…` + nhãn) leo lên ghế sau, `song` = nốt nhạc bay ra cửa sổ; « moi » cầm lái) · `tent` (mây mưa xám: mỗi `steps` một suy nghĩ dựng lều thêm một phần (cọc → bạt → cửa → thảm « chez moi »); `leaveAt` lều gập, ba lô đi theo đường ra chỗ nắng, `leaveText`). Âm mới `honk`, `click`. Xem thử `node tools/story-preview.mjs force --snapshot`.
- **Bộ "argent" (từ 2026-12-05, ep38)** — 6 beat dùng lại được: `bank` (app ngân hàng: `balance`, `steps` [{text, amount ±, icon, c, w}] — dòng trượt vào, số dư đếm tới giá trị mới) · `advisors` (hai giọng trong đầu bằng đồ vật — máy tính « le comptable » vs bóng bay « l'organisateur de fêtes »: `lines` [{side l|r, text}], `winAt` + `win` + `winText` = một bên thắng, `bothAt` + `bothText` = ngồi chung bàn) · `cart` (mua online: `items` [{text, price?, icon}], `buyAt`, `doneText`, `delivery`, `total: false`) · `cushion` (matelas de sécurité: `items` imprévus rơi xuống đệm `cushion`) · `jars` (hũ ngân sách: `jars` 2–4, `drops` [{jar, text, fill}]) · `balance` (cân pour/contre: `items` [{side, text}], `third` = lựa chọn thứ ba ✓). Hình `k:velo lavelinge tirelire billet`, âm `coin`, `handoff` có `thanks: false`.
- **Bộ "patience" (từ 2026-12-06, ep39)** — 5 beat dùng lại được: `seen` (điện thoại chat: tin nhắn của mình ✓ → « Vu ✓✓ », bong bóng « … » hiện rồi tắt `typing` lần, `wait` = đồng hồ quay bên cạnh, `reply` câu trả lời rơi vào + ding, `heartAt` / `reply.heart` = ♥ lên tin cuối — chờ tin nhắn, "lu mais pas répondu") · `postpone` (« le bon moment »: hàng tờ lịch, mỗi `asks` một câu hỏi bật ra và giấy note bị dời sang tháng sau, để lại « ? »; `endAt` note trôi khỏi lịch + dấu `endText`) · `loop` (évoluer ou tourner en rond: trái chấm chạy vòng tròn ×n quay về cùng lá cờ, phải con đường đi lên vẽ dần, mỗi `steps` một mốc ✓) · `circles` (ce qui dépend de moi: `items` rơi vào vòng trong `in: true` (≤ 3) hoặc vòng ngoài nét đứt (≤ 4); `doneAt` vòng trong đập nhịp, vòng ngoài mờ, dấu `doneText`) · `doors` (2–5 cửa hé sáng « dans ma tête »; `realAt` nhãn đổi « dans la réalité », cửa `closed: true` đóng sầm từng cái, đèn tắt). Tiền tố CSS `st-vu st-pp st-sl st-ci st-do`.
- **Bộ "belle vie" (từ 2026-12-07, ep41)** — 4 beat dùng lại được: `cheque` (tấm séc + điều kiện ✱, `voidAt` gạch đỏ + `voidText`) · `payslip` (phiếu lương, `missing` = dòng « ? » viết tay) · `daybars` (thanh thời gian một ngày, đoạn `segs: [{h, text, color}]` dài dần) · `web` (tisser des liens: `center` + `nodes` nối bằng sợi chỉ). Tiền tố CSS `st-cq st-ps st-db st-wb`.
- **Bộ "voie" (từ 2026-12-10, ep42)** — 2 beat dùng lại được: `metro` (sơ đồ tuyến métro `line`, `stations` [{text,c,w}] 2–6 — tàu nhảy từng ga; `change: {at, line, color, text, c, w, stations}` = « Changement » + tuyến thứ hai vẽ xuống, tàu đi tiếp — trouver sa ligne, changer de voie) · `cone` (plot de chantier rơi + lắc cạnh rào công trường, thẻ `head` + `lines` viết tay từng dòng, `sign` = bảng xanh « par ici, pour l'instant ➜ », `gap` khi có thẻ từ ở giữa). Tiền tố CSS `st-mt st-cn`. Mốc chữ whisper trôi → `work/pitch.mjs` + `work/turnfix.mjs` của ep42 (khớp lượt thoại theo cao độ giọng).
- **Bộ "growth" (từ 2026-12-10, ep43)** — 8 beat dùng lại được: `yet` (thẻ câu « Je ne sais pas » + ổ khoá; `yetAt` câu tách ra, chữ « encore » rơi vào, khoá bật, `more` thêm câu, `yesText` dấu) · `brain` (hồ sơ đầu người, mỗi `steps` nơ-ron + đường nối vẽ thêm + dòng « +1 », `endText`) · `petitpas` (cầu thang, mỗi `steps` một bậc nhô lên + nhãn, chấm nhảy lên, cờ `goal` — chú ý `stairs` là beat cũ khác) · `toise` (thước đo chiều cao trên khung cửa, vạch `marks` [{text,h}] tăng dần; `others` thẻ so sánh bị gạch ở `crossAt`; `gainText` mũi tên + dấu) · `iceberg` (phần nổi `tip`; `diveAt` camera lặn xuống, `under` + `items` 1–6 bong bóng phần chìm, cá bơi) · `lesson` (thẻ `items` [{err, learn}] lật từ lỗi sang bài học + bóng đèn) · `zone` (vòng « zone de confort » nở to theo `steps`, chấm bước ra ngoài, nhãn quanh vòng) · `reframe` (`pairs` [[câu tự trách, câu tử tế]] 1–3: câu gắt rung, cục tẩy xoá, chữ viết tay hiện ra, bong bóng chuyển xanh). Tiền tố CSS `st-yt st-bn st-sx st-to st-ib st-lz st-zn st-rv`, dấu chung `.st-gkv`. Xem thử `node tools/story-preview.mjs growth --scene=classe --snapshot`.
- **Bộ "neuroplasticité" (từ 2026-12-12, ep46)** — 5 beat dùng lại được: `autopilot` (bản đồ nhỏ: chấm định đi đường mới `planned`, tới `goAt` lại tự rẽ về `stop` quen (`k:croissant` « ma boulangerie habituelle »), `oopsAt` dấu « oups » — pilote automatique) · `pathway` (sentier neuronal: đường cũ đậm, mỗi `steps` đường mới vẽ đậm thêm + nhãn, chấm chạy dọc, `endText` — tạo thói quen mới) · `inflate` (thẻ `fact` vs bong bóng `guess` phồng dần mỗi `steps`, `certAt` dán nhãn « certitude », `popAt` nổ + `popText` — supposition thành chắc chắn) · `boxed` (nhân vật trong hộp dán nhãn `label`, mỗi `shakes` hộp rung, `openAt` hộp bật mở, `others` 0–4 khả năng khác bay ra — se mettre dans une case) · `keys` (bàn phím piano: mỗi `reps` gõ cùng một chuỗi phím, `wrongKey` đỏ ×n; `slowAt` metronome chậm lại + `slowText`, `endText` — lặp lại lỗi / luyện chậm). Hình `k:` mới: `croissant baguette cerveau bolrate piano`. Tiền tố CSS `st-pw st-ap st-if st-bx st-pn`. Xem thử `node tools/story-preview.mjs rewire --scene=poterie --snapshot`.
- **Bộ "stress" (từ 2026-12-12, ep47)** — 3 beat dùng lại được: `spiral` (« le stress du stress »: 2–4 thẻ `steps` xếp quanh vòng elip quanh một khuôn mặt lo lắng, mỗi bước thẻ bật + mũi tên vẽ tới, má đỏ dần, vòng phình ra; sau bước cuối chấm đỏ chạy vòng — vòng luẩn quẩn tự nuôi; `label`/`labelAt`) · `shrink` (đám mây giông `problem` to dần theo từng hậu quả tưởng tượng `items` 1–5 rung quanh; `ask` = giấy note câu hỏi; `real` {text, icon, c, w} = mọi thứ bị hút vào, mây co biến mất, còn một thẻ nhỏ bình yên + dấu `realLabel` — vấn đề thật nhỏ xíu) · `load` (2–6 `items` hộp rơi chồng lên ba lô, ba lô lún xuống, thanh `meter` đầy đỏ; `shareAt` = hộp bay sang 1–3 ô `share` {text, icon} (người giúp), ba lô bật lại, thanh xanh + dấu `endText` — répartir les tâches, nhờ giúp). Tiền tố CSS `st-zsp st-zsk st-zld`. Xem thử `node tools/story-preview.mjs stress --snapshot`. Sửa thêm: `rewind` không còn chữ nhấn đè chữ bên cạnh (scale 1.25 + khoảng cách rộng hơn).
- **Bộ "comeback" (từ 2026-12-14, ep51)** — 6 beat dùng lại được: `form` (phiếu đăng ký `q` + ô `options`; bút chì lưỡng lự qua lại mỗi `hover`, tick `pick` ở `pickAt`, dấu `stamp`) · `easel` (giá vẽ: chiếc cốc méo (hoặc `icon`) vẽ ra từng nét theo `strokes`, `caption` viết tay — vẽ dở, chưa hoàn hảo) · `slots` (bảng giờ `head` + `icon`: 2–5 dòng, mỗi dòng ở `mark` bị gạch ✗ / khoanh ✓ / « ? » theo `v`; `endText` — lịch đã thử, lựa chọn bị loại) · `yearbar` (dải 12 tháng: `marks` [{text, m = tháng tính từ 1/1, ví dụ .58 ≈ 18/1}] ghim rơi + nhãn tự giãn không đè; `spans` 0–2 ngoặc dưới một khoảng « la première semaine » / « toute l'année ») · `excuse` (tờ lời biện minh dài viết từng dòng `lines`; `reply` bong bóng trả lời ngắn bật ra, tờ giấy vò lại bay đi) · `later` (hai làn: « une pause » ⏸ → ▶ chạy tiếp tới cờ ✓ ở `backAt` / « plus tard… » đường nét đứt tan vào sương mù). Tiền tố CSS `st-y7*`. Streak: `counter` đổi nhãn « série » (không có `counter: false`).
- **Bộ "bal" (từ 2026-12-16, ep54)** — 7 beat dùng lại được: `outfit` (ma-nơ-canh: 1–5 thẻ `items` {text, icon, `wear`: `k:bouche|boucles|veste|chemise|pull|lunettes`} trượt vào, đồ hiện lên người ma-nơ-canh; `stamp`/`stampAt`) · `wardrobe` (tủ quần áo mở cánh, 1–5 móc treo; `pick`/`pickAt` món được chọn trượt ra phóng to; `back` = suýt bị cất lại vào tủ) · `mirror` (gương phòng tắm với mặt `face: mat|lea`, `brush` bàn chải, `say` chữ viết tay (beat tự thêm « »), `glassesAt` tháo kính, `blurAt` ảnh nhoè + `blurText`) · `catch` (lời khen = hộp quà ném sang: `rounds` [{gift, back | ok}] — `back` câu trả lời đẩy quà rơi ✗, `ok` bắt được, nắp bật, tim bay ✓; beat tự thêm « ») · `bal` (sàn nhảy nhìn từ trên: `n` chấm nhảy vòng tròn; `pairAt` « deux par deux », « moi » đứng lẻ « ? »; `start: 'pairs'` = mở cảnh khi các cặp đã thành; `ask`/`answer` bong bóng; `partnerAt` ghép cặp; `spinAt` quay; `wrongAt` + `wrongText` quay ngược chiều) · `dig` (dải vườn: thìa đào ở mỗi `spots` ✗, ô `found: true` món đồ trồi lên ✓, `foundText`/`foundAt` — để ≥ 2 s sau chữ cuối trước khi cắt cảnh) · `fete` (tờ lịch ngày thường `day` « rien de prévu »; `partyAt` cờ dây rơi, confetti, dấu `text` — fêter un jour ordinaire). Hình `k:` mới: `levres bouche boucles veste chemise pull chaise gobelet sardine`. Tiền tố CSS `st-h7*`. Lưu ý: bảng `transform` lệch chữ khi câu dài (> ~30 ký tự) — dùng câu ngắn hoặc `tone`.
- **Bộ "vie privée" (từ 2026-12-14, ep50)** — 4 beat dùng lại được: `ripple` (thẻ bài đăng ở giữa, `rings` 2–6 vòng người xem; `first` vòng "dans ma tête" nét đứt; `realAt` = các vòng còn lại lan ra từng vòng, nhãn bật trên mép, dấu « en réalité » — người xem nhiều hơn mình tưởng) · `hops` (tin truyền tay: `nodes` 2–5 huy hiệu trên đường lượn sóng, máy bay giấy bay theo cung chấm tới từng người, `endText` dấu — les informations circulent) · `profile` (thẻ hồ sơ « l'ancien … »: dòng có `from` = câu cũ bị gạch, câu mới viết tay ở đúng chữ; `comments` 0–2 bong bóng bạn bè; `updateText`/`updateAt` huy hiệu nhỏ lặng lẽ « mis à jour » — thay đổi mà không cần thông báo) · `share` (khung « Partager » với `item`; `q` câu hỏi viết tay; `people` 1–4 dòng ✓/✗/?; `askAt` nút gửi xám + rung, nút xanh « Demander l'accord » trượt vào — xin phép trước khi chia sẻ). Tiền tố CSS `st-vp*`. Sửa thư viện: `detour` chữ `endText` hạ xuống, không còn đè « Route barrée » (dùng ≤ 1 biển khi nhãn dài).
- **Bộ "vie privée" (từ 2026-12-14, ep50)** — 4 beat dùng lại được: `ripple` (thẻ bài đăng ở giữa, `rings` 2–6 vòng người xem; `first` vòng "dans ma tête" nét đứt; `realAt` = các vòng còn lại lan ra từng vòng, nhãn bật trên mép, dấu « en réalité » — người xem nhiều hơn mình tưởng) · `hops` (tin truyền tay: `nodes` 2–5 huy hiệu trên đường lượn sóng, máy bay giấy bay theo cung chấm tới từng người, `endText` dấu — les informations circulent) · `profile` (thẻ hồ sơ « l'ancien … »: dòng có `from` = câu cũ bị gạch, câu mới viết tay ở đúng chữ; `comments` 0–2 bong bóng bạn bè; `updateText`/`updateAt` huy hiệu nhỏ lặng lẽ « mis à jour » — thay đổi mà không cần thông báo) · `share` (khung « Partager » với `item`; `q` câu hỏi viết tay; `people` 1–4 dòng ✓/✗/?; `askAt` nút gửi xám + rung, nút xanh « Demander l'accord » trượt vào — xin phép trước khi chia sẻ). Tiền tố CSS `st-vp*`. Sửa thư viện: `detour` chữ `endText` hạ xuống, không còn đè « Route barrée » (dùng ≤ 1 biển khi nhãn dài).
- **Bộ "lock-in" (từ 2026-12-21, ep58)** — 5 beat dùng lại được: `crossing` (`from`/`to` {text, icon}, `hesitate` 0–4 — chấm « moi » ra mép đường rồi lùi; `crossAt` băng qua vạch, `crossText` dấu — dám bước qua, traverser la rue) · `sidequest` (`goal`, `steps` 1–5 {text, icon?, time?} — việc này kéo việc kia theo đường chấm, đồng hồ `clock: [9, 12]` quay, mục tiêu mờ dần; `lookAt` + `lookText` — se disperser) · `rummage` (túi thể thao, `items` 1–4 bật ra rơi lại « … »; `invite` tin nhắn trượt vào, túi kéo khoá, `inviteText` — chờ được mời, có chỗ) · `reschedule` (dải tuần `days`, khối `item` ở `from`, `note` ở `noteAt`; `moveAt` trượt sang `to`, ngày trống sáng xanh với `keep` — dời lịch, giữ buổi sáng cho mình) · `recorder` (máy ghi âm REC + sóng âm dài suốt beat, `sounds` 0–5 nhãn ở đúng chỗ — ghi âm, sưu tầm tiếng động). Tiền tố CSS `st-lk*`. Xem thử `node tools/story-preview.mjs lockin --snapshot`.
- **Bộ "réinvention" (từ 2026-12-21, ep59)** — 4 beat dùng lại được: `sticker` (hũ « moi » dán nhãn `text`; `peelAt` một góc nhãn cong lên, `offAt` nhãn bong ra rơi xuống, lộ `under` viết tay + dấu `offText`; `note` giấy note bên phải — tự dán nhãn cho mình, se coller / décoller une étiquette) · `seatpick` (vé tàu `from`→`to` + toa nhìn từ trên; `q` bong bóng « Côté fenêtre ou côté couloir ? », `pickAt` hai ghế sáng lên « moi » + `friend`, dấu `pickText` — nhận lời phút chót) · `coats` (`n` 2–8 áo khoác trên móc được đếm từng cái, số to nhảy 1…n, bên phải bánh sinh nhật nến cháy + nốt nhạc `song`; `missAt` nến tắt, khói + dấu `missText` — người lo mọi thứ bỏ lỡ khoảnh khắc) · `dancemirror` (gương phòng tập nhảy, `n` 3–7 người, « moi » màu cam; mỗi `steps` {text, dir l|r} cả nhóm sang một phía, « moi » đi ngược + « ? »; `retryAt` lần hai cả nhóm đi cùng ✓ + `retryText`). Tiền tố CSS `.st-rvc`. Thêm CITIES `Rouen`. Xem thử `node tools/story-preview.mjs reinvent --scene=friperie --snapshot`.
- **Bộ "1 %" (từ 2026-12-22, ep60)** — 7 beat dùng lại được: `samelife` (2–6 thẻ cuộc sống đều đóng dấu « = », bên phải một cái đầu nhìn nghiêng; `changeAt` bóng đèn sáng trong đầu + `change` — chỉ cách nghĩ thay đổi) · `affiche` (áp phích `head` + `word`; `farAt` mắt nhìn từ bên kia đường, `missAt` ô trống « ? », `addAt` đóng dấu chữ + `lines` lời hứa ✓ — thiếu thông tin quan trọng) · `stylos` (ghi chép bằng ba bút: `writeAt` xanh dương, `underAt` gạch xanh lá, `tinyAt` dấu « ? » đỏ tí xíu, `foundAt` kính lúp — giả vờ hiểu) · `quiproquo` (một cụm từ mơ hồ `word`, 2–4 `groups` mỗi người hình dung một thứ; `realAt` + `real` ✓/✗ — hiểu lầm, từ mơ hồ) · `attente` (sổ lịch mở + `n` giây đếm trong im lặng, `dateAt` khoanh ngày + dấu `date` — hỏi rồi chờ, không lấp im lặng) · `micro` (họp công cộng: bong bóng `blah` nói mãi, `cut` người dẫn ngắt lời ✓/✗, `passAt` micro bay sang người kế) · `paralleles` (hai hàng `rows`, icon cộng dồn mỗi tuần, rồi kết quả `end` — hai lựa chọn lặp lại theo thời gian). Người trong cảnh là quân cờ không mặt (vẫn chỉ Léa và Mathieu là nhân vật). Tiền tố CSS `.st-rvc` dùng chung. Xem thử `node tools/story-preview.mjs onepct --scene=velos --snapshot`.
- **Bộ "moins, mais mieux" (từ 2026-12-22, ep62)** — 7 beat dùng lại được: `rame` (quai métro: `trains` 1–4 tàu vào ga, mở cửa, rời đi không có « moi » trên ghế, đếm ×n; `sitAt`, `panel`, `song` — nghỉ một chút, để lỡ một chuyến) · `enface` (hai người ở hai quai đối diện, mỗi người một suy nghĩ; `distAt` khoảng cách, `meetAt` cầu nối + ♥ — hiểu lầm, hoà giải) · `defile` (xe cổ chạy qua phố làng treo cờ, `bandAt` ban nhạc, `distAt` thước đo quãng đường) · `moitie` (nghe một nửa: mỗi `tasks` làm mất vài mảnh của `line` thành « … », thanh chú ý tụt; `stopAt` = chữ hiện lại) · `vases` (hai bình thông nhau: `steps` [{l, r, text}] — một người bớt việc thì người kia thêm việc) · `housse` (váy chờ trong bọc treo cửa; `wearAt` bọc rơi, váy nhảy múa — món đồ/niềm vui bị để dành) · `plateau` (khay nướng đếm tới `n` ≤ 40, `badAt` có `bad` cái bung ra). Hình `k:` mới: `robe feuillete guitare saladier deuxchevaux metro echarpe vaporisateur rouleau oignon citron poisson coussin`. Người trong cảnh là quân cờ không mặt. Xem thử `node tools/story-preview.mjs moins --snapshot`.
- **Bộ "la vie est simple" (từ 2026-12-22, ep64)** — 6 beat dùng lại được: `ponctu` (bong bóng tin nhắn `text`, `tries` 1–5 {mark: "."|"!"|"", says, face} đổi dấu câu → đổi mặt + ý nghĩa; `sendAt` gửi đi ✓ — phân vân trước một tin nhắn) · `raccompagne` (hai người đi qua đi lại giữa hai nhà `left`/`right`, `trips` 1–6; `courier` = anh giao hàng đạp xe qua, đếm ×n — à tour de rôle) · `memebruit` (hai thẻ `left`/`right` {icon, label} cùng một sóng âm, `eqAt` dấu « = » — giống hệt nhau) · `descente` (xe đạp đỏ chở hai người lao xuống cầu thang: `goAt`, `crashAt` + `crashText`, `scarAt` băng dán — kỷ niệm tuổi thơ) · `rayon` (2–3 món trên kệ có giá/sao, `hesitate` « moi » đi qua lại, `pickAt` khoanh + `pickText` — khó chọn mua) · `creneau` (xe nhỏ đỗ mãi không vào, `tries` 1–5 ×n, `okAt` hoặc `giveUpAt` — s'y reprendre à plusieurs fois). Hình `k:` mới: `cafetiere cafetiere2 verseuse congelateur livreur pharmacie papa`. CITIES `Limoges`. Xem thử `node tools/story-preview.mjs simple --scene=fenetre --snapshot`.
- **Bộ "introvertis" (từ 2026-12-23, ep65)** — 8 beat dùng lại được: `bulletin` (học bạ: `remark` viết tay đúng chữ, `strike` + `strikeAt` gạch đỏ một từ — nhận xét, đánh giá) · `double` (tay trái gõ `say`, tay phải đã làm `does` {icon, label} — nói một đằng làm một nẻo) · `chaises` (lớp học nhìn từ cuối phòng, `n` 3–9; `turnAt` ghế kêu, mọi cái đầu quay lại nhìn, `calmAt`, `board` chữ bảng — sợ phát biểu) · `decalage` (hai làn: `talk` 2–4 cuộc trò chuyện đi tiếp, `mine` ý của mình đứng lại, `gapAt` + `gapText` — cần thời gian để trả lời) · `chevauche` (`first: [đầu, cuối]` bị bong bóng `over` đè lên; `liftAt`/`endAt` nói nốt câu ✓ — couper la parole) · `initiales` (sổ ý tưởng kèm chữ viết tắt tên; `claim` người khác nhận, `backAt` mũi tên về tác giả + `name`) · `refuge` (tiệc ồn + `questions` ≤ 4; `outAt` ra xe, im lặng, pin đầy dần; `backAt` quay lại) · `seuil` (một mình trước cửa, `hesitate` ≤ 3; `friendAt` bạn tới, `enterAt` cùng vào ✓). Hình `k:` mới: `araignee gratin poulet patates pantalon`. Bảng mới `trio` (`cols` đúng 3 [{head, say, help, at, sayAt, helpAt}], `note` — ba thứ hay nhầm) và `sonde` (`q` + `cases` đúng 2 [{name, ans: "oui"|"non", so, at, ansAt, soAt}], `tip` — một câu hỏi, hai tình huống, hai kết luận). Bối cảnh ngồi mới `alcove` (góc yên tĩnh buổi tối: tường xanh két, bên kia đường hàng xóm mở tiệc — class `.fete .discolum`, nhện thả tơ `.araignee`, học bạ, gratin bốc hơi, biển « Chut… je recharge »).
- **Bộ "s'en faire moins" (từ 2026-12-23, ep66)** — 7 beat dùng lại được: `souvenir` (hai đám mây `left`/`right` {name, icon, text}: bên trái tua lại ⟳ ×n ở mỗi `replays`, bên phải quên « ? » ở `fadeAt`, chấm đi qua các tháng — một người nhớ mãi, người kia đã quên) · `remarque` (món đồ `icon` lấp lánh; `remarkAt` lời chê `remark` đập vào → co nhỏ, xám đi, `flaws` 0–4 nhãn ✗; `backAt` lấy lại màu + `backText` ♥ — bị lời người khác làm đổi ý) · `grille` (`n` ≤ 400 chấm, `few` chấm đỏ, `allAt` tất cả sáng lên + số chạy — điều thật sự chiếm phần lớn) · `girouette` (chong chóng gió hình gà quay về phía mỗi `winds` {text, side, yes}, « oui ! »; `stopAt` đứng yên + `stopText` — muốn chiều lòng tất cả) · `fanfare` (đội kèn + nhạc trưởng: `stopAt` hạ tay, tất cả dừng, `soloAt` một người vẫn thổi « pouêêêt… » + `name`) · `dehors` (cửa sổ có nhạc, một người đi ngang đứng nghe ở mỗi `passes` ×n; `countAt` + `count` số chạy; `joinAt` cửa mở, bước vào ♥ — đứng ngoài, dám tham gia) · `regards` (hai khuôn mặt, mỗi người nhìn vào nỗi lo riêng {icon, text, think, blink} — không ai phán xét ai). Hình `k:` mới: `vase coquetier trompette champignon moules crepe cidre douche tarte moustique vinyle combine canard voyant`. CITIES `Saint-Malo`. Hai kiểu bảng mới: `touche` (`items` 2–5 {text, v 0–100, at} trên thang « ça ne me fait rien » → « ça me fait mal », trái tim lớn dần, `note`) và `coupure` (`start`, `cut`, `reply`, `rest` + `cutAt`/`replyAt`/`restAt` — bị ngắt lời, giữ lời lịch sự, nói nốt câu). Bối cảnh ngồi mới `brocante` (chợ đồ cũ chủ nhật trước chợ có mái: bình cam 8 €, điện thoại cam, đĩa than quay, kèn trumpet, bồ câu mổ — class `.pigeon`). Xem thử `node tools/story-preview.mjs moinssoucis --scene=brocante --snapshot`.
- **Bộ "bien comme on est" (từ 2026-12-22, ep61)** — 8 beat dùng lại được: `titres` (1–5 thẻ video « Comment… » rơi chồng lên người nghe, người nghe lún xuống; `freeAt` thẻ trượt hết + `freeText` — quá nhiều lời khuyên) · `etagere` (`holesAt` khoan lỗ, `shelfAt` kệ gắn lên + đồ, `tiltAt` kệ nghiêng, bọt thước thuỷ chạy, `note` chữ bút chì, `okText` — không hoàn hảo) · `petanque` (`throws` 1–4, bóng luôn lăn xuống cùng một ghế băng; `quote`; `fetchAt` « moi » đi nhặt bóng — chơi không cần tiến bộ) · `mealprep` (hộp cơm cả tuần; `shotAt` chớp máy ảnh, `outAt` pizza vào ngày `out`, `guiltAt` hộp rung, `nextAt` ngày sau đã kín ✗ — kế hoạch cứng nhắc) · `coulisse` (sân khấu + khán giả: người khác đứng mic, « moi » hàng hai; `laughAt`, `wishAt` + `wish`) · `tremble` (sóng giọng run ở `shakeAt` mà vẫn tới đích ✓ `doneAt`; `other` = người kia thật ra đang nghĩ gì) · `enorme` (lỗi nhỏ → câu hỏi khổng lồ `big` phồng lên; `backAt` + `back` về câu hỏi nhỏ có ích ✓) · `croute` (cắt `n` lát bánh cạnh điện thoại, « crac » ×n tới khi đầu kia nghe thấy ✓). Hình `k:` mới: `pizza perceuse livres painrate`. Người trong cảnh là quân cờ không mặt. Xem thử `node tools/story-preview.mjs bien --scene=cartons --snapshot`.
- **Bộ "tenir un journal" (từ 2026-12-22, ep63)** — 9 beat dùng lại được: `journal` (sổ mở, `date` + `lines` viết tay đúng chữ; `adds` + `addDate` = đoạn thứ hai mực đỏ, `gapAt` ngoặc nối hai ngày, `ticket` hoá đơn thò ra, `closeAt` gập lại, `flipAt` lật tới trang cuối — ~30 ký tự một dòng) · `tabouret` (bàn ăn `n` ghế + ghế đẩu bập bênh cho « moi »; `backAt` đau lưng, `grumpAt` giận, `chairAt` đề nghị đổi ghế) · `relecture` (hai tháng lịch: vài dấu `oui` nhớ được, `headAt` « dans ma tête », `paperAt` dấu tràn kín — trí nhớ so với ghi chép) · `gobelet` (ý tưởng trên giấy, `say`, `crushAt` vò, `throwAt` bay vào thùng rác cùng cốc — không dám nói) · `polar` (truyện trinh thám ở khu cắm trại, `losses` từng người biến mất, `miss` dải băng, `say`) · `relais` (quầy nhận bưu kiện: trận đấu trên điện thoại, `turnAt`, `otherAt`, `shout` cả nhóm hét) · `enveloppe` (mặt sau phong bì: câu mở + chữ nguệch ngoạc, `sealAt` dấu sáp, `stackAt` chồng phong bì) · `stylo` (trao bút, `capAt` nắp ở lại, `writeAt`, `peekAt` mắt nhìn đi chỗ khác) · `comte` (nước mãi chưa sôi, miếng phô mai mất dần từng miếng). Hình `k:` mới: `tabouret stylo ampoule brosse moutarde tente dents`. Bảng mới `trait` (`left`/`right` `head`, `items` [{text, side, at}] ≤ 3 mỗi bên, `shiftAt` đường kẻ dịch sang trái, `more` — ce que je sais / ce que j'imagine) và `niveaux` (`items` 2–3 [{lvl: "A2", text có *…*, at}] — cùng một ý ở A2 → B1 → B2). Bối cảnh ngồi mới `carnets` (tiệm giấy bút đêm tuyết cuối năm). Xem thử `node tools/story-preview.mjs journal --scene=papeterie --snapshot`.
- **Bộ "maison" (từ 2026-12-02, ep32)** — 9 beat dùng lại được: `snooze` (đồng hồ báo thức số, mỗi `steps: [{time, text?}]` = bấm SNOOZE, số lật; `lateAt` = màn đỏ + dấu "En retard !") · `poll` (câu hỏi A/B/C cho khán giả, `pick`/`pickAt` thẻ được chọn, `comment` bong bóng bình luận gõ từng chữ — « écris en commentaire ») · `clutter` (3–7 đồ trên sàn, chấm nhảy qua tới `goal`; `clearAt` = dạt sang hai bên, lối đi vẽ ra — encombré, dégager) · `curtains` (rèm kéo ra `openAt`, ánh sáng, mái nhà, `items` chú thích viết tay, `rain`) · `feed` (điện thoại cuộn `posts` đời hoàn hảo, ♥ tăng; `me` thẻ thật; `downAt` úp máy — so sánh trên mạng) · `wash` (máy giặt: `items` rơi vào lồng quay; `doneAt` ding + giấy gấp ✓ — lessive mentale) · `drain` (vòi sen, từng `items` xoáy xuống lỗ thoát nước — để stress trôi đi) · `converge` (2–5 `items` đi theo đường riêng về `center` — bữa tối chung) · `hanger` (biển "Ne pas déranger" đung đưa, `flipAt` lật mặt `back`). Hình `k:` mới: `couverture sac clef panier serviette assiette`. Xem thử `node tools/story-preview.mjs maison --snapshot`.
- Chữ trên cảnh: chỉ lấy từ lời thoại (hoặc tóm tắt rất ngắn bằng tiếng Pháp), không bịa câu mới. Đặt mọi thứ ở y < 760 (phụ đề phía dưới), tránh góc trên phải (logo, thẻ từ).
- Không được trùng bảng giải thích, không có bong bóng `illus` bên trong cảnh (build báo lỗi → xoá `illus` ở đoạn đó), không chạm màn ôn. Hai cảnh không được chồng nhau. Camera tự về khung rộng khi có cảnh.
- Xem thử nhanh trên một đoạn thật, không cần build cả tập: `node tools/story-preview.mjs intro|guitar|map --snapshot|--preview` (gốc repo; mẫu ở đầu file — 2 phút đầu tập 17 là chuẩn mật độ). Snapshot mỗi cảnh ít nhất một lần để chắc không tràn/đè chữ.
- **Ưu tiên dùng lại**: ghép từ beat / nơi chốn / hình có sẵn trước; cần gì mới thì làm thành beat có tham số trong `cozy-ep01/tools/story.mjs` (hoặc thêm hình vào `data/excalidraw/names.json` qua `tools/excalidraw-import.mjs`) để tập sau dùng tiếp, không vẽ riêng cho một tập.

**Hiệu ứng âm thanh**: build tự tạo `assets/sfx.mp3` (tools/sfx.mjs, âm thanh tự tổng hợp — không có nhạc nền) và đặt dưới giọng nói: bảng hiện/đóng (giấy · bảng phấn rơi · sổ trượt), từng chi tiết hiện ra (pop, sột soạt, đóng dấu, gạch bút), đáp án đúng « ding » / sai « buzz », thẻ từ vựng, bong bóng minh hoạ, màn ôn tập. Không cần làm gì thêm. Tắt: `"sfx": false` trong `episode.json`; to/nhỏ: `"sfxVolume": 0.35` (mặc định). Nghe cả bộ: `board-preview/sfx-samples.mp3` sau khi chạy `tools/board-preview.mjs`.

**Camera (cảnh ngồi)**: build tự lên lịch máy quay — khung rộng ↔ hai người, cận sát đầu + vai người nói khi đổi lượt (lượt ≥ 7 s), luôn rộng khi có bảng / màn ôn, không cận khi có thẻ từ, bong bóng hay biểu cảm người nghe (tools/staging.mjs `sit.plan`). Không cần làm gì thêm. Tắt: `"camera": false` trong `episode.json`.

**Outro kênh**: build tự thêm outro 20 s sau màn ôn (« Merci d'avoir écouté ! », 2 ô video + logo đúng chỗ đặt phần tử Màn hình kết thúc của YouTube: 2 video trái/phải, nút Đăng ký trên logo; hai nhân vật vẫy tay ở góc). Mã ở `tools/bookends.mjs`. Không có intro (chủ kênh bỏ). Tắt outro: `"outro": false` trong `episode.json`.

**Chế độ + bối cảnh + trang phục + đồ trên bàn** → `work/setup.json` `{ "scene": "…", "lea": "…", "mat": "…", "decor": ["…", "…"] }` — **chọn ngẫu nhiên**, `new-episode.mjs` đã tự chạy:
```bash
node tools/pick-setup.mjs cozy-epNN --write        # ở gốc repo; in ra lựa chọn + ghi work/setup.json
```
- Script mặc định chỉ chọn chế độ **ngồi** — chủ kênh muốn hạn chế đi dạo (2026-11-07): chỉ dùng đi dạo khi chủ kênh bảo (`--mode walk` hoặc `--scene <cảnh đi dạo>`), không tự chọn kể cả khi chủ đề hợp. Bối cảnh không trùng 3 tập trước, trang phục không trùng 2 tập trước và không bị trùng tông với nền hay giữa hai người (bảng luật nằm trong script). Kết quả cố định theo tên tập; muốn bốc lại: `--seed 2`.
- Giữ nguyên lựa chọn ngẫu nhiên. Chỉ đổi khi chủ đề tập rõ ràng đòi một bối cảnh (vd. tập về mùa đông → `--scene chalet`, tập nấu ăn → `--scene cuisine`) hoặc chủ kênh yêu cầu: chạy lại với `--scene` / `--mode sit|walk` / `--lea` / `--mat`.
- Chế độ **ngồi** (`sit`): hai người ngồi bên bàn — bối cảnh `cafe` · `salon` · `parc` · `cuisine` · `biblio` · `terrasse` · `chalet` · `boulangerie` · `train` · `quai` · `marche` · `plage` · `atelier` · `lavande` · `bureau` · `bistrot` (quầy kẽm, chai rượu, bảng món) · `verriere` (nhà kính, mưa trên kính, cây) · `peniche` (trong khoang thuyền, cửa sổ tròn nhìn bờ sông trôi) · `toits` (sân thượng mái nhà Paris ban đêm, tháp Eiffel lấp lánh, dây đèn) · `cinema` (ciné-club cổ, rèm nhung đỏ, màn chiếu, bỏng ngô) · `fleuriste` (tiệm hoa, xô hoa, bảng phấn "Bouquet du jour") · `musee` (galerie bảo tàng tường xanh, tranh khung vàng, dây nhung đỏ) · `disquaire` (tiệm đĩa than vintage, biển neon "Vinyles", máy quay đĩa) · `fromagerie` (tiệm phô mai: kệ bánh phô mai, xúc xích treo, bảng phấn giá, tủ kính) · `guinguette` (quán ven sông lúc hoàng hôn: dây đèn, cờ đuôi nheo, thuyền đèn lồng, đom đóm, bàn khăn caro đỏ) · `laverie` (tiệm giặt tự động: máy giặt quay đồ, neon "LAVERIE", đồng hồ, bọt xà phòng, bàn vàng) · `creperie` (crêperie Bretagne: tường đá, bảng "Galettes & Crêpes", cờ Bretagne, chảo crêpe bốc hơi, bàn caro xanh) · `cave` (hầm rượu vòm đá: thùng gỗ, giá chai, nến) · `camping` (cắm trại đêm: trăng sao, núi, lều sáng đèn, lửa trại, dây đèn, đom đóm) · `piscine` (bể bơi Art déco: cabin hai tầng, mái kính, làn bơi, phao cứu sinh) · `potager` (vườn rau ngày nắng: hướng dương, luống rau, nhà kính, hàng rào trắng, chim bay) · `balcon` (ban công Paris chạng vạng: mặt tiền đối diện cửa sổ sáng đèn, mái kẽm, dây đèn, lan can sắt, phong lữ) · `conservatoire` (phòng tập nhạc buổi tối: đàn piano + máy đếm nhịp đung đưa, cửa sổ vòm nhìn mái nhà đêm, rèm nhung đỏ, violon, guitar, poster « Récital », nốt nhạc bay) · `cloitre` (sân tu viện buổi chiều: hàng vòm đá, vườn giữa có đài phun nước, cây bách, oải hương, bồ câu bay, đèn lồng nến, biển gỗ « Silence ») · `primeur` (tiệm rau quả buổi sáng: cagettes táo/lê/cam, cửa kính mái hiên sọc xanh, bảng phấn « Fruits de saison », cân đồng hồ, chậu húng) · `classe` (lớp học Pháp xưa: tường xanh sage + ốp gỗ sồi, bảng đen chữ phấn « Leçon du jour » / « pas encore… mais bientôt ! », đồng hồ trường chạy, cửa sổ lá bay + chim, nắng + bụi, dải chữ cái A–J, bản đồ Pháp cuộn, quả địa cầu quay, cặp sách treo móc, đèn thả, sàn gỗ xương cá) · `observatoire` (đài thiên văn cổ ban đêm: mái vòm xanh đêm có gân đồng + chòm sao vẽ vàng, khe mái nhìn trời sao + sao băng, kính thiên văn đồng trên chân ba càng, bản đồ sao, bảng tuần trăng, mô hình hành tinh quay chậm, đèn banker xanh) · `phare` (phòng trực ngọn hải đăng đêm bão: cửa kính lớn nhìn biển — mây trôi, mưa, sóng bạc đầu, thuyền đánh cá lắc lư có đèn, tia đèn biển quét trời (class mới `.sweep`); bên trong: lăng kính Fresnel đồng phát sáng sau bàn, bánh lái tàu + phong vũ biểu + áo mưa vàng treo bên trái, bàn « Journal de bord » + đèn dầu + « Carte marine » bên phải, thảm đỏ, bàn xanh xám) · `poterie` (atelier de poterie: tường gạch quét vôi, cửa sổ khung thép lá bay + chim, nắng + bụi, bàn xoay có bình đất sét đang quay, kệ gỗ bình men + một « bol ? » méo, lò nung gạch đỏ rực, bảng « Voyons ce qu'on peut en faire ! », tạp dề treo móc, bao ARGILE, đèn thả, bàn gỗ) · `lac` (ponton trên hồ núi lúc bình minh: núi tuyết, rừng thông, nhà thuyền sáng đèn, mặt hồ lấp lánh, thuyền buồm + vịt lắc lư, chim bay, sậy đung đưa, thuyền chèo + cột đèn lồng, sàn ponton gỗ) · `secret` (jardin secret buổi chiều: tường đá vàng phủ thường xuân, cửa gỗ xanh vòm hé mở có nắng lọt qua + biển « Privé », hoa hồng leo, tử đằng rủ, chìa khoá treo, cánh hoa rơi, chậu tắm chim, đèn lồng nến, bãi cỏ + bàn vườn trắng) · `dessin` (atelier de dessin mùa đông: tường kem + ốp chân tường xanh xám, cửa sổ tuyết rơi, dây phơi tranh ghim (một bức « tasse ? »), hũ bút chì, tĩnh vật trên bục, giá vẽ có chiếc cốc, poster « Atelier dessin / Reprise en janvier », đồng hồ chạy, hai đèn, sàn gỗ xương cá) · `gite` (gîte breton « vue sur mer… presque »: tường quét vôi + đá granite, xà gỗ, cửa sổ chớp xanh nhìn ra tường nhà hàng xóm, chỉ một góc biển nhỏ có thuyền buồm + hải âu + mây trôi, chậu phong lữ, ảnh « Vue sur mer ! », kệ « Livre d'or », giường hộp chăn caro xanh, giấy note « Pour voir la mer : monter sur le lit, se pencher à gauche », phao « Ty Mor », áo marinière treo, thảm bện) · `bal` (salle des fêtes đêm bal: tường vàng + ốp gỗ, hai cửa sổ vòm đêm sao, băng rôn « Grand bal du samedi », cờ dây + đèn dây, quả cầu disco xoay, đốm sáng, cửa trái có mũi tên đỏ « ENTRÉE », ghế xếp chồng, móc áo, sân khấu rèm nhung đỏ + accordéon + guitar + micro, nốt nhạc bay, bàn nước táo, sàn parquet) · `asso` (salle de l’association un jeudi soir: tường kem + ốp xanh ngọc, đèn tuýp, cửa sổ đêm mưa, lò sưởi gang + note « Chauffage ?? », bảng ghim « Balade sonore », bảng « CLÉS » chùm chìa đung đưa, xe đẩy percolateur bốc hơi + tarte aux mirabelles, áp phích « Cinéma Le Rex », hộp « Lettres des spectateurs » + máy ghi âm, chồng ghế xếp) · `asso` (salle de l’association un jeudi soir: tường kem + ốp xanh ngọc, đèn tuýp, cửa sổ đêm mưa, lò sưởi gang + note « Chauffage ?? », bảng ghim « Balade sonore », bảng « CLÉS » chùm chìa đung đưa, xe đẩy percolateur bốc hơi + tarte aux mirabelles, áp phích « Cinéma Le Rex », hộp « Lettres des spectateurs » + máy ghi âm, chồng ghế xếp) · `cafelivres` (café-librairie près du marché: cửa kính nhìn sang tiệm hoa « FLEURS » bên kia phố lát đá, xô tulip, tiệm bánh cửa cuốn, xe giao hàng; tủ sách cũ có giá + biển « Livres à vendre — pas à emprunter ! », máy espresso bốc hơi, bảng « La carte », đồng hồ, sàn caro đen trắng) · `friperie` (friperie seconde main: cửa kính nhìn phố nắng, chữ sơn « Friperie · Seconde main », giá treo sơ mi đung đưa mác giá + một sơ mi xanh « essayez-moi ! », kệ mũ + áo len gấp, phòng thử rèm nhung đỏ « Cabine d'essayage » + gương, bảng « Tout à 5 € · Osez essayer ! », đồng hồ, đèn thả, sàn gỗ + thảm tròn) · `velos` (atelier vélos bên kênh: cửa sổ xưởng nhìn kênh có cầu sắt, sà lan, cây; bảng treo dụng cụ, hũ ba cây bút xanh–lục–đỏ, poster « Atelier vélo · GRATUIT ! », bảng phấn « Cours du soir / mardi, 19 h / avec Paul », xe đạp cam trên giá bánh quay chậm, đồng hồ, tủ dụng cụ đỏ, đèn thả, bàn gỗ) · `cartons` (căn hộ vừa dọn vào: cửa sổ lớn nhìn quảng trường có sân pétanque, ghế băng + quả bóng bên dưới; kệ treo nghiêng « à refaire » + thước thuỷ, máy khoan, thùng carton, tường sơn dở, thang, note « À améliorer : rien », bóng đèn trần) · `fenetre` (« la table près de la fenêtre », nhà hàng nhỏ lúc chạng vạng: cửa sổ lớn nhìn phố, xe đỏ loay hoay đỗ mãi (class `.creneau`), anh giao hàng đạp xe qua (class `.livreur`), thẻ « Réservé », bảng « Chez Gérard ★★ », máy pha cà phê 39 €, xe đạp đỏ cũ treo tường, khung « Dites-le simplement ») · `quaimetro` (quai métro Paris: tường gạch trắng, biển « PRENDS TON TEMPS », bảng « Prochain métro 4 min », ghế cam + khăn quàng, guitar + hộp đàn, áp phích « Fête du village » và « Le pain du samedi », đồng hồ; ~70 s một lần có tàu vào ga, dừng rồi đi — class `.rame`).
- **30 cảnh ngồi thêm ngày 2026-12-24 (số 137–166)** — chọn bằng `--scene` khi hợp chủ đề: *vùng miền* `vieuxport` (Marseille) · `annecy` · `deauville` (dù màu, cabin gỗ) · `huitres` (chòi hàu Arcachon) · `salants` (ruộng muối Guérande) · `bonifacio` (Corse) · `vendanges` (hái nho Bourgogne) · `tournesols` (đồng hướng dương); *Paris* `gare` (nhà ga lớn, bảng giờ tàu) · `passage` (passage couvert) · `kiosque` (sạp báo, cột Morris) · `voiliers` (thuyền đồ chơi vườn Luxembourg) · `artifice` (pháo hoa 14/7); *lễ, dịp đặc biệt* `reveillon` (Noël ở nhà) · `anniversaire` · `mariage` · `medieval` (hội trung cổ); *sở thích, nghề* `garage` (2CV) · `studio` (phòng thu radio) · `tournage` (phim trường) · `ludotheque` (board game) · `torrefaction` (rang cà phê) · `greniers` (gác mái của bà) · `cactus` (nhà kính xương rồng) · `champignons` (hái nấm mùa thu); *đi xa* `van` (xe cắm trại) · `nationale7` (trạm xăng cổ) · `ski` · `quebec` (carnaval mùa đông) · `abidjan` (maquis bên phá).
- **Thêm 30 cảnh ngồi (số 167–196, 2026-12-24)**: *vùng miền* `giverny` (vườn Monet) · `carnac` (menhir) · `lumieres` (Lyon, lễ hội ánh sáng 8/12) · `miroirdeau` (Bordeaux) · `nice` (ghế xanh, biển) · `citeespace` (Toulouse, tên lửa) · `bergerie` (Pyrénées, đàn cừu) · `grotte` (hang tranh tiền sử) · `cerisiers` (hoa anh đào ở Sceaux) · `tourdefrance`; *nghề, nơi chốn* `equitation` (chuồng ngựa) · `zoo` · `veterinaire` · `yoga` · `danse` · `epicerie` (đồ bán rời, không rác) · `poissonnerie` · `cordonnier` (thợ giày) · `maternelle` · `amphi` (giảng đường) · `psy` (phòng tâm lý — tập về cảm xúc) · `coworking`; *ở nhà, ấm cúng* `chambrebonne` (phòng áp mái Paris) · `cabanedraps` (lều chăn) · `veranda` (hiên nhà ngày mưa) · `lucioles` (đom đóm đêm hè); *đi xa, tưởng tượng* `hanoi` (cà phê phố cổ) · `louisiane` (New Orleans, jazz) · `aurore` (cực quang, lều tuyết) · `sousmarin` (tàu ngầm kiểu Jules Verne).
- **Thêm 30 cảnh ngồi (số 197–226, 2026-12-28)**: *Paris, vùng miền* `louvre` (kim tự tháp kính) · `orsay` (sau đồng hồ lớn) · `chenonceau` (lâu đài bắc qua sông) · `avignon` (cây cầu gãy) · `rocamadour` (làng trên vách đá) · `saintmalo` (thành luỹ, tàu buồm) · `merdeglace` (sông băng, tàu đỏ Chamonix) · `ardeche` (Pont d'Arc, chèo thuyền) · `bambous` (rừng tre Anduze) · `coquelicots` (đồng hoa anh túc kiểu Monet); *đi xa* `venise` · `lisbonne` (tàu điện vàng) · `kyoto` (cổng torii) · `baobabs` (Madagascar) · `pyramides` (Ai Cập); *nghề, nơi chốn* `chats` (cà phê mèo) · `verrerie` (thổi thuỷ tinh) · `forge` (lò rèn) · `tisserand` (dệt vải) · `savonnerie` (xà phòng Marseille) · `confiserie` (tiệm kẹo) · `caserne` (lính cứu hoả) · `magie` (ảo thuật); *dịp, trải nghiệm* `foraine` (hội chợ, vòng quay) · `rolandgarros` (tennis) · `avion` (trên máy bay — tập về du lịch) · `spatiale` (trạm vũ trụ) · `halloween` · `paques` (săn trứng Phục sinh) · `roulotte` (xe ngựa, lửa trại).
- **Thêm 30 cảnh ngồi (số 227–256, 2026-12-28)**: *Paris, vùng miền* `alexandre3` (cầu Alexandre III lúc hoàng hôn) · `buttes` (công viên Buttes-Chaumont) · `moulinrouge` (Pigalle về đêm) · `roussillon` (vách đất đỏ Luberon) · `honfleur` (bến cảng cổ) · `larochelle` (hai toà tháp) · `villandry` (vườn rau kiểu Pháp) · `cerfsvolants` (lễ hội diều ở Berck) · `carnavalnice`; *đi xa* `londres` · `newyork` · `amsterdam` · `santorin` · `istanbul` · `fjord` (Na Uy) · `amazonie` (rừng Guyane) · `traineau` (chó kéo xe, Lapland); *nghề, nơi chốn* `chapellerie` (tiệm mũ) · `fouilles` (khai quật khảo cổ) · `mairie` (phòng cưới toà thị chính) · `bd` (hiệu truyện tranh) · `robots` · `echecs` (câu lạc bộ cờ vua) · `minitrains` (tàu mô hình) · `voilier` (trên boong thuyền buồm) · `recre` (sân trường giờ ra chơi — tập về trường học, tuổi thơ); *dịp, buổi tối* `raclette` (ăn raclette với bạn bè) · `fetemusique` (21/6) · `lunaire` (Tết Nguyên đán ở quận 13) · `perseides` (đêm ngắm sao băng).
- **Đồ trên bàn** (chỉ cảnh ngồi): `drapeau` (cờ Pháp nhỏ bay) · `macarons` (đĩa macaron) · `boule` (boule à neige tháp Eiffel) · `bougie` (nến cắm chai, lửa lay) · `croissants` (đĩa croissant) · `fleurs` (bình tulip) · `livres` (chồng sách + kính) · `theiere` (ấm trà bốc hơi). Script tự bốc 2 món; đổi bằng `--decor drapeau,boule` (tối đa 3, thứ tự = trái, phải, giữa) hoặc `--decor none`. Tập về Pháp / ngày lễ → nên có `drapeau`; tập về đồ ăn → `macarons`; mùa đông / du lịch Paris → `boule`; buổi tối, lãng mạn → `bougie`; bữa sáng, bánh → `croissants`; đọc sách, học tập → `livres`; thư giãn, sức khoẻ → `theiere`; mùa xuân, quà tặng → `fleurs`.
- Chế độ **đi dạo** (`walk`): hai người đi cạnh nhau giữa màn hình, nền trôi nhiều lớp — bối cảnh `promenade` (dọc sông Seine buổi tối) · `ruelle` (phố Montmartre ban ngày, quán cà phê) · `automne` (đường mòn rừng thu, lá rơi) · `corniche` (đường dạo ven biển, cọ, ghế xanh) · `village` (làng núi tuyết buổi tối, tuyết rơi) · `jardin` (vườn kiểu Pháp, cung điện, hồ thuyền đồ chơi) · `canal` (kênh Saint-Martin, cầu sắt, cây) · `noel` (chợ Giáng sinh ban đêm, đèn dây) · `vignoble` (đường qua ruộng nho lúc hoàng hôn, hoa anh túc) · `pluie` (phố mưa buổi tối, cửa hàng sáng đèn, mưa rơi) · `port` (cảng cá Bretagne, thuyền neo, hải đăng). Mathieu đi trước nhìn đường, chỉ quay đầu lại khi anh ấy nói; có từ mới / bong bóng minh hoạ thì camera lia sang một bên và thẻ rơi xuống phía còn lại; không uống cà phê, không lắc lư — thay bằng cử chỉ tay khi đi. Chế độ do bối cảnh quyết định, `episode.json` chỉ cần `scene`.
- Léa: `pull` vàng · `mariniere` sọc navy · `trench` be + béret đỏ · `chemise` xanh sage · `cardigan` cam đất · `pois` váy chấm bi navy · `jean` áo khoác jean xanh đậm · `lilas` sweat tím lilas chữ Paris · `foulard` sơ mi trắng + khăn đỏ · `doudoune` áo phao đỏ rượu + khăn len (chỉ `chalet`, `village`, `noel`) · `rose` blouse hồng phấn cổ Claudine · `tartan` váy yếm kẻ ô xanh lá + blouse kem · `torsade` len vặn thừng xanh da trời · `vichy` váy caro vichy đỏ + nơ · `fleurs` blouse hoa nhí liberty · `camel` cổ lọ camel + dây chuyền.
  Mathieu: `denim` xanh · `hoodie` xám · `colroule` đen · `blazer` navy · `pull` xanh rêu · `carreaux` sơ mi caro đỏ · `velours` vest nhung camel · `polo` polo vàng mù tạt · `gilet` cardigan xám + sơ mi xanh nhạt · `tablier` áo thun trắng + tạp dề (chỉ `cuisine`, `boulangerie`) · `raye` sơ mi sọc xanh-trắng · `chale` cardigan cổ choàng đỏ rượu · `bomber` áo bomber kaki + áo thun trắng · `rouille` len cổ khoá kéo màu gỉ sắt · `canard` sơ mi lanh xanh cổ vịt · `jacquard` len Fair Isle kem hoạ tiết.
  **Thêm 30 bộ mỗi người (2026-12-24)** — bộ có dấu ★ chỉ được bốc trong các cảnh hợp (danh sách `THEMED` trong `tools/pick-setup.mjs`); muốn mặc ở cảnh khác thì chỉ định bằng `--lea` / `--mat`:
  - Léa: `menthe` gilet bạc hà + tee trái tim · `cire`★ áo mưa vàng · `salopette` yếm jean + tee sọc đỏ · `kimono`★ · `sapin` váy nhung xanh thông cổ ren · `losanges` len quả trám hồng · `perfecto` da đen · `teddy` đỏ rượu tay kem · `cape` áo choàng caramel · `lavalliere` blouse ngà nơ đen · `tournesol` váy hoa hướng dương · `colmarin` cổ thuỷ thủ · `pyjama`★ sọc hồng · `noel`★ len tuần lộc · `survet`★ thể thao xanh ngọc · `boheme` blouse thêu · `corail` len san hô · `tweed` vest hồng + ngọc trai · `chambray` váy sơ mi xanh · `paille`★ váy lanh + mũ rơm · `bonnet`★ len kem + mũ len vàng · `leopard` · `damier` gilet ô vuông xanh · `arcenciel` len cầu vồng · `aodai`★ áo dài xanh sen hồng · `jardin`★ tạp dề làm vườn · `peintre`★ áo hoạ sĩ + béret đen · `nuit` váy trời sao · `cerises` cardigan quả anh đào · `safran` blouse nghệ + khăn bandana.
  - Mathieu: `mariniere` áo sọc + áo khoác xanh thợ · `cire`★ áo mưa navy · `salopette` · `perfecto` da nâu · `teddy` xanh lá tay kem · `losanges` gilet quả trám + cà vạt · `noel`★ len cây thông · `caban` dạ navy + khăn xám · `duffle` dạ camel · `smoking`★ + nơ đỏ · `costume` vest xám + cà vạt · `hawai`★ · `survet`★ thể thao đỏ · `rugby` sọc xanh kem · `lin` sơ mi lanh trắng · `surchemise` gạch · `pyjama`★ xanh sọc · `tweed` vest + gilê · `casquette` sweat xanh + mũ lưỡi trai · `bonnet`★ len xám + mũ len đỏ · `bretelles` sơ mi trắng + dây đeo quần · `sherpa` áo lót lông cừu · `maillot` xanh sọc ngực · `peintre`★ · `marin` len cài vai · `explorateur` sơ mi cát + khăn xanh · `prune` len tím mận · `vichybleu` · `rayures` len sọc lớn · `aodai`★ áo dài xanh đêm.
  - Mathieu ngồi là hình lật gương: đừng vẽ chữ lên áo anh ấy. Bộ mới chưa dùng cho Cozy French Radio (Léa đeo tai nghe).
  Khi đi dạo, quần và giày tự theo bộ đồ (giày búp bê / bốt / giày thể thao / giày da).
- Luật tránh trùng tông (đã có trong `pick-setup.mjs`, chỉ cần nhớ khi chọn tay): tránh đồ xanh sage/rêu ở `cuisine`, `parc`, `boulangerie`, `biblio`; tránh `colroule`/`blazer` (tối) ở `quai`, `salon`, `biblio`; tránh `cardigan` cam ở `chalet` (gỗ cam), `terrasse`; tránh `lilas` ở `lavande`, `quai`, `terrasse` (tím); tránh `velours`/`polo` ở `marche`, `atelier` (gỗ/vàng); tránh đồ trắng (`foulard`, `tablier`, `gilet`) ở `bureau`, `plage` (nền sáng); `jean`/`denim` không đi cùng nhau; `pull` (Léa, vàng) không đi cùng `polo`; `doudoune` chỉ cho `chalet` hoặc tập về mùa đông. Đồ mới: `tartan`/`bomber` (xanh lá) tránh cảnh nhiều cây (`fleuriste`, `parc`, `verriere`…); `chale`/`carreaux` (đỏ) tránh `cinema`, `bistrot`; `torsade`/`raye` (xanh nhạt) tránh biển và không đi cùng nhau; `colroule`/`blazer`/`lilas` tránh `toits` (trời đêm tím); đồ xanh lá (`chemise`, `pull` Mathieu, `tartan`, `bomber`) tránh `musee` (tường xanh); đồ vàng/cam (`pull` Léa, `polo`, `cardigan`, `velours`) tránh `disquaire` (tường vàng mù tạt); `fromagerie` (vàng/gỗ) tránh `pull` Léa, `camel`, `vichy`, `polo`, `velours`, `rouille`; `guinguette` (hoàng hôn tím, khăn caro đỏ) tránh `lilas`, `vichy`, `colroule`, `blazer`; `laverie` (xanh bạc hà, máy trắng, bàn vàng) tránh `chemise`, `torsade`, `pull` (cả hai), `polo`, `gilet`, `canard`. Hai nhân vật khác tông nhau.

**Ghi file theo lô** (tập dài rất nhiều đoạn): `work/parts/01.json`, `02.json`, … mỗi file một mảng ~60 đoạn `{ "who": "lea|mat", "fr": "…", "en": "…" }` (thêm `emote` / `react` / `illus` / `label` khi cần), theo thứ tự. Rồi:

```bash
node tools/assemble.mjs      # trong cozy-epNN/ → episode.json, kiểm tra khớp words.json
```

Sửa đến khi hết lỗi (lỗi báo đúng đoạn + chữ lệch).

## 3. Build + kiểm tra

```bash
node tools/build.mjs                         # cảnh báo "only X s apart" → đổi từ vựng
npx --yes hyperframes@0.9.16 check           # trong cozy-epNN/
npx --yes hyperframes@0.9.16 snapshot --at <t1>,<t2>,<t3>
```

- Cảnh báo được bỏ qua (cố ý): tương phản thấp của chữ chưa đọc (karaoke), thẻ từ ~4,4 s, track dày.
- Chụp ít nhất: một lúc đang có thẻ từ, một bong bóng minh hoạ, một biểu cảm, một lúc Léa nói, một lúc Mathieu nói, màn ôn tập cuối (`RECAP` ≈ giây cuối − 5). **Mở ảnh ra xem** (Read) trước khi render: phụ đề một dòng, thẻ không che mặt, đúng người đang nói.

## 4. Link preview — DỪNG, chờ người dùng duyệt

**Không bao giờ render trước khi người dùng nói OK.** Sau bước 3:

```bash
npx --yes hyperframes@0.9.16 preview --background --no-open      # trong cozy-epNN/
npx --yes hyperframes@0.9.16 preview --status --json             # lấy result.studioUrl
```

- Mở `studioUrl` (vd. `http://127.0.0.1:3002/#project/cozy-epNN`) trong Browser pane (`mcp__Claude_Browser__navigate`) để người dùng xem ngay, và gửi link đó trong tin nhắn (link chỉ mở được trên máy này).
- Tin nhắn gửi kèm (tiếng Việt, ngắn): link preview; bối cảnh + trang phục; từ vựng (từ — nghĩa — mốc thời gian); số biểu cảm + minh hoạ; **các đoạn đoán người nói không chắc** (mốc thời gian) để họ nghe lại; hướng dẫn: bấm ▶ trong khung Preview, kéo thanh thời gian để tua.
- Kết thúc lượt bằng `wrap_up` hỏi "Render tập này?" với nút **Render** / **Cần sửa**, rồi chờ.
- Người dùng yêu cầu sửa (người nói, bản dịch, từ vựng, biểu cảm, minh hoạ, bối cảnh…) → sửa `work/` → `node tools/assemble.mjs` → `node tools/build.mjs` → `check`. Studio tự tải lại; báo lại link (vẫn link cũ) và chờ duyệt tiếp.

## 5. Render (chỉ sau khi người dùng OK)

```bash
npx --yes hyperframes@0.9.16 preview --stop                                # trong cozy-epNN/
npx --yes hyperframes@0.9.16 render -o "$PWD/renders/<cozy-epNN>.mp4"
```

Chạy nền; trên iMac M1 mất ~2× thời lượng video (tập 20 phút ≈ 40+ phút) — báo người dùng một câu. Xong thì kiểm tra file tồn tại và thời lượng (`ffprobe`).

## 5b. YouTube SEO (làm trong lúc render chạy nền)

```bash
node tools/youtube-seo.mjs cozy-epNN     # ở gốc repo → cozy-epNN/youtube/{outline.txt, vocab.md, captions.fr.srt, captions.en.srt}
```

Viết `cozy-epNN/youtube-seo.md` theo đúng mẫu `cozy-ep02/youtube-seo.md` (tiếng Anh cho khán giả, ghi chú tiếng Việt cho chủ kênh):
- **3 tiêu đề** ≤ 100 ký tự, từ khoá trong ~50 ký tự đầu: (1) câu móc tiếng Anh + 🇫🇷 + `Slow French Conversation (<trình độ>) | French Podcast with Subtitles`; (2) `Learn/Talk … in French: <chủ đề> (<trình độ>) | FR/EN Subtitles`; (3) `« cụm tiếng Pháp hay nhất tập » — Real French for <chủ đề> | <trình độ> Podcast`. Không đánh số tập trong tiêu đề. Trình độ lấy từ lời thoại nếu tập có nói (vd. "niveau A2 à B1"), không thì ghi A2–B1 và báo chủ kênh kiểm.
- **Mô tả**: 2 dòng đầu chứa "Learn French", "slow conversation", chủ đề, trình độ, "French & English subtitles" → đoạn tóm tắt (nhắc chi tiết vui trong tập) → 4 dòng ✔ → `⏱ CHAPTERS` 12–16 chương lấy từ `outline.txt` (bắt đầu `0:00`, mỗi chương ≥ 10 s, ưu tiên mốc ◆ bảng giải thích, tên chương có cụm tiếng Pháp) → `📚 VOCABULARY` (từ — nghĩa, từ `vocab.md`) → câu hỏi bình luận lấy từ cuối tập + câu mẫu tiếng Pháp → link đăng ký `https://www.youtube.com/@TheCozyFrench?sub_confirmation=1` → đúng 3 hashtag `#LearnFrench #FrenchPodcast #FrenchConversation`.
- **Tags** ≤ 500 ký tự: bộ cố định (the cozy french, french podcast, learn french, french conversation, slow french, french listening practice, french with subtitles, french podcast with subtitles, french A2, french B1, intermediate french, comprehensible input french, podcast français, français facile, apprendre le français) + 5–7 tag theo chủ đề/cụm từ của tập.
- Kiểm độ dài (tiêu đề ≤ 100, mô tả ≤ 5000, tags ≤ 500) trước khi gửi.

## 6. Báo người dùng

Ngắn gọn, tiếng Việt: đường dẫn MP4 (link markdown), thời lượng, link `youtube-seo.md` + tiêu đề đề xuất, nhắc tải 2 file `.srt` lên YouTube Studio. **Không tự commit/push**: hỏi trước; khi commit thì không đưa `renders/` (đã gitignore) và hỏi có đưa `assets/voice.mp3` lên không (file lớn).

## Ghi chú

- Sửa hình nhân vật/bối cảnh: chỉ sửa `demo-animation-style.html` ở gốc repo (nguồn duy nhất), rồi build lại. Hiệu ứng chuyển động của bối cảnh trong video nằm ở `tools/build.mjs` (khối `scene ambience`), theo class: `.star .drop .glow .curtain .leaf .mote .bulbg .bird .snow .flame .ripple .flag .wave .boat .lav .firefly .clockhand`, id `#leaves #canopy #clouds #hills #hillsfar #poles #sunglow #beam`. Cử chỉ tay + gật đầu nằm ở khối GEST-RUNTIME, dáng đi + quay đầu + camera lia ở khối WALK-RUNTIME trong demo (build chép nguyên văn); lớp nền trôi của cảnh đi dạo khai báo bằng `data-roll="bề rộng ô,tốc độ"`. Phần riêng của từng chế độ (vị trí nhân vật, cử chỉ, uống cà phê / đi bộ, camera lia, góc thu nhỏ khi mở bảng) nằm ở `tools/staging.mjs` — mỗi chế độ một khối. Hoa văn vải (`<pattern>`) lấy từ `<defs>` ẩn đầu file demo.
- Công cụ của tập mới được chép từ `cozy-ep01/tools/` — sửa công cụ thì sửa ở `cozy-ep01` trước.
- Mọi chuyển động phải seek được: không `Math.random()` không seed, không `repeat:-1`.
