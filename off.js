/* 게임앱 인터넷 없이 하기 (사장님 12-02 「우리 앱도 인터넷 없이 돌릴 수 없어?」→「나로 해」) — 게임앱 독립 사이트(puzzle_pub)에만 · mk_puzzle.py 가 머리에 넣는다
 *  · sw.js(서비스 워커)가 화면 파일을 담아 두고, 인터넷이 없으면 이 파일이 허브 대신 기기에서 답한다 (event.js post → PZOFF.post) — 화면 코드는 그대로 쓴다
 *  · 스도쿠 = 진짜: 문제 은행 off_sd.json(허브 sd_bank.js 와 같은 4,000문제) · 판 고르기·정답·찬스는 허브 sdPuz 와 같은 셈(번호 501번부터)
 *    다 푼 기록은 기기에 쌓았다가 연결되면 허브 /npg/sdk/off 로 → 허브가 그날 그 단계 판인지·정답·시간을 확인한 뒤 순위에 넣는다 (사장님 12-02 「순위에 넣어 줘」)
 *    인터넷이 끊길 때 풀던 온라인 판은 그 번호 그대로 이어서 푼다(같은 판이 두 번 기록되면 허브가 먼저 끝낸 것 하나만)
 *  · 한글 빙고·국내 보물상자·세계 보물상자·머니퍼즐 = 연습 판 — 인터넷이 없을 때만 · 순위·승급·만렙에 들어가지 않는다(정답이 기기에 있으므로)
 *    자료 = 허브 /npg/off/pack (이미 푼 것 + 처음 몇 개 · 빙고는 지난 날 「오늘의 문제」) — 온라인 순위 게임의 정답이 새지 않게 아직 안 푼 문제는 주지 않는다
 *    받기 = 와이파이(셀룰러가 아님)일 때 하루 한 번 저절로 · ☰ 메뉴 「연습 판 자료 받기」 단추로도
 *  · 글은 8개 언어(ko·en·ja·zhs·zht·es·fr·de)
 */
(function(){
"use strict";
if(window.PZOFF) return;
var C=window.PZOFFC||{}, PZB=window.PZB||"";
var PKC="pz-pk", OC="pz-off", PK_URL=PZB+"__off/pack.json";   // pz-pk = 연습 판 그림(받을 때마다 안 쓰는 것은 지움 · 서비스 워커가 오래된 것을 정리하는 pz-rt 와 따로) · pz-off = 연습 판 글
function H(){ return window.HUB||"https://brief-live-hub.emhwang3.workers.dev"; }
var LGS=["ko","en","ja","zhs","zht","es","fr","de","pt","it","id","vi","th","ms","ar","mn","tr","ne","ru"];   // 12-06 새 언어
function lg(){ return LGS.indexOf(window.LANG)>=0?window.LANG:"en"; }
function L(o){ return o[lg()]||o.en; }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function lj(k,v){ try{ if(v===undefined){ var s=localStorage.getItem(k); return s?JSON.parse(s):null; } if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,JSON.stringify(v)); }catch(e){ return null; } }
function sess(){ try{ return localStorage.getItem("mpv_pg_sess")||localStorage.getItem("mpv_pz_guest")||""; }catch(e){ return ""; } }   // 12-06 로그인 없으면 손님 표(event.js 손님 모드)
function kday(ms){ return new Date(ms+9*3600000).toISOString().slice(0,10); }
function kmid(ms){ return Date.parse(kday(ms)+"T00:00:00Z")-9*3600000+86400000; }   // 다음 한국 자정
function evk(){ try{ return window.EVK?window.EVK():null; }catch(e){ return null; } }
// ── 글 (8개 언어)
var TX={
 bar:{ko:"인터넷 없이 하는 중 — 연결되면 이어서 기록됩니다",en:"Playing offline — your records will be saved once you’re back online",ja:"インターネットなしでプレイ中 — 接続すると続けて記録されます",zhs:"正在离线游戏 — 联网后会接着记录",zht:"正在離線遊戲 — 連網後會接著記錄",es:"Jugando sin conexión: tus resultados se guardarán cuando vuelvas a conectarte",fr:"Jeu hors ligne — tes résultats seront enregistrés dès le retour de la connexion",de:"Offline-Spiel — deine Ergebnisse werden gespeichert, sobald du wieder online bist",pt:"Jogando offline — seus registros serão salvos quando você voltar a ficar online",it:"Giochi offline — i tuoi risultati saranno salvati quando tornerai online",id:"Bermain offline — catatanmu akan disimpan setelah kamu kembali online",vi:"Đang chơi ngoại tuyến — kết quả của bạn sẽ được lưu khi có mạng lại",th:"กำลังเล่นออฟไลน์ — บันทึกของคุณจะถูกเก็บเมื่อกลับมาออนไลน์",ms:"Bermain luar talian — rekod anda akan disimpan apabila anda kembali dalam talian",ar:"تلعب دون اتصال — ستُحفظ سجلاتك عند عودتك للاتصال",mn:"Интернетгүй тоглож байна — холбогдмогц таны бүртгэл хадгалагдана",tr:"Çevrimdışı oynuyorsun — tekrar bağlanınca kayıtların kaydedilir",ne:"अफलाइन खेल्दै हुनुहुन्छ — फेरि अनलाइन भएपछि तपाईंको रेकर्ड सुरक्षित हुनेछ",ru:"Игра офлайн — результаты сохранятся, когда появится интернет"},
 barP:{ko:"인터넷 없이 하는 중 — 연결되면 이어서 기록됩니다",en:"Playing offline — your records will be saved once you’re back online",ja:"インターネットなしでプレイ中 — 接続すると続けて記録されます",zhs:"正在离线游戏 — 联网后会接着记录",zht:"正在離線遊戲 — 連網後會接著記錄",es:"Jugando sin conexión: tus resultados se guardarán cuando vuelvas a conectarte",fr:"Jeu hors ligne — tes résultats seront enregistrés dès le retour de la connexion",de:"Offline-Spiel — deine Ergebnisse werden gespeichert, sobald du wieder online bist",pt:"Jogando offline — seus registros serão salvos quando você voltar a ficar online",it:"Giochi offline — i tuoi risultati saranno salvati quando tornerai online",id:"Bermain offline — catatanmu akan disimpan setelah kamu kembali online",vi:"Đang chơi ngoại tuyến — kết quả của bạn sẽ được lưu khi có mạng lại",th:"กำลังเล่นออฟไลน์ — บันทึกของคุณจะถูกเก็บเมื่อกลับมาออนไลน์",ms:"Bermain luar talian — rekod anda akan disimpan apabila anda kembali dalam talian",ar:"تلعب دون اتصال — ستُحفظ سجلاتك عند عودتك للاتصال",mn:"Интернетгүй тоглож байна — холбогдмогц таны бүртгэл хадгалагдана",tr:"Çevrimdışı oynuyorsun — tekrar bağlanınca kayıtların kaydedilir",ne:"अफलाइन खेल्दै हुनुहुन्छ — फेरि अनलाइन भएपछि तपाईंको रेकर्ड सुरक्षित हुनेछ",ru:"Игра офлайн — результаты сохранятся, когда появится интернет"},   // 12-02 사장님 「인터넷 없이 한 결과도 모두 인정」 — 옛 「연습 판 — 순위·승급에 안 들어감」 없앰
 sentP:{ko:"인터넷 없이 푼 기록을 보냈어요 — 진행·순위에 들어갔어요",en:"Your offline progress was sent and added to your progress and the ranking",ja:"インターネットなしで解いた記録を送りました — 進行・順位に反映されました",zhs:"离线记录已发送，已计入进度和排名",zht:"離線紀錄已傳送，已計入進度和排名",es:"Se envió tu progreso sin conexión y se añadió a tu avance y a la clasificación",fr:"Ta progression hors ligne a été envoyée et ajoutée à ta progression et au classement",de:"Dein Offline-Fortschritt wurde gesendet und in Fortschritt und Rangliste übernommen",pt:"Seu progresso offline foi enviado e adicionado ao seu progresso e ao ranking",it:"I tuoi progressi offline sono stati inviati e aggiunti ai tuoi progressi e alla classifica",id:"Progres offline-mu sudah dikirim dan ditambahkan ke progres dan peringkat",vi:"Tiến trình ngoại tuyến của bạn đã được gửi và thêm vào tiến trình và bảng xếp hạng",th:"ส่งความคืบหน้าที่เล่นออฟไลน์แล้ว และเพิ่มในความคืบหน้าและอันดับของคุณแล้ว",ms:"Kemajuan luar talian anda telah dihantar dan ditambah pada kemajuan dan kedudukan anda",ar:"تم إرسال تقدمك دون اتصال وإضافته إلى تقدمك والترتيب",mn:"Интернетгүй тоглосон явц илгээгдэж, таны явц болон эрэмбэд нэмэгдлээ",tr:"Çevrimdışı ilerlemen gönderildi ve ilerlemene ile sıralamaya eklendi",ne:"तपाईंको अफलाइन प्रगति पठाइयो र प्रगति तथा श्रेणीमा थपियो",ru:"Офлайн-прогресс отправлен и добавлен в прогресс и рейтинг"},
 back:{ko:"인터넷이 다시 연결됐어요",en:"You’re back online",ja:"インターネットに再接続しました",zhs:"已重新联网",zht:"已重新連網",es:"Vuelves a tener conexión",fr:"Connexion rétablie",de:"Wieder online",pt:"Você voltou a ficar online",it:"Sei di nuovo online",id:"Kamu kembali online",vi:"Bạn đã có mạng trở lại",th:"คุณกลับมาออนไลน์แล้ว",ms:"Anda kembali dalam talian",ar:"عاد الاتصال بالإنترنت",mn:"Интернет дахин холбогдлоо",tr:"Tekrar çevrimiçisin",ne:"तपाईं फेरि अनलाइन हुनुभयो",ru:"Интернет снова есть"},
 goOn:{ko:"온라인으로",en:"Go online",ja:"オンラインへ",zhs:"切换到在线",zht:"切換到線上",es:"Ir en línea",fr:"Passer en ligne",de:"Online gehen",pt:"Ficar online",it:"Vai online",id:"Online",vi:"Trực tuyến",th:"ออนไลน์",ms:"Dalam talian",ar:"المتصل",mn:"Онлайн болох",tr:"Çevrimiçi ol",ne:"अनलाइन जानुहोस्",ru:"Онлайн"},
 sent:{ko:"인터넷 없이 푼 스도쿠 기록 {n}개를 순위에 넣었어요",en:"{n} offline sudoku record(s) added to the ranking",ja:"インターネットなしで解いたナンプレの記録{n}件を順位に反映しました",zhs:"已将{n}条离线数独记录计入排名",zht:"已將{n}筆離線數獨紀錄計入排名",es:"Se añadieron {n} resultado(s) de sudoku sin conexión a la clasificación",fr:"{n} résultat(s) de sudoku hors ligne ajouté(s) au classement",de:"{n} Offline-Sudoku-Ergebnis(se) zur Rangliste hinzugefügt",pt:"{n} registro(s) de sudoku offline adicionado(s) ao ranking",it:"{n} risultato/i di sudoku offline aggiunto/i alla classifica",id:"{n} catatan sudoku offline ditambahkan ke peringkat",vi:"Đã thêm {n} kết quả sudoku ngoại tuyến vào bảng xếp hạng",th:"เพิ่มบันทึกซูโดกุออฟไลน์ {n} รายการในอันดับแล้ว",ms:"{n} rekod sudoku luar talian ditambah pada kedudukan",ar:"تمت إضافة {n} من سجلات سودوكو دون اتصال إلى الترتيب",mn:"Интернетгүй бодсон судокугийн {n} бүртгэл эрэмбэд нэмэгдлээ",tr:"{n} çevrimdışı sudoku kaydı sıralamaya eklendi",ne:"{n} अफलाइन सुडोकु रेकर्ड श्रेणीमा थपियो",ru:"Офлайн-результатов Судоку добавлено в рейтинг: {n}"},
 prac:{ko:"인터넷 없이 하는 중이에요. 푼 기록은 이 기기에 두었다가 연결되면 보내 진행·순위에 넣어요.",en:"You’re playing offline. Your results are kept on this device and added to your progress and the ranking once you’re back online.",ja:"インターネットなしでプレイ中です。記録はこの端末に保存し、接続したら送って進行・順位に反映します。",zhs:"正在离线游戏。记录保存在本设备上，联网后发送并计入进度和排名。",zht:"正在離線遊戲。紀錄保存在本裝置上，連網後傳送並計入進度和排名。",es:"Estás jugando sin conexión. Tus resultados se guardan en este dispositivo y se suman a tu progreso y a la clasificación al volver a conectarte.",fr:"Tu joues hors ligne. Tes résultats sont gardés sur cet appareil et ajoutés à ta progression et au classement au retour de la connexion.",de:"Du spielst offline. Deine Ergebnisse bleiben auf diesem Gerät und kommen in Fortschritt und Rangliste, sobald du wieder online bist.",pt:"Você está jogando offline. Seus resultados ficam neste aparelho e são adicionados ao seu progresso e ao ranking quando você voltar a ficar online.",it:"Stai giocando offline. I tuoi risultati restano su questo dispositivo e vengono aggiunti ai tuoi progressi e alla classifica quando torni online.",id:"Kamu sedang bermain offline. Hasilmu disimpan di perangkat ini dan ditambahkan ke progres dan peringkat setelah kamu kembali online.",vi:"Bạn đang chơi ngoại tuyến. Kết quả được lưu trên thiết bị này và thêm vào tiến trình và bảng xếp hạng khi bạn có mạng lại.",th:"คุณกำลังเล่นออฟไลน์ ผลของคุณจะเก็บไว้ในเครื่องนี้และเพิ่มในความคืบหน้าและอันดับเมื่อกลับมาออนไลน์",ms:"Anda bermain luar talian. Keputusan anda disimpan pada peranti ini dan ditambah pada kemajuan dan kedudukan apabila anda kembali dalam talian.",ar:"أنت تلعب دون اتصال. تُحفظ نتائجك على هذا الجهاز وتُضاف إلى تقدمك والترتيب عند عودتك للاتصال.",mn:"Та интернетгүй тоглож байна. Үр дүн энэ төхөөрөмжид хадгалагдаж, холбогдмогц таны явц болон эрэмбэд нэмэгдэнэ.",tr:"Çevrimdışı oynuyorsun. Sonuçların bu cihazda tutulur ve tekrar bağlanınca ilerlemene ve sıralamaya eklenir.",ne:"तपाईं अफलाइन खेल्दै हुनुहुन्छ। तपाईंको नतिजा यो डिभाइसमा राखिन्छ र फेरि अनलाइन भएपछि प्रगति तथा श्रेणीमा थपिन्छ।",ru:"Ты играешь офлайн. Результаты хранятся на этом устройстве и добавятся в прогресс и рейтинг, когда появится интернет."},
 pracT:{ko:"인터넷 없이",en:"Offline",ja:"オフライン",zhs:"离线",zht:"離線",es:"Sin conexión",fr:"Hors ligne",de:"Offline",pt:"Offline",it:"Offline",id:"Offline",vi:"Ngoại tuyến",th:"ออฟไลน์",ms:"Luar talian",ar:"دون اتصال",mn:"Интернетгүй",tr:"Çevrimdışı",ne:"अफलाइन",ru:"Офлайн"},
 sdo:{ko:"인터넷 없이 푸는 판이에요. 다 풀면 기록을 이 기기에 두었다가 연결되면 보내 순위에 넣어요.",en:"You’re solving offline. When you finish, the record is kept on this device and added to the ranking once you’re back online.",ja:"インターネットなしで解いています。解き終えると記録をこの端末に保存し、接続したら送って順位に反映します。",zhs:"正在离线解题。完成后记录会保存在本设备上，联网后发送并计入排名。",zht:"正在離線解題。完成後紀錄會保存在本裝置上，連網後傳送並計入排名。",es:"Estás resolviendo sin conexión. Al terminar, el resultado se guarda en este dispositivo y se añade a la clasificación al volver a conectarte.",fr:"Tu résous hors ligne. À la fin, le résultat est gardé sur cet appareil et ajouté au classement au retour de la connexion.",de:"Du löst offline. Nach dem Lösen bleibt das Ergebnis auf diesem Gerät und kommt in die Rangliste, sobald du wieder online bist.",pt:"Você está resolvendo offline. Ao terminar, o registro fica neste aparelho e é adicionado ao ranking quando você voltar a ficar online.",it:"Stai risolvendo offline. Quando finisci, il risultato resta su questo dispositivo e viene aggiunto alla classifica quando torni online.",id:"Kamu sedang bermain offline. Setelah selesai, catatan disimpan di perangkat ini dan ditambahkan ke peringkat setelah kamu kembali online.",vi:"Bạn đang giải ngoại tuyến. Khi xong, kết quả được lưu trên thiết bị này và thêm vào bảng xếp hạng khi bạn có mạng lại.",th:"คุณกำลังแก้ปริศนาแบบออฟไลน์ เมื่อเสร็จ บันทึกจะเก็บไว้ในเครื่องนี้และเพิ่มในอันดับเมื่อกลับมาออนไลน์",ms:"Anda menyelesaikan secara luar talian. Apabila selesai, rekod disimpan pada peranti ini dan ditambah pada kedudukan apabila anda kembali dalam talian.",ar:"أنت تحل دون اتصال. عند الانتهاء يُحفظ السجل على هذا الجهاز ويُضاف إلى الترتيب عند عودتك للاتصال.",mn:"Та интернетгүй бодож байна. Дуусгасны дараа бүртгэл энэ төхөөрөмжид хадгалагдаж, холбогдмогц эрэмбэд нэмэгдэнэ.",tr:"Çevrimdışı çözüyorsun. Bitirince kayıt bu cihazda tutulur ve tekrar bağlanınca sıralamaya eklenir.",ne:"तपाईं अफलाइन हल गर्दै हुनुहुन्छ। सकेपछि रेकर्ड यो डिभाइसमा राखिन्छ र फेरि अनलाइन भएपछि श्रेणीमा थपिन्छ।",ru:"Ты решаешь офлайн. Результат хранится на этом устройстве и добавится в рейтинг, когда появится интернет."},
 rk:{ko:"순위",en:"Ranking",ja:"順位",zhs:"排名",zht:"排名",es:"Clasificación",fr:"Classement",de:"Rangliste",pt:"Ranking",it:"Classifica",id:"Peringkat",vi:"Xếp hạng",th:"อันดับ",ms:"Kedudukan",ar:"الترتيب",mn:"Чансаа",tr:"Sıralama",ne:"र‍्याङ्किङ",ru:"Рейтинг"},
 rkS:{ko:"순위는 인터넷이 연결되면 보여요.",en:"The ranking appears when you’re back online.",ja:"順位はインターネットに接続すると表示されます。",zhs:"联网后显示排名。",zht:"連網後顯示排名。",es:"La clasificación aparece al volver a conectarte.",fr:"Le classement s’affiche au retour de la connexion.",de:"Die Rangliste erscheint, sobald du wieder online bist.",pt:"O ranking aparece quando você voltar a ficar online.",it:"La classifica appare quando torni online.",id:"Peringkat muncul setelah kamu kembali online.",vi:"Bảng xếp hạng sẽ hiện khi bạn có mạng lại.",th:"อันดับจะแสดงเมื่อกลับมาออนไลน์",ms:"Kedudukan muncul apabila anda kembali dalam talian.",ar:"يظهر الترتيب عند عودتك للاتصال.",mn:"Эрэмбэ интернет холбогдмогц харагдана.",tr:"Sıralama tekrar çevrimiçi olunca görünür.",ne:"श्रेणी फेरि अनलाइन भएपछि देखिन्छ।",ru:"Рейтинг появится, когда появится интернет."},
 rkP:{ko:"순위는 인터넷이 연결되면 보여요. 인터넷 없이 한 기록도 그때 들어가요.",en:"The ranking appears when you’re back online — offline results are added then too.",ja:"順位はインターネットに接続すると表示されます。インターネットなしの記録もそのとき反映されます。",zhs:"联网后显示排名，离线记录也会在那时计入。",zht:"連網後顯示排名，離線紀錄也會在那時計入。",es:"La clasificación aparece al volver a conectarte; tus resultados sin conexión también se suman entonces.",fr:"Le classement s’affiche au retour de la connexion — tes résultats hors ligne y sont ajoutés à ce moment-là.",de:"Die Rangliste erscheint, sobald du wieder online bist — Offline-Ergebnisse werden dann auch übernommen.",pt:"O ranking aparece quando você voltar a ficar online — os resultados offline também são adicionados então.",it:"La classifica appare quando torni online — anche i risultati offline vengono aggiunti allora.",id:"Peringkat muncul setelah kamu kembali online — hasil offline juga ditambahkan saat itu.",vi:"Bảng xếp hạng sẽ hiện khi bạn có mạng lại — kết quả ngoại tuyến cũng được thêm vào lúc đó.",th:"อันดับจะแสดงเมื่อกลับมาออนไลน์ และผลที่เล่นออฟไลน์จะถูกเพิ่มในตอนนั้นด้วย",ms:"Kedudukan muncul apabila anda kembali dalam talian — keputusan luar talian juga ditambah ketika itu.",ar:"يظهر الترتيب عند عودتك للاتصال — وتُضاف النتائج دون اتصال حينها أيضًا.",mn:"Эрэмбэ интернет холбогдмогц харагдана — интернетгүй үеийн үр дүн ч тэр үед нэмэгдэнэ.",tr:"Sıralama tekrar çevrimiçi olunca görünür — çevrimdışı sonuçlar da o zaman eklenir.",ne:"श्रेणी फेरि अनलाइन भएपछि देखिन्छ — अफलाइन नतिजा पनि त्यतिबेला थपिन्छ।",ru:"Рейтинг появится, когда появится интернет — офлайн-результаты тоже добавятся тогда."},
 mT:{ko:"인터넷 없이 하기",en:"Play offline",ja:"インターネットなしで遊ぶ",zhs:"离线游戏",zht:"離線遊戲",es:"Jugar sin conexión",fr:"Jouer hors ligne",de:"Offline spielen",pt:"Jogar offline",it:"Gioca offline",id:"Main offline",vi:"Chơi ngoại tuyến",th:"เล่นออฟไลน์",ms:"Main luar talian",ar:"العب دون اتصال",mn:"Интернетгүй тоглох",tr:"Çevrimdışı oyna",ne:"अफलाइन खेल्नुहोस्",ru:"Играть офлайн"},
 mSd:{ko:"스도쿠 — 문제 4,000개가 이 기기에 있어요. 인터넷 없이 풀고, 연결되면 기록을 보내 순위에 넣어요.",en:"Sudoku — 4,000 puzzles are on this device. Solve offline; records are added to the ranking when you’re back online.",ja:"ナンプレ — 4,000問がこの端末にあります。インターネットなしで解き、接続したら記録を送って順位に反映します。",zhs:"数独 — 本设备内有4,000道题。可离线解题，联网后发送记录并计入排名。",zht:"數獨 — 本裝置內有4,000道題。可離線解題，連網後傳送紀錄並計入排名。",es:"Sudoku: hay 4.000 sudokus en este dispositivo. Resuélvelos sin conexión; los resultados se añaden a la clasificación al volver a conectarte.",fr:"Sudoku — 4 000 grilles sont sur cet appareil. Joue hors ligne ; les résultats sont ajoutés au classement au retour de la connexion.",de:"Sudoku — 4.000 Rätsel sind auf diesem Gerät. Offline lösen; die Ergebnisse kommen in die Rangliste, sobald du wieder online bist.",pt:"Sudoku — há 4.000 quebra-cabeças neste aparelho. Resolva offline; os registros são adicionados ao ranking quando você voltar a ficar online.",it:"Sudoku — 4.000 puzzle sono su questo dispositivo. Risolvi offline; i risultati vengono aggiunti alla classifica quando torni online.",id:"Sudoku — ada 4.000 teka-teki di perangkat ini. Selesaikan secara offline; catatan ditambahkan ke peringkat setelah kamu kembali online.",vi:"Sudoku — có 4.000 câu đố trên thiết bị này. Giải ngoại tuyến; kết quả được thêm vào bảng xếp hạng khi bạn có mạng lại.",th:"ซูโดกุ — มี 4,000 ปริศนาในเครื่องนี้ แก้แบบออฟไลน์ได้ บันทึกจะถูกเพิ่มในอันดับเมื่อกลับมาออนไลน์",ms:"Sudoku — terdapat 4,000 teka-teki pada peranti ini. Selesaikan secara luar talian; rekod ditambah pada kedudukan apabila anda kembali dalam talian.",ar:"سودوكو — يوجد 4,000 لغز على هذا الجهاز. حلّها دون اتصال؛ وتُضاف السجلات إلى الترتيب عند عودتك للاتصال.",mn:"Судоку — 4,000 бодлого энэ төхөөрөмжид байна. Интернетгүй бодоорой; холбогдмогц бүртгэл эрэмбэд нэмэгдэнэ.",tr:"Sudoku — bu cihazda 4.000 bulmaca var. Çevrimdışı çöz; tekrar bağlanınca kayıtlar sıralamaya eklenir.",ne:"सुडोकु — यो डिभाइसमा 4,000 पजल छन्। अफलाइन हल गर्नुहोस्; फेरि अनलाइन भएपछि रेकर्ड श्रेणीमा थपिन्छ।",ru:"Судоку — 4 000 головоломок уже на этом устройстве. Решай без интернета; результаты попадут в рейтинг, когда ты снова будешь онлайн."},
 mPr:{ko:"인터넷 없이 하기 자료(한국 보물상자·세계 보물상자·머니퍼즐)",en:"Offline data (Korea Treasure Box, World Treasure Box, Money Puzzle)",ja:"オフライン用データ（韓国の宝箱・世界の宝箱・マネーパズル）",zhs:"离线资料（韩国宝箱·世界宝箱·金钱谜题）",zht:"離線資料（韓國寶箱·世界寶箱·金錢謎題）",es:"Datos sin conexión (Cofre del tesoro de Corea, Cofre del tesoro del mundo, Rompecabezas del Dinero)",fr:"Données hors ligne (Coffre au trésor de Corée, Coffre au trésor du monde, Casse-tête de l’Argent)",de:"Offline-Daten (Korea-Schatztruhe, Welt-Schatztruhe, Geldrätsel)",pt:"Dados offline (Baú do Tesouro da Coreia, Baú do Tesouro do Mundo, Quebra-Cabeça do Dinheiro)",it:"Dati offline (Scrigno del Tesoro della Corea, Scrigno del Tesoro del Mondo, Rompicapo del Denaro)",id:"Data offline (Peti Harta Karun Korea, Peti Harta Karun Dunia, Teka-Teki Uang)",vi:"Dữ liệu ngoại tuyến (Rương Báu Hàn Quốc, Rương Báu Thế Giới, Câu Đố Tiền Tệ)",th:"ข้อมูลออฟไลน์ (หีบสมบัติเกาหลี, หีบสมบัติโลก, ปริศนาธนบัตร)",ms:"Data luar talian (Peti Harta Karun Korea, Peti Harta Karun Dunia, Teka-Teki Wang)",ar:"بيانات دون اتصال (صندوق كنز كوريا، صندوق كنز العالم، لغز المال)",mn:"Интернетгүй тоглох өгөгдөл (Солонгосын Эрдэнэсийн Авдар, Дэлхийн Эрдэнэсийн Авдар, Мөнгөний Пазл)",tr:"Çevrimdışı veriler (Kore Hazine Sandığı, Dünya Hazine Sandığı, Para Bulmacası)",ne:"अफलाइन डेटा (कोरिया खजाना बाकस, विश्व खजाना बाकस, मुद्रा पजल)",ru:"Офлайн-данные (Сундук сокровищ Кореи, Сундук сокровищ мира, Денежный пазл)"},
 mNo:{ko:"아직 안 받았어요",en:"Not downloaded yet",ja:"まだダウンロードしていません",zhs:"尚未下载",zht:"尚未下載",es:"Aún no descargados",fr:"Pas encore téléchargées",de:"Noch nicht heruntergeladen",pt:"Ainda não baixado",it:"Non ancora scaricati",id:"Belum diunduh",vi:"Chưa tải",th:"ยังไม่ได้ดาวน์โหลด",ms:"Belum dimuat turun",ar:"لم يتم التنزيل بعد",mn:"Одоохондоо татаагүй",tr:"Henüz indirilmedi",ne:"अझै डाउनलोड भएको छैन",ru:"Ещё не скачано"},
 mAt:{ko:"{d} 받음",en:"Downloaded {d}",ja:"{d} ダウンロード済み",zhs:"{d} 已下载",zht:"{d} 已下載",es:"Descargados el {d}",fr:"Téléchargées le {d}",de:"Heruntergeladen am {d}",pt:"Baixado em {d}",it:"Scaricati il {d}",id:"Diunduh {d}",vi:"Đã tải {d}",th:"ดาวน์โหลดเมื่อ {d}",ms:"Dimuat turun {d}",ar:"تم التنزيل {d}",mn:"{d} татсан",tr:"{d} tarihinde indirildi",ne:"{d} मा डाउनलोड गरियो",ru:"Скачано {d}"},
 mS2:{ko:"스도쿠·한국 보물상자·세계 보물상자·머니퍼즐은 인터넷 없이도 할 수 있습니다.\n최신 문제를 오프라인으로 푸시려면 「자료 받기」(다시 받기)를 눌러 주세요.",en:"Sudoku, Korea Treasure Box, World Treasure Box and Money Puzzle can be played offline.\nTo get the latest puzzles offline, tap “Download” (Download again).",ja:"ナンプレ・韓国の宝箱・世界の宝箱・マネーパズルはインターネットなしでも遊べます。\n最新の問題をオフラインで解くには「ダウンロード」（再ダウンロード）を押してください。",zhs:"数独、韩国宝箱、世界宝箱、金钱谜题无需联网也能玩。\n要离线玩最新题目，请点“下载”（重新下载）。",zht:"數獨、韓國寶箱、世界寶箱、金錢謎題不連網也能玩。\n要離線玩最新題目，請點「下載」（重新下載）。",es:"Sudoku, Cofre del tesoro de Corea, Cofre del tesoro del mundo y Rompecabezas del Dinero se pueden jugar sin conexión.\nPara tener los retos más recientes sin conexión, toca «Descargar» (Volver a descargar).",fr:"Sudoku, Coffre au trésor de Corée, Coffre au trésor du monde et Casse-tête de l’Argent se jouent hors ligne.\nPour avoir les derniers défis hors ligne, touchez « Télécharger » (Retélécharger).",de:"Sudoku, Korea-Schatztruhe, Welt-Schatztruhe und Geldrätsel funktionieren auch offline.\nFür die neuesten Rätsel offline tippe auf „Herunterladen“ (Erneut herunterladen).",pt:"Sudoku, Baú do Tesouro da Coreia, Baú do Tesouro do Mundo e Quebra-Cabeça do Dinheiro funcionam offline.\nPara ter os desafios mais recentes offline, toque em “Baixar” (Baixar de novo).",it:"Sudoku, Scrigno del Tesoro della Corea, Scrigno del Tesoro del Mondo e Rompicapo del Denaro si giocano anche offline.\nPer avere le sfide più recenti offline, tocca «Scarica» (Scarica di nuovo).",id:"Sudoku, Peti Harta Karun Korea, Peti Harta Karun Dunia, dan Teka-Teki Uang bisa dimainkan offline.\nUntuk soal terbaru secara offline, ketuk “Unduh” (Unduh lagi).",vi:"Sudoku, Rương Báu Hàn Quốc, Rương Báu Thế Giới và Câu Đố Tiền Tệ chơi được khi không có mạng.\nĐể chơi câu đố mới nhất ngoại tuyến, hãy nhấn “Tải” (Tải lại).",th:"ซูโดกุ หีบสมบัติเกาหลี หีบสมบัติโลก และปริศนาธนบัตร เล่นได้แม้ไม่มีอินเทอร์เน็ต\nหากต้องการเล่นโจทย์ล่าสุดแบบออฟไลน์ ให้แตะ “ดาวน์โหลด” (ดาวน์โหลดอีกครั้ง)",ms:"Sudoku, Peti Harta Karun Korea, Peti Harta Karun Dunia dan Teka-Teki Wang boleh dimainkan luar talian.\nUntuk soalan terkini secara luar talian, ketik “Muat turun” (Muat turun semula).",ar:"يمكن لعب سودوكو وصندوق كنز كوريا وصندوق كنز العالم ولغز المال دون اتصال.\nلحل أحدث الألغاز دون اتصال، اضغط «تنزيل» (تنزيل مجددًا).",mn:"Судоку, Солонгосын Эрдэнэсийн Авдар, Дэлхийн Эрдэнэсийн Авдар, Мөнгөний Пазлыг интернетгүй тоглож болно.\nШинэ бодлогыг интернетгүй бодохын тулд «Татах» (Дахин татах) дарна уу.",tr:"Sudoku, Kore Hazine Sandığı, Dünya Hazine Sandığı ve Para Bulmacası çevrimdışı oynanabilir.\nEn yeni bulmacaları çevrimdışı çözmek için “İndir”e (Tekrar indir) dokunun.",ne:"सुडोकु, कोरिया खजाना बाकस, विश्व खजाना बाकस र मुद्रा पजल इन्टरनेट बिना पनि खेल्न सकिन्छ।\nनयाँ प्रश्नहरू अफलाइन खेल्न “डाउनलोड” (फेरि डाउनलोड) थिच्नुहोस्।",ru:"Судоку, Сундук сокровищ Кореи, Сундук сокровищ мира и Денежный пазл работают без интернета.\nЧтобы решать новые задания офлайн, нажмите «Скачать» («Скачать снова»)."},
 mGet:{ko:"자료 받기",en:"Download offline data",ja:"オフライン用データをダウンロード",zhs:"下载离线资料",zht:"下載離線資料",es:"Descargar datos sin conexión",fr:"Télécharger les données hors ligne",de:"Offline-Daten herunterladen",pt:"Baixar dados offline",it:"Scarica dati offline",id:"Unduh data offline",vi:"Tải dữ liệu ngoại tuyến",th:"ดาวน์โหลดข้อมูลออฟไลน์",ms:"Muat turun data luar talian",ar:"تنزيل البيانات دون اتصال",mn:"Интернетгүй тоглох өгөгдөл татах",tr:"Çevrimdışı verileri indir",ne:"अफलाइन डेटा डाउनलोड गर्नुहोस्",ru:"Скачать данные для офлайн-игры"},
 mRe:{ko:"다시 받기",en:"Download again",ja:"再ダウンロード",zhs:"重新下载",zht:"重新下載",es:"Volver a descargar",fr:"Retélécharger",de:"Erneut herunterladen",pt:"Baixar de novo",it:"Scarica di nuovo",id:"Unduh lagi",vi:"Tải lại",th:"ดาวน์โหลดอีกครั้ง",ms:"Muat turun semula",ar:"تنزيل مجددًا",mn:"Дахин татах",tr:"Tekrar indir",ne:"फेरि डाउनलोड",ru:"Скачать снова"},
 mIng:{ko:"받는 중…",en:"Downloading…",ja:"ダウンロード中…",zhs:"正在下载…",zht:"正在下載…",es:"Descargando…",fr:"Téléchargement…",de:"Wird heruntergeladen…",pt:"Baixando…",it:"Download…",id:"Mengunduh…",vi:"Đang tải…",th:"กำลังดาวน์โหลด…",ms:"Memuat turun…",ar:"جارٍ التنزيل…",mn:"Татаж байна…",tr:"İndiriliyor…",ne:"डाउनलोड हुँदैछ…",ru:"Скачивание…"},
 mErr:{ko:"받지 못했어요. 인터넷 연결을 확인해 주세요.",en:"Couldn’t download. Please check your connection.",ja:"ダウンロードできませんでした。接続を確認してください。",zhs:"下载失败，请检查网络连接。",zht:"下載失敗，請檢查網路連線。",es:"No se pudo descargar. Revisa tu conexión.",fr:"Échec du téléchargement. Vérifie ta connexion.",de:"Download fehlgeschlagen. Bitte Verbindung prüfen.",pt:"Não foi possível baixar. Verifique sua conexão.",it:"Download non riuscito. Controlla la tua connessione.",id:"Gagal mengunduh. Periksa koneksimu.",vi:"Không tải được. Vui lòng kiểm tra kết nối của bạn.",th:"ดาวน์โหลดไม่สำเร็จ โปรดตรวจสอบการเชื่อมต่อ",ms:"Tidak dapat memuat turun. Sila semak sambungan anda.",ar:"تعذر التنزيل. يرجى التحقق من اتصالك.",mn:"Татаж чадсангүй. Интернэт холболтоо шалгана уу.",tr:"İndirilemedi. Bağlantını kontrol et.",ne:"डाउनलोड हुन सकेन। कृपया आफ्नो इन्टरनेट जडान जाँच गर्नुहोस्।",ru:"Не удалось скачать. Проверь подключение к интернету."},
 mAuto:{ko:"와이파이에 연결되어 있으면 하루 한 번 저절로 받아요(휴대폰 데이터로는 저절로 받지 않아요).",en:"On Wi-Fi it downloads automatically once a day (never automatically over mobile data).",ja:"Wi-Fi接続中は1日1回自動でダウンロードします（モバイルデータでは自動で行いません）。",zhs:"连接Wi-Fi时每天自动下载一次（使用移动数据时不会自动下载）。",zht:"連接Wi-Fi時每天自動下載一次（使用行動數據時不會自動下載）。",es:"Con Wi-Fi se descarga sola una vez al día (nunca automáticamente con datos móviles).",fr:"En Wi-Fi, le téléchargement se fait automatiquement une fois par jour (jamais automatiquement en données mobiles).",de:"Im WLAN wird einmal täglich automatisch heruntergeladen (nie automatisch über mobile Daten).",pt:"No Wi-Fi, baixa automaticamente uma vez por dia (nunca automaticamente com dados móveis).",it:"Con il Wi-Fi si scarica automaticamente una volta al giorno (mai in automatico con i dati mobili).",id:"Saat terhubung ke Wi-Fi, diunduh otomatis sekali sehari (tidak pernah otomatis lewat data seluler).",vi:"Khi có Wi-Fi, tự động tải một lần mỗi ngày (không bao giờ tự động tải bằng dữ liệu di động).",th:"เมื่อเชื่อมต่อ Wi-Fi จะดาวน์โหลดอัตโนมัติวันละครั้ง (ไม่ดาวน์โหลดอัตโนมัติผ่านเน็ตมือถือ)",ms:"Dengan Wi-Fi, ia dimuat turun secara automatik sekali sehari (tidak pernah secara automatik melalui data mudah alih).",ar:"عند الاتصال بشبكة Wi-Fi يتم التنزيل تلقائيًا مرة واحدة يوميًا (ولا يتم تلقائيًا عبر بيانات الجوال أبدًا).",mn:"Wi-Fi-д холбогдсон үед өдөрт нэг удаа автоматаар татна (мобайл дата ашиглан автоматаар хэзээ ч татахгүй).",tr:"Wi-Fi'de günde bir kez otomatik olarak iner (mobil veriyle asla otomatik inmez).",ne:"Wi-Fi मा जोडिएको बेला दिनमा एक पटक आफैं डाउनलोड हुन्छ (मोबाइल डाटामा कहिल्यै आफैं डाउनलोड हुँदैन)।",ru:"При подключении к Wi-Fi данные скачиваются автоматически раз в день (по мобильному интернету автоматически не скачиваются)."},
 mPrN:{ko:"지금 진행에서 앞으로 풀 문제(게임마다 다음 20~30문제)를 담아요. 인터넷 없이 푼 기록은 연결되면 진행·순위에 들어가요.",en:"Stores your next 20–30 puzzles in each game from where you are. Offline results count for your progress and the ranking once you’re back online.",ja:"今の進行から次に解く問題（ゲームごとに20〜30問）を保存します。インターネットなしの記録は接続すると進行・順位に反映されます。",zhs:"从当前进度起保存接下来要解的题（每个游戏20~30题）。离线记录联网后计入进度和排名。",zht:"從目前進度起保存接下來要解的題（每個遊戲20~30題）。離線紀錄連網後計入進度和排名。",es:"Guarda tus próximos 20–30 retos de cada juego desde donde vas. Los resultados sin conexión cuentan para tu progreso y la clasificación al volver a conectarte.",fr:"Enregistre tes 20 à 30 prochains défis de chaque jeu à partir de là où tu en es. Les résultats hors ligne comptent pour ta progression et le classement au retour de la connexion.",de:"Speichert ab deinem Stand die nächsten 20–30 Rätsel jedes Spiels. Offline-Ergebnisse zählen für Fortschritt und Rangliste, sobald du wieder online bist.",pt:"Guarda seus próximos 20–30 desafios de cada jogo a partir de onde você está. Resultados offline contam para seu progresso e o ranking quando você voltar a ficar online.",it:"Salva le tue prossime 20–30 sfide di ogni gioco da dove sei arrivato. I risultati offline contano per i tuoi progressi e la classifica quando torni online.",id:"Menyimpan 20–30 teka-teki berikutnya di setiap game dari posisimu sekarang. Hasil offline dihitung untuk progres dan peringkatmu saat kamu kembali online.",vi:"Lưu 20–30 câu đố tiếp theo của mỗi trò chơi từ chỗ bạn đang chơi. Kết quả chơi ngoại tuyến sẽ được tính vào tiến trình và bảng xếp hạng khi bạn có mạng lại.",th:"เก็บปริศนา 20–30 ข้อถัดไปของแต่ละเกมจากจุดที่คุณเล่นอยู่ ผลที่เล่นออฟไลน์จะนับในความคืบหน้าและอันดับเมื่อกลับมาออนไลน์",ms:"Menyimpan 20–30 teka-teki seterusnya dalam setiap permainan dari kedudukan anda. Keputusan luar talian dikira untuk kemajuan dan kedudukan anda apabila anda kembali dalam talian.",ar:"يحفظ الألغاز الـ 20–30 التالية في كل لعبة من حيث وصلت. تُحتسب النتائج دون اتصال في تقدمك والترتيب عند عودتك إلى الإنترنت.",mn:"Таны одоогийн явцаас эхлээд тоглоом бүрийн дараагийн 20–30 бодлогыг хадгална. Интернетгүй үеийн үр дүн холбогдсоны дараа таны явц болон жагсаалтад тооцогдоно.",tr:"Bulunduğun yerden itibaren her oyundaki sonraki 20–30 bulmacayı saklar. Çevrimdışı sonuçlar tekrar çevrimiçi olduğunda ilerlemene ve sıralamaya sayılır.",ne:"तपाईं जहाँ हुनुहुन्छ त्यहाँबाट हरेक खेलका अर्का 20–30 पजल भण्डारण गर्छ। अफलाइन नतिजा फेरि अनलाइन भएपछि तपाईंको प्रगति र श्रेणीमा गनिन्छ।",ru:"Сохраняет следующие 20–30 задач в каждой игре с того места, где ты остановился. Результаты, полученные офлайн, учтутся в прогрессе и рейтинге, когда появится интернет."},
 mSz:{ko:"이 기기에 담은 크기 약 {n} MB",en:"About {n} MB stored on this device",ja:"この端末に保存したサイズ 約{n} MB",zhs:"本设备已存约 {n} MB",zht:"本裝置已存約 {n} MB",es:"Unos {n} MB guardados en este dispositivo",fr:"Environ {n} Mo stockés sur cet appareil",de:"Etwa {n} MB auf diesem Gerät gespeichert",pt:"Cerca de {n} MB armazenados neste dispositivo",it:"Circa {n} MB salvati su questo dispositivo",id:"Sekitar {n} MB tersimpan di perangkat ini",vi:"Khoảng {n} MB được lưu trên thiết bị này",th:"เก็บอยู่ในอุปกรณ์นี้ประมาณ {n} MB",ms:"Kira-kira {n} MB disimpan pada peranti ini",ar:"حوالي {n} MB مخزنة على هذا الجهاز",mn:"Энэ төхөөрөмжид хадгалсан хэмжээ ойролцоогоор {n} MB",tr:"Bu cihazda yaklaşık {n} MB depolandı",ne:"यो उपकरणमा करिब {n} MB भण्डारण गरिएको छ",ru:"Занято на устройстве: около {n} МБ"},
 mQ:{ko:"보낼 스도쿠 기록 {n}개",en:"{n} sudoku record(s) waiting to be sent",ja:"送信待ちのナンプレ記録 {n}件",zhs:"待发送的数独记录 {n}条",zht:"待傳送的數獨紀錄 {n}筆",es:"{n} resultado(s) de sudoku pendientes de enviar",fr:"{n} résultat(s) de sudoku en attente d’envoi",de:"{n} Sudoku-Ergebnis(se) warten auf das Senden",pt:"{n} resultado(s) de sudoku aguardando envio",it:"{n} risultato/i di sudoku in attesa di invio",id:"{n} rekaman sudoku menunggu dikirim",vi:"{n} kết quả sudoku đang chờ gửi",th:"มีผลซูโดกุ {n} รายการรอส่ง",ms:"{n} rekod sudoku menunggu untuk dihantar",ar:"{n} نتيجة سودوكو بانتظار الإرسال",mn:"Илгээхийг хүлээж буй судоку үр дүн: {n}",tr:"Gönderilmeyi bekleyen {n} sudoku kaydı",ne:"पठाउन बाँकी {n} सुडोकु रेकर्ड",ru:"Результатов судоку, ожидающих отправки: {n}"},
 mCnt:{ko:"한국 보물상자 {th}곳 · 세계 보물상자 {wt}곳 · 머니퍼즐 {mp}장",en:"Korea Treasure Box {th} · World Treasure Box {wt} · Money Puzzle {mp}",ja:"韓国の宝箱{th}か所・世界の宝箱{wt}か所・マネーパズル{mp}枚",zhs:"韩国宝箱{th}处·世界宝箱{wt}处·金钱谜题{mp}张",zht:"韓國寶箱{th}處·世界寶箱{wt}處·金錢謎題{mp}張",es:"Cofre de Corea {th} · Cofre del mundo {wt} · Rompecabezas del Dinero {mp}",fr:"Coffre de Corée {th} · Coffre du monde {wt} · Casse-tête de l’Argent {mp}",de:"Korea-Schatztruhe {th} · Welt-Schatztruhe {wt} · Geldrätsel {mp}",pt:"Baú do Tesouro da Coreia {th} · Baú do Tesouro do Mundo {wt} · Quebra-Cabeça do Dinheiro {mp}",it:"Scrigno del Tesoro della Corea {th} · Scrigno del Tesoro del Mondo {wt} · Rompicapo del Denaro {mp}",id:"Peti Harta Karun Korea {th} · Peti Harta Karun Dunia {wt} · Teka-Teki Uang {mp}",vi:"Rương Báu Hàn Quốc {th} · Rương Báu Thế Giới {wt} · Câu Đố Tiền Tệ {mp}",th:"หีบสมบัติเกาหลี {th} · หีบสมบัติโลก {wt} · ปริศนาธนบัตร {mp}",ms:"Peti Harta Karun Korea {th} · Peti Harta Karun Dunia {wt} · Teka-Teki Wang {mp}",ar:"صندوق كنز كوريا {th} · صندوق كنز العالم {wt} · لغز المال {mp}",mn:"Солонгосын Эрдэнэсийн Авдар {th} · Дэлхийн Эрдэнэсийн Авдар {wt} · Мөнгөний Пазл {mp}",tr:"Kore Hazine Sandığı {th} · Dünya Hazine Sandığı {wt} · Para Bulmacası {mp}",ne:"कोरिया खजाना बाकस {th} · विश्व खजाना बाकस {wt} · मुद्रा पजल {mp}",ru:"Сундук сокровищ Кореи {th} · Сундук сокровищ мира {wt} · Денежный пазл {mp}"}
};
// ── 인터넷 상태
var OFF=0, PEND=0, PROBE=0;   // OFF = 허브에 못 닿음(끊김) · PEND = 다시 연결됐지만 지금 판을 마치는 중
function on(){ return !!OFF||navigator.onLine===false; }
function busy(){ var K=evk(); if(K&&K.mode&&K.mode()) return true; var s=sdSt(); for(var l in s.p){ var pd=s.p[l]; if(pd&&pd.st&&!pd.done&&pd.rs) return true; } var p=lj("pz_off_kb")||{}, q=lj("pz_off_nb")||{}; return !!(p.g&&!p.g.over&&Date.now()<p.g.end+2500)||!!(q.g&&!q.g.over&&Date.now()<q.g.end+1500); }   // 지도·지구본 화면 · 시계가 가는 스도쿠 · 2분 빙고(숫자 빙고 포함) — 판이 끝날 때까지 온라인으로 안 바꿈
function reload(){ var K=evk(); if(K&&document.getElementById("evBox")&&!(K.mode&&K.mode())) try{ K.load(); }catch(e){} }
function goOff(){ if(OFF&&!PEND) return; var was=OFF; OFF=1; PEND=0; if(!was){ adopt(); bar(); reload(); } else bar(); probe(); }
function fail(p,e){ if(!(e instanceof TypeError)&&navigator.onLine!==false) return; goOff(); }   // fetch 자체가 실패(연결 없음)일 때만 — 허브가 답한 오류는 아님
function probe(ms){ clearTimeout(PROBE); if(!on()&&!PEND) return; PROBE=setTimeout(function(){ if(navigator.onLine===false){ probe(); return; }
  fetch(H()+"/npg/event",{cache:"no-store"}).then(function(r){ if(r&&r.ok) back(); else probe(); },function(){ probe(); }); },ms||(OFF?15000:1000)); }   // ms = 기기가 「연결됨」을 알린 때는 바로(1초) 허브에 닿는지 봄
function back(){ if(busy()){ PEND=1; bar(); clearTimeout(PROBE); PROBE=setTimeout(back,4000); return; } switchOn(); }   // 지금 판(스도쿠 시계·빙고 2분·지도 문제)을 마칠 때까지 기다림 — 「온라인으로」 단추로 바로도
function switchOn(){ clearTimeout(PROBE); OFF=0; PEND=0; bar(); var K=evk(); if(K&&K.mode&&K.mode()) try{ K.modeEnd(); }catch(e){}
  Promise.all([sync(),syncProg()]).then(function(a){ var n=a[0], np=a[1], K2=evk(); if(K2&&document.getElementById("evBox")) reload(); else if(K2) try{ K2.open(); }catch(e){}   // 기록(스도쿠·보물상자·세계 보물상자·머니퍼즐)을 먼저 보낸 뒤 진행·순위를 새로 받음
    if(K2&&K2.toast&&(n||np)) setTimeout(function(){ K2.toast(n?L(TX.sent).replace("{n}",n):L(TX.sentP),"#1d7a35"); },600); });
  statSync(); setTimeout(function(){ autoPack(1); },4000); }   // 다시 연결되면 허브 진행에서 자료를 새로(와이파이면 그림도)
// ── 12-02 사장님 「실행해」 인터넷 없이 연 방문·판 수 세기 — 기기에 모았다가 연결되면 허브 /hc?s=puzzle&off=1 로 (온라인 방문과 따로 셈 · 통계에만, 순위·승급엔 안 넣음)
//   방문 = index.html 방문 신호가 인터넷 없어 못 간 것(세션마다 한 번 · 사장님 기기 mp_owner 는 원래대로 안 셈) {한국 날짜·방문 id(vid)·기기 종류(pf)}
//   판 = 빙고·스도쿠는 시작한 판, 보물상자·세계 보물상자·머니퍼즐은 끝낸 문제(맞힘·건너뜀) — 날짜·게임별
//   보내기 = 묶음 번호(id)를 붙여 같은 묶음을 두 번 세지 않게(허브 ob:) · 허브가 받을 때까지 묶음을 그대로 둠
function stGet(){ var s=lj("pz_off_st")||{}; s.b=s.b||{v:{},c:{}}; s.b.v=s.b.v||{}; s.b.c=s.b.c||{}; return s; }
function visit(v,pf){ var s=stGet(), k=kday(Date.now())+"|"+String(v||"").replace(/[^a-z0-9]/gi,"").slice(0,32)+"|"+(pf||""); if(Object.keys(s.b.v).length>=300&&!s.b.v[k]) return; s.b.v[k]=(s.b.v[k]||0)+1; lj("pz_off_st",s); }
function cnt(g){ var s=stGet(), d=kday(Date.now()); s.b.c[d]=s.b.c[d]||{}; s.b.c[d][g]=(s.b.c[d][g]||0)+1; var ds=Object.keys(s.b.c).sort(); while(ds.length>10) delete s.b.c[ds.shift()]; lj("pz_off_st",s); }
var STS=null;
function statSync(){ if(STS||on()) return STS||Promise.resolve(0); var s=stGet();
  if(!s.p){ if(!Object.keys(s.b.v).length&&!Object.keys(s.b.c).length) return Promise.resolve(0);
    s.p={id:kday(Date.now())+"-"+Math.random().toString(36).slice(2,10),v:Object.keys(s.b.v).map(function(k){ var a=k.split("|"); return {d:a[0],v:a[1],p:a[2],n:s.b.v[k]}; }),c:s.b.c}; s.b={v:{},c:{}}; lj("pz_off_st",s); }
  var vid=""; try{ vid=localStorage.getItem("navi_vid")||""; }catch(e){}
  STS=fetch(H()+"/hc?s=puzzle&n=1&off=1&vid="+encodeURIComponent(vid),{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify(s.p),cache:"no-store"}).then(function(r){ return r.json(); })   // text/plain = 미리 묻기(CORS) 없는 단순 요청
    .then(function(j){ var s2=stGet(); if(j&&(j.ok||j.err==="big"||j.err==="bad")){ s2.p=null; lj("pz_off_st",s2); } return j&&j.ok?1:0; })   // 비정상 묶음(너무 많음·형식)은 버림 · 연결이 끊기면 그대로 두었다가 다음에
    .catch(function(){ return 0; }).then(function(n){ STS=null; return n; });
  return STS; }
window.addEventListener("offline",function(){ goOff(); });
window.addEventListener("online",function(){ if(OFF) probe(1000); else bar(); });
// ── 아래 띠 (화면 맨 아래 가운데 · 등급 마크·게임 단추를 가리지 않게)
var css=document.createElement("style");
css.textContent="#pzOff{position:fixed;left:50%;bottom:calc(8px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483005;width:max-content;max-width:calc(100vw - 20px);box-sizing:border-box;background:rgba(32,36,44,.93);color:#fff;font:700 12.5px/1.35 var(--pzf,'Segoe UI','Malgun Gothic',system-ui,sans-serif);padding:7px 14px;border-radius:16px;box-shadow:0 2px 10px rgba(0,0,0,.25);display:flex;align-items:center;gap:8px;text-align:center}"
 +"#pzOff i{font-style:normal;flex:none}#pzOff button{flex:none;border:0;background:#EEEBE6;color:#3F51B5;border-radius:999px;padding:4px 12px;font:800 12.5px/1.3 inherit;cursor:pointer}#pzOff.p{background:rgba(63,81,181,.95)}#pzOff.p button{background:#fff;color:#3F51B5}#pzOff.b{background:rgba(29,122,53,.95)}"
 +"html.pzo #evBox .ein{padding-bottom:56px}#evBox .pzpc{border:2px dashed #C9CFE8;background:#fff;color:#3F51B5;font-size:13px;line-height:1.5;font-weight:700}#evBox .pzpc.s{border-color:#C9CFE8;background:#F3F4FA;color:#3F51B5}"
 +".pzpt{display:inline-block;background:#EEEBE6;color:#3F51B5;border-radius:999px;padding:2px 10px;font-size:12px;font-weight:800;margin-bottom:4px}#evBox[data-pzp] [data-ev=share]{display:none}"
 +"#evMenu .pzm{margin-top:16px;font-size:13px;line-height:1.5;color:#000}#evMenu .pzm .pzml{margin-top:6px}#evMenu .pzm .pzmb{display:block;width:100%;margin-top:8px;border:1.5px solid #E2DDD5;background:#fff;color:#3F51B5;border-radius:12px;padding:9px;font-weight:900;font-size:14px;cursor:pointer;font-family:inherit}#evMenu .pzm .pzmb:disabled{opacity:.5}#evMenu .pzm small{display:block;color:#000;font-size:12px;margin-top:4px}";
document.head.appendChild(css);
var CURP=0;   // 지금 탭이 연습 판인지 (띠 글)
function bar(){ var b=document.getElementById("pzOff"), show=on()||PEND; document.documentElement.classList.toggle("pzo",!!show);
  if(!show){ if(b) b.remove(); return; }
  if(!b){ b=document.createElement("div"); b.id="pzOff"; b.setAttribute("role","status"); (document.body||document.documentElement).appendChild(b); }
  if(PEND){ b.className="b"; b.innerHTML='<span>'+esc(L(TX.back))+'</span><button type="button">'+esc(L(TX.goOn))+'</button>'; b.querySelector("button").onclick=switchOn; return; }
  b.className=""; b.innerHTML='<i aria-hidden="true"><img src="img/pz/offline.webp?v=1203" width="20" height="20" alt="" draggable="false" style="display:block;width:1.35em;height:1.35em"></i><span>'+esc(L(TX.bar))+'</span>'; }   // 12-02 모든 게임 같은 띠 「인터넷 없이 하는 중 — 연결되면 이어서 기록됩니다」(옛 보라 「연습 판」 띠 없앰)
function mark(c){ var p=!!(c&&c._prac&&on()); CURP=p?1:0; bar(); var bx=document.getElementById("evBox"); if(bx){ if(p) bx.setAttribute("data-pzp","1"); else bx.removeAttribute("data-pzp"); }
  if(!c||!c._off||!on()) return; var e=document.getElementById("evBody"); if(!e||e.querySelector(".pzpc")) return;
  var d=document.createElement("div"); d.className="ecard pzpc s"; d.textContent=L(c._prac?TX.prac:TX.sdo);   // 12-02 파란 안내 하나로(옛 보라 「연습 판」 칸 없앰)
  var t=e.querySelector(".etab"); if(t&&t.parentNode===e) e.insertBefore(d,t.nextSibling); else e.insertBefore(d,e.firstChild); }
function tag(html){ var K=evk(), m=K&&K.mode&&K.mode(); if(!on()||!m||!/^(thunt|wt|mp)/.test(m)) return html; return '<div class="pzpt">'+esc(L(TX.pracT))+'</div>'+html; }   // 지도·지구본 문제 창 맨 위 「연습 판」
function rankH(c,kind){ return '<div class="ecard erank"><div class="erh">'+esc(L(TX.rk))+'</div><div class="er0">'+esc(L(c._prac?TX.rkP:TX.rkS))+'</div></div>'; }
// ── 온라인 응답 보기 (event.js post 가 알려 줌) — 끊길 때 풀던 스도쿠 판 이어가기 · 빙고 열린 단계
var SON={};
function seen(p,b,j){ if(!j||!j.ok) return; var now=Date.now(), lv;
  if(p==="/npg/sdk/board"&&j.open){ lv=j.lv||1; SON[lv]={day:j.day,puz:j.puz||"",me:j.me?JSON.parse(JSON.stringify(j.me)):null,sk:now-(j.now||now)};
    var c=lj("pz_off_c")||{}; c.sd=c.sd||{}; c.sd[lv]={day:j.day,best:j.me&&j.me.best||0}; c.sdko=j.ko?1:0; lj("pz_off_c",c); setTimeout(autoPack,8000); setTimeout(function(){ sdBank().catch(function(){}); },5000); return; }   // sdko = 한국인 판(허브 k) — 기기 판도 같은 칸 열쇠(mpv_sd2:k…)로 · 문제 은행을 미리 받아 둠(서비스 워커가 없는 아이폰 앱도 열려 있는 동안 끊기면 스도쿠는 됨)
  if(/^\/npg\/sdk\//.test(p)){ lv=b.lv||1; var s=SON[lv]; if(!s) return; var me=s.me||(s.me={});
    if(p==="/npg/sdk/start"){ me.n=j.n; me.st=j.st; me.done=0; me.pen=0; me.acc=0; me.rs=j.st; me.hc=0; me.rv=[]; me.out=0; me.ms=0; s.puz=j.puz||s.puz; s.day=kday(j.now||now); s.sk=now-(j.now||now); }
    else if(p==="/npg/sdk/hint"){ me.hc=j.hc; me.rv=(me.rv||[]).concat([b.i]); if(j.out) me.done=1; }
    else if(p==="/npg/sdk/check"){ if(j.done) me.done=1; else me.pen=j.pen||0; }
    else if(p==="/npg/sdk/run"){ me.acc=j.acc||0; me.rs=j.rs||0; s.sk=now-(j.now||now); }
    else if(p==="/npg/sdk/restart"){ me.acc=0; me.rs=0; me.pen=0; me.hc=0; me.rv=[]; me.ms=0; s.sk=now-(j.now||now); }   // 12-03 새로 시작하기
    else if(p==="/npg/sdk/miss"){ me.ms=j.ms||0; if(j.out){ me.done=1; me.out=2; } }   // 12-04 실패 수 · 3번째 = 탈락
    return; }
  if(p==="/npg/kb/board"&&j.me){ var c2=lj("pz_off_c")||{}; c2.kb={tu:j.me.tu||1,w:j.me.w||{},max:j.me.max||0}; lj("pz_off_c",c2); }
  if(/^\/npg\/nb\/(board|start|mark)$/.test(p)&&j.me){ var cn=lj("pz_off_c")||{}; cn.nb={tu:j.me.tu||1,w:j.me.w||{},max:j.me.max||0,mxn:j.me.mxn||0,ivs:j.me.ivs?1:0,at:now}; lj("pz_off_c",cn); }   // 숫자 빙고 온라인 진행(열린 단계·맞힌 판·만렙) — 끊기면 여기서 이어서
  var gm=(p.match(/^\/npg\/(th|wt|mp)\/(board|start|hint|ans|fail)$/)||[])[1];   // 12-02 온라인에서 본 내 진행(보물상자·세계 보물상자·머니퍼즐) — 끊기면 받아 둔 자료의 그 자리에서 이어서 · 받아 둔 문제가 거의 끝나면 자료를 새로
  if(gm){ var m=j.me||j.q, o=lj("pz_off_on")||{}; if(m&&m.lv!=null&&!m.done&&!m.wait){ o[gm]={lv:m.lv,ok:m.ok,sk:m.sk,ht:m.ht,h:m.h,fail:m.fail,at:now}; lj("pz_off_on",o);
    var pk=lj("pz_off_pk"); if(pk&&PACK&&PACK[gm]&&PACK[gm].items.length&&m.lv>PACK[gm].lv0+PACK[gm].items.length-8) setTimeout(function(){ autoPack(1); },2000); } } }
function adopt(){   // 끊길 때 풀던 온라인 스도쿠 판 → 같은 번호로 이 기기에서 이어서 (판 모양이 허브와 같을 때만)
  var now=Date.now(), day=kday(now), st=sdSt(), ch=0;
  for(var lv in SON){ var s=SON[lv], me=s&&s.me; if(!me||!me.st||me.done||s.day!==day||!s.puz) continue; var cur=st.p[lv]; if(cur&&cur.st&&!cur.done) continue;
    var el=(me.acc||0)+(me.rs?Math.max(0,now-s.sk-me.rs):0);
    st.p[lv]={n:me.n,st:me.st+s.sk,done:0,pen:me.pen||0,el:0,acc:el,rs:me.rs?now:0,hc:me.hc||0,rv:(me.rv||[]).slice(),out:0,ad:1,pz:s.puz}; ch=1; }
  if(ch) lj("pz_off_sd",st); }
// ── 스도쿠 (허브 sdPuz·sdSolve 와 같은 셈)
var SDB=null, SDBP=null, SDQ={}, SD_N0=500, SD_CH=3, SD_PEN=30000;
function sdBank(){ if(SDB) return Promise.resolve(SDB); if(SDBP) return SDBP; SDBP=fetch(PZB+(C.sd||"off_sd.json")).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){ if(!j||!j.b||j.b.length!==4) throw 0; SDB=j; return j; }); SDBP.catch(function(){ SDBP=null; }); return SDBP; }
function sdRng(s){ var h=2166136261; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return function(){ h=(h+0x6D2B79F5)|0; var t=h; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
function sdShuf(a,r){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(r()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function sdOk(g,i,v){ var r=Math.floor(i/9), c=i%9, br=r-r%3, bc=c-c%3; for(var k=0;k<9;k++) if(g[r*9+k]===v||g[k*9+c]===v||g[(br+Math.floor(k/3))*9+bc+k%3]===v) return false; return true; }
function sdSolve(g){ var bi=-1, bm=null, i, v; for(i=0;i<81;i++) if(!g[i]){ var m=[]; for(v=1;v<=9;v++) if(sdOk(g,i,v)) m.push(v); if(!m.length) return false; if(!bm||m.length<bm.length){ bi=i; bm=m; if(m.length===1) break; } }
  if(bi<0) return true; for(var k=0;k<bm.length;k++){ g[bi]=bm[k]; if(sdSolve(g)) return true; } g[bi]=0; return false; }
function sdPuz(day,n,lv){ var ck=SDB.v+":"+lv+":"+day+":"+n; if(SDQ[ck]) return SDQ[ck]; if(Object.keys(SDQ).length>80) SDQ={};
  var bk=SDB.b[lv-1], N=Math.floor(bk.length/81), r0=sdRng("sdbank:"+lv+":"+day), ix=(Math.floor(r0()*N)+n-1)%N, src=bk.slice(ix*81,ix*81+81);
  var r=sdRng("sdform:"+lv+":"+day+":"+n), dm=[0].concat(sdShuf([1,2,3,4,5,6,7,8,9],r));
  var perm=function(){ var o=[]; sdShuf([0,1,2],r).forEach(function(b){ sdShuf([0,1,2],r).forEach(function(k){ o.push(b*3+k); }); }); return o; };
  var rows=perm(), cols=perm(), tr=r()<0.5, g=new Array(81);
  for(var i=0;i<81;i++){ var R=rows[Math.floor(i/9)], Cc=cols[i%9]; if(tr){ var t=R; R=Cc; Cc=t; } g[i]=dm[+src[R*9+Cc]]; }
  var sol=g.slice(); sdSolve(sol); return (SDQ[ck]={puz:g.join(""),sol:sol.join("")}); }
function sdLv(x){ x=Math.floor(+x||1); return x>=1&&x<=4?x:1; }
function sdSt(){ var s=lj("pz_off_sd")||{}, d=kday(Date.now()); if(s.d!==d) s={d:d,p:{}}; s.p=s.p||{}; return s; }
function sdRunF(pd){ return pd.rs===undefined&&pd.acc===undefined?{acc:0,rs:pd.st||0}:{acc:pd.acc||0,rs:pd.rs||0}; }
function sdZ(day,pd,lv){ var z=sdPuz(day,pd.n,lv); return pd.pz&&pd.pz!==z.puz?null:z; }   // 이어받은 온라인 판은 모양이 허브와 같아야
function sdQ(){ return lj("pz_off_q")||[]; }
function sdBest(day,lv){ var b=0; sdQ().forEach(function(r){ if(r.day===day&&r.lv===lv&&!r.out&&(!b||r.el<b)) b=r.el; }); var c=((lj("pz_off_c")||{}).sd||{})[lv]; if(c&&c.day===day&&c.best&&(!b||c.best<b)) b=c.best; return b; }
function skOf(sol){ return sol.split("").map(function(d,i){ return (+d+i*7)%9; }).join(""); }
var SDR={
 "/npg/sdk/board":function(b){ var now=Date.now(), s=sdSt(), lv=sdLv(b.lv), pd=s.p[lv]||{}, day=s.d, rn=sdRunF(pd);
   var o={ok:true,kind:"sudoku",open:true,day:day,end:kmid(now),max:0,now:now,lv:lv,ch:SD_CH,test:false,ko:!!(lj("pz_off_c")||{}).sdko,live:false,rank:[],rankN:0,play:0,_off:1};
   o.me={n:pd.n||0,st:pd.st||0,done:pd.done||0,pen:pd.pen||0,el:pd.el||0,acc:rn.acc,rs:rn.rs,best:sdBest(day,lv),agreed:true,grad:0,hc:pd.hc||0,rv:pd.rv||[],out:pd.out?(pd.out===2?2:1):0,cu:pd.cu?1:0,ms:pd.ms||0};
   if(pd.st){ var z=sdZ(day,pd,lv); if(!z){ delete s.p[lv]; lj("pz_off_sd",s); o.me.st=0; o.me.n=0; return o; } o.puz=z.puz; if(!pd.done) o.sk=skOf(z.sol); }
   return o; },
 "/npg/sdk/start":function(b){ var now=Date.now(), s=sdSt(), lv=sdLv(b.lv), pd=s.p[lv]||{n:0};
   if(pd.st&&!pd.done&&!b.force){ var z0=sdZ(s.d,pd,lv); if(z0) return {ok:true,n:pd.n,st:pd.st,now:now,puz:z0.puz}; }
   pd={n:Math.max(pd.n||0,SD_N0)+1,st:now,done:0,pen:0,el:0,acc:0,rs:now,hc:0,rv:[],out:0,cu:0,ms:0}; s.p[lv]=pd; lj("pz_off_sd",s); cnt("sd");   // 이 기기 판 = 501번부터 (온라인 판 번호와 겹치지 않게) · 판 수(통계)
   return {ok:true,n:pd.n,st:pd.st,now:now,puz:sdPuz(s.d,pd.n,lv).puz}; },
 "/npg/sdk/hint":function(b){ var now=Date.now(), s=sdSt(), lv=sdLv(b.lv), pd=s.p[lv]; if(!pd||!pd.st||pd.done) return {ok:false,err:"state"};
   var i=Math.floor(+b.i), z=sdZ(s.d,pd,lv); if(!z||!(i>=0&&i<81)||z.puz[i]!=="0") return {ok:false,err:"bad"};
   pd.rv=pd.rv||[]; if(pd.rv.indexOf(i)>=0) return {ok:true,v:+z.sol[i],hc:pd.hc||0,out:0};
   pd.hc=(pd.hc||0)+1; pd.rv.push(i);
   if(!window.GAMEAPP&&pd.hc>=SD_CH){ var rn=sdRunF(pd); pd.done=now; pd.out=1; pd.el=rn.acc+(rn.rs?now-rn.rs:0)+(pd.pen||0); pd.acc=pd.el-(pd.pen||0); pd.rs=0; }   // 3번째 = 탈락(순위에 안 들어감 — 보내지 않음)
   lj("pz_off_sd",s); return {ok:true,v:+z.sol[i],hc:pd.hc,out:pd.out?1:0}; },
 "/npg/sdk/check":function(b){ var now=Date.now(), s=sdSt(), lv=sdLv(b.lv), pd=s.p[lv]; if(!pd||!pd.st||pd.done) return {ok:false,err:"state"};
   var g=String(b.g||""); if(!/^[1-9]{81}$/.test(g)) return {ok:false,err:"bad"};
   var z=sdZ(s.d,pd,lv); if(!z) return {ok:false,err:"state"}; var bad=[]; for(var i=0;i<81;i++) if(g[i]!==z.sol[i]) bad.push(i);
   if(bad.length){ if(!window.GAMEAPP){ pd.pen=(pd.pen||0)+SD_PEN; lj("pz_off_sd",s); } return {ok:true,done:0,bad:bad,pen:pd.pen||0}; }   // 12-04 게임앱 = 30초 추가 없음
   var rn=sdRunF(pd), b0=sdBest(s.d,lv); pd.done=now; pd.el=rn.acc+(rn.rs?now-rn.rs:0)+(pd.pen||0); pd.acc=pd.el-(pd.pen||0); pd.rs=0; lj("pz_off_sd",s);
   var q=sdQ(); q.push({id:now.toString(36)+Math.random().toString(36).slice(2,7),day:s.d,lv:lv,n:pd.n,g:g,el:pd.el,pen:pd.pen||0,hc:pd.hc||0,rv:pd.rv||[],cu:pd.cu?1:0,st:pd.st,t1:now,bv:SDB.v,ad:pd.ad?1:0,s:0}); lj("pz_off_q",q);   // 보낼 기록
   return {ok:true,done:1,el:pd.el,best:b0&&b0<pd.el?b0:pd.el}; },
 "/npg/sdk/miss":function(b){ var now=Date.now(), s=sdSt(), lv=sdLv(b.lv), pd=s.p[lv]; if(!pd||!pd.st||pd.done) return {ok:false,err:"state"};   // 12-04 틀린 숫자 = 실패 1번 · 3번째 = 탈락(보낼 기록에 안 넣음 = 순위 없음)
   var i=Math.floor(+b.i), v=Math.floor(+b.v), z=sdZ(s.d,pd,lv); if(!z||!(i>=0&&i<81)||!(v>=1&&v<=9)||z.puz[i]!=="0"||String(v)===z.sol[i]) return {ok:false,err:"bad"};
   pd.ms=(pd.ms||0)+1; if(pd.ms>=3){ var rn=sdRunF(pd); pd.done=now; pd.out=2; pd.el=rn.acc+(rn.rs?now-rn.rs:0)+(pd.pen||0); pd.acc=pd.el-(pd.pen||0); pd.rs=0; }
   lj("pz_off_sd",s); return {ok:true,ms:pd.ms,out:pd.out===2?2:0}; },
 "/npg/sdk/cand":function(b){ var s=sdSt(), lv=sdLv(b.lv), pd=s.p[lv]; if(!pd||!pd.st||pd.done) return {ok:false,err:"state"}; pd.cu=1; lj("pz_off_sd",s); return {ok:true,cu:1}; },   // 12-03 「후보」 켠 판 = −10% (연결되면 허브가 셈)
 "/npg/sdk/run":function(b){ var now=Date.now(), s=sdSt(), lv=sdLv(b.lv), pd=s.p[lv]; if(!pd||!pd.st||pd.done) return {ok:false,err:"state"};
   var rn=sdRunF(pd); pd.acc=rn.acc; pd.rs=rn.rs; if(b.on&&!pd.rs) pd.rs=now; else if(!b.on&&pd.rs){ pd.acc+=now-pd.rs; pd.rs=0; }
   lj("pz_off_sd",s); return {ok:true,acc:pd.acc,rs:pd.rs,now:now}; },
 "/npg/sdk/restart":function(b){ var now=Date.now(), s=sdSt(), lv=sdLv(b.lv), pd=s.p[lv]; if(!pd||!pd.st||pd.done) return {ok:false,err:"state"};   // 12-03 새로 시작하기 — 같은 판 시간 0부터 · 쓴 찬스(hc·rv) 그대로
   pd.acc=0; pd.rs=0; pd.pen=0; pd.hc=0; pd.rv=[]; pd.ms=0; lj("pz_off_sd",s); return {ok:true,acc:0,rs:0,now:now,hc:0}; }
};
var SYNC=null;
function sync(){ if(SYNC) return SYNC; var q=sdQ(), today=kday(Date.now()), y=kday(Date.now()-86400000);
  q=q.filter(function(r){ return r.day>=y||!r.s; }); q.forEach(function(r){ if(!r.s&&r.day<y) r.s="late"; });   // 그저께 이전 기록은 순위가 이미 정산됨
  q=q.filter(function(r){ return r.day>=kday(Date.now()-3*86400000); }); lj("pz_off_q",q);
  var pend=q.filter(function(r){ return !r.s; }); if(!pend.length||!sess()||on()) return Promise.resolve(0);
  SYNC=fetch(H()+"/npg/sdk/off",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sess:sess(),l:lg(),dn:Date.now(),recs:pend.map(function(r){ return {id:r.id,day:r.day,lv:r.lv,n:r.n,g:r.g,el:r.el,pen:r.pen,hc:r.hc,rv:r.rv,st:r.st,t1:r.t1,bv:r.bv,ad:r.ad}; })})})
   .then(function(r){ return r.json(); }).then(function(j){ var n=0; if(!j||!j.ok||!Array.isArray(j.res)) return 0; var by={}; j.res.forEach(function(x){ by[x.id]=x; });
     var q2=sdQ(); q2.forEach(function(r){ var x=by[r.id]; if(!x||r.s) return; if(x.st==="agree"||x.st==="err") return; r.s=x.st; if(x.st==="rank") n++; }); lj("pz_off_q",q2); return n; })   // 규칙 동의 전이면 남겨 두었다가 다음에
   .catch(function(){ return 0; }).then(function(n){ SYNC=null; return n; });
  return SYNC; }
// ── 연습 판 자료
var PACK=null, PACKP=null;
function packLoad(){ if(PACK) return Promise.resolve(PACK); if(PACKP) return PACKP;
  PACKP=(window.caches?caches.open(OC).then(function(c){ return c.match(PK_URL); }).then(function(r){ return r?r.json():null; }):Promise.resolve(null)).then(function(j){ PACK=pkBuild(j||{}); PACKP=null; return PACK; },function(){ PACKP=null; PACK=pkBuild({}); return PACK; });
  return PACKP; }
function pgOf(items,c,key){ c=c||{}; return {items:items||[],lv0:c.lv0||0,total:c.total||0,tf:c.tf||{},tn:c.tn||{},cur:c.pd||{},key:key}; }   // 내 진행에서 앞으로 풀 문제 (12-02 「모두 인정」) — 문제 i 번 = items[i-lv0]
function pkBuild(j){ var P={at:j.at||0,kb:{},th:pgOf(j.th,j.thc,"k"),wt:pgOf(j.wt,j.wtc,"id"),mp:pgOf(j.mp,j.mpc,"c"),wtcv:j.wtcv||""}; for(var t=1;t<=4;t++) P.kb[t]=(j.kb&&j.kb[t])||[]; return P; }   // 12-03 wtcv = 세계 보물상자 나라 모양 판
function inCache(u){ if(!window.caches) return Promise.resolve(false); return caches.match(new URL(u,document.baseURI).href).then(function(m){ return !!m; }).catch(function(){ return false; }); }
// 한글 빙고 (허브 kbAct 와 같은 셈 — 진행(맞힌 판·승급·만렙)은 세지 않음)
var KB_DUR=120000, KB_LINE_T=10000, KB_SET=3, KB_REST=180000, KB_GRACE=2500, KB_NC=4, KB_PT=[10,20,30,50], KB_LINE_PT=300, KB_FULL_PT=2000, KB_CLR=[0,1,2,3,4], KB_UPN=[0,10,15,20,25];
var KB_KNOB=[null,{anti:0.5,cs:1,ls:1},{anti:1,cs:1,ls:0},{anti:1,cs:1,ls:0},{anti:1,cs:1,ls:0}];
var BGL=(function(){ var a=[], r, c; for(r=0;r<5;r++) a.push([0,1,2,3,4].map(function(c){ return r*5+c; })); for(c=0;c<5;c++) a.push([0,1,2,3,4].map(function(r){ return r*5+c; })); a.push([0,6,12,18,24]); a.push([4,8,12,16,20]); return a; })();
function kbRt(){ return Math.floor(Math.random()*4); }
function kbRuns(b){ var m={}, r, c, e, t, x; for(r=0;r<5;r++){ c=0; while(c<5){ t=b[r*5+c]; e=c+1; while(e<5&&b[r*5+e]===t) e++; if(e-c>=3) for(x=c;x<e;x++) m[r*5+x]=1; c=e; } }
  for(c=0;c<5;c++){ r=0; while(r<5){ t=b[r*5+c]; e=r+1; while(e<5&&b[e*5+c]===t) e++; if(e-r>=3) for(x=r;x<e;x++) m[x*5+c]=1; r=e; } } return Object.keys(m).map(Number).sort(function(a,b){ return a-b; }); }
function kbAdj(i,j){ return i>=0&&j>=0&&i<25&&j<25&&((Math.abs(i-j)===1&&Math.floor(i/5)===Math.floor(j/5))||Math.abs(i-j)===5); }
function kbSw(b,i,j){ var x=b.slice(), t=x[i]; x[i]=x[j]; x[j]=t; return x; }
function kbHasMove(b){ for(var i=0;i<25;i++) for(var k=0;k<2;k++){ var j=i+(k?5:1); if(kbAdj(i,j)&&b[i]!==b[j]&&kbRuns(kbSw(b,i,j)).length) return true; } return false; }
function kbNew(){ for(var n=0;n<500;n++){ var b=[]; for(var i=0;i<25;i++){ var t, m=0; do{ t=kbRt(); m++; } while(m<30&&((i%5>=2&&b[i-1]===t&&b[i-2]===t)||(i>=10&&b[i-5]===t&&b[i-10]===t))); b.push(t); } if(!kbRuns(b).length&&kbHasMove(b)) return b; }
  return [0,0,1,2,3,1,2,0,3,1,2,3,1,0,2,3,1,2,3,0,1,0,3,2,1]; }
function kbMkRun(b,i){ var r=Math.floor(i/5), c=i%5, t=b[i], h=1, v=1, x, y; for(x=c-1;x>=0&&b[r*5+x]===t;x--) h++; for(x=c+1;x<5&&b[r*5+x]===t;x++) h++; for(y=r-1;y>=0&&b[y*5+c]===t;y--) v++; for(y=r+1;y<5&&b[y*5+c]===t;y++) v++; return h>=3||v>=3; }
function kbFall(b,pop,anti){ var P={}, nb=new Array(25), d=new Array(25).fill(0), nw=[], c, r, w; pop.forEach(function(i){ P[i]=1; });
  for(c=0;c<5;c++){ w=4; for(r=4;r>=0;r--){ var i=r*5+c; if(P[i]) continue; nb[w*5+c]=b[i]; d[w*5+c]=w-r; w--; } var m=w+1; for(;w>=0;w--){ nb[w*5+c]=kbRt(); d[w*5+c]=m; nw.push(w*5+c); } }
  if(anti>0) nw.sort(function(a,b){ return b-a; }).forEach(function(i){ if(Math.random()<anti&&kbMkRun(nb,i)){ var ts=[0,1,2,3].sort(function(){ return Math.random()-0.5; }); for(var k=0;k<4;k++){ nb[i]=ts[k]; if(!kbMkRun(nb,i)) break; } } });
  return {b:nb,d:d}; }
function kbSettle(g,pop,cm,K){ K=K||KB_KNOB[1]; var steps=[], k="m", lv=0, ln=null, full=0, afterL=false;
  for(var guard=0;pop.length&&guard<60;guard++){ var sp={k:k,p:pop.slice()}, ns=[], pt=0, stamp=k!=="c"||(afterL?K.ls:K.cs);
    pop.forEach(function(i){ pt+=KB_PT[g.b[i]]||0; if(stamp&&!g.s[i]){ g.s[i]=1; ns.push(i); } });
    if(k==="m") pt=Math.round(pt*cm); else if(k==="c") pt=Math.round(pt*(1+0.5*lv)*cm); else { pt+=KB_LINE_PT*ln.length+(full?KB_FULL_PT:0); sp.ln=ln; if(full) sp.full=1; }
    var f=kbFall(g.b,pop,K.anti||0); g.b=f.b; g.sc+=pt; sp.pt=pt; sp.s=ns; sp.b=f.b.slice(); sp.d=f.d;
    if(full){ g.s=new Array(25).fill(0); g.ln=new Array(12).fill(0); g.full=(g.full||0)+1; full=0; }
    if(k==="L") afterL=true; steps.push(sp);
    var rr=kbRuns(g.b); if(rr.length){ k="c"; lv++; pop=rr; continue; }
    var nl=[]; BGL.forEach(function(Ln,x){ if(!g.ln[x]&&Ln.every(function(i){ return g.s[i]; })) nl.push(x); });
    if(nl.length){ var cs={}; nl.forEach(function(x){ g.ln[x]=1; BGL[x].forEach(function(i){ cs[i]=1; }); }); g.bl=(g.bl||0)+nl.length; g.end+=KB_LINE_T*nl.length;
      k="L"; ln=nl; full=g.ln.every(Boolean)?1:0; pop=Object.keys(cs).map(Number).sort(function(a,b){ return a-b; }); continue; }
    pop=[]; }
  if(!kbHasMove(g.b)){ g.b=kbNew(); steps.push({k:"x",p:[],s:[],b:g.b.slice(),d:new Array(25).fill(0),pt:0}); }
  return steps; }
function kbQv(pd,l){ var it=pd.it, O=(it.o&&(it.o[l]||it.o.en))||[]; return {t:pd.t,w:(it.w&&(it.w[l]||it.w.en))||"",q:(it.q&&(it.q[l]||it.q.en))||"",o:pd.pm.map(function(k){ return O[k]; }),sw:[pd.i,pd.j]}; }
function kbV(g,l){ return g?{id:g.id,tier:g.tier,st:g.st,end:g.end,b:g.b,s:g.s,ln:g.ln,sc:g.sc,cb:g.cb||0,mc:g.mc||0,ok:g.ok||0,x:g.x||0,bl:g.bl||0,full:g.full||0,clr:g.clr?1:0,up:0,mx:0,over:g.over?1:0,q:g.pend?kbQv(g.pend,l):null}:null; }
function kbC(){ return (lj("pz_off_c")||{}).kb||{}; }
function kbMe(p,now,l){ var c=kbC(); return {agreed:true,g:kbV(p.g,l),ru:p.ru&&p.ru>now?p.ru-now:0,set:p.set||0,tu:c.tu||1,w:c.w||{},max:c.max?1:0,best:0,bt:{}}; }
function kbFin(p,now){ var g=p.g; if(!g||g.over||now<=g.end+KB_GRACE) return false; g.over=1; g.pend=null; p.le=g.end; if((p.set||0)>=KB_SET){ p.ru=g.end+KB_REST; p.set=0; } return true; }
function kbL(b){ return LGS.indexOf(b.l)>=0?b.l:"en"; }
var KBR={
 "/npg/kb/board":function(b,P){ var now=Date.now(), p=lj("pz_off_kb")||{}; if(kbFin(p,now)) lj("pz_off_kb",p); var bank=[0]; for(var t=1;t<=4;t++) bank.push(P.kb[t].length);
   return {ok:true,kind:"kbingo",open:false/* 12-02 한글 빙고는 숫자 빙고 「빙고」로 바뀌는 중 — 인터넷 없이 하는 판은 숫자 빙고 셈이 들어오면 그쪽으로(옛 연습 판 닫음) */&&bank.some(function(x){ return x>0; }),now:now,day:kday(now),dur:KB_DUR,rest:KB_REST,sets:KB_SET,clr:KB_CLR,upn:KB_UPN,bank:bank,nc:KB_NC,rk:{},play:0,me:kbMe(p,now,kbL(b)),_off:1,_prac:1}; },
 "/npg/kb/start":function(b,P){ var now=Date.now(), p=lj("pz_off_kb")||{}, l=kbL(b), fin=kbFin(p,now), g=p.g, me=function(){ return kbMe(p,now,l); }, sv=function(){ lj("pz_off_kb",p); };
   if(g&&!g.over) return {ok:true,now:now,me:me()};
   if(p.ru&&now<p.ru){ if(fin) sv(); return {ok:false,err:"rest",wait:p.ru-now,now:now,me:me()}; }
   var tier=Math.max(1,Math.min(4,parseInt(b.tier,10)||1)); if(tier>(kbC().tu||1)){ if(fin) sv(); return {ok:false,err:"lock",now:now,me:me()}; }
   if(!P.kb[tier].length){ if(fin) sv(); return {ok:false,err:"nobank",now:now,me:me()}; }
   if(p.le&&now-p.le>=KB_REST) p.set=0;
   p.ru=0; p.set=(p.set||0)+1; p.n=(p.n||0)+1;
   p.g={id:p.n,tier:tier,day:kday(now),st:now,end:now+KB_DUR,b:kbNew(),s:new Array(25).fill(0),ln:new Array(12).fill(0),sc:0,cb:0,mc:0,ok:0,x:0,bl:0,full:0,over:0,pend:null};
   sv(); cnt("kb"); return {ok:true,now:now,me:me()}; },
 "/npg/kb/swap":function(b,P){ var now=Date.now(), p=lj("pz_off_kb")||{}, l=kbL(b), fin=kbFin(p,now), g=p.g;
   if(!g||g.over||String(b.g)!==String(g.id)){ if(fin) lj("pz_off_kb",p); return {ok:false,err:"over",now:now,me:kbMe(p,now,l)}; }
   if(g.pend) return {ok:true,now:now,q:kbQv(g.pend,l)};
   if(now>g.end) return {ok:false,err:"over",now:now,me:kbMe(p,now,l)};
   var i=parseInt(b.i,10), j=parseInt(b.j,10); if(!kbAdj(i,j)) return {ok:false,err:"bad"};
   var sb=kbSw(g.b,i,j), r=kbRuns(sb); if(!r.length) return {ok:false,err:"nomatch"};
   var t=0; r.forEach(function(x){ if(sb[x]>t) t=sb[x]; });
   var A=P.kb[g.tier], seen=p.sn||[], pool=A.filter(function(x){ return x.b===t&&seen.indexOf(x.id)<0; }); if(!pool.length) pool=A.filter(function(x){ return seen.indexOf(x.id)<0; }); if(!pool.length){ seen=[]; pool=A.filter(function(x){ return x.b===t; }); if(!pool.length) pool=A; }
   if(!pool.length) return {ok:false,err:"nobank"};
   var it=pool[Math.floor(Math.random()*pool.length)]; seen.push(it.id); p.sn=seen.slice(-Math.max(20,Math.floor(A.length*0.8)));
   var pm=[], x; for(x=0;x<KB_NC;x++) pm.push(x); for(x=KB_NC-1;x>0;x--){ var y=Math.floor(Math.random()*(x+1)), z=pm[x]; pm[x]=pm[y]; pm[y]=z; }
   g.pend={i:i,j:j,t:t,it:it,pm:pm,at:now}; lj("pz_off_kb",p); return {ok:true,now:now,q:kbQv(g.pend,l)}; },
 "/npg/kb/ans":function(b){ var now=Date.now(), p=lj("pz_off_kb")||{}, l=kbL(b), fin=kbFin(p,now), g=p.g, me=function(){ return kbMe(p,now,l); };
   if(!g||g.over||String(b.g)!==String(g.id)){ if(fin) lj("pz_off_kb",p); return {ok:false,err:"over",now:now,me:me()}; }
   var pd=g.pend; if(!pd) return {ok:false,err:"nopend",now:now,me:me()};
   var c=parseInt(b.c,10); if(!(c>=0&&c<pd.pm.length)) return {ok:false,err:"bad"};
   var ans=pd.pm.indexOf(pd.it.a); g.pend=null;
   if(c!==ans){ g.cb=0; g.x=(g.x||0)+1; lj("pz_off_kb",p); return {ok:true,right:false,ans:ans,now:now,me:me()}; }
   g.cb=(g.cb||0)+1; g.mc=Math.max(g.mc||0,g.cb); g.ok=(g.ok||0)+1; g.b=kbSw(g.b,pd.i,pd.j);
   var steps=kbSettle(g,kbRuns(g.b),1+0.2*Math.min(g.cb-1,5),KB_KNOB[g.tier]);
   if(!g.clr&&g.bl>=KB_CLR[g.tier]) g.clr=1;   // 「맞힌 판」 표시만 — 연습 판은 맞힌 판 수·승급·만렙에 안 셈
   lj("pz_off_kb",p); return {ok:true,right:true,ans:ans,steps:steps,now:now,me:me()}; }
};
// ── 12-02 사장님 「인터넷 없이 한 결과도 순위·진행(승급·만렙)에 모두 인정」 — 국내 보물상자·세계 보물상자·머니퍼즐
//   자료(/npg/off/pack) = 내 진행(cur) + 앞으로 풀 차례 문제(게임마다 다음 20~30) → 기기에서 내 진행에서 이어서 풀고(허브 셈과 같게, 승급·만렙 효과도),
//   푼 것(맞힘·계속·다시 하기)과 그때 누른 답을 쌓았다가 연결되면 /npg/off/prog 로 → 허브가 차례대로 다시 판정해 진행·순위에 넣음
//   받아 둔 문제를 다 풀면 「다음 판 준비 중」(연결되면 이어서) · 「새 판」(처음부터 다시)은 인터넷이 있을 때만
function pqAll(){ return lj("pz_off_pq")||[]; }
function pqPush(e){ var q=pqAll(); q.push(e); if(q.length>900) q=q.slice(-900); lj("pz_off_pq",q); }
function pqHas(g){ return pqAll().some(function(e){ return g?e.g===g:e.g!=="nb"; }); }
function onSt(g){ return (lj("pz_off_on")||{})[g]||null; }   // 온라인에서 마지막으로 본 내 진행(게임 화면 응답에서) — 자료를 받은 뒤 온라인에서 더 풀었으면 그 자리에서 이어서
function gSt(g,P){ var D=P[g], s=lj("pz_off_"+g);
  if(!s||s.b!==P.at){ var c=JSON.parse(JSON.stringify(D.cur||{})), o=onSt(g); c.lv=c.lv||0;
    if(o&&o.lv>=c.lv&&o.at>=P.at-60000){ ["lv","ok","sk","ht","h","fail"].forEach(function(x){ if(o[x]!=null) c[x]=o[x]; }); }
    var it=pgItem(D,c.lv); c.hk=it&&c.h?it[D.key]:""; if(!c.st) c.st=Date.now(); c.b=P.at; s=c; lj("pz_off_"+g,s); }
  return s; }
function gSv(g,s){ lj("pz_off_"+g,s); }
function pgItem(D,i){ return (D&&D.items&&D.items[i-D.lv0])||null; }
function pgTier(D,i){ var t=0; for(var k in D.tf) if(D.tf[k]<=i&&+k>t) t=+k; return t; }
function pgUp(D,lv,t0){ return lv<D.total&&pgTier(D,lv)>t0?pgTier(D,lv):0; }   // 다음 문제가 다음 등급이면 승급
function pgCut(){ return {ok:false,err:"off"}; }   // 「새 판」(처음부터 다시) = 인터넷이 있을 때만
// 국내 보물상자 (허브 thAct 와 같은 셈)
function zLad(k,z){ var a=[{v:"kr"}]; if(!z||!z.b) return a; var p=z.p||[], v=p[p.length-1]||"kr", g=z.g||"", r=sdRng("zl:"+k);
  p.forEach(function(x){ a.push({v:x}); }); if(g) a.push({v:v,g:g});
  [0.45,0.75].forEach(function(t){ var an=r()*Math.PI*2, mg=0.3+r()*0.25; a.push({v:v,g:g,b:z.b,t:t,o:[Math.round(Math.cos(an)*mg*100)/100,Math.round(Math.sin(an)*mg*100)/100]}); });
  a.push({v:v,g:g,b:z.b,t:1,nm:1}); return a; }
function qtElO(pd,now){ return Math.max(0,Math.round((pd.qa||0)+(pd.qr?Math.max(0,(now||Date.now())-pd.qr):0))); }   // 12-03 인터넷 없이도 문제 시계(기기 시각) — 앱을 나가면 멈춤
function qtRunO(g,b,P){ var pd=gSt(g,P), n=Date.now(); if(pd.hk){ if(b.on){ if(!pd.qr) pd.qr=n; } else if(pd.qr){ pd.qa=(pd.qa||0)+Math.max(0,n-pd.qr); pd.qr=0; } gSv(g,pd); } return {ok:true,el:qtElO(pd,n),run:pd.qr?1:0}; }
function thQ(D,pd,l){ var total=D.total, lv=pd.lv||0; if(lv>=total) return {done:true,lv:lv,total:total};
  var it=pgItem(D,lv); if(!it) return {wait:true,lv:lv,total:total};   // 받아 둔 판 끝 — 연결되면 이어서
  if(pd.hk!==it.k){ pd.hk=it.k; pd.h=1; pd.qa=0; pd.qr=Date.now(); } var Lz=zLad(it.k,it.z||null), zi=Math.min(Lz.length-1,Math.max(0,(pd.h||1)-1));
  return {el:qtElO(pd),run:pd.qr?1:0,lv:lv,total:total,h:pd.h,max:10,hints:(it.h||[]).slice(0,pd.h).map(function(x){ return x[l]||x.en; }),z:Lz[zi],zi:zi,zl:Lz.length}; }
var THR={
 "/npg/th/board":function(b,P){ var D=P.th, pd=gSt("th",P), lv=pd.lv||0, it=pgItem(D,lv);
   return {ok:true,kind:"thunt",open:D.items.length>0,now:Date.now(),total:D.total,ready:D.total,maxh:10,rank:[],rankN:0,play:0,_off:1,_prac:1,me:{st:pd.st||0,lv:lv,ht:pd.ht||0,h:it&&pd.hk===it.k?pd.h||1:0,done:D.total>0&&lv>=D.total?1:0,agreed:true}}; },
 "/npg/th/run":function(b,P){ return qtRunO("th",b,P); },
 "/npg/th/start":function(b,P){ if(b.force) return pgCut(); var pd=gSt("th",P); if(pd.hk&&!pd.qr) pd.qr=Date.now(); var q=thQ(P.th,pd,kbL(b)); gSv("th",pd); return {ok:true,q:q}; },
 "/npg/th/hint":function(b,P){ var pd=gSt("th",P), q=thQ(P.th,pd,kbL(b)); if(!q.done&&!q.wait&&pd.h<10){ pd.h++; q=thQ(P.th,pd,kbL(b)); } gSv("th",pd); return {ok:true,q:q}; },
 "/npg/th/ans":function(b,P){ var D=P.th, now=Date.now(), pd=gSt("th",P), q0=thQ(D,pd,kbL(b)); if(q0.done||q0.wait){ gSv("th",pd); return {ok:true,right:false,q:q0}; }
   var kk=String(b.k||"").split("@")[0]; if(kk!==pd.hk){ pd.miss=(pd.miss||0)+1; gSv("th",pd); return {ok:true,right:false}; }
   pqPush({g:"th",k:pd.hk,a:"ok",h:pd.h||1,t:now,x:kk,el:qtElO(pd,now)});   // 연결되면 허브가 다시 판정
   pd.ht=(pd.ht||0)+(pd.h||1); pd.lv=(pd.lv||0)+1; pd.at=now; pd.hk=""; pd.h=0; var q=thQ(D,pd,kbL(b)); gSv("th",pd); cnt("th");
   return {ok:true,right:true,lv:pd.lv,ht:pd.ht,total:D.total,done:!!q.done,q:q}; }
};
// 세계 보물상자 (허브 wtAct 와 같은 셈 · 승급·만렙도)
var WT_MAXH=5, WT_C0=[20,20], WT_F=[0.2,0.45,0.7,0.9,1], WT_G=[0,0.25,0.5,0.75,1], WT_E0=12000;
function wtKm(a1,o1,a2,o2){ var r=Math.PI/180, dp=(a2-a1)*r, dl=(o2-o1)*r, h=Math.pow(Math.sin(dp/2),2)+Math.cos(a1*r)*Math.cos(a2*r)*Math.pow(Math.sin(dl/2),2); return 6371.0088*2*Math.asin(Math.min(1,Math.sqrt(h))); }
function wtSlerp(a,b,f){ var r=Math.PI/180, v=function(p){ var la=p[1]*r, lo=p[0]*r; return [Math.cos(la)*Math.cos(lo),Math.cos(la)*Math.sin(lo),Math.sin(la)]; };
  var A=v(a), B=v(b), w=Math.acos(Math.max(-1,Math.min(1,A[0]*B[0]+A[1]*B[1]+A[2]*B[2]))), s=Math.sin(w); if(f>=1||w<1e-6||s<1e-6) return [b[0],b[1]];
  var k1=Math.sin((1-f)*w)/s, k2=Math.sin(f*w)/s, x=k1*A[0]+k2*B[0], y=k1*A[1]+k2*B[1], z=k1*A[2]+k2*B[2]; return [Math.atan2(y,x)/r,Math.atan2(z,Math.hypot(x,y))/r]; }
function wtCam(s,h){ var i=Math.max(0,Math.min(WT_MAXH-1,(h||1)-1)), b=s.bb, cy=(b[1]+b[3])/2, cx=(b[0]+b[2])/2; cx=((cx+540)%360)-180;
  var ef=Math.max(300,(s.ex||300)*1.1), e=Math.min(WT_E0,WT_E0*Math.pow(ef/WT_E0,WT_G[i])), c=wtSlerp(WT_C0,[cx,cy],WT_F[i]);
  var o={c:[Math.round(c[0]*100)/100,Math.round(c[1]*100)/100],e:Math.round(e),i:i+1}; if(i===WT_MAXH-1) o.b=b; return o; }
function wtPip(R,x,y){ var c=false; for(var i=0,n=R.length,j=n-1;i<n;j=i++){ var a=R[i], b=R[j]; if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/((b[1]-a[1])||1e-12)+a[0]) c=!c; } return c; }
// 12-03 사장님 「에펠탑인 줄 알아도 파리 위치를 정확히 모르면 틀린다 — 억울하다」 → 명소 하나짜리(g 없음) = 반지름 안 또는 그 나라(s.cc) 안 — 허브 wtCcD·wtInR·wtInCc 와 같은 셈
//   나라 모양 = 게임앱 wt_cc.json?v=<허브가 /npg/off/pack 으로 알려 준 판 wtcv> (world_treasure\tools\build_hub_data.py 가 허브 WT_CC 와 함께 만듦) · 자료를 받을 때 pz-off 에 같이 담음(휴대폰 데이터여도 — 압축 약 140KB)
//   모양을 못 받았으면(옛 자료) 반지름만으로 판정 — 연결되면 허브가 다시 판정하므로 맞힌 기록은 그대로 인정됨
var WCC=null, WCCP=null;
function ccUrl(v){ return new URL(PZB+"wt_cc.json?v="+encodeURIComponent(v||"0"),document.baseURI).href; }
function wtCcPrep(j){ var c={}, cc; for(cc in (j.c||{})) c[cc]=j.c[cc].map(function(a0){ var a=a0.slice(), i; if(j.d) for(i=2;i<a.length;i++) a[i]+=a[i-2];   // d = 첫 점 뒤로는 앞 점과의 차이 → 더해서 되돌림
    var x0=Infinity, y0=Infinity, x1=-Infinity, y1=-Infinity; for(i=0;i<a.length;i+=2){ var x=a[i], y=a[i+1]; if(x<x0) x0=x; if(x>x1) x1=x; if(y<y0) y0=y; if(y>y1) y1=y; } return {a:a,b:[x0,y0,x1,y1]}; });
  return {v:j.v,k:j.k||100,b:j.b||0,c:c}; }
function wtCc(v){ if(WCC&&(!v||WCC.v===v)) return Promise.resolve(WCC); if(WCCP) return WCCP; var u=ccUrl(v);
  WCCP=(window.caches?caches.match(u).catch(function(){ return null; }):Promise.resolve(null)).then(function(m){ return m||fetch(u,{credentials:"omit"}); }).then(function(r){ if(!r||!r.ok) throw 0; return r.json(); })
    .then(function(j){ WCC=wtCcPrep(j); WCCP=null; return WCC; },function(){ WCCP=null; return WCC; });   // 못 받으면 앞서 받아 둔 것(없으면 null)
  return WCCP; }
function ccSave(v){ if(!v||!window.caches) return Promise.resolve(); var u=ccUrl(v);   // 인터넷 없이 할 자료(pz-off)에 나라 모양도 담음 · 옛 판은 지움
  return caches.open(OC).then(function(c){ return c.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return /\/wt_cc\.json\?/.test(k.url)&&k.url!==u; }).map(function(k){ return c.delete(k); })); })
    .then(function(){ return c.match(u); }).then(function(m){ if(m) return; return fetch(u,{credentials:"omit",cache:"no-store"}).then(function(r){ if(r.ok) return c.put(u,r); }); }); }).catch(function(){}); }
function wtInR(R,x,y){ var c=false; for(var q=0;q<R.length;q++){ var b=R[q].b; if(x<b[0]||x>b[2]||y<b[1]||y>b[3]) continue; var a=R[q].a, n=a.length;   // 홀짝 규칙(구멍은 빠짐) · 상자 밖 고리는 건너뜀
    for(var i=0,j=n-2;i<n;j=i,i+=2){ var ay=a[i+1], by=a[j+1]; if((ay>y)!==(by>y)&&x<(a[j]-a[i])*(y-ay)/(by-ay)+a[i]) c=!c; } } return c; }
function wtInCc(CC,s,la,lo){ if(!CC||!s||!Array.isArray(s.cc)) return false; var k=CC.k, x=lo, y=la*k, q, R, r; while(x>=180) x-=360; while(x<-180) x+=360; x*=k;
  for(q=0;q<s.cc.length;q++){ R=CC.c[s.cc[q]]; if(R&&wtInR(R,x,y)) return true; }
  var B=CC.b||0; if(!(B>0)) return false;   // 바다 쪽 여유 B km (50m 해안선이 거칠어 해안 도시가 몇 km 「밖」으로 나옴) — 바다 위 + 자기 나라 B km 안
  var kx=Math.cos(la*Math.PI/180)*111.32/k, ky=110.57/k, mx=B/kx, my=B/ky, B2=B*B, near=false;
  for(q=0;q<s.cc.length&&!near;q++){ R=CC.c[s.cc[q]]; if(!R) continue;
    for(r=0;r<R.length&&!near;r++){ var b=R[r].b; if(x<b[0]-mx||x>b[2]+mx||y<b[1]-my||y>b[3]+my) continue; var a=R[r].a, n=a.length;
      for(var i=0,j=n-2;i<n;j=i,i+=2){ var ax=(a[j]-x)*kx, ay=(a[j+1]-y)*ky, dx=(a[i]-a[j])*kx, dy=(a[i+1]-a[j+1])*ky, L=dx*dx+dy*dy, t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0, px=ax+t*dx, py=ay+t*dy;
        if(px*px+py*py<=B2){ near=true; break; } } } }
  if(!near) return false;
  for(var cc in CC.c) if(s.cc.indexOf(cc)<0&&wtInR(CC.c[cc],x,y)) return false;   // 다른 나라 땅 위면 아님(국경 너머로 번지지 않게)
  return true; }
function wtRv(s){ return {c:[s.lo,s.la],e:s.g?Math.round(Math.min(3000,Math.max(600,2*(s.r||300)))):600,m:(s.p&&s.p.m)||""}; }   // 정확한 자리 보여 주기 (허브 wtRv 와 같음)
function wtHit(s,la,lo,CC){ if(!s.g) return wtKm(la,lo,s.la,s.lo)<=s.r||wtInCc(CC,s,la,lo); if(wtKm(la,lo,s.la,s.lo)<=Math.min(s.r,5)) return true;
  var x=lo; while(x-s.lo>180) x-=360; while(x-s.lo<-180) x+=360; var i, n, R;
  for(i=0;i<s.g.length;i++) if(wtPip(s.g[i],x,la)) return true;
  var gb=s.gb||0; if(!(gb>0)) return false; var kx=Math.cos(la*Math.PI/180)*111.32, ky=110.57, g2=gb*gb;
  for(var q=0;q<s.g.length;q++){ R=s.g[q]; for(i=0,n=R.length;i<n;i++){ var a=R[i], b=R[(i+1)%n], ax=(a[0]-x)*kx, ay=(a[1]-la)*ky, dx=(b[0]-a[0])*kx, dy=(b[1]-a[1])*ky, Ll=dx*dx+dy*dy;
    var k=Ll?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/Ll)):0, px=ax+k*dx, py=ay+k*dy; if(px*px+py*py<=g2) return true; } }
  return false; }
var WT_AI={ko:"AI로 그린 그림(바탕: %)",en:"AI-generated image (based on: %)",ja:"AIで描いた画像(元の写真: %)",zhs:"AI 绘制图片(底图: %)",zht:"AI 繪製圖片(底圖: %)",es:"Imagen generada con IA (basada en: %)",fr:"Image générée par IA (d’après : %)",de:"KI-generiertes Bild (Vorlage: %)",pt:"Imagem gerada por IA (base: %)",it:"Immagine generata dall’IA (base: %)",id:"Gambar buatan AI (berdasarkan: %)",vi:"Hình ảnh do AI tạo (dựa trên: %)",th:"ภาพที่สร้างด้วย AI (อ้างอิงจาก: %)",ms:"Imej janaan AI (berdasarkan: %)",ar:"صورة مولدة بالذكاء الاصطناعي (استنادًا إلى: %)",mn:"AI-аар зурсан зураг (суурь: %)",tr:"Yapay zekâ ile oluşturulan görsel (esas alınan: %)",ne:"AI ले बनाएको तस्बिर (आधार: %)",ru:"Изображение создано ИИ (основа: %)"};
function wtPh(s,l){ if(!(s&&s.p&&s.p.f)) return Promise.resolve(null); return inCache(PZB+"wtp/"+s.p.f).then(function(ok){ if(!ok) return null;   // 선명한 사진은 이 기기에 담긴 것만(온라인에서 본 것)
  var a=s.p.a||"", ai=s.p.ai?(WT_AI[l]||WT_AI.en).replace("%",a||"Wikimedia Commons"):a; return {f:s.p.f,a:ai,l:s.p.l||"",u:s.p.u||""}; }); }
function wtQ(D,pd,l){ var total=D.total, lv=pd.lv||0, o={lv:lv,total:total,ok:pd.ok||0,sk:pd.sk||0,ht:pd.ht||0};
  if(lv>=total) return Object.assign(o,{done:true,full:total>0&&!(pd.sk>0)?1:0});
  var s=pgItem(D,lv); if(!s) return Object.assign(o,{wait:true});   // 받아 둔 곳 끝 — 연결되면 이어서
  if(pd.hk!==s.id){ pd.hk=s.id; pd.h=1; pd.fail=0; pd.qa=0; pd.qr=Date.now(); }
  var Hh=(s.h&&(s.h[l]&&s.h[l].length>=WT_MAXH?s.h[l]:s.h.en))||[]; if(Hh.length<WT_MAXH) return Object.assign(o,{wait:true});
  var h=Math.max(1,Math.min(WT_MAXH,pd.h||1));
  return Object.assign(o,{el:qtElO(pd),run:pd.qr?1:0,tier:s.t,ti:lv-D.tf[s.t]+1,tn:D.tn[s.t],h:h,max:WT_MAXH,hints:Hh.slice(0,h),cam:wtCam(s,h),fail:pd.fail?1:0},s.p&&s.p.m?{pm:s.p.m}:{}); }
function wtMe(D,pd){ var total=D.total, lv=pd.lv||0, li=Math.min(lv,total-1), t=pgTier(D,li), done=total>0&&lv>=total, s=pgItem(D,lv);
  return {st:pd.st||0,lv:lv,ok:pd.ok||0,sk:pd.sk||0,ht:pd.ht||0,fail:pd.fail&&!done?1:0,h:!done&&s&&pd.hk===s.id?pd.h||1:0,tier:t,ti:t?li-D.tf[t]+1:0,tn:t?D.tn[t]:0,done:done?1:0,full:done&&!(pd.sk>0)?1:0,agreed:true}; }
var WTR={
 "/npg/wt/board":function(b,P){ var D=P.wt; return {ok:true,kind:"wtreasure",open:D.items.length>0,now:Date.now(),total:D.total,tn:D.tn,maxh:WT_MAXH,rank:[],rankN:0,play:0,_off:1,_prac:1,me:wtMe(D,gSt("wt",P))}; },
 "/npg/wt/run":function(b,P){ return qtRunO("wt",b,P); },
 "/npg/wt/start":function(b,P){ if(b.force) return pgCut(); var pd=gSt("wt",P); if(pd.hk&&!pd.qr) pd.qr=Date.now(); var q=wtQ(P.wt,pd,kbL(b)); gSv("wt",pd); return {ok:true,q:q}; },
 "/npg/wt/hint":function(b,P){ var D=P.wt, pd=gSt("wt",P), q=wtQ(D,pd,kbL(b)); if(!q.done&&!q.wait&&!pd.fail&&(pd.h||1)<WT_MAXH){ pd.h=(pd.h||1)+1; q=wtQ(D,pd,kbL(b)); } gSv("wt",pd); return {ok:true,q:q}; },
 "/npg/wt/ans":function(b,P){ return wtCc(P.wtcv).then(function(CC){ var D=P.wt, now=Date.now(), pd=gSt("wt",P), l=kbL(b);   // 12-03 나라 모양을 먼저(담아 둔 것) — 허브와 같은 판정
   var q0=wtQ(D,pd,l); if(q0.done||q0.wait||pd.fail){ gSv("wt",pd); return {ok:true,right:false,fail:pd.fail?1:0,q:q0}; }
   var la=Number(b.lat), lo=Number(b.lng); if(!isFinite(la)||!isFinite(lo)||Math.abs(la)>90) return {ok:false,err:"bad"};
   var s=pgItem(D,pd.lv);
   if(!wtHit(s,la,lo,CC)){ pd.miss=(pd.miss||0)+1; if((pd.h||1)>=WT_MAXH) pd.fail=1; gSv("wt",pd); return pd.fail?{ok:true,right:false,fail:1,q:wtQ(D,pd,l)}:{ok:true,right:false}; }
   pqPush({g:"wt",k:s.id,a:"ok",h:pd.h||1,t:now,x:[la,lo],el:qtElO(pd,now)});
   pd.ht=(pd.ht||0)+(pd.h||1); pd.ok=(pd.ok||0)+1; pd.at=now; pd.lv=(pd.lv||0)+1; pd.hk=""; pd.h=0; pd.fail=0; var up=pgUp(D,pd.lv,s.t), q=wtQ(D,pd,l); gSv("wt",pd); cnt("wt");
   return wtPh(s,l).then(function(ph){ return {ok:true,right:true,nm:(s.nm&&(s.nm[l]||s.nm.en))||"",ds:(s.ds&&(s.ds[l]||s.ds.en))||"",ph:ph,rv:wtRv(s),up:up,done:!!q.done,full:q.full||0,okn:pd.ok,sk:pd.sk||0,q:q}; }); }); },   // 12-03 rv = 정확한 자리 + 작은 사진
 "/npg/wt/fail":function(b,P){ var D=P.wt, now=Date.now(), pd=gSt("wt",P), l=kbL(b);
   if(!pd.fail){ var q1=wtQ(D,pd,l); gSv("wt",pd); return {ok:true,q:q1}; }
   if(b.act!=="retry"&&b.act!=="skip") return {ok:false,err:"act"};
   var s=pgItem(D,pd.lv); pqPush({g:"wt",k:s.id,a:b.act,h:pd.h||WT_MAXH,t:now}); pd.ht=(pd.ht||0)+(pd.h||WT_MAXH);
   if(b.act==="retry"){ pd.h=1; pd.fail=0; pd.rt=(pd.rt||0)+1; var q2=wtQ(D,pd,l); gSv("wt",pd); return {ok:true,q:q2}; }
   pd.sk=(pd.sk||0)+1; pd.lv=(pd.lv||0)+1; pd.hk=""; pd.h=0; pd.fail=0; var up=pgUp(D,pd.lv,s.t), q=wtQ(D,pd,l); gSv("wt",pd); cnt("wt");
   return {ok:true,skip:1,up:up,done:!!q.done,full:0,okn:pd.ok||0,sk:pd.sk,rv:wtRv(s),q:q}; }   // 12-03 「계속」 뒤에도 정확한 자리 + 작은 사진
};
// 머니퍼즐 (허브 mp_hub.js mpAct 와 같은 셈 · 승급·만렙도)
var MP_MAXH=5;
function mpQ(D,pd,l){ var total=D.total, lv=pd.lv||0, o={lv:lv,total:total,ok:pd.ok||0,sk:pd.sk||0,ht:pd.ht||0};
  if(lv>=total) return Object.assign(o,{done:true,full:total>0&&!(pd.sk>0)?1:0});
  var s=pgItem(D,lv); if(!s) return Object.assign(o,{wait:true});
  if(pd.hk!==s.c){ pd.hk=s.c; pd.h=0; pd.fail=0; pd.qa=0; pd.qr=Date.now(); }
  var Hh=(s.h&&(s.h[l]||s.h.en))||[], h=Math.max(0,Math.min(MP_MAXH,pd.h||0));
  return Object.assign(o,{el:qtElO(pd),run:pd.qr?1:0,tier:s.t,ti:lv-D.tf[s.t]+1,tn:D.tn[s.t],h:h,max:MP_MAXH,hints:Hh.slice(0,h),im:s.im,iw:s.iw,ih:s.ih,fail:pd.fail?1:0},s.k==="u"?{k:"u",n:s.a.length,x:s.x||[],cu:(s.cu&&(s.cu[l]||s.cu.en))||""}:{}); }
function mpMe(D,pd){ var total=D.total, lv=pd.lv||0, li=Math.min(lv,total-1), t=pgTier(D,li), done=total>0&&lv>=total, s=pgItem(D,lv);
  return {st:pd.st||0,lv:lv,ok:pd.ok||0,sk:pd.sk||0,ht:pd.ht||0,fail:pd.fail&&!done?1:0,h:!done&&s&&pd.hk===s.c?pd.h||0:0,tier:t,ti:t?li-D.tf[t]+1:0,tn:t?D.tn[t]:0,done:done?1:0,full:done&&!(pd.sk>0)?1:0,agreed:true}; }
function mpCard(s,l,cc){ var nm=s.n&&(s.n[cc]||s.n[s.a[0]])||{}, nms={}; s.a.forEach(function(k){ nms[k]=(s.n&&s.n[k]&&(s.n[k][l]||s.n[k].en))||k; });
  var o; if(s.k==="u") o={uq:1,nm:(s.ct&&(s.ct[l]||s.ct.en))||"",ds:(s.cd&&(s.cd[l]||s.cd.en))||"",nms:nms,set:s.a,cu:(s.cu&&(s.cu[l]||s.cu.en))||"",dn:"",u:"",un:"",cr:(s.cr&&(s.cr[l]||s.cr.en))||"",pg:s.pg||"",im:s.ia||s.im};
  else o={nm:nm[l]||nm.en||"",nms:nms,set:s.a,cu:(s.cu&&(s.cu[l]||s.cu.en))||"",dn:s.dn||"",u:s.u||"",ds:(s.ds&&(s.ds[l]||s.ds.en))||"",un:s.un?(s.un[l]||s.un.en):"",cr:(s.cr&&(s.cr[l]||s.cr.en))||"",pg:s.pg||"",im:s.ia||s.im,cx:(s.cx&&(s.cx[l]||s.cx.en))||""};
  if(!s.ia||s.ia===s.im) return Promise.resolve(o); return inCache(PZB+"mpb/"+s.ia).then(function(ok){ if(!ok) o.im=s.im; return o; }); }   // 흐리지 않은 원래 그림은 이 기기에 담긴 것만(없으면 문제 그림)
var MPR={
 "/npg/mp/board":function(b,P){ var D=P.mp; return {ok:true,kind:"mpuzzle",open:D.items.length>0,now:Date.now(),total:D.total,tn:D.tn,maxh:MP_MAXH,rank:[],rankN:0,play:0,_off:1,_prac:1,me:mpMe(D,gSt("mp",P))}; },
 "/npg/mp/run":function(b,P){ return qtRunO("mp",b,P); },
 "/npg/mp/start":function(b,P){ if(b.force) return pgCut(); var pd=gSt("mp",P); if(pd.hk&&!pd.qr) pd.qr=Date.now(); var q=mpQ(P.mp,pd,kbL(b)); gSv("mp",pd); return {ok:true,q:q}; },
 "/npg/mp/hint":function(b,P){ var D=P.mp, pd=gSt("mp",P), q=mpQ(D,pd,kbL(b)); if(!q.done&&!q.wait&&!pd.fail&&(pd.h||0)<MP_MAXH){ pd.h=(pd.h||0)+1; q=mpQ(D,pd,kbL(b)); } gSv("mp",pd); return {ok:true,q:q}; },
 "/npg/mp/ans":function(b,P){ var D=P.mp, now=Date.now(), pd=gSt("mp",P), l=kbL(b);
   var q0=mpQ(D,pd,l); if(q0.done||q0.wait||pd.fail){ gSv("mp",pd); return {ok:true,right:false,fail:pd.fail?1:0,q:q0}; }
   var s=pgItem(D,pd.lv);
   var miss=function(ex){ pd.miss=(pd.miss||0)+1; if((pd.h||0)>=MP_MAXH) pd.fail=1; gSv("mp",pd); return Object.assign(pd.fail?{ok:true,right:false,fail:1,q:mpQ(D,pd,l)}:{ok:true,right:false},ex||{}); };
   var hit=function(cc,x){ pqPush({g:"mp",k:s.c,a:"ok",h:pd.h||0,t:now,x:x,el:qtElO(pd,now)}); pd.ht=(pd.ht||0)+(pd.h||0); pd.ok=(pd.ok||0)+1; pd.at=now; pd.lv=(pd.lv||0)+1; pd.hk=""; pd.h=0; pd.fail=0;
     var up=pgUp(D,pd.lv,s.t), q=mpQ(D,pd,l); gSv("mp",pd); cnt("mp");
     return mpCard(s,l,cc).then(function(cd){ return Object.assign({ok:true,right:true,up:up,done:!!q.done,full:q.full||0,okn:pd.ok,sk:pd.sk||0,q:q},cd); }); };
   if(s.k==="u"){ var sel=[], seenS={}; (Array.isArray(b.ccs)?b.ccs:[]).map(String).forEach(function(x){ if(/^[A-Z]{3}$/.test(x)&&!seenS[x]){ seenS[x]=1; sel.push(x); } }); sel=sel.slice(0,60);
     if(!sel.length) return {ok:false,err:"bad"}; var hn=sel.filter(function(x){ return s.a.indexOf(x)>=0; }).length;
     if(hn!==s.a.length||sel.length!==s.a.length) return miss({uk:hn,us2:sel.length,un2:s.a.length});
     return hit(s.a[0],sel); }
   var cc=String(b.cc||""); if(!/^[A-Z]{3}$/.test(cc)) return {ok:false,err:"bad"};
   if(s.a.indexOf(cc)<0) return miss((s.us||[]).indexOf(cc)>=0?{us:1}:{});
   return hit(cc,cc); },
 "/npg/mp/fail":function(b,P){ var D=P.mp, now=Date.now(), pd=gSt("mp",P), l=kbL(b);
   if(!pd.fail){ var q1=mpQ(D,pd,l); gSv("mp",pd); return {ok:true,q:q1}; }
   if(b.act!=="retry"&&b.act!=="skip") return {ok:false,err:"act"};
   var s=pgItem(D,pd.lv); pqPush({g:"mp",k:s.c,a:b.act,h:pd.h||MP_MAXH,t:now}); pd.ht=(pd.ht||0)+(pd.h||MP_MAXH);
   if(b.act==="retry"){ pd.h=0; pd.fail=0; pd.rt=(pd.rt||0)+1; var q2=mpQ(D,pd,l); gSv("mp",pd); return {ok:true,q:q2}; }
   pd.sk=(pd.sk||0)+1; pd.lv=(pd.lv||0)+1; pd.hk=""; pd.h=0; pd.fail=0; var up=pgUp(D,pd.lv,s.t), q=mpQ(D,pd,l); gSv("mp",pd); cnt("mp");
   return {ok:true,skip:1,up:up,done:!!q.done,full:0,okn:pd.ok||0,sk:pd.sk,q:q}; }
};
// 숫자 빙고 「빙고」(nb) — 판이 날짜·단계·판 순서로 정해지는 공통 셈(허브 nbGen·nbScore·nbVerify)이 앱 쪽에도 들어오면 여기에 기기 셈(/npg/nb/*)을 붙이고,
//   끝난 판은 PZOFF.nbRec({day,tier,idx,mk,…}) 로 쌓아 /npg/off/prog(g "nb")로 보냄 — 허브 offProg 의 nb 자리에서 nbVerify 로 다시 셈해 진행·순위에 (지금은 허브가 later 로 돌려주고 기기는 남겨 둠)
function nbRec(r){ if(r&&typeof r==="object") pqPush(Object.assign({},r,{g:"nb",t:r.t||Date.now()})); }
// 숫자 빙고 「빙고」 (12-02 빙고 에이전트 완성 — 판·점수 셈 window.NBCORE = 허브 nbGen·nbScore 와 같음) — 허브 nbAct 와 같은 셈을 기기에서
//   인터넷 없이 하는 판 번호 = 그날 그 단계 1001번부터(온라인 판 번호와 겹치지 않게, 하루 단계마다 200판까지) · 진행(열린 단계·맞힌 판·만렙)은 온라인에서 마지막으로 본 것에서 이어서
//   판이 끝나면 {day, tier, idx, mk, st, t} 를 쌓아 연결되면 /npg/off/prog(g "nb") → 허브가 같은 판으로 다시 셈해 맞힌 판·승급·만렙·그날 순위에
var NB_GR=1500, NB_MKMAX=400, NB_OFF0=1000, NB_OFFMAX=200;
function nbK(){ return window.NBCORE||null; }
var NB_CLR0=[0,1,2,5,10];   /* 12-02 숫자 빙고 「맞힌 판」 줄 기준 — 평소엔 NBCORE.clr(허브 NB_CLR 와 같음)을 쓰고, 없을 때만 이 값 */
function nbP(){ var c=(lj("pz_off_c")||{}).nb||{}, p=lj("pz_off_nb");   // 온라인 진행이 더 새것이고 보낼 판이 없으면 온라인 진행에서 다시 시작
  if(!p||((c.at||0)>(p.b||0)&&!pqHas("nb")&&!(p.g&&!p.g.over))) p={tu:c.tu||1,w:c.w||{},max:c.max||0,mxn:c.mxn||0,b:c.at||Date.now(),set:0,n:0,dn:null,g:null};
  return p; }
function nbV2(g){ return g?{id:g.id,tier:g.tier,day:g.day,idx:g.idx,iv:g.iv||0,st:g.st,end:g.end,mk:g.mk||[],sc:g.sc||0,bl:g.bl||0,ok:g.ok||0,bad:g.bad||0,clr:g.clr?1:0,up:g.up||0,mx:g.mx?1:0,over:g.over?1:0}:null; }
function nbMe2(p,now){ var d=kday(now), bd=p.bd&&p.bd.d===d?p.bd:null; return {agreed:true,g:nbV2(p.g),ru:0,set:0,tu:p.tu||1,w:p.w||{},max:p.max||0,mxn:p.mxn||0,best:bd?bd.sc:0,bt:bd?bd.t:{}}; }
function nbFin2(p,now){ var g=p.g; if(!g||g.over||now<=g.end+NB_GR) return false; g.over=1; p.le=g.end; p.ru=0; p.set=0;   // 12-04 빙고 쉬는 시간 없앰
  if((g.mk||[]).length) pqPush({g:"nb",day:g.day,tier:g.tier,idx:g.idx,iv:g.iv||0,mk:g.mk,st:g.st,t:g.end}); cnt("kb"); return true; }   // 끝난 판 → 보낼 기록 · 판 수 통계는 빙고 자리(kb)
var NBR={
 "/npg/nb/board":function(b){ var K=nbK(), now=Date.now(), p=nbP(); if(nbFin2(p,now)) lj("pz_off_nb",p);
   return {ok:true,kind:"nbingo",open:!!K,now:now,day:kday(now),dur:(K&&K.dur)||120000,rest:KB_REST,sets:KB_SET,clr:(K&&K.clr)||NB_CLR0,upn:KB_UPN,free:1,rk:{},play:0,me:nbMe2(p,now),_off:1,_prac:1}; },   /* 12-02 숫자 빙고 줄 기준 = NBCORE.clr(허브 NB_CLR 와 같음) · 12-06 free:1 = 게임앱은 네 단계 모두 열림(허브 nbBoard 와 같음) */
 "/npg/nb/start":function(b){ var K=nbK(), now=Date.now(), p=nbP(), fin=nbFin2(p,now), g=p.g, sv=function(){ lj("pz_off_nb",p); }; if(!K) return {ok:false,err:"off"};
   if(g&&!g.over) return {ok:true,now:now,me:nbMe2(p,now)};
   var tier=Math.max(1,Math.min(4,parseInt(b.tier,10)||1));   // 12-06 사장님 — 게임앱은 단계 잠금 없음(옛 「열린 단계까지만」 뺌, 허브 nbAct 와 같음)
   var day=kday(now); if(!p.dn||p.dn.d!==day) p.dn={d:day}; if((p.dn[tier]||0)>=NB_OFFMAX){ if(fin) sv(); return {ok:false,err:"many",now:now,me:nbMe2(p,now)}; }
   if(p.le&&now-p.le>=KB_REST) p.set=0; p.dn[tier]=(p.dn[tier]||0)+1;
   p.ru=0; p.set=(p.set||0)+1; p.n=(p.n||0)+1;
   var cc=(lj("pz_off_c")||{}).nb||{}, iv=cc.ivs&&K.iv?K.iv(tier,b.iv):0;   // 12-07 고른 부르는 간격 — 이 기기가 iv 를 받는 허브(me.ivs)를 본 뒤에만(아니면 단계 기본 · 연결되면 허브가 같은 간격으로 다시 셈)
   p.g={id:"o"+p.n,tier:tier,day:day,idx:NB_OFF0+p.dn[tier],iv:iv,st:now,end:now+((K&&K.dur)||120000),mk:[],sc:0,bl:0,ok:0,bad:0,clr:0,up:0,mx:0,over:0};
   sv(); return {ok:true,now:now,me:nbMe2(p,now)}; },
 "/npg/nb/mark":function(b){ var K=nbK(), now=Date.now(), p=nbP(), fin=nbFin2(p,now), g=p.g, me=function(){ return nbMe2(p,now); };
   if(!K||!g||g.over||String(b.g)!==String(g.id)){ if(fin) lj("pz_off_nb",p); return {ok:false,err:"over",now:now,me:me()}; }
   var t=now-g.st, c=parseInt(b.c,10), i=parseInt(b.i,10);
   if(t>g.end-g.st+NB_GR) return {ok:false,err:"over",now:now,me:me()};
   if(!(c>=0&&c<K.cfg[g.tier].c&&i>=0&&i<25)) return {ok:false,err:"bad"};
   if((g.mk||[]).length>=NB_MKMAX) return {ok:false,err:"many",now:now,me:me()};
   g.mk=g.mk||[]; g.mk.push([c,i,t]);
   var R=K.score(K.gen(g.day,g.tier,g.idx,g.iv),g.mk), e=R.ev.length&&R.ev[R.ev.length-1][0]===g.mk.length-1?R.ev[R.ev.length-1]:null;
   if(!e){ g.mk.pop(); lj("pz_off_nb",p); return {ok:true,now:now,r:null,me:me()}; }
   g.sc=R.sc; g.bl=R.bl; g.ok=R.ok; g.bad=R.bad;
   if(!g.clr&&g.bl>=((K&&K.clr)||NB_CLR0)[g.tier]){ g.clr=1; p.w=p.w||{}; p.w[g.tier]=(p.w[g.tier]||0)+1;   // 맞힌 판(줄 기준 NBCORE.clr — 12-02 초급 1·중급 2·고급 5·전문가 10) · 승급 · 만렙(몇 번째 달성은 연결된 뒤 허브가 매김)
     var tu0=p.tu||1; if(g.tier===tu0&&g.tier<4&&p.w[g.tier]>=KB_UPN[g.tier]) p.tu=g.tier+1;   // 12-06 게임앱 = 승급 알림 없음(g.up 안 줌 · p.tu 는 허브 nbLvUp 처럼 조용히)
     if(g.tier===4&&p.w[4]>=KB_UPN[4]&&!p.max){ p.max=now; g.mx=1; } }   // 12-06 만렙 = 전문가 맞힌 판 25판(아래 단계 안 거쳐도)
   var d=g.day; if(!p.bd||p.bd.d!==d) p.bd={d:d,sc:0,t:{}}; if(g.sc>(p.bd.t[g.tier]||0)) p.bd.t[g.tier]=g.sc; if(g.sc>p.bd.sc) p.bd.sc=g.sc;
   lj("pz_off_nb",p); return {ok:true,now:now,r:{pt:e[1],nl:e[2]},me:me()}; }
};
// ── 허브 대신 답하기 (event.js post 가 인터넷이 없을 때 부름)
function post(p,b){ b=b||{};
  if(NBR[p]) return Promise.resolve(NBR[p](b));
  if(SDR[p]) return sdBank().then(function(){ return SDR[p](b); }).catch(function(){ return {ok:false,err:"off"}; });
  if(KBR[p]||WTR[p]||MPR[p]||THR[p]) return packLoad().then(function(P){ return (KBR[p]||WTR[p]||MPR[p]||THR[p])(b,P); });
  return Promise.resolve({ok:false,err:"off"}); }   // 이번 주 이벤트·명소 맞히기·규칙 동의·숫자 빙고(아직) 등은 인터넷이 있을 때만
// ── 인터넷 없이 하기 자료 받기
var PKB=null;
function connOk(){ var c=navigator.connection; if(!c) return true; if(c.saveData) return false; return c.type!=="cellular"; }   // 휴대폰 데이터·데이터 절약이면 그림은 저절로 받지 않음(글만)
function autoPack(force){ if(on()||PKB) return; var m=lj("pz_off_pk"); if(!force&&m&&Date.now()-m.at<20*3600000&&(m.u||"")===(sess()?sess().slice(-12):"")) return; pack(!connOk()); }
var PSY=null;
function syncProg(){ if(PSY) return PSY; var q=pqAll(); if(!q.length||!sess()||on()) return Promise.resolve(0);   // 12-02 인터넷 없이 푼 보물상자·세계 보물상자·머니퍼즐 → 허브가 다시 판정해 진행·순위에
  PSY=fetch(H()+"/npg/off/prog",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sess:sess(),l:lg(),dn:Date.now(),recs:q})}).then(function(r){ return r.json(); })
    .then(function(j){ var n=0; if(!j||!j.ok) return 0; var res=j.res||{}; ["th","wt","mp"].forEach(function(g){ if(res[g]){ n+=res[g].n||0; lj("pz_off_"+g,null); } });
      if(res.nb){ n+=res.nb.n||0; var pn=lj("pz_off_nb"); if(pn&&!(pn.g&&!pn.g.over)) lj("pz_off_nb",null); }   // 숫자 빙고 — 허브가 다시 셈해 맞힌 판·승급·순위에 · 기기 진행은 다음에 허브 진행에서 새로
      lj("pz_off_pq",pqAll().slice(q.length)); var o=lj("pz_off_on")||{}; ["th","wt","mp"].forEach(function(g){ if(res[g]&&res[g].lv!=null) o[g]=Object.assign({},o[g]||{},{lv:res[g].lv,at:Date.now(),h:0,fail:0}); }); lj("pz_off_on",o); PACK=null; return n; })   // 보낸 기록은 지우고(허브가 받거나 거른 것) 다음 자료는 허브 진행에서 새로
    .catch(function(){ return 0; }).then(function(n){ PSY=null; return n; });
  return PSY; }
function thUrls(items){ if(!items||!items.length) return Promise.resolve([]); var get=function(p){ return fetch(new URL(p,document.baseURI).href).then(function(r){ return r.json(); }).catch(function(){ return null; }); };   // 국내 보물상자 앞으로 풀 판의 지역 지도·구 바탕 그림·그 구 명소 그림(구 화면의 잘게 나눈 그림은 온라인에서 본 것만)
  return Promise.all([get("data/gu_seoul.json"),get("data/gu_busan.json"),get("data/spots_all.json")]).then(function(a){ var u=[], CITY=window.CITY||{}, sp={}; ((a[2]||{}).c||[]).forEach(function(c){ sp[c[0]]=c[1]; });
    items.forEach(function(it){ var z=it.z||{}; (z.p||[]).forEach(function(v){ if(CITY[v]&&CITY[v].img) u.push(CITY[v].img); if(CITY[v]&&CITY[v].data&&window.NAVI_V) u.push("data/maps/"+v+".json?v="+window.NAVI_V); });   /* 12-03 점검: 지역 자료(명소 이름·설명)도 — 없으면 인터넷 없이 맞힌 정답 카드에 이름·설명이 비어 나왔음 */ if(it.im) u.push(it.im);
      if(z.g) [a[0],a[1]].forEach(function(G){ ((G&&G.gus)||[]).forEach(function(gu){ if(gu.g!==z.g) return; if(gu.b&&gu.b.i) u.push(gu.b.i); (gu.keys||[]).forEach(function(k){ if(sp[k]) u.push(sp[k]); }); }); }); });
    return u.map(function(x){ return new URL(x,document.baseURI).href; }); }); }
function urlsOf(j){ var u=[], seen={}; var add=function(x){ if(x&&!seen[x]){ seen[x]=1; u.push(x); } };
  if(j.wt&&j.wt.length){ if(C.ml){ add(C.ml+"maplibre-gl.js"); add(C.ml+"maplibre-gl.css"); } if(C.wtjs) add(PZB+C.wtjs); if(C.wtbd) add(PZB+C.wtbd);
    if(C.gibs) for(var z=0;z<=4;z++) for(var y=0;y<(1<<z);y++) for(var x=0;x<(1<<z);x++) add(C.gibs.replace("{z}",z).replace("{y}",y).replace("{x}",x));   // 지구본 바탕 위성 사진 0~4단계(341장) — 더 가까운 단계는 온라인에서 본 것만
    j.wt.forEach(function(s){ if(s.p&&s.p.m) add(PZB+"wtp/"+s.p.m); }); }   // 모자이크용 작은 사진
  if(j.mp&&j.mp.length){ if(C.mpjs) add(PZB+C.mpjs); if(C.mpmap) add(PZB+C.mpmap); j.mp.forEach(function(s){ if(s.im) add(PZB+"mpb/"+s.im); }); }   // 문제 그림(흐린 것) — 원래 그림은 온라인에서 본 것만
  return thUrls(j.th).then(function(t){ t.forEach(add); return u; }); }
function fetchAll(us){ if(!window.caches) return Promise.resolve(0); var i=0, got=0, keep={};
  us.forEach(function(u){ keep[new URL(u,document.baseURI).href]=1; });
  return caches.open(PKC).then(function(c){ var one=function(){ if(i>=us.length) return Promise.resolve(); var url=us[i++];
      return caches.match(url).then(function(m){ if(m) return c.match(url).then(function(m2){ if(!m2) return c.put(url,m.clone()).then(function(){ return caches.open("pz-rt").then(function(rt){ return rt.delete(url); }); }); });   // 이미 담긴 것(온라인에서 본 것)은 연습 판 담음으로 옮김(두 번 담지 않게)
        return fetch(url,{mode:"cors",credentials:"omit",cache:"no-store"}).then(function(r){ if(r.ok){ got++; return c.put(url,r); } }); }).catch(function(){}).then(one); };   // no-store = 서비스 워커가 pz-rt 에 또 담지 않음
    return Promise.all([one(),one(),one(),one()]).then(function(){ return c.keys(); }).then(function(ks){ return Promise.all(ks.filter(function(k){ return !keep[k.url]; }).map(function(k){ return c.delete(k); })); }).then(function(){ return got; }); }); }   // 이번 자료에 없는 옛 그림은 지움
function pack(textOnly){ if(PKB) return PKB; if(on()||!window.caches) return Promise.resolve(null);
  PKB=(pqHas()?syncProg():Promise.resolve(0)).then(function(){ if(pqHas()) throw 0;   // 인터넷 없이 푼 기록을 먼저 보내고(못 보냈으면 자료를 바꾸지 않음) 허브 진행에서 새 자료
    return fetch(H()+"/npg/off/pack",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sess:sess(),l:lg()})}); }).then(function(r){ return r.json(); }).then(function(j){ if(!j||!j.ok) throw 0;
      var body=JSON.stringify(j); return caches.open(OC).then(function(c){ return c.put(PK_URL,new Response(body,{headers:{"Content-Type":"application/json"}})); }).then(function(){ return j.wt&&j.wt.length?ccSave(j.wtcv):0; }).then(function(){ return textOnly?0:urlsOf(j).then(fetchAll); }).then(function(){   // 휴대폰 데이터면 글만(그림은 와이파이에서) · 12-03 세계 보물상자 나라 모양(판정 자료)은 글처럼 늘 담음
        var n={kb:0,th:(j.th||[]).length,wt:(j.wt||[]).length,mp:(j.mp||[]).length}; for(var t=1;t<=4;t++) n.kb+=((j.kb||{})[t]||[]).length;
        var m={at:Date.now(),n:n,u:sess()?sess().slice(-12):""}; lj("pz_off_pk",m); PACK=null; try{ if(navigator.storage&&navigator.storage.persist) navigator.storage.persist(); }catch(e){} return m; }); })
    .catch(function(){ return null; }).then(function(m){ PKB=null; paintMenu(m===null?1:0); return m; });
  paintMenu(); return PKB; }
// ── ☰ 메뉴 칸 (event.js gmMenu 가 넣음)
function menuH(){ return '<div class="pzm" id="pzMenu"></div>'; }
function paintMenu(err){ var d=document.getElementById("pzMenu"); if(!d) return; var m=lj("pz_off_pk"), q=sdQ().filter(function(r){ return !r.s; }).length;
  var st=m?L(TX.mAt).replace("{d}",new Date(m.at).toLocaleString(lg()==="zhs"?"zh-CN":lg()==="zht"?"zh-TW":lg()==="ar"?"ar-u-nu-latn":lg()==="ne"?"ne-u-nu-latn":lg(),{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})):L(TX.mNo);
  var cnt=m&&m.n?' · '+L(TX.mCnt).replace("{kb}",m.n.kb).replace("{th}",m.n.th).replace("{wt}",m.n.wt).replace("{mp}",m.n.mp):"";
  d.innerHTML='<div class="eghd">'+esc(L(TX.mT))+'</div><div class="pzml" style="white-space:pre-line">'+esc(L(TX.mS2))+'</div>'
    +'<button type="button" class="pzmb"'+(PKB||on()?' disabled':'')+'>'+esc(L(PKB?TX.mIng:m?TX.mRe:TX.mGet))+'</button>'+(err?'<small style="color:#F24A3C">'+esc(L(TX.mErr))+'</small>':'');   /* 12-12 사장님 「너무 길어」 — 두 문장+단추만 */
  d.querySelector(".pzmb").onclick=function(){ pack(); };
  try{ if(navigator.storage&&navigator.storage.estimate) navigator.storage.estimate().then(function(e){ var s=d.querySelector(".pzsz"); if(s&&e&&e.usage) s.textContent=L(TX.mSz).replace("{n}",(e.usage/1048576).toFixed(1)); }); }catch(e){} }
function menuWire(){ paintMenu(); }
// ── 서비스 워커 달기 (게임앱 사이트 PZB 아래 전체)
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)) window.addEventListener("load",function(){ try{ navigator.serviceWorker.register(PZB+"sw.js",{scope:PZB,updateViaCache:"none"}).catch(function(){}); }catch(e){} });
if(navigator.onLine===false){ OFF=1; }
document.addEventListener("DOMContentLoaded",function(){ bar(); if(!on()) setTimeout(function(){ Promise.all([sync(),syncProg()]).then(function(a){ var K=evk(); if(K&&K.toast&&(a[0]||a[1])) K.toast(a[0]?L(TX.sent).replace("{n}",a[0]):L(TX.sentP),"#1d7a35"); if(a[1]&&K&&document.getElementById("evBox")&&!(K.mode&&K.mode())) try{ K.load(); }catch(e){} }); statSync(); },4000); });   // 온라인으로 열면 남은 기록(스도쿠·보물상자·세계 보물상자·머니퍼즐)·방문·판 수를 보냄
function reset(g){   /* 12-04 「이 게임 기록 초기화」 — 이 게임의 기기 진행·보낼 기록 지움(쉬는 시간·하루 기록은 그대로) */
  try{ lj("pz_off_pq",pqAll().filter(function(e){ return e.g!==g; })); }catch(e){}
  try{ var o=lj("pz_off_on")||{}; if(o[g]){ delete o[g]; lj("pz_off_on",o); } }catch(e){}
  if(g==="th"||g==="wt"||g==="mp") lj("pz_off_"+g,null);
  if(g==="sd"){ lj("pz_off_q",null); var s=lj("pz_off_sd"); if(s&&s.p){ for(var l in s.p){ var pd=s.p[l]; if(pd&&pd.st&&!pd.done){ pd.st=0; pd.el=0; pd.hc=0; pd.rv=[]; pd.cu=0; pd.pen=0; } } lj("pz_off_sd",s); } }
  if(g==="nb"){ var p=lj("pz_off_nb"); if(p){ p.tu=1; p.w={}; p.max=0; p.mxn=0; lj("pz_off_nb",p); } var c=lj("pz_off_c")||{}; if(c.nb){ c.nb.tu=1; c.nb.w={}; c.nb.max=0; c.nb.mxn=0; lj("pz_off_c",c); } } }
window.PZOFF={reset:reset,on:on,post:post,seen:seen,fail:fail,mark:mark,tag:tag,rankH:rankH,menuH:menuH,menuWire:menuWire,pack:pack,sync:sync,visit:visit,statSync:statSync,syncProg:syncProg,nbRec:nbRec,
  _t:{sdPuz:function(d,n,l){ return sdBank().then(function(){ return sdPuz(d,n,l); }); },kday:kday,zLad:zLad,wtHit:wtHit,wtCam:wtCam,urlsOf:urlsOf,wtCc:wtCc,wtCcPrep:wtCcPrep,wtInCc:wtInCc,wtRv:wtRv}};   // _t = 시험용(허브 셈과 같은지 맞춰 보기) · 12-03 나라 안 판정
})();
