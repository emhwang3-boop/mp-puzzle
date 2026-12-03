/* 머니퍼즐 (세계 지폐로 나라 맞히기 · 게임앱 전용 — 사장님 12-02) — event.js 가 게임앱 독립 사이트(PZ_APP)에서 「머니퍼즐」 판을 받을 때 불러온다
 *  · 바탕 = 태평양이 가운데인 세계지도(밀러 도법, 가운데 경도 150°) — Natural Earth 50m 나라 경계(한국 관점, 크림반도는 우크라이나)를 캔버스에 직접 그림(바깥 지도 타일 없음) · mp_map.json
 *  · 문제 = 그 나라 최고액권 앞면(실제 사진·견본 표시) — 시작하면 태평양 한가운데에 크게, 지도를 만지면 위 창의 작은 칸으로 들어감 · 누르면 크게(두 손가락 확대)
 *  · 지도를 누르면 그 나라 코드를 허브(/npg/mp/ans)에 보냄 — 정답 나라는 허브만 안다 · 정답이면 그 나라(여러 나라 화폐면 쓰는 나라 모두)를 밝은 초록으로 + 나라 이름
 *  · 힌트(노란 전구)를 누를 때마다 하나씩: ① 공용어 ② 대륙 ③ 달러 값 ④ 앞면 인물·상징 ⑤ 결정적 힌트 · 5개를 다 본 뒤 틀리면 「못 맞힘」 → 계속 / 다시 하기
 *  · 작은 섬나라는 동그라미로 표시하고 누르는 범위를 넓힘 · 두 손가락 확대·끌기 · PC 는 휠·＋－ 단추
 *  · 글은 8개 언어(ko·en·ja·zhs·zht·es·fr·de)
 */
(function(){
"use strict";
var K=null; function k(){ if(!K&&window.EVK) K=window.EVK(); return K; }
function pzF(){ var K_=k(); return K_&&K_.pzFS?K_.pzFS():"'Segoe UI','Malgun Gothic',system-ui,sans-serif"; }   // 12-03 지도 나라 이름 글꼴 = 화면 언어별(event.js pzFS) — 일본어·중국어가 맑은 고딕으로 그려지던 것
function L(o){ return k().L(o); } function esc(s){ return k().esc(s); } function lg(){ return k().lg(); }
var PZB=window.PZB||"", IMB=PZB+"mpb/", MAPU=PZB+"mp_map.json?v=1203f";
// ── 글 (8개 언어)
var NAME={ko:"머니퍼즐",en:"Money Puzzle",ja:"マネーパズル",zhs:"金钱谜题",zht:"金錢謎題",es:"Rompecabezas del Dinero",fr:"Casse-tête de l’Argent",de:"Geldrätsel"};
var S={
 sub:{ko:"세계 지폐를 보고 나라 맞히기 · 기록이 계속 쌓여요",en:"Guess the country from its banknote · your progress keeps adding up",ja:"世界の紙幣から国を当てる・記録は積み上がります",zhs:"看世界纸币猜国家 · 记录持续累计",zht:"看世界紙幣猜國家 · 紀錄持續累計",es:"Adivina el país por su billete · tu progreso se acumula",fr:"Devine le pays d’après son billet · ta progression s’accumule",de:"Errate das Land anhand seines Geldscheins · dein Fortschritt bleibt erhalten"},
 tier:[null,{ko:"초급",en:"Beginner",ja:"初級",zhs:"初级",zht:"初級",es:"Principiante",fr:"Débutant",de:"Anfänger"},{ko:"중급",en:"Intermediate",ja:"中級",zhs:"中级",zht:"中級",es:"Intermedio",fr:"Intermédiaire",de:"Mittelstufe"},{ko:"고급",en:"Advanced",ja:"上級",zhs:"高级",zht:"高級",es:"Avanzado",fr:"Avancé",de:"Fortgeschritten"},{ko:"전문가",en:"Expert",ja:"エキスパート",zhs:"专家",zht:"專家",es:"Experto",fr:"Expert",de:"Experte"}],
 pos:{ko:"{n}번째",en:"No. {n}",ja:"{n}枚目",zhs:"第{n}张",zht:"第{n}張",es:"N.º {n}",fr:"N° {n}",de:"Nr. {n}"},
 okn:{ko:"{n}장 맞힘",en:"{n} notes",ja:"{n}枚正解",zhs:"答对{n}张",zht:"答對{n}張",es:"{n} billetes",fr:"{n} billets",de:"{n} Scheine"},
 hu:{ko:"사용한 힌트",en:"Hints used",ja:"使ったヒント",zhs:"已用提示",zht:"已用提示",es:"Pistas usadas",fr:"Indices utilisés",de:"Genutzte Tipps"},
 sk:{ko:"못 맞힌 지폐",en:"Missed",ja:"当てられなかった紙幣",zhs:"未答对",zht:"未答對",es:"Fallados",fr:"Manqués",de:"Verpasst"},
 hint:{ko:"힌트",en:"Hint",ja:"ヒント",zhs:"提示",zht:"提示",es:"Pista",fr:"Indice",de:"Tipp"},
 ln:{ko:"「시작」을 누르면 태평양 한가운데에 지폐가 나옵니다. 이 지폐를 쓰는 나라를 지도에서 누르세요.",en:"Press “Start” and a banknote appears in the middle of the Pacific. Tap the country that uses it on the map.",ja:"「スタート」を押すと太平洋の真ん中に紙幣が出ます。この紙幣を使う国を地図でタップしてください。",zhs:"按「开始」后，太平洋中央会出现一张纸币。请在地图上点击使用这张纸币的国家。",zht:"按「開始」後，太平洋中央會出現一張紙幣。請在地圖上點擊使用這張紙幣的國家。",es:"Pulsa «Empezar» y aparecerá un billete en medio del Pacífico. Toca en el mapa el país que lo usa.",fr:"Appuie sur « Commencer » : un billet apparaît au milieu du Pacifique. Touche sur la carte le pays qui l’utilise.",de:"Tippe auf „Starten“ – mitten im Pazifik erscheint ein Geldschein. Tippe auf der Karte das Land an, das ihn verwendet."},
 go:{ko:"시작",en:"Start",ja:"スタート",zhs:"开始",zht:"開始",es:"Empezar",fr:"Commencer",de:"Starten"},
 go2:{ko:"이어서 하기",en:"Continue",ja:"続きから",zhs:"继续",zht:"繼續",es:"Continuar",fr:"Continuer",de:"Weiter"},
 nw:{ko:"새 판",en:"New round",ja:"新しい回",zhs:"换新一轮",zht:"換新一輪",es:"Nueva ronda",fr:"Nouvelle partie",de:"Neue Runde"},
 quit:{ko:"그만하기",en:"Stop",ja:"やめる",zhs:"停止",zht:"停止",es:"Salir",fr:"Arrêter",de:"Beenden"},
 q:{ko:"이 지폐를 쓰는 나라를 지도에서 누르세요 (두 손가락으로 확대·이동)",en:"Tap the country that uses this banknote (pinch to zoom, drag to move)",ja:"この紙幣を使う国を地図でタップ（2本指で拡大・移動）",zhs:"请在地图上点击使用这张纸币的国家（双指缩放、拖动移动）",zht:"請在地圖上點擊使用這張紙幣的國家（雙指縮放、拖曳移動）",es:"Toca el país que usa este billete (pellizca para ampliar y arrastra para moverte)",fr:"Touche le pays qui utilise ce billet (pince pour zoomer, fais glisser pour te déplacer)",de:"Tippe das Land an, das diesen Schein verwendet (mit zwei Fingern zoomen, ziehen zum Verschieben)"},
 hb:{ko:"힌트 보기",en:"Show hint",ja:"ヒントを見る",zhs:"看提示",zht:"看提示",es:"Ver pista",fr:"Voir un indice",de:"Tipp zeigen"},
 miss:{ko:"✗ {c} — 아니에요. 다시 눌러 보세요",en:"✗ {c} — not this one. Try again",ja:"✗ {c} — 違います。もう一度タップしてください",zhs:"✗ {c} — 不是这里，再试一次",zht:"✗ {c} — 不是這裡，再試一次",es:"✗ {c}: no es este. Inténtalo de nuevo",fr:"✗ {c} — ce n’est pas ça. Réessaie",de:"✗ {c} – nicht dieses. Versuch es noch einmal"},
 sea:{ko:"바다예요 — 나라를 눌러 주세요",en:"That’s the sea — tap a country",ja:"そこは海です — 国をタップしてください",zhs:"那是海洋——请点击国家",zht:"那是海洋——請點擊國家",es:"Eso es el mar: toca un país",fr:"C’est la mer — touche un pays",de:"Das ist das Meer – tippe ein Land an"},
 right:{ko:"정답! 다음 지폐로",en:"Correct! On to the next note",ja:"正解！次の紙幣へ",zhs:"答对了！下一张纸币",zht:"答對了！下一張紙幣",es:"¡Correcto! Al siguiente billete",fr:"Bonne réponse ! Billet suivant",de:"Richtig! Weiter zum nächsten Schein"},
 last:{ko:"정답!",en:"Correct!",ja:"正解！",zhs:"答对了！",zht:"答對了！",es:"¡Correcto!",fr:"Bonne réponse !",de:"Richtig!"},
 fh:{ko:"못 맞혔어요",en:"Not this time",ja:"当てられませんでした",zhs:"这次没答对",zht:"這次沒答對",es:"Esta vez no acertaste",fr:"Pas cette fois",de:"Diesmal nicht"},
 fb:{ko:"힌트 5개를 모두 보고도 맞히지 못했어요. 「계속」을 누르면 이 지폐는 못 맞힌 것으로 기록하고 다음 지폐로 갑니다. 「다시 하기」를 누르면 이 지폐를 힌트 없이 처음부터 다시 풉니다.",en:"You saw all 5 hints but didn’t get it. “Continue” records this note as missed and moves on. “Try again” starts this note over without hints.",ja:"ヒントを5つすべて見ても当てられませんでした。「続ける」を押すと、この紙幣は当てられなかったものとして記録し、次の紙幣へ進みます。「もう一度」を押すと、この紙幣をヒントなしで最初からやり直します。",zhs:"你看完了全部5条提示仍未答对。按「继续」，这张纸币将记为未答对，并进入下一张；按「再试一次」，将不带提示从头重新挑战这张纸币。",zht:"你看完了全部5條提示仍未答對。按「繼續」，這張紙幣將記為未答對，並進入下一張；按「再試一次」，將不帶提示從頭重新挑戰這張紙幣。",es:"Viste las 5 pistas y no acertaste. «Continuar» registra este billete como fallado y pasa al siguiente. «Intentar de nuevo» vuelve a empezar este billete sin pistas.",fr:"Tu as vu les 5 indices sans trouver. « Continuer » note ce billet comme manqué et passe au suivant. « Réessayer » reprend ce billet depuis le début, sans indice.",de:"Du hast alle 5 Tipps gesehen und es nicht gefunden. „Weiter“ wertet diesen Schein als verpasst und geht zum nächsten. „Nochmal“ beginnt diesen Schein von vorn, ohne Tipps."},
 cgo:{ko:"계속",en:"Continue",ja:"続ける",zhs:"继续",zht:"繼續",es:"Continuar",fr:"Continuer",de:"Weiter"},
 cre:{ko:"다시 하기",en:"Try again",ja:"もう一度",zhs:"再试一次",zht:"再試一次",es:"Intentar de nuevo",fr:"Réessayer",de:"Nochmal"},
 up:{ko:"승급! {t}",en:"Rank up! {t}",ja:"昇級！{t}",zhs:"升级！{t}",zht:"升級！{t}",es:"¡Subes de nivel! {t}",fr:"Niveau supérieur ! {t}",de:"Aufgestiegen! {t}"},
 fin:{ko:"완주 — 못 맞힌 지폐 {n}장",en:"Finished — {n} missed",ja:"完走 — 当てられなかった紙幣 {n}枚",zhs:"完成 — 未答对 {n}张",zht:"完成 — 未答對 {n}張",es:"Completado: {n} fallados",fr:"Terminé — {n} manqués",de:"Geschafft – {n} verpasst"},
 rs:{ko:"초급 1번째부터 다시 시작할까요? 지금까지의 진행, 사용한 힌트 수, 못 맞힌 지폐가 모두 초기화됩니다.",en:"Start again from Beginner No. 1? Your progress, hints used and missed notes so far will all be reset.",ja:"初級の1枚目からやり直しますか？これまでの進み具合、使ったヒントの数、当てられなかった紙幣はすべてリセットされます。",zhs:"要从初级第1张重新开始吗？目前的进度、已用提示数和未答对的纸币将全部清零。",zht:"要從初級第1張重新開始嗎？目前的進度、已用提示數和未答對的紙幣將全部歸零。",es:"¿Empezar de nuevo desde Principiante n.º 1? Se reiniciarán tu progreso, las pistas usadas y los billetes fallados.",fr:"Recommencer à Débutant n° 1 ? Ta progression, les indices utilisés et les billets manqués seront remis à zéro.",de:"Von Anfänger Nr. 1 neu beginnen? Dein Fortschritt, die genutzten Tipps und die verpassten Scheine werden zurückgesetzt."},
 load:{ko:"지도를 불러오는 중…",en:"Loading the map…",ja:"地図を読み込み中…",zhs:"正在加载地图…",zht:"正在載入地圖…",es:"Cargando el mapa…",fr:"Chargement de la carte…",de:"Karte wird geladen…"},
 nomap:{ko:"지도를 불러오지 못했어요. 잠시 뒤 다시 해 주세요.",en:"Couldn’t load the map. Please try again in a moment.",ja:"地図を読み込めませんでした。少し後でもう一度お試しください。",zhs:"地图加载失败，请稍后再试。",zht:"地圖載入失敗，請稍後再試。",es:"No se pudo cargar el mapa. Inténtalo de nuevo en un momento.",fr:"Impossible de charger la carte. Réessaie dans un instant.",de:"Die Karte konnte nicht geladen werden. Bitte versuche es gleich noch einmal."},
 zm:{ko:"지폐 크게 보기",en:"Enlarge the banknote",ja:"紙幣を拡大",zhs:"放大纸币",zht:"放大紙幣",es:"Ampliar el billete",fr:"Agrandir le billet",de:"Schein vergrößern"},
 shared:{ko:"{u}의 {n}개 나라가 함께 쓰는 지폐 — 그중 어디를 눌러도 정답입니다.",en:"A note shared by {n} countries of {u} — any of them counts.",ja:"{u}の{n}か国が共通で使う紙幣です — どの国をタップしても正解です。",zhs:"{u}的{n}个国家共用这张纸币——点击其中任何一国都算答对。",zht:"{u}的{n}個國家共用這張紙幣——點擊其中任何一國都算答對。",es:"Billete compartido por {n} países de {u}: cualquiera de ellos vale.",fr:"Billet commun à {n} pays de {u} — n’importe lequel compte.",de:"Ein Schein, den {n} Länder von {u} gemeinsam nutzen – jedes davon zählt."},
 both:{ko:"{n}곳에서 함께 쓰는 지폐 — 그중 어디를 눌러도 정답입니다.",en:"A note used in {n} places — any of them counts.",ja:"{n}か所で共通に使われる紙幣です — どこをタップしても正解です。",zhs:"{n}个地方共用这张纸币——点击其中任何一处都算答对。",zht:"{n}個地方共用這張紙幣——點擊其中任何一處都算答對。",es:"Billete que se usa en {n} lugares: cualquiera vale.",fr:"Billet utilisé à {n} endroits — n’importe lequel compte.",de:"Ein Schein, der an {n} Orten gilt – jeder davon zählt."},
 abt:{ko:"약 {v}달러",en:"about US${v}",ja:"約{v}米ドル",zhs:"约{v}美元",zht:"約{v}美元",es:"unos {v} US$",fr:"environ {v} $ US",de:"etwa {v} US-Dollar"},
 x:{ko:"닫기",en:"Close",ja:"閉じる",zhs:"关闭",zht:"關閉",es:"Cerrar",fr:"Fermer",de:"Schließen"},
 // 12-02 남의 화폐를 쓰는 곳 퀴즈(고급)
 uq:{ko:"이 지폐({cu})를 공용 화폐로 쓰는 나라·지역을 지도에서 모두 고르세요 — 모두 {n}곳 · 발행국·회원국은 빼고 (다시 누르면 취소)",en:"Select every country or territory that uses this note ({cu}) as its official currency — {n} in all, not counting the issuer or members (tap again to unselect)",ja:"この紙幣（{cu}）を公式の通貨として使う国・地域を地図ですべて選んでください — 全部で{n}か所・発行国や加盟国は除く（もう一度タップで取り消し）",zhs:"请在地图上选出所有以这张纸币（{cu}）作为法定货币的国家或地区——共{n}处，不含发行国和成员国（再点一次取消）",zht:"請在地圖上選出所有以這張紙幣（{cu}）作為法定貨幣的國家或地區——共{n}處，不含發行國和成員國（再點一次取消）",es:"Selecciona todos los países o territorios que usan este billete ({cu}) como moneda oficial: {n} en total, sin contar el emisor ni los miembros (toca de nuevo para quitar)",fr:"Sélectionne tous les pays ou territoires qui utilisent ce billet ({cu}) comme monnaie officielle — {n} au total, sans l’émetteur ni les membres (touche à nouveau pour retirer)",de:"Wähle alle Länder oder Gebiete, die diesen Schein ({cu}) als offizielle Währung nutzen – insgesamt {n}, ohne Ausgabeland und Mitglieder (erneut tippen zum Abwählen)"},
 ux:{ko:"✗ {c} — 이 지폐를 발행하는(함께 발행하는) 곳이에요. 발행국·회원국은 빼고 고르세요",en:"✗ {c} issues (or shares) this note — leave out the issuer and members",ja:"✗ {c}はこの紙幣の発行国・加盟国です — 除いて選んでください",zhs:"✗ {c}是这张纸币的发行国或成员国——请不要选",zht:"✗ {c}是這張紙幣的發行國或成員國——請不要選",es:"✗ {c} emite (o comparte) este billete: deja fuera al emisor y los miembros",fr:"✗ {c} émet (ou partage) ce billet — laisse de côté l’émetteur et les membres",de:"✗ {c} gibt diesen Schein (mit) aus – Ausgabeland und Mitglieder bitte nicht wählen"},
 sel:{ko:"고른 곳 {k}/{n}: {list}",en:"Selected {k}/{n}: {list}",ja:"選んだ場所 {k}/{n}：{list}",zhs:"已选 {k}/{n}：{list}",zht:"已選 {k}/{n}：{list}",es:"Elegidos {k}/{n}: {list}",fr:"Sélection {k}/{n} : {list}",de:"Ausgewählt {k}/{n}: {list}"},
 chk:{ko:"확인",en:"Check",ja:"確認",zhs:"确认",zht:"確認",es:"Comprobar",fr:"Valider",de:"Prüfen"},
 uw:{ko:"✗ 아직 아니에요 — 고른 {s}곳 중 {k}곳이 맞아요 · 정답은 모두 {n}곳",en:"✗ Not yet — {k} of your {s} picks are right · {n} in total",ja:"✗ まだ違います — 選んだ{s}か所のうち{k}か所が正解・正解は全部で{n}か所",zhs:"✗ 还不对——所选{s}处中有{k}处正确·正确答案共{n}处",zht:"✗ 還不對——所選{s}處中有{k}處正確·正確答案共{n}處",es:"✗ Todavía no: {k} de tus {s} elecciones son correctas · {n} en total",fr:"✗ Pas encore — {k} de tes {s} choix sont justes · {n} au total",de:"✗ Noch nicht – {k} deiner {s} Auswahlen stimmen · insgesamt {n}"}
};
var RULES=[
 {ko:"세계 여러 나라의 가장 큰 지폐(앞면)를 보고, 그 지폐를 쓰는 나라를 세계지도에서 찾는 게임입니다. 한 판에 지폐 한 장씩 나오고 순서는 모두 같습니다. 초급·중급·고급·전문가 4단계입니다.",en:"Look at the front of a country’s highest-value banknote and find the country that uses it on a world map. One note per round, in the same order for everyone. There are 4 tiers — Beginner, Intermediate, Advanced and Expert.",ja:"世界各国の最高額紙幣（表面）を見て、その紙幣を使う国を世界地図で探すゲームです。1回に1枚ずつ出題され、順番は全員同じです。初級・中級・上級・エキスパートの4段階です。",zhs:"这是看世界各国面额最大的纸币（正面），在世界地图上找出使用这张纸币的国家的游戏。每轮一张，所有人的顺序相同。共分初级、中级、高级、专家4个阶段。",zht:"這是看世界各國面額最大的紙幣（正面），在世界地圖上找出使用這張紙幣的國家的遊戲。每輪一張，所有人的順序相同。共分初級、中級、高級、專家4個階段。",es:"Mira el anverso del billete de mayor valor de un país y encuentra en el mapamundi el país que lo usa. Un billete por ronda, en el mismo orden para todos. Hay 4 niveles: Principiante, Intermedio, Avanzado y Experto.",fr:"Regarde le recto du billet de plus grande valeur d’un pays et trouve sur la carte du monde le pays qui l’utilise. Un billet par manche, dans le même ordre pour tout le monde. Il y a 4 niveaux : Débutant, Intermédiaire, Avancé et Expert.",de:"Sieh dir die Vorderseite des wertvollsten Geldscheins eines Landes an und finde auf der Weltkarte das Land, das ihn verwendet. Ein Schein pro Runde, für alle in derselben Reihenfolge. Es gibt 4 Stufen: Anfänger, Mittelstufe, Fortgeschritten und Experte."},
 {ko:"지도는 태평양이 가운데 있는 세계지도입니다. 두 손가락으로 확대하고 끌어서 옮길 수 있으며, 작은 섬나라는 동그라미로 표시됩니다. 지폐 그림을 누르면 크게 볼 수 있습니다.",en:"The map is a world map with the Pacific in the middle. Pinch to zoom and drag to move; small island countries are shown as circles. Tap the banknote to see it larger.",ja:"地図は太平洋が真ん中にある世界地図です。2本指で拡大し、ドラッグで移動できます。小さな島国は丸で表示されます。紙幣の画像をタップすると大きく見られます。",zhs:"地图是以太平洋为中心的世界地图。可以双指缩放、拖动移动，小岛国以圆圈标示。点击纸币图片可放大查看。",zht:"地圖是以太平洋為中心的世界地圖。可以雙指縮放、拖曳移動，小島國以圓圈標示。點擊紙幣圖片可放大查看。",es:"El mapa es un mapamundi con el Pacífico en el centro. Pellizca para ampliar y arrastra para moverte; los países insulares pequeños se marcan con un círculo. Toca el billete para verlo en grande.",fr:"La carte est une carte du monde centrée sur le Pacifique. Pince pour zoomer et fais glisser pour te déplacer ; les petits pays insulaires sont marqués par un cercle. Touche le billet pour l’agrandir.",de:"Die Karte ist eine Weltkarte mit dem Pazifik in der Mitte. Mit zwei Fingern zoomen und zum Verschieben ziehen; kleine Inselstaaten sind als Kreise markiert. Tippe auf den Schein, um ihn groß zu sehen."},
 {ko:"노란 전구(힌트)를 누를 때마다 힌트가 하나씩 나옵니다(최대 5개): ① 공용어 ② 대륙 ③ 지폐의 값(미국 달러) ④ 앞면의 인물·그림 ⑤ 결정적인 힌트.",en:"Each tap on the yellow bulb (hint) reveals one more hint (up to 5): ① official language ② continent ③ the note’s value in US dollars ④ the people or images on the front ⑤ a decisive clue.",ja:"黄色い電球（ヒント）を押すたびにヒントが1つずつ出ます（最大5つ）：①公用語 ②大陸 ③紙幣の価値（米ドル） ④表面の人物・図柄 ⑤決定的なヒント。",zhs:"每按一次黄色灯泡（提示）就会多显示一条提示（最多5条）：①官方语言 ②所在大洲 ③纸币价值（美元） ④正面的人物与图案 ⑤关键提示。",zht:"每按一次黃色燈泡（提示）就會多顯示一條提示（最多5條）：①官方語言 ②所在大洲 ③紙幣價值（美元） ④正面的人物與圖案 ⑤關鍵提示。",es:"Cada vez que tocas la bombilla amarilla (pista) aparece una pista más (hasta 5): ① idioma oficial ② continente ③ valor del billete en dólares estadounidenses ④ personas o imágenes del anverso ⑤ una pista decisiva.",fr:"Chaque appui sur l’ampoule jaune (indice) révèle un indice de plus (5 au maximum) : ① langue officielle ② continent ③ valeur du billet en dollars américains ④ personnages ou images du recto ⑤ un indice décisif.",de:"Jedes Tippen auf die gelbe Glühbirne (Tipp) zeigt einen weiteren Tipp (bis zu 5): ① Amtssprache ② Kontinent ③ Wert des Scheins in US-Dollar ④ Personen oder Motive auf der Vorderseite ⑤ ein entscheidender Hinweis."},
 {ko:"정답이라고 생각하는 나라를 누르세요. 맞히면 그 나라가 초록색으로 바뀌고 이름이 나옵니다. 여러 나라가 함께 쓰는 지폐(예: 유로)는 쓰는 나라 어디를 눌러도 정답입니다. 힌트 4개까지는 틀려도 벌칙 없이 다시 누를 수 있습니다.",en:"Tap the country you think it is. If you’re right, the country turns green and its name appears. For a note shared by several countries (e.g. the euro), any of those countries counts. Up to the 4th hint, a wrong tap has no penalty — just tap again.",ja:"正解だと思う国をタップしてください。正解ならその国が緑色に変わり、名前が表示されます。複数の国が共通で使う紙幣（例：ユーロ）は、使っている国のどこをタップしても正解です。ヒント4つ目までは、間違えてもペナルティなしでもう一度タップできます。",zhs:"请点击你认为正确的国家。答对后该国会变成绿色并显示国名。多个国家共用的纸币（如欧元），点击其中任何一个使用国都算答对。看到第4条提示为止，答错也不会受罚，可以再点。",zht:"請點擊你認為正確的國家。答對後該國會變成綠色並顯示國名。多個國家共用的紙幣（如歐元），點擊其中任何一個使用國都算答對。看到第4條提示為止，答錯也不會受罰，可以再點。",es:"Toca el país que creas correcto. Si aciertas, el país se vuelve verde y aparece su nombre. Si el billete lo comparten varios países (p. ej., el euro), vale cualquiera de ellos. Hasta la 4.ª pista, un toque erróneo no tiene penalización: vuelve a intentarlo.",fr:"Touche le pays que tu penses être le bon. Si c’est juste, il devient vert et son nom s’affiche. Pour un billet commun à plusieurs pays (par ex. l’euro), n’importe lequel compte. Jusqu’au 4e indice, une erreur n’est pas pénalisée : réessaie simplement.",de:"Tippe das Land an, das du für richtig hältst. Ist es richtig, wird es grün und sein Name erscheint. Bei einem Schein, den mehrere Länder nutzen (z. B. der Euro), zählt jedes davon. Bis zum 4. Tipp gibt es für einen Fehler keine Strafe – tippe einfach erneut."},
 {ko:"5번째 힌트를 본 뒤 틀리면 그 지폐는 「못 맞힘」으로 끝납니다. 「계속」을 누르면 못 맞힌 것으로 기록하고 다음 지폐로 가고, 「다시 하기」를 누르면 같은 지폐를 힌트 없이 처음부터 다시 풉니다.",en:"If you tap wrong after the 5th hint, that note ends as “missed”. “Continue” records it as missed and moves on; “Try again” starts the same note over without hints.",ja:"5つ目のヒントを見た後に間違えると、その紙幣は「当てられなかった」で終わります。「続ける」を押すと当てられなかったものとして記録して次の紙幣へ、「もう一度」を押すと同じ紙幣をヒントなしで最初からやり直します。",zhs:"看过第5条提示后再答错，这张纸币就以「未答对」结束。按「继续」记为未答对并进入下一张；按「再试一次」则不带提示从头重新挑战同一张纸币。",zht:"看過第5條提示後再答錯，這張紙幣就以「未答對」結束。按「繼續」記為未答對並進入下一張；按「再試一次」則不帶提示從頭重新挑戰同一張紙幣。",es:"Si fallas después de la 5.ª pista, ese billete termina como «fallado». «Continuar» lo registra como fallado y pasa al siguiente; «Intentar de nuevo» vuelve a empezar el mismo billete sin pistas.",fr:"Si tu te trompes après le 5e indice, ce billet est compté comme « manqué ». « Continuer » l’enregistre comme manqué et passe au suivant ; « Réessayer » reprend le même billet depuis le début, sans indice.",de:"Tippst du nach dem 5. Tipp falsch, gilt der Schein als „verpasst“. „Weiter“ wertet ihn als verpasst und geht zum nächsten; „Nochmal“ beginnt denselben Schein von vorn, ohne Tipps."},
 {ko:"한 단계를 다 끝내면 다음 단계로 승급합니다. 진행은 날마다 초기화되지 않고 계속 쌓입니다. 전문가 단계까지 하나도 건너뛰지 않고 모두 맞히면 「만렙 성공!」입니다. 순위는 맞힌 지폐가 많은 순, 같으면 못 맞힌 지폐가 적은 순, 그다음 사용한 힌트가 적은 순입니다.",en:"Finish a tier to move up to the next. Progress never resets daily — it keeps adding up. Get every note through the Expert tier without skipping any for “MAX LEVEL!”. The ranking is by notes found, then fewest missed, then fewest hints used.",ja:"1つの段階をすべて終えると次の段階に昇級します。進み具合は毎日リセットされず積み上がります。エキスパートまで1枚も飛ばさずにすべて当てると「レベルMAX達成！」です。順位は当てた紙幣が多い順、同じなら当てられなかった紙幣が少ない順、次に使ったヒントが少ない順です。",zhs:"完成一个阶段即可升到下一阶段。进度不会每天清零，而是持续累计。直到专家阶段一张都不跳过、全部答对，就是「满级成功！」。排名先比答对的纸币数，相同时比未答对的数量，再比已用提示数，越少越好。",zht:"完成一個階段即可升到下一階段。進度不會每天歸零，而是持續累計。直到專家階段一張都不跳過、全部答對，就是「滿級成功！」。排名先比答對的紙幣數，相同時比未答對的數量，再比已用提示數，越少越好。",es:"Termina un nivel para subir al siguiente. El progreso no se reinicia cada día: se acumula. Acierta todos los billetes hasta el nivel Experto sin saltarte ninguno para lograr «¡Nivel máximo!». La clasificación va por billetes acertados, luego por menos fallados y luego por menos pistas usadas.",fr:"Termine un niveau pour passer au suivant. La progression ne se remet jamais à zéro chaque jour : elle s’accumule. Trouve tous les billets jusqu’au niveau Expert sans en sauter un seul pour obtenir « Niveau max ! ». Le classement se fait selon les billets trouvés, puis le moins de billets manqués, puis le moins d’indices utilisés.",de:"Schließe eine Stufe ab, um aufzusteigen. Der Fortschritt wird nie täglich zurückgesetzt – er sammelt sich. Finde alle Scheine bis zur Stufe Experte, ohne einen zu überspringen, für „Höchststufe!“. Die Rangliste richtet sich nach gefundenen Scheinen, dann nach den wenigsten verpassten und dann nach den wenigsten genutzten Tipps."},
 {ko:"지폐 그림은 각 나라 발행 기관이 공개한 그림과 위키미디어 공용 사진입니다. 앞면만, 실물보다 작게, 견본(SPECIMEN) 표시와 함께 보여 줍니다. 값은 최근 환율로 계산한 미국 달러 어림값입니다.",en:"Banknote images are official images published by the issuing authorities and photos from Wikimedia Commons. Only the front is shown, smaller than the real note and marked SPECIMEN. Values are approximate US-dollar amounts at a recent exchange rate.",ja:"紙幣の画像は各国の発行機関が公開している画像とウィキメディア・コモンズの写真です。表面のみを実物より小さく、見本（SPECIMEN）表示付きで表示します。価値は最近の為替レートで計算した米ドルの概算です。",zhs:"纸币图片来自各国发行机构公开的图片和维基共享资源的照片。只显示正面，比实物小，并加注样本（SPECIMEN）字样。价值是按近期汇率换算的美元约数。",zht:"紙幣圖片來自各國發行機構公開的圖片和維基共享資源的照片。只顯示正面，比實物小，並加註樣本（SPECIMEN）字樣。價值是按近期匯率換算的美元約數。",es:"Las imágenes de los billetes son imágenes oficiales publicadas por los emisores y fotos de Wikimedia Commons. Solo se muestra el anverso, más pequeño que el real y con la marca SPECIMEN. Los valores son aproximados en dólares estadounidenses al tipo de cambio reciente.",fr:"Les images des billets sont des images officielles publiées par les émetteurs et des photos de Wikimedia Commons. Seul le recto est montré, plus petit que le vrai billet et marqué SPECIMEN. Les valeurs sont des montants approximatifs en dollars américains au taux de change récent.",de:"Die Bilder der Scheine sind offizielle Bilder der ausgebenden Stellen und Fotos aus Wikimedia Commons. Gezeigt wird nur die Vorderseite, kleiner als das Original und mit SPECIMEN-Vermerk. Die Werte sind ungefähre US-Dollar-Beträge zum aktuellen Wechselkurs."},
 {ko:"고급 단계에는 「이 지폐를 공용 화폐로 쓰는 나라·지역을 모두 고르는」 문제도 섞여 있습니다. 지도에서 여러 곳을 고른 뒤(다시 누르면 취소) 「확인」을 누르며, 빠짐도 남음도 없이 모두 맞혀야 정답입니다. 발행국·회원국은 고르지 않습니다.",en:"The Advanced tier also includes questions asking you to select every country or territory that uses a note as its official currency. Select several places on the map (tap again to unselect) and press “Check”; it counts only if your selection matches exactly, with none missing and none extra. Do not select the issuer or members.",ja:"上級には「この紙幣を公式の通貨として使う国・地域をすべて選ぶ」問題も混ざっています。地図で複数の場所を選び（もう一度タップで取り消し）「確認」を押します。過不足なくすべて当てて正解です。発行国・加盟国は選びません。",zhs:"高级阶段还穿插着“选出所有以这张纸币作为法定货币的国家或地区”的题目。在地图上选出多个地方（再点一次取消）后按「确认」，必须不多不少全部选对才算答对。不选发行国和成员国。",zht:"高級階段還穿插著「選出所有以這張紙幣作為法定貨幣的國家或地區」的題目。在地圖上選出多個地方（再點一次取消）後按「確認」，必須不多不少全部選對才算答對。不選發行國和成員國。",es:"El nivel Avanzado también incluye preguntas en las que debes elegir todos los países o territorios que usan un billete como moneda oficial. Elige varios lugares en el mapa (toca de nuevo para quitar) y pulsa «Comprobar»; solo vale si aciertas todos, sin que falte ni sobre ninguno. No elijas el emisor ni los miembros.",fr:"Le niveau Avancé contient aussi des questions où il faut sélectionner tous les pays ou territoires qui utilisent un billet comme monnaie officielle. Sélectionne plusieurs endroits sur la carte (touche à nouveau pour retirer) puis appuie sur « Valider » ; c’est juste seulement si la sélection est exacte, sans oubli ni ajout. Ne sélectionne ni l’émetteur ni les membres.",de:"In der Stufe Fortgeschritten gibt es auch Fragen, bei denen du alle Länder oder Gebiete wählst, die einen Schein als offizielle Währung nutzen. Wähle mehrere Orte auf der Karte (erneut tippen zum Abwählen) und tippe auf „Prüfen“; es zählt nur, wenn deine Auswahl genau stimmt – nichts fehlt, nichts zu viel. Ausgabeland und Mitglieder nicht wählen."},
 {ko:"「새 판」을 누르면 초급 1번째부터 다시 시작하며, 지금까지의 진행·사용한 힌트·못 맞힌 지폐가 모두 초기화됩니다.",en:"“New round” starts again from Beginner No. 1 and resets your progress, hints used and missed notes.",ja:"「新しい回」を押すと初級の1枚目からやり直しになり、これまでの進み具合・使ったヒント・当てられなかった紙幣はすべてリセットされます。",zhs:"按「换新一轮」将从初级第1张重新开始，目前的进度、已用提示和未答对的纸币将全部清零。",zht:"按「換新一輪」將從初級第1張重新開始，目前的進度、已用提示和未答對的紙幣將全部歸零。",es:"«Nueva ronda» empieza de nuevo desde Principiante n.º 1 y reinicia tu progreso, las pistas usadas y los billetes fallados.",fr:"« Nouvelle partie » recommence à Débutant n° 1 et remet à zéro ta progression, les indices utilisés et les billets manqués.",de:"„Neue Runde“ beginnt wieder bei Anfänger Nr. 1 und setzt deinen Fortschritt, die genutzten Tipps und die verpassten Scheine zurück."}
];
function tierN(t){ return L(S.tier[t||1]||S.tier[1]); }
function posT(n,tn){ return L(S.pos).replace("{n}",n||1)+" / "+(tn||0); }

// ───────────────────────────── 지도 (캔버스) ─────────────────────────────
var LON0=150, YT=0, YB=0, D2R=Math.PI/180;
function mil(lat){ var p=Math.max(-85,Math.min(85,lat))*D2R; return 1.25*Math.log(Math.tan(Math.PI/4+0.4*p))/D2R; }   // 밀러 도법 y (도 단위)
function imil(y){ return (2.5*Math.atan(Math.exp(0.8*y*D2R))-0.625*Math.PI)/D2R; }
var MD=null, MP0=null, box=null, cv=null, cx=null, W=0, H=0, DPR=1, V={s:1,x:0,y:0}, TOP=0, sMin=1, tapCb=null, GREEN={}, FLASH=null, LABEL=null, MARKS=[], RAF=0, NOTE=null, NOTEEL=null, DOCK=0;
function wrapX(x){ return ((x+180)%360+360)%360-180; }   // 경도 차 → -180~180
function prepMap(j){ var C=[], lat=j.lat||[-58,84]; LON0=j.lon0||150; YT=-mil(lat[1]); YB=-mil(lat[0]);
  j.c.forEach(function(c){ var polys=[], bb=[1e9,1e9,-1e9,-1e9], A=0;
    c.p.forEach(function(pr){ var rings=[], pb=[1e9,1e9,-1e9,-1e9], sh=null;
      pr.forEach(function(q,ri){ var n=q.length/2, a=new Float32Array(q.length), x=0, y=0;
        for(var i=0;i<n;i++){ x+=q[i*2]; y+=q[i*2+1]; var lon=x/100, la=y/100, X=lon-LON0; if(sh===null){ sh=wrapX(X)-X; } X+=sh; var Y=-mil(la); a[i*2]=X; a[i*2+1]=Y;
          if(ri===0){ if(X<pb[0]) pb[0]=X; if(Y<pb[1]) pb[1]=Y; if(X>pb[2]) pb[2]=X; if(Y>pb[3]) pb[3]=Y; } }
        rings.push(a); });
      // 고리 0 가운데가 -180~180 안에 오도록 (날짜변경선 건너 조각은 붙은 자리로)
      var cxp=(pb[0]+pb[2])/2, k=Math.round((wrapX(cxp)-cxp)/360)*360; if(k){ rings.forEach(function(a){ for(var i=0;i<a.length;i+=2) a[i]+=k; }); pb[0]+=k; pb[2]+=k; }
      polys.push({r:rings,b:pb}); A+=(pb[2]-pb[0])*(pb[3]-pb[1]);
      bb[0]=Math.min(bb[0],pb[0]); bb[1]=Math.min(bb[1],pb[1]); bb[2]=Math.max(bb[2],pb[2]); bb[3]=Math.max(bb[3],pb[3]); });
    var lx=wrapX(c.l[0]-LON0), ly=-mil(c.l[1]);
    var pf=new Path2D(), pc=new Path2D();
    polys.forEach(function(P){ P.r.forEach(function(a){ var n=a.length/2; pf.moveTo(a[0],a[1]); for(var i=1;i<n;i++) pf.lineTo(a[i*2],a[i*2+1]); pf.closePath();
      var lxp=a[0], lyp=a[1], m=0; pc.moveTo(lxp,lyp); for(var j2=1;j2<n;j2++){ var X=a[j2*2], Y=a[j2*2+1]; if(Math.abs(X-lxp)+Math.abs(Y-lyp)>0.35||j2===n-1){ pc.lineTo(X,Y); lxp=X; lyp=Y; m++; } } pc.closePath(); }); });
    var mp=0; polys.forEach(function(P){ mp=Math.max(mp,P.b[2]-P.b[0],P.b[3]-P.b[1]); });   /* mp = 가장 큰 섬 크기(여러 섬이 넓게 흩어진 미크로네시아 등도 동그라미) */
    C.push({k:c.k,n:c.n,t:c.t,P:polys,b:bb,lx:lx,ly:ly,pf:pf,pc:pc,A:A,mp:mp}); });
  C.sort(function(a,b){ return b.A-a.A; });   // 큰 나라 먼저 그리고, 누름 판정은 작은 나라부터
  return {C:C,ix:C.reduce(function(o,c){ o[c.k]=c; return o; },{})}; }
function loadMap(){ if(MP0) return MP0; MP0=fetch(MAPU).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(j){ MD=prepMap(j); return MD; }); MP0.catch(function(){ MP0=null; }); return MP0; }
function css(){ if(document.getElementById("mpCss")) return; var s=document.createElement("style"); s.id="mpCss";
  s.textContent="#mpMap{position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;z-index:2147483001;background:#a9d3ec;display:none;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none}"
   +"#mpMap canvas{position:absolute;left:0;top:0;width:100%;height:100%;touch-action:none}"
   +"#mpMap .mpsrc{position:absolute;left:8px;bottom:calc(6px + env(safe-area-inset-bottom,0px));font:600 10px/1.3 system-ui,sans-serif;color:rgba(20,40,60,.55);pointer-events:none}"
   +"#mpMap .mpzb{position:absolute;right:10px;bottom:calc(22px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:6px}#mpMap .mpzb button{width:38px;height:38px;border-radius:10px;border:1px solid #9bb;background:rgba(255,255,255,.92);font:800 20px/1 system-ui,sans-serif;color:#345;cursor:pointer;padding:0}"
   +"#mpNote{position:absolute;transform:translate(-50%,-50%);padding:0;border:2px solid #fff;border-radius:8px;box-shadow:0 6px 22px rgba(0,0,0,.35);background:#fff;cursor:zoom-in;transition:opacity .25s,transform .25s;line-height:0}#mpNote img{display:block;width:100%;height:auto;border-radius:5px}"
   +"#mpNote.dock{opacity:0;pointer-events:none;transform:translate(-50%,-50%) scale(.4)}#mpNote span,.mpthumb span{position:absolute;right:4px;bottom:4px;width:24px;height:24px;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font:13px/24px system-ui;text-align:center}"
   +".mpthumb{flex:0 0 auto;position:relative;width:108px;height:54px;padding:0;border:2px solid #fff;border-radius:8px;overflow:hidden;background:#f1ece4;box-shadow:0 1px 4px rgba(0,0,0,.25);cursor:zoom-in}.mpthumb img{width:100%;height:100%;object-fit:contain;display:block}"
   +"#mpZoom{position:fixed;inset:0;z-index:2147483005;background:rgba(0,0,0,.78);touch-action:none;overflow:hidden}#mpZoom img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;box-shadow:0 8px 28px rgba(0,0,0,.5);border-radius:6px;background:#fff}#mpZoom .mpzx{position:absolute;right:12px;top:calc(12px + env(safe-area-inset-top,0px));width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.9);font:800 18px/40px system-ui;color:#333;cursor:pointer}";
  document.head.appendChild(s); }
function mapInit(){ if(box) return; css(); box=document.createElement("div"); box.id="mpMap";
  box.innerHTML='<canvas></canvas><button type="button" id="mpNote" aria-label=""><img alt=""><span><img class="pzic" src="img/pz/zoom.webp?v=1203" width="20" height="20" style="display:inline-block;width:1.25em;height:1.25em;vertical-align:-.28em;object-fit:contain" alt="" aria-hidden="true" draggable="false"></span></button><div class="mpzb"><button type="button" data-z="1" aria-label="+">＋</button><button type="button" data-z="-1" aria-label="−">－</button></div><div class="mpsrc">Borders: Natural Earth</div>';
  document.body.appendChild(box); cv=box.querySelector("canvas"); cx=cv.getContext("2d"); NOTEEL=box.querySelector("#mpNote");
  NOTEEL.onclick=function(e){ e.stopPropagation(); if(NOTE&&e.detail===0) zoomNote(); };   // 손가락·마우스 누름은 gestures() 가 판단(짧게 누름 = 크게 보기, 끌기·확대 = 지도) · 여기는 키보드만
  [].forEach.call(box.querySelectorAll(".mpzb button"),function(b){ b.addEventListener("pointerdown",function(e){ e.stopPropagation(); }); b.onclick=function(e){ e.stopPropagation(); dock(); zoomAt(W/2,(TOP+H)/2,b.dataset.z>0?1.8:1/1.8); }; });
  gestures(); window.addEventListener("resize",function(){ if(box&&box.style.display!=="none") resize(true); }); }
function resize(keep){ var r=box.getBoundingClientRect(), w0=W, h0=H; W=r.width; H=r.height; DPR=Math.min(2.5,window.devicePixelRatio||1); cv.width=Math.round(W*DPR); cv.height=Math.round(H*DPR);
  var ob=document.getElementById("evMode"); TOP=ob?Math.min(H*0.6,ob.getBoundingClientRect().bottom+4):0;
  sMin=W/360; if(!keep||!w0){ homeView(); return; } else { V.x+=(W-w0)/2; V.s=Math.max(V.s,sMin); } clampV(); draw(); }
// 12-02 사장님 「1-가」 — 처음 화면 = 지도 세로를 화면 높이에 맞춰 크게(넓은 화면은 가로에 맞춤 중 큰 쪽) · 태평양(동경 178°)이 가운데 · 양옆은 손가락으로 밀어 봄(끝없이 이어짐) · 더 작게 줄이면 세계 전체도 보임
var PAC=178, NOTEPOS=null, NOTEW=0;
function homeView(){ var ob=document.getElementById("evMode"); TOP=ob?Math.min(H*0.6,ob.getBoundingClientRect().bottom+4):0; sMin=W/360;
  var s0=Math.max(sMin,(H-TOP)/(YB-YT)); V.s=s0; V.x=W/2-wrapX(PAC-LON0)*s0; V.y=TOP-YT*s0; clampV(); placeNote(); draw(); }
// 지폐 자리 = 이 화면에서 나라·섬나라(동그라미)를 하나도 가리지 않는 바다 중 화면 가운데에 가장 가까운 곳 · 크게(화면 폭 절반, 300px 까지)부터 줄여 가며 찾음 · 못 찾으면 위 창 작은 칸에만
function placeNote(){ NOTEPOS=null; if(!NOTE||!MD) return; var s=V.s, P=360*s, R=[], asp=(NOTE.ih||1)/(NOTE.iw||2);
  MD.C.forEach(function(c){ for(var cp=-1;cp<=1;cp++){ c.P.forEach(function(Pp){ var b=Pp.b, x0=V.x+(b[0]+cp*360)*s, x1=V.x+(b[2]+cp*360)*s, y0=V.y+b[1]*s, y1=V.y+b[3]*s; if(x1<0||x0>W||y1<TOP||y0>H) return; R.push([x0-5,y0-5,x1+5,y1+5]); }); }
    if(c.t){ var q=scr(c.lx,c.ly); R.push([q[0]-9,q[1]-9,q[0]+9,q[1]+9]); } });
  R.push([W-64,H-130,W,H]);   // ＋－ 단추 자리
  var cx0=W/2, cy0=(TOP+H)/2;
  for(var w=Math.min(300,W*0.5); w>=96; w*=0.88){ var h=w*asp+4, best=null, bd=1e9;
    for(var y=TOP+h/2+8; y<=H-h/2-8; y+=8) for(var x=w/2+8; x<=W-w/2-8; x+=8){ var a0=x-w/2, a1=x+w/2, b0=y-h/2, b1=y+h/2, hitb=false;
      for(var i=0;i<R.length;i++){ var r=R[i]; if(r[0]<a1&&r[2]>a0&&r[1]<b1&&r[3]>b0){ hitb=true; break; } }
      if(!hitb){ var d=(x-cx0)*(x-cx0)+(y-cy0)*(y-cy0); if(d<bd){ bd=d; best=[x,y]; } } }
    if(best){ NOTEPOS={X:(best[0]-V.x)/s,Y:(best[1]-V.y)/s}; NOTEW=Math.round(w); return; } }
  DOCK=1; }
function clampV(){ var span=(YB-YT)*V.s, avail=H-TOP;
  if(span<=avail) V.y=TOP+(avail-span)/2-YT*V.s; else { var top=YT*V.s+V.y, bot=YB*V.s+V.y; if(top>TOP) V.y-=top-TOP; if(bot<H) V.y+=H-bot; }
  var P=360*V.s; while(V.x-W/2>P/2) V.x-=P; while(W/2-V.x>P/2) V.x+=P; }
function zoomAt(px,py,f){ var s2=Math.max(sMin,Math.min(sMin*48,V.s*f)); f=s2/V.s; V.x=px-(px-V.x)*f; V.y=py-(py-V.y)*f; V.s=s2; clampV(); draw(); }
function req(){ if(!RAF) RAF=requestAnimationFrame(function(){ RAF=0; paint(); }); }
function draw(){ req(); }
function col(c){ if(GREEN[c.k]) return GREEN[c.k]===2?"#22c55e":"#7ee08a"; if(SEL[c.k]) return "#7986CB"; return "#f0e7d3"; }   // SEL = 남의 화폐 퀴즈에서 고른 곳(주황)
var SEL={}, LABELS=[];
function paint(){ if(!cx||!MD) return; var x=cx, s=V.s, fine=s>sMin*3.2, P=360*s;
  x.setTransform(DPR,0,0,DPR,0,0); x.fillStyle="#a9d3ec"; x.fillRect(0,0,W,H);
  var now=Date.now(), fl=FLASH&&now-FLASH.t<1100?FLASH:null; if(FLASH&&!fl) FLASH=null;
  for(var cp=-1;cp<=1;cp++){ var ox=V.x+cp*P; if(ox+190*s<0||ox-190*s>W) continue;
    x.setTransform(DPR*s,0,0,DPR*s,DPR*ox,DPR*V.y);
    var l0=(-ox)/s, l1=(W-ox)/s, t0=(-V.y)/s, t1=(H-V.y)/s;
    MD.C.forEach(function(c){ var b=c.b; if(b[2]<l0||b[0]>l1||b[3]<t0||b[1]>t1) return; x.fillStyle=col(c); if(fl&&fl.k===c.k){ var a=1-(now-fl.t)/1100; x.fillStyle="rgba(255,90,79,"+(0.35+0.6*a)+")"; } x.fill(fine?c.pf:c.pc,"evenodd"); });
    x.lineWidth=(fine?0.8:0.6)/s; x.strokeStyle="#8e816b"; x.lineJoin="round";
    MD.C.forEach(function(c){ var b=c.b; if(b[2]<l0||b[0]>l1||b[3]<t0||b[1]>t1) return; x.stroke(fine?c.pf:c.pc); });
    x.setTransform(DPR,0,0,DPR,0,0);   // 작은 섬나라 = 동그라미 (화면에서 10px 보다 작을 때)
    MD.C.forEach(function(c){ if(!c.t) return; if(c.mp*s>=7) return; var sx=ox+c.lx*s, sy=V.y+c.ly*s; if(sx<-10||sx>W+10||sy<-10||sy>H+10) return;
      x.beginPath(); x.arc(sx,sy,GREEN[c.k]||SEL[c.k]||fl&&fl.k===c.k?5.5:3.6,0,6.2832); x.fillStyle=fl&&fl.k===c.k?"#ff5a4f":GREEN[c.k]?"#22c55e":SEL[c.k]?"#3F51B5":"rgba(240,231,211,.9)"; x.fill(); x.lineWidth=1; x.strokeStyle="#7d715e"; x.stroke(); }); }
  x.setTransform(DPR,0,0,DPR,0,0);
  MARKS.forEach(function(m){ var p=scr(m.X,m.Y); if(XIM.complete&&XIM.naturalWidth>0){ x.drawImage(XIM,p[0]-13,p[1]-13,26,26); return; } x.font="20px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; x.textAlign="center"; x.textBaseline="middle"; x.fillText("❌",p[0],p[1]); });
  LABELS.forEach(function(lb){ var c=MD.ix[lb.k]; if(!c) return; var p3=scr(c.lx,c.ly); x.font="800 12.5px "+pzF(); x.textAlign="center"; x.textBaseline="middle"; x.lineWidth=4; x.strokeStyle="rgba(255,255,255,.95)"; x.strokeText(lb.t,p3[0],p3[1]-11); x.fillStyle="#126b2c"; x.fillText(lb.t,p3[0],p3[1]-11); });   // 여러 곳 정답(남의 화폐 퀴즈) 이름
  if(LABEL){ var c=MD.ix[LABEL.k]; if(c){ var p2=scr(c.lx,c.ly); x.font="900 17px "+pzF(); x.textAlign="center"; x.textBaseline="middle"; x.lineWidth=5; x.strokeStyle="rgba(255,255,255,.95)"; x.strokeText(LABEL.t,p2[0],p2[1]-14); x.fillStyle="#126b2c"; x.fillText(LABEL.t,p2[0],p2[1]-14); } }
  noteAt(); if(fl) req(); }
function scr(X,Y){ var P=360*V.s, sx=V.x+X*V.s; while(sx-W/2>P/2) sx-=P; while(W/2-sx>P/2) sx+=P; return [sx,V.y+Y*V.s]; }   // 화면에 가장 가까운 사본
function noteAt(){ if(!NOTEEL) return; if(!NOTE||DOCK||!NOTEPOS){ NOTEEL.classList.add("dock"); return; } var p=scr(NOTEPOS.X,NOTEPOS.Y);   // 지도와 함께 움직임(placeNote 가 고른 바다)
  NOTEEL.style.width=NOTEW+"px"; NOTEEL.style.left=p[0]+"px"; NOTEEL.style.top=p[1]+"px"; NOTEEL.classList.remove("dock"); }
function dock(){ if(!DOCK){ DOCK=1; noteAt(); } }
// 손가락·마우스 — 한 손가락 끌기 · 두 손가락 확대 · 짧게 누름 = 답 · 휠 확대
function gestures(){ var P={}, g=null, el=box;   // 지도 칸 전체에서 받음 — 떠 있는 지폐 위에서 끌거나 두 손가락으로 벌려도 지도가 움직임
  function pts(){ return Object.keys(P).map(function(i){ return P[i]; }); }
  el.addEventListener("pointerdown",function(e){ if(e.target.closest&&e.target.closest(".mpzb")) return; try{ el.setPointerCapture(e.pointerId); }catch(x){} P[e.pointerId]={x:e.clientX,y:e.clientY}; var a=pts();
    if(a.length===1) g={t0:Date.now(),x0:e.clientX,y0:e.clientY,lx:e.clientX,ly:e.clientY,mv:0,pinch:0,note:!!(e.target.closest&&e.target.closest("#mpNote"))};
    else if(a.length===2&&g){ g.pinch=1; g.d0=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1; g.s0=V.s; g.mx=(a[0].x+a[1].x)/2; g.my=(a[0].y+a[1].y)/2; } });
  el.addEventListener("pointermove",function(e){ if(!P[e.pointerId]||!g) return; P[e.pointerId]={x:e.clientX,y:e.clientY}; var a=pts();
    if(a.length>=2){ var d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1, mx=(a[0].x+a[1].x)/2, my=(a[0].y+a[1].y)/2; dock();
      var f=(g.s0*d/g.d0)/V.s; V.x+=mx-g.mx; V.y+=my-g.my; g.mx=mx; g.my=my; zoomAt(mx,my,f); g.mv=99; return; }
    var dx=e.clientX-g.lx, dy=e.clientY-g.ly; g.lx=e.clientX; g.ly=e.clientY; if(Math.hypot(e.clientX-g.x0,e.clientY-g.y0)>7) g.mv=1;
    if(g.mv&&!g.pinch){ dock(); V.x+=dx; V.y+=dy; clampV(); draw(); } });
  function up(e){ if(!P[e.pointerId]) return; delete P[e.pointerId]; if(!g) return;
    if(!pts().length){ var tap=!g.mv&&!g.pinch&&Date.now()-g.t0<700, nt=g.note; g=null; if(tap){ if(nt&&NOTE&&!DOCK) zoomNote(); else onTap(e.clientX,e.clientY); } } }
  el.addEventListener("pointerup",up); el.addEventListener("pointercancel",function(e){ delete P[e.pointerId]; if(!pts().length) g=null; });
  el.addEventListener("wheel",function(e){ e.preventDefault(); dock(); zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*0.0016)); },{passive:false}); }
function pip(a,X,Y){ var c=false, n=a.length/2; for(var i=0,j=n-1;i<n;j=i++){ var xi=a[i*2],yi=a[i*2+1],xj=a[j*2],yj=a[j*2+1]; if((yi>Y)!==(yj>Y)&&X<(xj-xi)*(Y-yi)/((yj-yi)||1e-12)+xi) c=!c; } return c; }
function segD(a,X,Y){ var best=1e9, n=a.length/2; for(var i=0,j=n-1;i<n;j=i++){ var ax=a[j*2],ay=a[j*2+1],bx=a[i*2],by=a[i*2+1],dx=bx-ax,dy=by-ay,L2=dx*dx+dy*dy,t=L2?Math.max(0,Math.min(1,((X-ax)*dx+(Y-ay)*dy)/L2)):0,px=ax+t*dx-X,py=ay+t*dy-Y,d=px*px+py*py; if(d<best) best=d; } return Math.sqrt(best); }
function hit(sx,sy){ if(!MD) return null; var s=V.s, X0=(sx-V.x)/s, Y=(sy-V.y)/s, X=wrapX(X0), i, c;
  for(i=MD.C.length-1;i>=0;i--){ c=MD.C[i]; for(var cp=-1;cp<=1;cp++){ var Xc=X+cp*360; if(Xc<c.b[0]||Xc>c.b[2]||Y<c.b[1]||Y>c.b[3]) continue;   // 작은 나라부터 — 안쪽이면 그 나라
      for(var p=0;p<c.P.length;p++){ var Pp=c.P[p]; if(Xc<Pp.b[0]||Xc>Pp.b[2]||Y<Pp.b[1]||Y>Pp.b[3]) continue; var inn=false; Pp.r.forEach(function(a){ if(pip(a,Xc,Y)) inn=!inn; }); if(inn) return c; } } }
  var tol=14/s, bestC=null, bd=1e9;   // 동그라미(작은 섬나라) 둘레 16px · 가장자리 12px 안의 가장 가까운 나라
  MD.C.forEach(function(c){ var p=scr(c.lx,c.ly); if(c.t&&c.mp*s<7){ var d=Math.hypot(p[0]-sx,p[1]-sy); if(d<=16&&d<bd){ bd=d; bestC=c; } } });
  if(bestC) return bestC;
  MD.C.forEach(function(c){ for(var cp=-1;cp<=1;cp++){ var Xc=X+cp*360; if(Xc<c.b[0]-tol||Xc>c.b[2]+tol||Y<c.b[1]-tol||Y>c.b[3]+tol) continue;
    c.P.forEach(function(Pp){ if(Xc<Pp.b[0]-tol||Xc>Pp.b[2]+tol||Y<Pp.b[1]-tol||Y>Pp.b[3]+tol) return; var d=segD(Pp.r[0],Xc,Y)*s; if(d<=12&&d<bd){ bd=d; bestC=c; } }); } });
  return bestC; }
function onTap(sx,sy){ dock(); if(!tapCb) return; var c=hit(sx,sy); tapCb(c,{x:sx,y:sy,X:wrapX((sx-V.x)/V.s),Y:(sy-V.y)/V.s}); }
function mapShow(cb){ return loadMap().then(function(){ mapInit(); tapCb=cb; box.style.display="block"; resize(false); }); }
function mapHide(){ tapCb=null; if(box) box.style.display="none"; zoomX(); }
function mapClear(){ GREEN={}; FLASH=null; LABEL=null; MARKS=[]; SEL={}; LABELS=[]; draw(); }
function cname(code){ var c=MD&&MD.ix[code]; return c?(c.n[lg()]||c.n.en||code):code; }
// ── 지폐 크게 보기 (두 손가락 확대·끌기 · 두 번 눌러 2배 · ✕ 또는 바깥 누르면 닫힘)
function zoomX(){ var z=document.getElementById("mpZoom"); if(z) z.remove(); }
function zoomNote(){ if(!NOTE) return; zoomX(); try{ k().fxSnd("note"); }catch(e){}   /* 12-02 지폐 펼치기 소리(23번) */ var z=document.createElement("div"); z.id="mpZoom";
  z.innerHTML='<img alt="" src="'+esc(IMB+NOTE.im)+'"><button type="button" class="mpzx" aria-label="'+esc(L(S.x))+'">✕</button>'; document.body.appendChild(z);
  var im=z.querySelector("img"), T={s:1,x:0,y:0}, base=1, P={}, g=null, lastTap=0;
  function fit(){ var iw=NOTE.iw||im.naturalWidth||400, ih=NOTE.ih||im.naturalHeight||200, mw=innerWidth*0.94, mh=innerHeight*0.72; base=Math.min(mw/iw,mh/ih); im.style.width=iw+"px"; im.style.height=ih+"px"; T.s=base; T.x=(innerWidth-iw*base)/2; T.y=(innerHeight-ih*base)/2; ap(); }
  function ap(){ im.style.transform="translate("+T.x+"px,"+T.y+"px) scale("+T.s+")"; }
  function zat(px,py,f){ var s2=Math.max(base,Math.min(base*4,T.s*f)); f=s2/T.s; T.x=px-(px-T.x)*f; T.y=py-(py-T.y)*f; T.s=s2; ap(); }
  fit(); z.querySelector(".mpzx").onclick=function(){ zoomX(); dock(); };   // 다 보고 닫으면 지폐는 위 창 작은 칸으로 (지도를 가리지 않게)
  z.addEventListener("pointerdown",function(e){ if(e.target.classList.contains("mpzx")) return; P[e.pointerId]={x:e.clientX,y:e.clientY}; var a=Object.keys(P).map(function(i){ return P[i]; });
    if(a.length===1) g={x0:e.clientX,y0:e.clientY,lx:e.clientX,ly:e.clientY,mv:0,on:e.target===im}; else if(a.length===2&&g){ g.d0=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1; g.s0=T.s; g.mv=1; } });
  z.addEventListener("pointermove",function(e){ if(!P[e.pointerId]||!g) return; P[e.pointerId]={x:e.clientX,y:e.clientY}; var a=Object.keys(P).map(function(i){ return P[i]; });
    if(a.length>=2){ var d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1; zat((a[0].x+a[1].x)/2,(a[0].y+a[1].y)/2,(g.s0*d/g.d0)/T.s); return; }
    if(Math.hypot(e.clientX-g.x0,e.clientY-g.y0)>6) g.mv=1; if(g.mv&&T.s>base*1.01){ T.x+=e.clientX-g.lx; T.y+=e.clientY-g.ly; ap(); } g.lx=e.clientX; g.ly=e.clientY; });
  z.addEventListener("pointerup",function(e){ delete P[e.pointerId]; if(Object.keys(P).length||!g) return; var gg=g; g=null; if(gg.mv) return;
    if(!gg.on){ zoomX(); dock(); return; } var t=Date.now(); if(t-lastTap<320){ if(T.s>base*1.05) fit(); else zat(e.clientX,e.clientY,2.2); lastTap=0; } else lastTap=t; });
  z.addEventListener("wheel",function(e){ e.preventDefault(); zat(e.clientX,e.clientY,Math.exp(-e.deltaY*0.0016)); },{passive:false}); }

// ───────────────────────────── 게임 흐름 ─────────────────────────────
var Q=null, BUSY=0, XIM=new Image(); XIM.crossOrigin="anonymous"; XIM.src="img/pz/x.webp?v=1203";   // 12-03 오답 표시 = 클레이 X 그림(안 읽혔으면 ❌)
function paintTab(){ var K_=k(), e=document.getElementById("evBody"), MP=K_.cur(); if(!e||!MP) return; K_.setHead("mpuzzle"); var wk=document.getElementById("evWk"); if(wk) wk.textContent="";   /* 12-03 사장님 — 게임앱 머리 설명은 「게임 중: n명」만 */
  var me=MP.me, h=K_.tabsH()+(K_.myRecH?K_.myRecH(MP,"mpuzzle"):""); h+=K_.needIn(MP);   /* 12-03 내 기록 칸 */
  if(me&&me.agreed){
    if(!K_.myRecH) h+='<div class="est"><div><b>'+esc(tierN(me.tier))+'</b>'+esc(posT(me.ti,me.tn))+'</div><div><b>'+(me.ht||0)+'</b>'+esc(L(S.hu))+'</div><div><b>'+(me.sk||0)+'</b>'+esc(L(S.sk))+'</div></div>';
    if(me.done){ h+='<div class="ecard" style="text-align:center;font-weight:900;color:'+(me.full?'#1d7a35;font-size:19px':'#303F9F;font-size:17px')+'">'+esc(me.full?L(K_.THT.max):L(S.fin).replace("{n}",me.sk||0))+'</div>';
      h+='<div class="ecard"><button type="button" class="ebtn" data-mp="new" style="background:#fff;color:#3F51B5;border:2px solid #3F51B5">'+esc(L(S.nw))+'</button></div>'; }
    else if(!me.st) h+='<div class="ecard" style="text-align:center"><button type="button" class="ebtn" data-mp="go" style="background:#3F51B5">'+esc(L(S.go))+'</button></div>';
    else h+='<div class="ecard"><button type="button" class="ebtn" data-mp="go" style="background:#3F51B5">'+(!((me.lv||0)>0||(me.h||0)>0||(me.ht||0)>0||(me.ok||0)>0||(me.sk||0)>0)?esc(L(S.go)):esc(L(S.go2))+' ('+esc(tierN(me.tier)+" "+L(S.pos).replace("{n}",me.ti||1))+')')+'</button></div>';   /* 12-04 단추 하나(시작 전 「시작」 · 풀던 판 「이어서 하기」) */   /* 12-03 이어서(주황) + 새로 시작(= 새 판, 확인 창 그대로) */
    if(me.st) h+='<div class="ecard"><button type="button" class="ebtn" data-ev="share" style="background:#fff;color:#3F51B5;border:2px solid #3F51B5">'+esc(L(K_.SHX.btn))+'</button></div>'; }
  h+=K_.rankCard(MP,"mpuzzle");
  h+='<div class="ecard"><button type="button" class="elink" data-ev="rules">'+esc(L(K_.T.rules))+' ›</button></div>';
  e.innerHTML=h; K_.wire(e);
  [].forEach.call(e.querySelectorAll("[data-mp]"),function(b){ b.onclick=function(){ if(b.dataset.mp==="go") start(b); else newRound(1); }; }); }
function start(b){ var K_=k(); if(b) b.disabled=true;
  K_.post("/npg/mp/start",{sess:K_.sess(),l:lg()}).then(function(j){ if(!j||!j.ok){ alert(L(K_.T.err)); if(b) b.disabled=false; return; } var q=j.q||{};
    if(q.done){ K_.load(); return; }
    K_.close(); K_.setMode("mp"); Q=q; K_.modeBar('<div style="font-weight:800">'+esc(L(S.load))+'</div>');
    mapShow(tap).then(function(){ if(K_.mode()!=="mp") return; show(Q,1); }).catch(function(){ K_.modeEnd(); alert(L(S.nomap)); K_.open(); }); })
  .catch(function(){ if(b) b.disabled=false; alert(L(K_.T.err)); }); }
function show(q,fresh){ var K_=k(); Q=q; if(K_.qtSet) K_.qtSet(q);   /* 12-03 걸린 시간 */ var hs=q.hints||[], n=hs.length, mx=q.max||5, U=q.k==="u";   // U = 남의 화폐를 쓰는 곳 퀴즈(여러 곳 고르기, 12-02)
  if(U&&(fresh||!NOTE||NOTE.im!==q.im)) SEL={};
  if(!NOTE||NOTE.im!==q.im) UTAP=[];   // 새 지폐 = 그 판에 눌렀던 「남의 화폐를 쓰는 곳」 목록 비움(다시 하기는 같은 지폐라 그대로)
  if(fresh||!NOTE||NOTE.im!==q.im){ NOTE={im:q.im,iw:q.iw,ih:q.ih}; K_.fxSnd("note");   /* 12-02 새 지폐 = 지폐 펼치기(23번) */
    DOCK=0; var ni=NOTEEL&&NOTEEL.querySelector("img"); if(ni){ ni.src=IMB+q.im; } if(NOTEEL){ NOTEEL.setAttribute("aria-label",L(S.zm)); NOTEEL.title=L(S.zm); } }
  var o=K_.modeBar('<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:2px 8px"><b>'+esc(tierN(q.tier)+" · "+posT(q.ti,q.tn))+'</b>'+(K_.qtH?K_.qtH():'')+'<span style="color:#3F51B5;font-weight:800;white-space:nowrap">'+esc(L(S.hint))+' '+n+' / '+mx+'</span></div>'
    +(n?'<div id="evThH" style="max-height:24vh;overflow:auto;margin:6px 0">'+hs.map(function(t,i){ return '<div style="'+(i===n-1?'font-weight:800;font-size:15px;color:#2b2b2b':'font-weight:600;font-size:13px;color:#777')+';margin-top:3px">'+["①","②","③","④","⑤"][i]+' '+esc(t)+'</div>'; }).join("")+'</div>':'')
    +'<div style="display:flex;gap:10px;align-items:flex-start;margin-top:4px"><div style="flex:1;min-width:0">'
    +'<div style="font-size:12.5px;color:#666">'+esc(U?(q.uqt||L(S.uq)).replace("{cu}",q.cu||"").replace("{n}",q.n||0):L(S.q))+'</div><div id="evMm" style="color:#F24A3C;font-weight:700;min-height:1.2em"></div>'
    +(U?'<div id="mpSel" style="font-size:13px;font-weight:700;color:#303F9F;margin:2px 0 4px;line-height:1.4"></div>':'')
    +'<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px"><button type="button" id="mpHb" style="border:0;background:#3F51B5;color:#fff;border-radius:999px;padding:6px 14px;font-weight:800;cursor:pointer'+(n>=mx||q.fail?';display:none" disabled':'"')+'>'+K_.BULB+esc(L(S.hb))+'</button>'+(U?'<button type="button" id="mpOk" style="border:0;background:#3F51B5;color:#fff;border-radius:999px;padding:6px 14px;font-weight:800;cursor:pointer"></button>':'')+'<button type="button" id="mpQ" style="border:1px solid #ddd;background:#fff;border-radius:999px;padding:5px 12px;font-weight:800;cursor:pointer">'+esc(L(S.quit))+'</button></div></div>'
    +'<button type="button" class="mpthumb" id="mpT" aria-label="'+esc(L(S.zm))+'" title="'+esc(L(S.zm))+'"><img alt="" src="'+esc(IMB+q.im)+'"><span><img class="pzic" src="img/pz/zoom.webp?v=1203" width="20" height="20" style="display:inline-block;width:1.25em;height:1.25em;vertical-align:-.28em;object-fit:contain" alt="" aria-hidden="true" draggable="false"></span></button></div>');
  var hh=document.getElementById("evThH"); if(hh) hh.scrollTop=hh.scrollHeight;
  o.querySelector("#mpT").onclick=function(){ zoomNote(); };
  if(U){ renderSel(); o.querySelector("#mpOk").onclick=submitSel; }
  o.querySelector("#mpQ").onclick=function(){ K_.modeEnd(); K_.open(); };
  var mrb=o.querySelector("#mpR"); if(mrb) mrb.onclick=function(){ newRound(0); };
  o.querySelector("#mpHb").onclick=function(){ if(BUSY||K_.zc.on) return; BUSY=1; K_.post("/npg/mp/hint",{sess:K_.sess(),l:lg()}).then(function(j){ BUSY=0; if(!j||!j.ok){ K_.modeEnd(); K_.open(); return; } var q2=j.q||{}; if(q2.done){ K_.modeEnd(); K_.open(); return; } K_.fxSnd("hint"); show(q2); }).catch(function(){ BUSY=0; msg(L(K_.T.err)); }); };
  setTimeout(function(){ if(box){ if(fresh){ homeView(); return; } var ob=document.getElementById("evMode"); var t2=ob?Math.min(H*0.6,ob.getBoundingClientRect().bottom+4):0; if(Math.abs(t2-TOP)>2){ TOP=t2; clampV(); } draw(); } },0);   // 새 지폐 = 처음 모습(태평양 가운데·지폐 자리 다시)
  if(q.fail) setTimeout(function(){ if(K_.mode()==="mp"&&Q===q&&!document.getElementById("evSheet")) fail(); },350); }
function renderSel(){ var el=document.getElementById("mpSel"), b=document.getElementById("mpOk"); if(!Q||Q.k!=="u") return; var ks=Object.keys(SEL), nn=Q.n||0;   // 고른 곳 목록·확인 단추
  if(el) el.textContent=ks.length?L(S.sel).replace("{k}",ks.length).replace("{n}",nn).replace("{list}",ks.map(cname).join(" · ")):"";
  if(b){ b.textContent=L(S.chk)+" ("+ks.length+"/"+nn+")"; b.disabled=!ks.length||!!Q.fail; b.style.opacity=b.disabled?".45":""; } }
function submitSel(){ var K_=k(); if(BUSY||K_.zc.on||!Q||Q.k!=="u") return; if(Q.fail){ if(!document.getElementById("evSheet")) fail(); return; } var ks=Object.keys(SEL); if(!ks.length) return; BUSY=1;   // 「확인」 — 고른 목록이 정답 목록과 똑같아야 정답(허브가 판정)
  K_.post("/npg/mp/ans",{sess:K_.sess(),l:lg(),ccs:ks}).then(function(j){ BUSY=0; if(!j||!j.ok){ K_.modeEnd(); K_.open(); return; }
    if(!j.right){ if(j.q&&j.q.done){ K_.modeEnd(); K_.open(); return; } K_.fxSnd("bad"); var w=L(S.uw).replace("{s}",j.us2||ks.length).replace("{k}",j.uk||0).replace("{n}",j.un2||Q.n||0);
      if(j.fail){ Q=j.q||Q; Q.fail=1; Q.k="u"; var nb=document.getElementById("mpHb"); if(nb){ nb.disabled=true; nb.style.display="none"; } msg(w); renderSel(); fail(); return; }
      msg(w); return; }
    K_.fxSnd("money"); if(K_.ptPop) K_.ptPop(j.pt); setTimeout(function(){ K_.fxSnd("coin"); },120); var ob=document.getElementById("mpOk"), r=ob?ob.getBoundingClientRect():null; K_.fxCoins(r?r.left+r.width/2:innerWidth/2,r?r.top:innerHeight/2,"hit");
    GREEN={}; SEL={}; (j.set||[]).forEach(function(x){ GREEN[x]=2; }); LABELS=(j.set||[]).map(function(x){ return {k:x,t:(j.nms&&j.nms[x])||cname(x)}; }); MARKS=[]; draw(); zoomX();   // 정답 = 정답 곳 모두 초록 + 이름
    var q=j.q||{}, l0=lg(); K_.zcShow("",L(j.done?S.last:S.right),function(){ if(K_.mode()==="mp") after(j,q,l0); },{nm:j.nm||"",ds:j.ds||"",ph:{src:IMB+(j.im||Q.im),cr:j.cr||"",u:j.pg||""},ms:9000}); })
  .catch(function(){ BUSY=0; msg(L(K_.T.err)); }); }
function msg(t,us){ var mm=document.getElementById("evMm"); if(mm){ mm.textContent=t||""; mm.style.color=us?"#1d4f91":""; } }
var SOV={ECU:1,SLV:1,PAN:1,TLS:1,MHL:1,FSM:1,PLW:1,MNE:1,AND:1,MCO:1,SMR:1,VAT:1,LIE:1,KIR:1,TUV:1,NRU:1};   // 한국어 「나라」(그 밖의 섬·자치령·지역은 「곳」)
function josa(w,a,b){ var c=String(w||"").charCodeAt(String(w||"").length-1); return w+(c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28?a:b); }
var UTAP=[];   // 이 지폐에서 눌렀던 「남의 화폐를 쓰는 곳」(정답 카드에 화폐 이름 든 문장으로)
function usTxt(k,cu){ var c=cname(k), l=lg();   // 12-02 사장님 「달러 발권국은 아니지만 공용 화폐로 미국 달러를 사용하고 있는 국가이다」 · cu 없으면(문제 중) 화폐 이름 대신 「이 지폐」(12-02 「나로 해」)
  if(!cu){ if(l==="ko") return "✗ "+josa(c,"은","는")+" 이 지폐를 발행하는 "+(SOV[k]?"나라는":"곳은")+" 아니지만, 이 지폐를 공용 화폐로 쓰는 "+(SOV[k]?"나라":"곳")+"입니다.";
    return L({en:"✗ {c} does not issue this banknote, but uses it as its official currency.",ja:"✗ {c}はこの紙幣を発行していませんが、この紙幣を公式の通貨として使っています。",zhs:"✗ {c}并不发行这张纸币，但把它作为法定货币使用。",zht:"✗ {c}並不發行這張紙幣，但把它作為法定貨幣使用。",es:"✗ {c} no emite este billete, pero usa esta moneda como moneda oficial.",fr:"✗ {c} n’émet pas ce billet, mais utilise cette monnaie comme monnaie officielle.",de:"✗ {c} gibt diesen Schein nicht selbst aus, verwendet diese Währung aber als offizielle Währung."}).replace(/\{c\}/g,c); }
  if(l==="ko"){ var n=SOV[k]?"나라":"곳"; return "✗ "+josa(c,"은","는")+" "+josa(cu,"을","를")+" 발행하는 "+(SOV[k]?"나라는":"곳은")+" 아니지만, "+josa(cu,"을","를")+" 공용 화폐로 쓰는 "+n+"입니다."; }
  return L({en:"✗ {c} does not issue the {u}, but uses it as its official currency.",ja:"✗ {c}は{u}を発行していませんが、{u}を公式の通貨として使っています。",zhs:"✗ {c}并不发行{u}，但把{u}作为法定货币使用。",zht:"✗ {c}並不發行{u}，但把{u}作為法定貨幣使用。",es:"✗ {c} no emite esta moneda ({u}), pero la usa como moneda oficial.",fr:"✗ {c} n’émet pas cette monnaie ({u}), mais l’utilise comme monnaie officielle.",de:"✗ {c} gibt diese Währung ({u}) nicht selbst aus, verwendet sie aber als offizielle Währung."}).replace(/\{c\}/g,c).replace(/\{u\}/g,cu); }
function newRound(inTab,ak){ var K_=k(); if((!inTab&&K_.mode()!=="mp")||BUSY) return; if(!ak&&!(K_.gmConf?K_.gmConf(L(S.rs),L(S.nw),function(){ newRound(inTab,1); }):confirm(L(S.rs)))) return; BUSY=1;   /* 12-04 앱 안 확인 창 */
  K_.post("/npg/mp/start",{sess:K_.sess(),l:lg(),force:1}).then(function(j){ BUSY=0; var q=j&&j.ok?(j.q||{}):null; if(!q){ if(K_.mode()==="mp") K_.modeEnd(); if(K_.toast) K_.toast(j&&j.err==="off"&&K_.GMOFFN?L(K_.GMOFFN):L(K_.T.err),"#555"); else alert(L(K_.T.err)); K_.open(); return; }
    if(inTab){ K_.load(); return; } if(q.done){ K_.modeEnd(); K_.open(); return; } mapClear(); show(q,1); }).catch(function(){ BUSY=0; msg(L(K_.T.err)); }); }
function tap(c,pt){ var K_=k(); if(K_.mode()!=="mp"||BUSY||K_.zc.on) return; if(Q&&Q.fail){ if(!document.getElementById("evSheet")) fail(); return; }
  if(!c){ msg(L(S.sea)); return; }
  if(Q&&Q.k==="u"){   // 남의 화폐 퀴즈 — 누르면 고르기/취소(허브에 안 물음) · 발행국·회원국은 안내만(벌칙 없음)
    if((Q.x||[]).indexOf(c.k)>=0){ FLASH={k:c.k,t:Date.now()}; draw(); msg(L(S.ux).replace("{c}",cname(c.k))); return; }
    if(SEL[c.k]) delete SEL[c.k]; else SEL[c.k]=1; K_.fxSnd("select"); msg(""); renderSel(); draw(); return; }
  BUSY=1; K_.post("/npg/mp/ans",{sess:K_.sess(),l:lg(),cc:c.k}).then(function(j){ BUSY=0; if(!j||!j.ok){ K_.modeEnd(); K_.open(); return; }
    if(!j.right){ if(j.q&&j.q.done){ K_.modeEnd(); K_.open(); return; } K_.fxSnd("bad"); FLASH={k:c.k,t:Date.now()}; MARKS.push({X:pt.X,Y:pt.Y}); if(MARKS.length>12) MARKS.shift(); draw();
      var ux=j.us?usTxt(c.k,""):"";   // 남의 화폐를 공용 화폐로 쓰는 곳 — 오답이지만 설명(문제 중엔 화폐 이름 없이 「이 지폐」 — 12-02 「나로 해」) · 다음 누를 때까지 그대로
      if(j.us&&UTAP.indexOf(c.k)<0) UTAP.push(c.k);
      if(j.fail){ Q=j.q||Q; Q.fail=1; var nb=document.getElementById("mpHb"); if(nb){ nb.disabled=true; nb.style.display="none"; } msg(ux,1); fail(ux); return; }
      if(ux) msg(ux,1); else msg(L(S.miss).replace("{c}",cname(c.k))); return; }
    K_.fxSnd("money"); if(K_.ptPop) K_.ptPop(j.pt); setTimeout(function(){ K_.fxSnd("coin"); },120); K_.fxCoins(pt.x,pt.y,"hit");   // 맞힘 = 누른 자리에서 금화
    GREEN={}; (j.set||[c.k]).forEach(function(x){ GREEN[x]=1; }); GREEN[c.k]=2; LABEL={k:c.k,t:j.nm||cname(c.k)}; MARKS=[]; draw(); zoomX();
    var q=j.q||{}, l0=lg(), n=(j.set||[]).length, sh=n>1?(j.un?L(S.shared).replace("{u}",j.un).replace("{n}",n):L(S.both).replace("{n}",n))+" ":"";
    var ds=sh+[j.cu,j.dn].filter(Boolean).join(" ")+(j.u?" · "+L(S.abt).replace("{v}",j.u):"")+(j.ds?" — "+j.ds:"");
    var ut=UTAP.map(function(x){ return usTxt(x,j.cu||"").replace(/^✗ /,""); }); UTAP=[];   // 맞힌 뒤엔 그 판에 눌렀던 곳을 화폐 이름 든 원래 문장으로
    K_.zcShow("",L(j.done?S.last:S.right),function(){ if(K_.mode()==="mp") after(j,q,l0); },{nm:j.nm||cname(c.k),ds:ds,ph:{src:IMB+(j.im||Q.im),cr:j.cr||"",u:j.pg||""},ms:ut.length||j.cx?9000:6500});
    var zd=document.getElementById("evZcD");
    if(zd&&ut.length){ var ue=document.createElement("div"); ue.style.cssText="margin-top:6px;font-size:13.5px;font-weight:700;color:#1d4f91;line-height:1.45"; ue.textContent=ut.join(" "); zd.parentNode.insertBefore(ue,zd.nextSibling); }
    if(zd&&j.cx){ var ce=document.createElement("div"); ce.style.cssText="margin-top:6px;font-size:13.5px;font-weight:600;color:#5a4a2e;line-height:1.45"; ce.innerHTML='<img class="pzic" src="img/pz/bulb.webp?v=1203" width="20" height="20" style="display:inline-block;width:1.25em;height:1.25em;vertical-align:-.28em;object-fit:contain" alt="" aria-hidden="true" draggable="false"> '+esc(j.cx); zd.parentNode.insertBefore(ce,zd.nextSibling); } })   // 12-02 「정답에 설명을 달아」 — 발행 기관·흥미로운 사실(여러 은행 화폐는 발행 은행 설명)
  .catch(function(){ BUSY=0; msg(L(K_.T.err)); }); }
function after(j,q,l0){ var K_=k(); mapClear();   // 한 장이 끝난 뒤(맞힘 카드 뒤·「계속」) — 끝·승급·다음 지폐
  if(j.done){ K_.modeEnd(); K_.open(); if(j.full){ K_.fxSnd("max"); K_.fxCoins(0,0,"rain"); K_.wtBig(L(K_.THT.max)); } else { K_.fxSnd("end"); K_.wtBig(L(S.fin).replace("{n}",j.sk||0)); } return; }   // 진짜 만렙 = 하늘에서 금화 · 완주 = 금화 없음
  if(j.up){ K_.fxSnd("tier"); setTimeout(function(){ K_.fxSnd("coin"); },200); K_.fxCoins(innerWidth/2,innerHeight*0.45,"up"); K_.wtBig(L(S.up).replace("{t}",tierN(j.up))); }   // 승급 = 화면 가운데서 금화가 크게 터짐
  if(lg()!==l0){ K_.post("/npg/mp/start",{sess:K_.sess(),l:lg()}).then(function(j2){ if(K_.mode()==="mp"&&j2&&j2.ok&&j2.q&&!j2.q.done) show(j2.q,1); else if(K_.mode()==="mp") show(q,1); }).catch(function(){ if(K_.mode()==="mp") show(q,1); }); return; }
  show(q,1); }
function fail(ux){ var K_=k(); if(K_.mode()!=="mp") return;   // 못 맞힘 — 가운데 창, 두 단추 (바깥을 눌러도 안 닫힘) · ux = 남의 화폐 설명(있으면 맨 위에)
  var s=K_.sheet('<h3>'+esc(L(S.fh))+'</h3>'+(ux?'<p style="line-height:1.5;margin:6px 0 0;color:#1d4f91;font-weight:700">'+esc(ux)+'</p>':'')+'<p style="line-height:1.6;margin:8px 0 16px">'+esc(L(S.fb))+'</p><button type="button" id="mpGo" style="background:#3F51B5;color:#fff;border:0;border-radius:12px;padding:12px;width:100%;font-weight:900;font-size:15px;cursor:pointer">'+esc(L(S.cgo))+'</button><button type="button" id="mpRe" style="margin-top:8px;width:100%;border-radius:12px;padding:11px;background:#fff;border:2px solid #3F51B5;color:#3F51B5;font-weight:900;font-size:15px;cursor:pointer">'+esc(L(S.cre))+'</button>');
  s.onclick=null;
  var act=function(a){ if(BUSY) return; BUSY=1; [].forEach.call(s.querySelectorAll("button"),function(x){ x.disabled=true; });
    K_.post("/npg/mp/fail",{sess:K_.sess(),l:lg(),act:a}).then(function(j){ BUSY=0; s.remove(); if(!j||!j.ok||!j.q){ K_.modeEnd(); K_.open(); return; }
      if(a==="retry"){ mapClear(); show(j.q,1); return; }   // 다시 하기 = 같은 지폐 힌트 없이
      after(j,j.q||{},lg()); })
    .catch(function(){ BUSY=0; [].forEach.call(s.querySelectorAll("button"),function(x){ x.disabled=false; }); alert(L(K_.T.err)); }); };
  s.querySelector("#mpGo").onclick=function(){ act("skip"); };
  s.querySelector("#mpRe").onclick=function(){ act("retry"); }; }
function relang(){ var K_=k(); if(K_.mode()!=="mp") return; if(LABEL) LABEL.t=cname(LABEL.k);   // 언어를 바꾸면 힌트·문구도 새 언어로
  K_.post("/npg/mp/start",{sess:K_.sess(),l:lg()}).then(function(j){ if(K_.mode()==="mp"&&j&&j.ok&&j.q&&!j.q.done) show(j.q); }).catch(function(){}); }
// event.js 에 알림 — 이름·규칙·탭 글자
var MPSC=([{b:1,ko:"점수: 맞힐 때마다 단계 기본점(초급 100·중급 200·고급 400·전문가 800점)을 받고, 본 힌트 1개마다 기본점의 10%를 뺍니다(최소 10%). 못 맞혀 넘어가거나 그만두면 0점이며, 같은 지폐는 두 번 점수를 받지 않습니다. 순위는 누적 점수 순입니다.",en:"Points: each correct answer earns the level’s base points (Beginner 100 · Intermediate 200 · Advanced 400 · Expert 800), minus 10% of the base for every hint you open (minimum 10%). Moving on after a miss or quitting scores 0, and the same banknote never scores twice. Rankings are by total points.",ja:"得点：正解するたびに段階の基本点（初級100・中級200・上級400・エキスパート800点）を受け取り、見たヒント1つにつき基本点の10%を引きます（最低10%）。正解できずに先へ進んだ場合・やめた場合は0点で、同じ紙幣で2回得点することはありません。順位は累計点順です。",zhs:"得分：每答对一次获得该级别的基本分（初级100·中级200·高级400·专家800分），每看一个提示扣基本分的10%（最低10%）。没答对而跳过或放弃为0分，同一张纸币不会重复得分。排名按累计分数。",zht:"得分：每答對一次獲得該級別的基本分（初級100·中級200·高級400·專家800分），每看一個提示扣基本分的10%（最低10%）。沒答對而跳過或放棄為0分，同一張紙幣不會重複得分。排名按累計分數。",es:"Puntos: cada acierto da los puntos base del nivel (Principiante 100 · Intermedio 200 · Avanzado 400 · Experto 800), menos un 10 % de la base por cada pista que abras (mínimo 10 %). Seguir tras fallar o abandonar vale 0 y un mismo billete nunca puntúa dos veces. La clasificación es por puntos acumulados.",fr:"Points : chaque bonne réponse rapporte les points de base du niveau (Débutant 100 · Intermédiaire 200 · Avancé 400 · Expert 800), moins 10 % de la base par indice ouvert (minimum 10 %). Passer après un échec ou abandonner vaut 0, et un même billet ne rapporte jamais deux fois. Le classement se fait aux points cumulés.",de:"Punkte: Jede richtige Antwort bringt die Grundpunkte der Stufe (Anfänger 100 · Mittelstufe 200 · Fortgeschritten 400 · Experte 800), minus 10 % der Grundpunkte für jeden geöffneten Tipp (mindestens 10 %). Weitergehen nach einem Fehlversuch oder Abbrechen zählt 0, und derselbe Geldschein zählt nie zweimal. Die Rangliste richtet sich nach den Gesamtpunkten."},{b:1,ko:"빠르기: 문제 카드에 걸린 시간이 보입니다. 기준 시간(2분) 안에 빨리 맞힐수록 빠르기 보너스(최대 기본점의 50%)를 더 받습니다. 다른 앱으로 나가 있는 동안에는 시간이 멈춥니다.",en:"Speed: the time taken is shown on the question card. The faster you answer within the reference time (2 min), the bigger your speed bonus (up to 50% of the base points). The clock stops while you are away in another app.",ja:"速さ：問題カードにかかった時間が表示されます。基準時間（2分）内に早く正解するほど速さボーナス（最大で基本点の50%）が増えます。他のアプリに移っている間は時間が止まります。",zhs:"速度：题目卡上会显示用时。在基准时间（2分钟）内答得越快，速度奖励越高（最多为基本分的50%）。切换到其他应用期间计时会暂停。",zht:"速度：題目卡上會顯示用時。在基準時間（2分鐘）內答得越快，速度獎勵越高（最多為基本分的50%）。切換到其他應用程式期間計時會暫停。",es:"Rapidez: la tarjeta de la pregunta muestra el tiempo empleado. Cuanto antes aciertes dentro del tiempo de referencia (2 min), mayor será tu bonificación por rapidez (hasta el 50 % de los puntos base). El reloj se detiene mientras estás en otra app.",fr:"Rapidité : la carte de la question affiche le temps écoulé. Plus tu réponds vite dans le temps de référence (2 min), plus ton bonus de rapidité est élevé (jusqu’à 50 % des points de base). Le chrono s’arrête quand tu passes dans une autre app.",de:"Tempo: Auf der Fragekarte wird die benötigte Zeit angezeigt. Je schneller du innerhalb der Richtzeit (2 Min.) richtig antwortest, desto höher ist dein Tempobonus (bis zu 50 % der Grundpunkte). Die Uhr hält an, solange du in einer anderen App bist."}]);   /* 12-03 누적 점수 — 규칙 글 점수 줄 + 빠르기 */
(function reg(){ var K_=k(); if(!K_) return; K_.KT.mpuzzle=NAME; K_.KRULES.mpuzzle=RULES.filter(function(r){ return !(r&&r.ko&&r.ko.indexOf("「새 판」을 누르면 초급 1번째부터")===0); }).concat(MPSC); K_.TABS.mp=NAME; K_.TABJ.mp={ja:["マネー","パズル"]}; })();
window.MPG={paint:paintTab,hide:mapHide,relang:relang,
  rkTxt:function(r){ return L(S.okn).replace("{n}",r.ok||0)+" · "+L(k().THT.hint)+" "+(r.ht||0); },   // 순위표 숫자 = 맞힌 지폐 · 쓴 힌트
  shTxt:function(me){ return me.done?(me.full?L(k().THT.max):L(S.fin).replace("{n}",me.sk||0)):tierN(me.tier)+" · "+L(S.okn).replace("{n}",me.ok||0); },
  _hit:function(x,y){ var c=hit(x,y); return c?c.k:null; }, _view:function(){ return {s:V.s,x:V.x,y:V.y,W:W,H:H,TOP:TOP,sMin:sMin}; }, _zoom:zoomAt, _scr:function(lon,lat){ return scr(wrapX(lon-LON0),-mil(lat)); }, _center:function(lon,lat){ V.x=W/2-wrapX(lon-LON0)*V.s; V.y=(TOP+H)/2+mil(lat)*V.s; clampV(); paint(); }, _note:function(){ return NOTEPOS?{w:NOTEW,dock:DOCK}:null; }, _q:function(){ return Q; }};   // _ = 시험용
})();
