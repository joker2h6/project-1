const g=["zh-CN","zh-TW","ja-JP","en-US","ar-SA","de-DE","fr-FR","it-IT"],h=Object.fromEntries(`
横屏背景|橫向背景|横画面の背景|Landscape background|خلفية أفقية|Hintergrund im Querformat|Arrière-plan paysage|Sfondo orizzontale
竖屏背景|直向背景|縦画面の背景|Portrait background|خلفية عمودية|Hintergrund im Hochformat|Arrière-plan portrait|Sfondo verticale
隐藏|隱藏|非表示|Hide|إخفاء|Ausblenden|Masquer|Nascondi
不透明度|不透明度|不透明度|Opacity|التعتيم|Deckkraft|Opacité|Opacità
水平偏移|水平偏移|水平位置|Horizontal offset|الإزاحة الأفقية|Horizontaler Versatz|Décalage horizontal|Scostamento orizzontale
垂直偏移|垂直偏移|垂直位置|Vertical offset|الإزاحة الرأسية|Vertikaler Versatz|Décalage vertical|Scostamento verticale
缩放|縮放|拡大率|Scale|المقياس|Skalierung|Échelle|Scala
字重|字重|文字の太さ|Font weight|سُمك الخط|Schriftstärke|Graisse|Peso del carattere
边框颜色|邊框顏色|枠線の色|Border color|لون الإطار|Rahmenfarbe|Couleur de bordure|Colore bordo
边框粗细|邊框粗細|枠線の太さ|Border width|سُمك الإطار|Rahmenbreite|Épaisseur de bordure|Spessore bordo
高度|高度|高さ|Height|الارتفاع|Höhe|Hauteur|Altezza
文字|文字|テキスト|Text|النص|Text|Texte|Testo
标题|標題|タイトル|Title|العنوان|Titel|Titre|Titolo
图标|圖示|アイコン|Icon|أيقونة|Symbol|Icône|Icona
进度条|進度條|進捗バー|Progress bar|شريط التقدم|Fortschrittsbalken|Barre de progression|Barra di avanzamento
进度条底色|進度條底色|バーの背景色|Track color|لون المسار|Hintergrundfarbe des Balkens|Couleur de piste|Colore della traccia
进度条填充|進度條填充|バーの色|Fill color|لون التعبئة|Füllfarbe|Remplissage|Colore di riempimento
数值|數值|数値|Value|القيمة|Wert|Valeur|Valore
数值名称|數值名稱|項目名|Value label|اسم القيمة|Bezeichnung|Libellé de valeur|Nome del valore
序号|序號|番号|Number|الرقم|Nummer|Numéro|Numero
卡片|卡片|カード|Card|البطاقة|Karte|Carte|Scheda
插画|插畫|イラスト|Illustration|الرسم|Illustration|Illustration|Illustrazione
选中样式|選取樣式|選択時|Selected state|عند التحديد|Auswahl|État sélectionné|Selezione
箭头|箭頭|矢印|Arrow|السهم|Pfeil|Flèche|Freccia
装饰|裝飾|飾り|Ornament|الزخرفة|Verzierung|Ornement|Decorazione
结果标题|結果標題|結果の見出し|Result title|عنوان النتيجة|Ergebnistitel|Titre du résultat|Titolo del risultato
结果明细|結果明細|結果の詳細|Result details|تفاصيل النتيجة|Ergebnisdetails|Détails du résultat|Dettagli del risultato
结果数值|結果數值|結果の値|Result value|قيمة النتيجة|Ergebniswert|Valeur du résultat|Valore del risultato
最高值|最高值|最大値|Maximum|الحد الأقصى|Höchstwert|Maximum|Massimo
商品表头|商品表頭|商品一覧の見出し|Product headers|عناوين المنتجات|Produktspalten|En-têtes des articles|Intestazioni prodotti
商品行|商品列|商品の行|Product row|صف المنتج|Produktzeile|Ligne de produit|Riga del prodotto
选项|選項|選択肢|Option|الخيار|Option|Option|Opzione
条件提示|條件提示|条件の表示|Requirement|تلميح الشرط|Voraussetzung|Condition|Condizione
角色切换|角色切換|キャラクター切替|Character switcher|تبديل الشخصية|Figurenwechsel|Choix du personnage|Cambia personaggio
现场切换|現場切換|現場の切替|Site switcher|تبديل الموقع|Ortswechsel|Choix du lieu|Cambia luogo
委托切换|委託切換|依頼の切替|Quest switcher|تبديل المهمة|Auftragswechsel|Choix de la quête|Cambia missione
输入框|輸入框|入力欄|Input field|حقل الإدخال|Eingabefeld|Champ de saisie|Campo di testo
`.trim().split(`
`).map(r=>{const o=r.split("|");return[o[0],Object.fromEntries(g.map((i,n)=>[i,o[n]]))]}));function z(r){return Object.fromEntries(r.map(([o])=>[o,{hidden:!1,opacity:100,x:0,y:0,scale:100}]))}function y(r,o){return r[o]||h[o]}function x(r,o){const i={};for(const[n,e,t="value"]of o){const a="parts."+n,l=(u,d,p)=>{i[u?a+"."+u:a]={...p,label:y(r,d)}},s=(u,d,p,f,m="px",b=1)=>l(u,d,{type:"number",min:p,max:f,step:b,unit:m});l("",e,{type:"section"}),l("hidden","隐藏",{type:"boolean"}),(t==="text"||t==="button")&&l("text","文字",{type:"text"}),(t==="value"||t==="text"||t==="button")&&(l("font","字体",{type:"font"}),s("size","字号",8,100),s("weight","字重",100,900,"",100)),t!=="image"&&l("ink",t==="meter"?"进度条填充":t==="icon"?"图标":"文字颜色",{type:"color"}),l("bg",t==="meter"?"进度条底色":"背景",{type:"color"}),(t==="card"||t==="button"||t==="icon")&&(l("image","图片",{type:"image"}),l("border","边框颜色",{type:"color"}),s("line","边框粗细",0,16)),t==="meter"&&s("height","高度",1,64),t!=="value"&&t!=="text"&&s("radius","圆角",0,120),s("opacity","不透明度",0,100,"%"),s("scale","缩放",10,300,"%"),s("x","水平偏移",-1280,1280),s("y","垂直偏移",-1280,1280)}return i}const c=(r,o)=>r&&Object.prototype.hasOwnProperty.call(r,o)?r[o]:void 0;function C(r,o,i){if(!r.overrides||!o||!i)return r;const n=c(r.overrides,encodeURIComponent(o)),e=c(n,encodeURIComponent(i));if(!e)return r;const t={...r.parts};for(const[a,l]of Object.entries(e.parts??{}))!/^[a-z][a-zA-Z0-9]*$/.test(a)||a==="constructor"||a==="prototype"||(t[a]={...c(t,a),...l});return{...r,...e,parts:t,overrides:r.overrides}}function k(r,o,i){const n={"data-gameplay-part":"parts."+o},e=c(r.parts,o);if(!e)return n;const t={};e.hidden&&(t.display="none"),e.opacity!=null&&e.opacity!==100&&(t.opacity=e.opacity/100),(e.x||e.y)&&(t.translate=(e.x||0)+"px "+(e.y||0)+"px"),e.scale!=null&&e.scale!==100&&(t.scale=String(e.scale/100)),e.ink&&(t.color=e.ink),e.bg&&(t.backgroundColor=e.bg),e.font&&(t.fontFamily=e.font),e.size&&(t.fontSize=e.size),e.weight&&(t.fontWeight=e.weight),e.radius!=null&&(t.borderRadius=e.radius),e.border&&(t.borderColor=e.border),e.line!=null&&(t.borderStyle="solid",t.borderWidth=e.line),e.height!=null&&(t.height=e.height);const a=e.image&&(i==null?void 0:i(e.image));return a&&(t.backgroundImage="url("+JSON.stringify(a)+")",t.backgroundPosition="center",t.backgroundSize="cover"),{...n,"data-gameplay-image":a?!0:void 0,style:t}}function S(r,o,i){var n;return((n=c(r.parts,o))==null?void 0:n.text)||i}export{x as a,z as b,k as c,S as d,C as i,y as p};
