/* =========================================================
   拾遗 SHIYI · 商城前台
   结构与文案逐项对齐设计稿（app.jsx / ui.jsx / pages/*.jsx）
   数据层对接真实接口：items / categories / cart / orders
   ========================================================= */

/* ==================== 图标（与 ui.jsx 的 ICON_PATHS 一致） ==================== */
const ICON = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  bag: '<path d="M5 8h14l-1.2 12.5H6.2L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  menu: '<path d="M3.5 8h17M3.5 16h17"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  arrow: '<path d="M4 12h15"/><path d="M13 6l6 6-6 6"/>',
  arrowUp: '<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  truck: '<path d="M3 7h10v9H3z"/><path d="M13 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z"/><path d="M9 12l2 2 4-4"/>',
  archive: '<rect x="3.5" y="5" width="17" height="4"/><path d="M5 9v10h14V9"/><path d="M10 13h4"/>',
  leaf: '<path d="M20 4c0 9-5 14-13 15"/><path d="M4 20C4 11 9 5 20 4"/><path d="M8 16c2-3 5-5 8-6"/>',
  needle: '<path d="M4 20L20 4"/><circle cx="16" cy="8" r="2.2"/>',
  spark: '<path d="M12 3v5M12 16v5M3 12h5M16 12h5"/><path d="M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
  lock: '<rect x="5" y="10" width="14" height="10"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  pin: '<path d="M12 21s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12Z"/><circle cx="12" cy="9" r="2.4"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13"/><path d="M3 7l9 6 9-6"/>'
};

function svg(name, size, stroke) {
  const s = size || 18;
  return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" ' +
    'stroke="currentColor" stroke-width="' + (stroke || 1.3) + '" stroke-linecap="round" ' +
    'stroke-linejoin="round" aria-hidden="true">' + (ICON[name] || ICON.arrow) + '</svg>';
}

/* ==================== 装饰组件（与 decor.jsx 一致） ==================== */
function sealChar(text, size, variant, rotate, cls) {
  const chars = String(text);
  return '<span class="seal ' + (variant || 'filled') + ' ' + (cls || '') + '" ' +
    'style="width:' + size + 'px;height:' + size + 'px;transform:rotate(' + (rotate || -4) + 'deg);' +
    'font-size:' + (chars.length > 1 ? size * 0.3 : size * 0.52) + 'px" aria-hidden="true">' +
    '<span class="seal-char' + (chars.length > 1 ? ' multi' : '') + '">' + chars + '</span></span>';
}
function huiBand(cls, height) {
  return '<div class="pat-hui ' + (cls || '') + '" style="height:' + (height || 14) + 'px" aria-hidden="true"></div>';
}
function titleSlip(text, sub, cls) {
  return '<div class="title-slip ' + (cls || '') + '"><span class="ts-char">' + text + '</span>' +
    (sub ? '<span class="ts-sub">' + sub + '</span>' : '') + '</div>';
}
function scrollBox(inner, tone, cls) {
  return '<div class="scroll-box ' + (tone || 'wood') + ' ' + (cls || '') + '">' +
    '<span class="rod rod-top" aria-hidden="true"><i class="knob knob-l"></i><i class="knob knob-r"></i></span>' +
    '<div class="scroll-inner">' + inner + '</div>' +
    '<span class="rod rod-bottom" aria-hidden="true"><i class="knob knob-l"></i><i class="knob knob-r"></i></span></div>';
}
function rosette(cls, size, opacity) {
  let petals = '';
  for (let i = 0; i < 12; i++) {
    petals += '<ellipse cx="100" cy="52" rx="10" ry="40" transform="rotate(' + i * 30 + ' 100 100)"/>';
  }
  let inner = '';
  for (let i = 0; i < 8; i++) {
    inner += '<ellipse cx="100" cy="76" rx="6" ry="22" transform="rotate(' + (i * 45 + 22) + ' 100 100)"/>';
  }
  return '<svg class="rosette ' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 200 200" ' +
    'fill="none" stroke="currentColor" stroke-width="0.9" style="opacity:' + opacity + '" aria-hidden="true">' +
    '<circle cx="100" cy="100" r="96"/><circle cx="100" cy="100" r="88" stroke-width="0.5"/>' +
    petals + inner + '<circle cx="100" cy="100" r="14"/><circle cx="100" cy="100" r="5"/></svg>';
}
function cloudCorner(cls, size) {
  return '<svg class="cloud-corner ' + (cls || '') + '" width="' + (size || 120) + '" height="' + (size || 120) + '" ' +
    'viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" aria-hidden="true">' +
    '<path d="M2 118C2 58 58 2 118 2"/><path d="M2 96C2 44 44 2 96 2" opacity="0.8"/>' +
    '<path d="M2 74C2 32 32 2 74 2" opacity="0.6"/><path d="M2 52C2 22 22 2 52 2" opacity="0.4"/>' +
    '<path d="M118 2C92 2 78 16 78 32C78 45 88 54 99 51C108 48 111 38 106 32C102 27 94 28 92 33"/></svg>';
}
function vineDivider(cls) {
  return '<div class="vine-divider ' + (cls || '') + '" aria-hidden="true">' +
    '<svg viewBox="0 0 600 28" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.1">' +
    '<path d="M0 15 C40 15 36 6 76 6 S112 24 152 24 S188 6 228 6 S264 24 304 24 S340 6 380 6 S416 24 456 24 S492 6 532 6 S580 15 600 15"/>' +
    '<g stroke-width="1"><path d="M76 6 q-7 -8 -14 -2 q6 7 14 2Z"/><path d="M152 24 q7 8 14 2 q-6 -7 -14 -2Z"/>' +
    '<path d="M228 6 q-7 -8 -14 -2 q6 7 14 2Z"/><path d="M304 24 q7 8 14 2 q-6 -7 -14 -2Z"/>' +
    '<path d="M380 6 q-7 -8 -14 -2 q6 7 14 2Z"/><path d="M456 24 q7 8 14 2 q-6 -7 -14 -2Z"/>' +
    '<path d="M532 6 q-7 -8 -14 -2 q6 7 14 2Z"/></g>' +
    '<g><circle cx="114" cy="15" r="3.2"/><circle cx="266" cy="15" r="3.2"/><circle cx="418" cy="15" r="3.2"/><circle cx="570" cy="15" r="3.2"/></g>' +
    '</svg></div>';
}
function sectionHead(o) {
  return '<div class="sec-head"><div class="sec-head-left">' +
    '<span class="eyebrow">' + o.eyebrow + '</span>' +
    '<div class="sec-title-row">' + (o.seal ? sealChar(o.seal, 36, 'outline', -5) : '') +
    '<h2 class="sec-title">' + o.title + '</h2></div></div>' +
    (o.note ? '<p class="sec-note">' + o.note + '</p>' : '') +
    (o.action ? '<button class="link-arrow" onclick="' + (o.onAction || "go('#/shop')") + '">' +
      o.action + ' ' + svg('arrow', 14) + '</button>' : '') +
    '</div>';
}
function qtyBox(value, minusFn, plusFn) {
  return '<div class="qty"><button aria-label="减少" onclick="' + minusFn + '">' + svg('minus', 13) + '</button>' +
    '<span>' + value + '</span><button aria-label="增加" onclick="' + plusFn + '">' + svg('plus', 13) + '</button></div>';
}

/* ==================== 传统色（与 data.jsx TRAD_COLORS 一致） ==================== */
const TRAD_COLORS = {
  '靛青': '#1F4A6B', '靛蓝': '#1F4A6B', '月白': '#DDE7E4', '朱砂': '#AC3A2A',
  '缃色': '#C5A05C', '黛色': '#2E3438', '黛青': '#2E3438', '竹青': '#7B8F6A',
  '梅子青': '#8AA487', '玄色': '#2B2C2E', '石青': '#3C6E8F', '藕荷': '#C9A3B0',
  '胭脂': '#9C4A52', '紫泥': '#6B4535', '螺青': '#4A5A5C', '乌金': '#35322C',
  '宣白': '#F1EAD9', '素白': '#F1EAD9', '缃金': '#C5A05C', '墨': '#1C1B17', '木': '#8A5A32'
};
function toneOf(name) { return TRAD_COLORS[String(name).trim()] || '#B9AF98'; }

/* ==================== 六类非遗门类档案（真实分类 + 设计稿视觉补充） ==================== */
const CAT_META = {
  1: {
    sub: '窗花 · 灯彩 · 刻纸', origin: '河北 · 蔚县', craft: '剪纸',
    artisan: '王秀兰', palette: '朱砂 · 素白', tag: '国家级非遗', lead: '5 个工作日',
    material: '手工宣纸 / 植物矿物染料', care: '避免潮湿与暴晒，装裱后悬挂于干燥墙面。',
    sizeLabel: '尺寸', sizes: ['A4 · 装框', 'A3 · 装框', '长卷 · 3m'],
    story: '一张宣纸，一把刻刀，先刻后染。艺人以刀代笔，在薄纸上走完数十道转折，染色的浓淡全凭手腕的分寸。窗花贴在木格窗上，日光透过来，红白分明。',
    archive: '剪纸艺术于 2009 年列入联合国教科文组织人类非物质文化遗产代表作名录。蔚县剪纸以「阴刻点彩」独树一帜，刻工与染色分属两道不同工序，常由家人协作完成。',
    scene: { process: '/upload/scene/jianzhi-process.jpg', studio: '/upload/scene/jianzhi-studio.jpg' },
    tone: '#ac3a2a', tone2: '#7a271b'
  },
  2: {
    sub: '蓝染 · 苏绣 · 云锦', origin: '江苏 · 苏州', craft: '苏绣',
    artisan: '沈芸', palette: '靛蓝 · 月白', tag: '国家级非遗', lead: '12 个工作日',
    material: '真丝底料 / 桑蚕丝线', care: '避免阳光直射与潮湿，建议装裱或平放收纳。',
    sizeLabel: '规格', sizes: ['直径 24cm', '直径 30cm', '双面绣 40cm'],
    story: '绷架上的丝线要被劈成十六分之一，一根线过针时几乎不可见。绣一朵花，最难的不是像，是让它看起来还在开——针脚要有呼吸。',
    archive: '苏绣于 2006 年列入第一批国家级非物质文化遗产名录。以「平、齐、细、密、匀、顺、和、光」八字著称，双面绣与仿真绣为其代表技法。',
    scene: { process: '/upload/scene/suxiu-process.jpg', studio: '/upload/scene/suxiu-studio.jpg' },
    tone: '#1f4a6b', tone2: '#163346'
  },
  3: {
    sub: '紫砂 · 青花 · 拉坯', origin: '江苏 · 宜兴', craft: '紫砂陶',
    artisan: '周建平', palette: '紫泥 · 缃色', tag: '全手工', lead: '15 个工作日',
    material: '原矿紫泥 / 1180℃ 推板窑烧', care: '专茶专壶，用后清水冲净、自然阴干，忌用洗涤剂。',
    sizeLabel: '容量', sizes: ['180ml', '240ml', '320ml'],
    story: '一把壶从打泥片到进窑，要经过四十多道工序。壶身要挺，壶嘴要出水利落，握在手里重心不能偏——这些都没法画图，只能靠手上的记忆。',
    archive: '宜兴紫砂陶制作技艺于 2006 年列入第一批国家级非物质文化遗产名录。紫砂泥含铁量高、透气性好，久用可养出温润包浆。',
    scene: { process: '/upload/scene/taoci-process.jpg', studio: '/upload/scene/taoci-studio.jpg' },
    tone: '#7c5233', tone2: '#55351f'
  },
  4: {
    sub: '牛皮 · 雕刻 · 敷彩', origin: '陕西 · 华州', craft: '皮影雕刻',
    artisan: '汪守拙', palette: '黛色 · 朱砂', tag: '国家级非遗', lead: '10 个工作日',
    material: '黄牛皮 / 天然矿物颜料', care: '避光防潮，可用软毛刷除尘，勿用水擦。',
    sizeLabel: '尺寸', sizes: ['小号 · 20cm', '中号 · 35cm', '大号 · 50cm'],
    story: '牛皮要刮到透光，再阴干、描样、雕刻、敷彩。二十四道工序之后，一张皮影在灯下才立得住——关节要活，颜色要透，边线要沉。',
    archive: '华州皮影戏于 2006 年列入第一批国家级非物质文化遗产名录，其雕刻技法以「推皮走刀」为核心，刀口圆润、线条流畅。',
    scene: { process: '/upload/scene/piying-process.jpg', studio: '/upload/scene/piying-studio.jpg' },
    tone: '#2e3438', tone2: '#202427'
  },
  5: {
    sub: '梨木 · 套印 · 手绘', origin: '天津 · 杨柳青', craft: '木版年画',
    artisan: '赵德海', palette: '缃金 · 墨', tag: '国家级非遗', lead: '8 个工作日',
    material: '梨木版 / 矿物颜料 / 手工宣纸', care: '平放或装框，避免折痕与强光。',
    sizeLabel: '尺寸', sizes: ['四尺三开', '对开', '全开'],
    story: '一块梨木版，刻的是线，印的是年。勾、刻、印、绘、裱五道工序，颜色一层层压上去，红要压得住，绿要透得开。',
    archive: '杨柳青木版年画于 2006 年列入第一批国家级非物质文化遗产名录。以「半印半绘」为特色，人物开脸讲究「俊秀而不媚」。',
    tone: '#8a6120', tone2: '#5d3a1e'
  },
  6: {
    sub: '生漆 · 竹篾 · 脱胎', origin: '福建 · 福州', craft: '漆器 · 竹编',
    artisan: '陈守拙', palette: '竹青 · 木', tag: '省级非遗', lead: '14 个工作日',
    material: '天然生漆 / 毛竹', care: '避免刮擦与长时间浸水，可用软布擦拭。',
    sizeLabel: '规格', sizes: ['单只', '一对', '六件套'],
    story: '竹篾要先破、再刮、再匀，一根青竹能分出二十几丝。漆要一层层刷，每层都得等它干透——慢，是这道手艺的一部分。',
    archive: '福州脱胎漆器与竹编技艺均为省级非物质文化遗产代表性项目，脱胎漆器以「轻、薄、坚、亮」著称，竹编则以「细如发丝」见长。',
    tone: '#3e5a46', tone2: '#283b2d'
  }
};

const ARTICLES = [
  { id: 'a1', title: '一缸靛蓝，要养三个月', cat: '技艺志', read: '8 分钟', date: '2026.09', excerpt: '从板蓝根到染缸，蓝印花布的颜色从来不是买来的，而是等来的。' },
  { id: 'a2', title: '柴窑里的第三十七个小时', cat: '匠人志', read: '11 分钟', date: '2026.08', excerpt: '把桩师傅不看温度计。他看火色，听风声，凭三十年的直觉决定什么时候封窑。' },
  { id: 'a3', title: '一张牛皮能刻多少刀', cat: '器物志', read: '6 分钟', date: '2026.07', excerpt: '三千刀之后，影人的衣纹才能在灯下透出层次。' }
];

const HERITAGE_TYPES = [
  { name: '纺染织绣', count: '187 项', tone: '#1F4A6B', toneName: '靛青', desc: '蓝印花布、苏绣、云锦、缂丝、蜡染——线与色构成的东方秩序。' },
  { name: '陶瓷烧造', count: '142 项', tone: '#8AA487', toneName: '梅子青', desc: '紫砂、建盏、汝瓷、龙泉青瓷——泥与火之间，一半靠手艺，一半靠运气。' },
  { name: '竹木器物', count: '126 项', tone: '#7B8F6A', toneName: '竹青', desc: '竹编、木雕、榫卯、油纸伞——器物不喧哗，却承担着日常的重量。' },
  { name: '金工漆艺', count: '98 项', tone: '#2B2C2E', toneName: '玄色', desc: '景泰蓝、花丝镶嵌、螺钿——细密到需要屏息才能完成的工作。' },
  { name: '绘印剪刻', count: '164 项', tone: '#AC3A2A', toneName: '朱砂', desc: '木版年画、剪纸、皮影、木刻——图像在民间流转的方式。' },
  { name: '戏影乐舞', count: '211 项', tone: '#9C4A52', toneName: '胭脂', desc: '皮影、傩戏、南音、侗族大歌——身体与声音里的记忆。' },
  { name: '文房清供', count: '64 项', tone: '#2E3438', toneName: '黛色', desc: '徽墨、宣纸、歙砚、湖笔——书写之前的准备，本身就是一门手艺。' }
];

const TRAD_TONES = [
  { name: '靛青', hex: '#1F4A6B', en: 'INDIGO' },
  { name: '朱砂', hex: '#AC3A2A', en: 'CINNABAR' },
  { name: '缃色', hex: '#C5A05C', en: 'XIANG' },
  { name: '月白', hex: '#DDE7E4', en: 'MOON' },
  { name: '黛色', hex: '#2E3438', en: 'DAI' },
  { name: '梅子青', hex: '#8AA487', en: 'CELADON' },
  { name: '竹青', hex: '#7B8F6A', en: 'BAMBOO' },
  { name: '胭脂', hex: '#9C4A52', en: 'ROUGE' }
];

const MAKERS = [
  {
    name: '沈芸', craft: '苏绣', area: '江苏 · 苏州', years: '34',
    quote: '绣一朵花，最难的不是像，是让它看起来还在开。',
    body: '十二岁随母亲学绣，擅长双面绣与仿真绣。近年尝试把苏绣从屏风上取下来，绣进扇面、衣领与书签。'
  },
  {
    name: '周建平', craft: '宜兴紫砂', area: '江苏 · 宜兴', years: '34',
    quote: '壶是有重心的，握在手里舒服，茶才倒得干净。',
    body: '做壶三十四年，坚持全手工拍打成型。不用模具，每把壶的弧度都略有差异，他认为那是手留下的证据。'
  },
  {
    name: '汪守拙', craft: '华县皮影', area: '陕西 · 渭南', years: '40',
    quote: '刻刀有二十四把，每一把负责一种弧度，急不来。',
    body: '刻影人四十年。一个旦角的发饰要刻三千多刀，刀口深浅决定透光后的层次。现带徒五人。'
  }
];

/* ==================== 程序化图像（离线可用；后台上传封面后优先用真实图片） ==================== */
function artwork(name, style, mode) {
  const w = 800;
  const h = mode === 'wide' ? 560 : 1000;
  const chars = String(name || '拾遗').slice(0, 6).split('').map(function (c, i) {
    return '<text x="' + (w - 96) + '" y="' + (150 + i * 76) + '" font-size="56" fill="rgba(251,245,231,.2)" ' +
      'font-family="Songti SC,SimSun,serif">' + c + '</text>';
  }).join('');
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="' + style.tone + '"/><stop offset="1" stop-color="' + style.tone2 + '"/></linearGradient>' +
    '<pattern id="p" width="26" height="26" patternUnits="userSpaceOnUse">' +
    '<path d="M0 24V2h24v16H10V8h8" fill="none" stroke="rgba(251,245,231,.17)" stroke-width="1.6"/></pattern></defs>' +
    '<rect width="' + w + '" height="' + h + '" fill="url(#g)"/>' +
    '<rect width="' + w + '" height="' + h + '" fill="url(#p)"/>' +
    '<rect x="26" y="26" width="' + (w - 52) + '" height="' + (h - 52) + '" fill="none" stroke="rgba(251,245,231,.32)"/>' +
    '<rect x="38" y="38" width="' + (w - 76) + '" height="' + (h - 76) + '" fill="none" stroke="rgba(251,245,231,.14)"/>' +
    chars +
    '<g transform="translate(56,' + (h - 132) + ')">' +
    '<rect width="66" height="66" fill="#ac3a2a" stroke="rgba(251,245,231,.5)"/>' +
    '<text x="33" y="47" font-size="31" text-anchor="middle" fill="#fbf3e2" font-family="Songti SC,SimSun,serif">遗</text></g>' +
    '<text x="142" y="' + (h - 96) + '" font-size="16" fill="rgba(251,245,231,.7)" letter-spacing="5" font-family="sans-serif">' + (style.craft || '') + '</text>' +
    '<text x="142" y="' + (h - 68) + '" font-size="10" fill="rgba(251,245,231,.42)" letter-spacing="3" font-family="sans-serif">SHIYI COLLECTION</text>' +
    '</svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const SCENES = {
  hands: { tone: '#5b4a3a', tone2: '#3a2f26', craft: '手工制作现场' },
  workshop: { tone: '#2b3a3a', tone2: '#1b2626', craft: '工坊 · 原产地' },
  portrait: { tone: '#3a4a55', tone2: '#22303a', craft: '匠人档案' },
  cloth: { tone: '#1f4a6b', tone2: '#163346', craft: '蓝印花布' },
  bowl: { tone: '#8a6120', tone2: '#55351f', craft: '柴窑' },
  puppet: { tone: '#7a2b25', tone2: '#4a1a16', craft: '皮影' }
};

/* ==================== 状态 ==================== */
const state = {
  categories: [],
  products: [],
  cart: [],
  user: currentUser(),
  detail: null,
  detailId: null
};

let shopState = null;
let shopKey = '';
let cartCoupon = { coupon: '', applied: 0, tried: false };
let coState = null;
let detailCtx = null;
let lastRoute = '';

const CART_META_KEY = 'shiyi_cart_meta_v1';
function loadCartMeta() {
  try { return JSON.parse(localStorage.getItem(CART_META_KEY) || '{}') || {}; } catch (e) { return {}; }
}
function saveCartMeta(m) {
  try { localStorage.setItem(CART_META_KEY, JSON.stringify(m)); } catch (e) { /* ignore */ }
}
const cartMeta = loadCartMeta();

/* ==================== 工具 ==================== */
function fmt(n) { return Number(n || 0).toLocaleString('zh-CN'); }
function getToken() { return localStorage.getItem('nf_token'); }

async function loadCatalog() {
  const [categories, page] = await Promise.all([
    categoryApi.list(),
    itemApi.list({ page: 1, size: 100 })
  ]);
  state.categories = categories || [];
  state.products = (page.records || []).map(toVM);
}
async function loadCart() {
  if (!getToken()) { state.cart = []; return; }
  try { state.cart = (await cartApi.list()) || []; } catch (e) { state.cart = []; }
}
function cartCount() { return state.cart.reduce(function (s, it) { return s + (it.quantity || 0); }, 0); }
function cartSubtotal() { return state.cart.reduce(function (s, it) { return s + Number(it.subtotal || it.price * it.quantity || 0); }, 0); }
function productById(id) {
  const n = Number(id);
  return state.products.filter(function (p) { return p.id === n; })[0] || null;
}

/* 服务端封面地址（兼容 /nfmall 子上下文与根部署） */
function assetUrl(path) {
  if (!path) return '';
  if (path.indexOf('data:') === 0 || path.indexOf('http') === 0) return path;
  const base = location.pathname.replace(/\/[^/]*$/, '');
  return path.charAt(0) === '/' ? base + path : base + '/' + path;
}

/* 封面加载失败时回退到程序化纹样 */
window.imgFallback = function (el) {
  el.onerror = null;
  const fb = el.getAttribute('data-fb');
  if (fb && el.src !== fb) el.src = fb;
};

function toVM(it) {
  const s = CAT_META[it.categoryId] || CAT_META[1];
  return {
    id: it.id,
    name: it.name,
    price: Number(it.price || 0),
    stock: it.stock || 0,
    sales: it.sales || 0,
    category: String(it.categoryId),
    categoryName: it.categoryName || '',
    craft: s.craft, origin: s.origin, artisan: s.artisan,
    code: 'SY-' + String(1000 + it.id).slice(-4),
    tag: s.tag, palette: s.palette, lead: s.lead,
    material: s.material, care: s.care,
    brief: it.description || s.story,
    story: s.story, archive: s.archive,
    sizeLabel: s.sizeLabel, sizes: s.sizes,
    img: assetUrl(it.coverImage || ''),
    cover: it.coverImage || '',
    art: artwork(it.name, s, 'tall'),
    meta: s
  };
}

/* ==================== 路由 ==================== */
const ROUTES = ['home', 'shop', 'product', 'cart', 'checkout', 'culture', 'craft', 'success'];

function parseHash() {
  const raw = (location.hash || '').replace(/^#/, '') || '/';
  const parts = raw.split('?');
  const seg = parts[0].split('/').filter(Boolean);
  let route = seg[0] || 'home';
  if (ROUTES.indexOf(route) < 0) route = 'home';
  const params = {};
  new URLSearchParams(parts[1] || '').forEach(function (v, k) { params[k] = v; });
  if (route === 'product') params.id = seg[1] || '';
  return { route: route, params: params };
}
function buildHash(route, params) {
  params = params || {};
  if (route === 'home') return '#/';
  if (route === 'product') return '#/product/' + (params.id || '');
  if (route === 'shop') {
    const q = new URLSearchParams();
    if (params.cat && params.cat !== 'all') q.set('cat', params.cat);
    if (params.q) q.set('q', params.q);
    const s = q.toString();
    return '#/shop' + (s ? '?' + s : '');
  }
  return '#/' + route;
}
function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}
window.go = go;

function nav(route, params) { go(buildHash(route, params)); }
window.nav = nav;

/* ==================== 顶部 / 抽屉 / Toast ==================== */
function notify(msg) {
  const stack = document.getElementById('toastStack');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = svg('check', 15) + escapeHtml(msg);
  stack.appendChild(el);
  setTimeout(function () { el.classList.add('out'); }, 2400);
  setTimeout(function () { el.remove(); }, 2850);
}

function renderChrome(route) {
  const navRoute = route === 'product' ? 'shop' : route;
  document.querySelectorAll('#nav a').forEach(function (a) {
    a.classList.toggle('on', a.getAttribute('data-nav') === navRoute);
  });
  const n = cartCount();
  const el = document.getElementById('cartCount');
  if (el) {
    el.style.display = n > 0 ? '' : 'none';
    el.textContent = n;
  }
  const user = state.user;
  const amName = document.getElementById('amName');
  if (amName) amName.textContent = user ? (user.nickname || user.username) : '未登录';
  const amAdmin = document.getElementById('amAdmin');
  if (amAdmin) amAdmin.hidden = !isAdmin();
  const amLogin = document.getElementById('amLogin');
  if (amLogin) amLogin.hidden = !!user;
  const amLogout = document.getElementById('amLogout');
  if (amLogout) amLogout.hidden = !user;
}

function buildDrawer() {
  document.getElementById('drawerRoot').innerHTML =
    '<div class="drawer-mask" onclick="closeDrawer()"></div>' +
    '<div class="drawer">' +
      '<div class="drawer-head">' +
        '<span class="logo"><span class="logo-seal">遗</span>' +
        '<span class="logo-text"><b>拾遗</b><span>SHIYI</span></span></span>' +
        '<button class="icon-btn" aria-label="关闭" onclick="closeDrawer()">' + svg('close', 20) + '</button>' +
      '</div>' +
      '<form class="search" style="width:100%;margin-bottom:12px" onsubmit="drawerSearch(event)">' +
        svg('search', 15, 1.4) + '<input placeholder="搜技艺 / 器物 / 匠人" aria-label="搜索"></form>' +
      [{ id: 'home', label: '首页', n: '01' }, { id: 'shop', label: '甄选', n: '02' },
       { id: 'culture', label: '非遗志', n: '03' }, { id: 'craft', label: '匠人档案', n: '04' },
       { id: 'cart', label: '购物袋', n: '05' }].map(function (it) {
        return '<a href="' + buildHash(it.id, {}) + '" onclick="closeDrawer()">' +
          '<span>' + it.label + '</span>' +
          '<span class="num" style="font-size:11px;color:var(--muted)">' + it.n + '</span></a>';
      }).join('') +
      '<div class="drawer-foot">一物一档 · 匠人直供<br>客服 9:00–21:00</div>' +
    '</div>';
}
window.closeDrawer = function () { document.getElementById('drawerRoot').innerHTML = ''; };
window.drawerSearch = function (e) {
  e.preventDefault();
  const q = e.target.querySelector('input').value.trim();
  closeDrawer();
  nav('shop', { q: q });
};

/* ==================== 商品卡 ==================== */
function productCard(p) {
  const dots = String(p.palette || '').split(' · ').map(function (n) {
    return '<i style="background:' + toneOf(n) + '"></i>';
  }).join('');
  return '<article class="pcard" onclick="nav(\'product\',{id:' + p.id + '})">' +
    '<div class="pcard-media">' +
      '<img src="' + (p.img || p.art) + '" alt="' + escapeHtml(p.name) + '" loading="lazy">' +
      '<span class="pcard-tag">' + escapeHtml(p.tag) + '</span>' +
      sealChar('藏', 26, 'filled', 4, 'card-seal') +
      '<span class="pcard-tonebar" aria-hidden="true">' + dots + '</span>' +
      '<button class="pcard-add" aria-label="加入购物袋" onclick="event.stopPropagation();quickAdd(' + p.id + ')">' +
        svg('plus', 17) + '</button>' +
    '</div>' +
    '<div class="pcard-info">' +
      '<div class="pcard-craft">' + escapeHtml(p.craft) + '</div>' +
      '<h3 class="pcard-name">' + escapeHtml(p.name) + '</h3>' +
      '<div class="pcard-foot">' +
        '<span class="pcard-price"><i>¥</i>' + fmt(p.price) + '</span>' +
        '<span class="pcard-code">' + p.code + '</span>' +
      '</div>' +
    '</div></article>';
}
function gridProducts(list, delayStep) {
  return '<div class="grid-products">' + list.map(function (p, i) {
    return '<div class="reveal" style="transition-delay:' + ((i % 3) * (delayStep || 70)) + 'ms">' + productCard(p) + '</div>';
  }).join('') + '</div>';
}

/* ==================== 首页 ==================== */
function pageHome() {
  const heroProduct = state.products[2] || state.products[0] || {
    id: 0, name: '拾遗藏品', craft: '手作', artisan: '拾遗', code: 'SY-0001', art: ''
  };
  const featured = state.products.slice(0, 6);
  const heroStyle = CAT_META[heroProduct.category] || CAT_META[2];

  const catStrip = state.categories.map(function (c, i) {
    const meta = CAT_META[c.id] || {};
    const count = state.products.filter(function (p) { return p.category === String(c.id); }).length;
    return '<button class="cat-item" onclick="nav(\'shop\',{cat:' + c.id + '})">' +
      '<span class="ci-top"><span class="ci-idx">' + String(i + 1).padStart(2, '0') + '</span>' +
      '<span class="ci-count">' + count + ' 件</span></span>' +
      '<span class="ci-name">' + escapeHtml(c.name) + '</span>' +
      '<span class="ci-sub">' + (meta.sub || '手作 · 一物一档') + '</span></button>';
  }).join('');

  return '<main>' +
    '<section class="hero">' + rosette('hero-rosette', 470, 0.07) +
      '<div class="wrap"><div class="hero-grid">' +
        cloudCorner('hero-cloud', 128) +
        '<div>' +
          '<span class="hero-eyebrow">' + sealChar('遗', 30, 'filled', -5) +
            '<span class="eyebrow">国家级非遗 · 手作甄选 · 第 07 辑</span></span>' +
          '<h1 class="hero-title">拾起遗落的<em>手艺</em>，<br>交给今天的生活。</h1>' +
          '<span class="hero-calli">见物 · 见人 · 见生活</span>' +
          '<p class="hero-desc">我们走进染坊、窑口与绣房，把那些仍在用双手完成的事，做成可以日常使用的器物。每一件都附一份技艺档案，写明它从谁的手中、经过多少道工序而来。</p>' +
          '<div class="hero-actions">' +
            '<button class="btn btn-primary" onclick="nav(\'shop\')">进入甄选 ' + svg('arrow', 15) + '</button>' +
            '<button class="btn btn-line" onclick="nav(\'culture\')">读非遗志</button></div>' +
          '<div class="hero-stats">' +
            '<div class="hero-stat"><b>86<i>位</i></b><span>合作传承人</span></div>' +
            '<div class="hero-stat"><b>24<i>项</i></b><span>国家级非遗技艺</span></div>' +
            '<div class="hero-stat"><b>100<i>%</i></b><span>手工制作</span></div>' +
            '<div class="hero-stat"><b>3<i>%</i></b><span>订单捐入传习</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="hero-media">' +
          '<div class="hero-offset" aria-hidden="true"></div>' +
          '<div class="hero-frame"><img src="' + (heroProduct.img || artwork(heroProduct.name, heroStyle, 'tall')) + '" alt="绣绷、丝线与靛蓝染料"></div>' +
          titleSlip('国家级非遗', 'SHIYI · 07', 'hero-slip') +
          sealChar('拾遗', 54, 'filled', -7, 'hero-seal') +
          '<span class="hero-tag">本期专题 · 织与绣</span>' +
          '<div class="hero-card">' +
            '<span class="hc-id">' + heroProduct.code + '</span>' +
            '<span class="hc-main"><b>' + escapeHtml(heroProduct.name) + '</b>' +
            '<span>' + escapeHtml(heroProduct.craft) + ' · ' + escapeHtml(heroProduct.artisan) + '</span></span>' +
            '<button class="hc-plus" aria-label="加入购物袋" onclick="quickAdd(' + heroProduct.id + ')">' + svg('plus', 15) + '</button>' +
          '</div>' +
        '</div>' +
      '</div></div>' +
    '</section>' +

    '<section class="cat-strip" aria-label="品类"><div class="screen-frame">' +
      huiBand('', 10) +
      '<div class="cat-strip-inner screen-panels six">' + catStrip + '</div>' +
      huiBand('', 10) +
    '</div></section>' +

    '<section class="section"><div class="wrap">' +
      sectionHead({
        eyebrow: 'Selected Works', title: '本季甄选', seal: '选',
        note: '从染缸、窑火到绣架，这一季我们选了六件适合日常的器物。',
        action: '全部甄选', onAction: "nav('shop')"
      }) +
      vineDivider('home-vine') +
      gridProducts(featured, 70) +
    '</div></section>' +

    '<section class="band"><div class="wrap" style="padding-top:var(--sec);padding-bottom:var(--sec)">' +
      '<div class="story-grid">' +
        '<div class="reveal">' +
          '<div class="story-media-wrap">' +
            '<figure class="story-media" style="margin:0">' +
              '<img src="' + artwork('染坊', SCENES.workshop, 'wide') + '" alt="挂满蓝印花布的工坊">' +
              '<figcaption>江苏南通 · 二甲镇染坊 / 摄于 2026 年春</figcaption></figure>' +
            titleSlip('非遗志', 'ISSUE 04', 'story-slip small') +
          '</div>' +
        '</div>' +
        '<div class="reveal" style="transition-delay:80ms">' +
          '<span class="eyebrow">非遗志 · 第 04 期</span>' +
          '<h2 class="story-quote">手艺不是被<em>保存</em>下来的，<br>是被<em>使用</em>着活下来的。</h2>' +
          '<p class="story-body">我们记录工序、记录人、也记录那些失败的作品——烧裂的盏、染花的布、绣歪的一瓣花。它们同样属于这项技艺真实的部分。</p>' +
          scrollBox('<div class="article-list">' + ARTICLES.map(function (a, i) {
            return '<div class="article-row" onclick="nav(\'culture\')">' +
              '<span class="ar-idx">' + String(i + 1).padStart(2, '0') + '</span>' +
              '<span class="ar-title">' + a.title + '</span>' +
              '<span class="ar-meta">' + a.cat + ' / ' + a.read + '</span>' +
              svg('arrow', 15) + '</div>';
          }).join('') + '</div>', 'dark', 'story-scroll') +
        '</div>' +
      '</div>' +
    '</div></section>' +

    '<section class="section"><div class="wrap"><div class="artisan-grid">' +
      '<div class="reveal"><div class="artisan-media">' +
        '<img src="' + artwork('沈芸', SCENES.portrait, 'tall') + '" alt="苏绣传承人沈芸">' +
        '<span class="badge">匠人档案 · 034</span></div></div>' +
      '<div class="reveal" style="transition-delay:80ms">' +
        '<span class="eyebrow">Artisan Archive / 匠人档案</span>' +
        '<div class="artisan-name-row">' + sealChar('沈芸', 40, 'outline', -6) +
          '<h2 class="artisan-name">沈芸<span>苏绣 · 苏州市代表性传承人</span></h2></div>' +
        '<blockquote class="artisan-quote">「绣一朵花，最难的不是像，是让它看起来还在开。针脚要有呼吸，太整齐就死了。」</blockquote>' +
        '<p class="muted" style="font-size:13px;line-height:2;font-weight:300;max-width:480px">十二岁随母亲学绣，至今三十四年。擅长双面绣与仿真绣，近年尝试把苏绣从屏风上取下来，绣进扇面、衣领与书签。</p>' +
        '<div class="artisan-meta">' +
          '<div><b>34</b><span>年从艺</span></div>' +
          '<div><b>12</b><span>位在学徒弟</span></div>' +
          '<div><b>3</b><span>件馆藏作品</span></div></div>' +
        '<button class="link-arrow" onclick="nav(\'craft\')">进入匠人档案 ' + svg('arrow', 14) + '</button>' +
      '</div>' +
    '</div></div></section>' +

    '<section class="services">' + huiBand('service-hui', 10) + '<div class="services-inner">' +
      [{ icon: 'archive', t: '一物一档', s: '附技艺溯源卡与匠人签名' },
       { icon: 'needle', t: '匠人直供', s: '跳过中间环节，72% 归于手作' },
       { icon: 'truck', t: '顺丰保价', s: '全场包邮，破损即时赔付' },
       { icon: 'shield', t: '七日无理由', s: '定制件除外，运费我们承担' }].map(function (x) {
        return '<div class="service-item"><span class="service-icon">' + svg(x.icon, 19) + '</span>' +
          '<div><b>' + x.t + '</b><span>' + x.s + '</span></div></div>';
      }).join('') +
    '</div></section>' +
  '</main>';
}

/* ==================== 甄选 ==================== */
function shopFiltered() {
  const bands = {
    all: function () { return true; },
    a: function (n) { return n < 500; },
    b: function (n) { return n >= 500 && n < 1500; },
    c: function (n) { return n >= 1500 && n < 3000; },
    d: function (n) { return n >= 3000; }
  };
  const s = shopState;
  const q = (s.q || '').trim().toLowerCase();
  let list = state.products.filter(function (p) {
    if (s.cat !== 'all' && p.category !== String(s.cat)) return false;
    if (s.origin !== 'all' && p.origin !== s.origin) return false;
    if (!(bands[s.band] || bands.all)(p.price)) return false;
    if (q) {
      const hay = (p.name + p.craft + p.origin + p.artisan + p.categoryName).toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  });
  if (s.sort === 'low') list = list.slice().sort(function (a, b) { return a.price - b.price; });
  if (s.sort === 'high') list = list.slice().sort(function (a, b) { return b.price - a.price; });
  return list;
}

function pageShop() {
  if (!shopState) {
    shopState = { cat: 'all', origin: 'all', band: 'all', sort: 'default', visible: 9, q: '' };
  }
  const s = shopState;
  const list = shopFiltered();
  const origins = Array.from(new Set(state.products.map(function (p) { return p.origin; }))).sort();
  const activeCount = (s.cat !== 'all' ? 1 : 0) + (s.origin !== 'all' ? 1 : 0) + (s.band !== 'all' ? 1 : 0);
  const currentCat = state.categories.filter(function (c) { return String(c.id) === String(s.cat); })[0];

  const bandOpts = [
    { id: 'all', label: '不限价格' }, { id: 'a', label: '¥ 500 以下' },
    { id: 'b', label: '¥ 500 – 1500' }, { id: 'c', label: '¥ 1500 – 3000' },
    { id: 'd', label: '¥ 3000 以上' }
  ];

  return '<main><div class="wrap">' +
    '<div class="page-head">' +
      '<div class="crumb"><button onclick="nav(\'home\')">首页</button><span class="sep">/</span>' +
        '<span>甄选</span>' +
        (currentCat ? '<span class="sep">/</span><span>' + escapeHtml(currentCat.name) + '</span>' : '') + '</div>' +
      '<div class="page-title-row">' +
        '<div class="sec-title-row" style="align-items:flex-end">' + sealChar('甄', 44, 'outline', -5) +
          '<h1 class="page-title"><small>SELECTED WORKS · ' + String(list.length).padStart(2, '0') + ' ITEMS</small>' +
          (currentCat ? escapeHtml(currentCat.name) : '全部甄选') + '</h1></div>' +
        '<p class="page-head-note">按技艺门类逛，或从价格、产地开始筛选。所有器物均为手工制作，尺寸与色泽存在合理差异。</p>' +
      '</div>' + huiBand('shop-hui', 10) +
    '</div>' +

    '<div class="shop-layout">' +
      '<aside class="filters">' +
        '<div class="filter-group"><div class="filter-title"><span>技艺门类</span>' +
          (activeCount > 0 ? '<button class="filter-clear" onclick="clearFilters()">清除</button>' : '') +
        '</div><div class="filter-opts">' +
          '<button class="filter-opt ' + (s.cat === 'all' ? 'on' : '') + '" onclick="setShopCat(\'all\')">' +
            '全部门类 <span class="fo-n">' + state.products.length + '</span></button>' +
          state.categories.map(function (c) {
            const n = state.products.filter(function (p) { return p.category === String(c.id); }).length;
            return '<button class="filter-opt ' + (String(s.cat) === String(c.id) ? 'on' : '') + '" onclick="setShopCat(' + c.id + ')">' +
              escapeHtml(c.name) + ' <span class="fo-n">' + n + '</span></button>';
          }).join('') +
        '</div></div>' +
        '<div class="filter-group"><div class="filter-title"><span>产地</span></div><div class="filter-opts">' +
          '<button class="filter-opt ' + (s.origin === 'all' ? 'on' : '') + '" onclick="setShopOrigin(\'all\')">' +
            '不限产地 <span class="fo-n">' + state.products.length + '</span></button>' +
          origins.map(function (o) {
            const n = state.products.filter(function (p) { return p.origin === o; }).length;
            return '<button class="filter-opt ' + (s.origin === o ? 'on' : '') + '" onclick="setShopOrigin(\'' + o + '\')">' +
              o + ' <span class="fo-n">' + n + '</span></button>';
          }).join('') +
        '</div></div>' +
        '<div class="filter-group"><div class="filter-title"><span>价格</span></div><div class="filter-opts">' +
          bandOpts.map(function (b) {
            return '<button class="filter-opt ' + (s.band === b.id ? 'on' : '') + '" onclick="setShopBand(\'' + b.id + '\')">' + b.label + '</button>';
          }).join('') +
        '</div></div>' +
      '</aside>' +

      '<div>' +
        '<div class="shop-toolbar">' +
          '<div class="chips">' +
            '<button class="chip ' + (s.cat === 'all' ? 'on' : '') + '" onclick="setShopCat(\'all\')">全部</button>' +
            state.categories.map(function (c) {
              return '<button class="chip ' + (String(s.cat) === String(c.id) ? 'on' : '') + '" onclick="setShopCat(' + c.id + ')">' +
                escapeHtml(c.name) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="toolbar-right"><span>' + list.length + ' 件器物</span>' +
            '<select class="sort-select" aria-label="排序" onchange="setShopSort(this.value)">' +
              '<option value="default"' + (s.sort === 'default' ? ' selected' : '') + '>推荐排序</option>' +
              '<option value="low"' + (s.sort === 'low' ? ' selected' : '') + '>价格从低到高</option>' +
              '<option value="high"' + (s.sort === 'high' ? ' selected' : '') + '>价格从高到低</option>' +
            '</select></div>' +
        '</div>' +
        (list.length === 0
          ? '<div class="empty-state"><h3>没有找到相符的器物</h3>' +
            '<p>试着放宽价格或产地条件，或看看全部甄选。</p>' +
            '<button class="btn btn-line" onclick="clearFilters()">重置筛选</button></div>'
          : '<div class="grid-products" id="shopGrid">' + list.slice(0, s.visible).map(function (p, i) {
              return '<div class="reveal" style="transition-delay:' + ((i % 3) * 60) + 'ms">' + productCard(p) + '</div>';
            }).join('') + '</div>' +
            (s.visible < list.length
              ? '<div class="load-more" id="loadMore"><button class="btn btn-line" onclick="shopLoadMore()">查看更多器物</button></div>'
              : '')) +
      '</div>' +
    '</div>' +
  '</div></main>';
}

/* ==================== 商品详情 ==================== */
async function ensureDetail(id) {
  if (state.detailId === String(id) && state.detail) return state.detail;
  try {
    state.detail = await itemApi.detail(id);
    state.detailId = String(id);
  } catch (e) {
    state.detail = null;
  }
  return state.detail;
}

function detailVM(id) {
  const base = productById(id) || state.products[0];
  if (!base) return null;
  const d = state.detail;
  const p = Object.assign({}, base);
  if (d) {
    if (d.name) p.name = d.name;
    if (d.price != null) p.price = Number(d.price);
    if (d.stock != null) p.stock = d.stock;
    if (d.sales != null) p.sales = d.sales;
    if (d.description) p.brief = d.description;
    if (d.coverImage) { p.cover = d.coverImage; p.img = assetUrl(d.coverImage); }
  }
  return p;
}

/* 由封面路径推导场景图（封面 /upload/cover/jianzhi.jpg → 细节 /upload/detail/jianzhi-detail.jpg） */
function detailSceneUrl(cover) {
  const m = String(cover || '').match(/\/([^/]+)\.\w+$/);
  return m ? assetUrl('/upload/detail/' + m[1] + '-detail.jpg') : '';
}

function pageProduct() {
  const p = detailVM(state.detailId);
  if (!p) return '<div class="wrap"><div class="empty-state"><h3>器物不存在</h3></div></div>';

  if (!detailCtx || detailCtx.id !== p.id) {
    detailCtx = { id: p.id, size: p.sizes[0], gift: '素纸包装', qty: 1, img: 0, open: 'archive' };
  }
  const ctx = detailCtx;
  const meta = p.meta || CAT_META[1];
  const fbArt = [
    artwork(p.name, meta, 'tall'),
    artwork('工序', SCENES.hands, 'tall'),
    artwork('工坊', SCENES.workshop, 'tall'),
    artwork('细节', meta, 'tall')
  ];
  const scene = meta.scene || {};
  const gallery = [
    { src: p.img || fbArt[0], fb: fbArt[0], cap: '器物 · 正面' },
    { src: (scene.process ? assetUrl(scene.process) : '') || fbArt[1], fb: fbArt[1], cap: '制作现场 · 手工' },
    { src: (scene.studio ? assetUrl(scene.studio) : '') || fbArt[2], fb: fbArt[2], cap: '工坊 · 原产地' },
    { src: detailSceneUrl(p.cover) || fbArt[3], fb: fbArt[3], cap: '细节 · 局部' }
  ];
  const same = state.products.filter(function (x) { return x.category === p.category && x.id !== p.id; }).slice(0, 3);
  const other = state.products.filter(function (x) { return x.category !== p.category && x.id !== p.id; }).slice(0, 3 - same.length);
  const rel = same.concat(other);
  const palette = String(p.palette || '靛蓝 · 月白').split(' · ');

  const accs = [
    {
      id: 'archive', title: '非遗档案',
      body: '<div class="acc-body-inner"><p style="margin-bottom:12px">' + escapeHtml(p.archive) + '</p><dl>' +
        '<dt>技艺名称</dt><dd>' + escapeHtml(p.craft) + '</dd>' +
        '<dt>档案编号</dt><dd>' + p.code + '</dd>' +
        '<dt>保护级别</dt><dd>' + (p.tag.indexOf('国家级') >= 0 ? '国家级非物质文化遗产代表性项目' : '省级非物质文化遗产代表性项目') + '</dd></dl></div>'
    },
    {
      id: 'material', title: '材质与保养',
      body: '<div class="acc-body-inner"><dl>' +
        '<dt>材质</dt><dd>' + escapeHtml(p.material) + '</dd>' +
        '<dt>保养</dt><dd>' + escapeHtml(p.care) + '</dd>' +
        '<dt>差异说明</dt><dd>手工制作，色泽、纹理与尺寸存在细微差异，不属于质量问题。</dd></dl></div>'
    },
    {
      id: 'ship', title: '发货与定制',
      body: '<div class="acc-body-inner"><dl>' +
        '<dt>工期</dt><dd>' + escapeHtml(p.lead) + '</dd>' +
        '<dt>库存</dt><dd>' + p.stock + ' 件</dd>' +
        '<dt>物流</dt><dd>顺丰包邮（偏远地区补差价），全程保价。</dd>' +
        '<dt>售后</dt><dd>非定制器物支持七日无理由退换，运费由拾遗承担；定制刻字件不支持退换。</dd>' +
        '<dt>开票</dt><dd>支持电子普票与专票，下单后联系客服登记。</dd></dl></div>'
    }
  ];

  return '<main><div class="wrap">' +
    '<div class="crumb" style="padding-top:26px"><button onclick="nav(\'home\')">首页</button><span class="sep">/</span>' +
      '<button onclick="nav(\'shop\')">甄选</button><span class="sep">/</span>' +
      '<button onclick="nav(\'shop\',{cat:' + p.category + '})">' + escapeHtml(p.categoryName) + '</button><span class="sep">/</span>' +
      '<span>' + escapeHtml(p.name) + '</span></div>' +

    '<div class="detail-layout">' +
      '<div class="gallery">' +
        '<div class="gallery-main">' +
          '<img id="galleryMain" src="' + gallery[ctx.img].src + '" alt="' + escapeHtml(p.name) + '" ' +
            'onerror="imgFallback(this)" data-fb="' + gallery[ctx.img].fb + '">' +
          titleSlip('拾遗藏品', 'COLLECTION', 'gallery-slip small') +
          sealChar('藏', 42, 'filled', -6, 'gallery-seal') +
          '<span class="gallery-cap" id="galleryCap">' + gallery[ctx.img].cap + '</span>' +
        '</div>' +
        '<div class="thumbs">' + gallery.map(function (g, i) {
          return '<button class="' + (ctx.img === i ? 'on' : '') + '" onclick="setGallery(' + i + ')" aria-label="查看图片 ' + (i + 1) + '">' +
            '<img src="' + g.src + '" alt="" onerror="imgFallback(this)" data-fb="' + g.fb + '"></button>';
        }).join('') + '</div>' +
      '</div>' +

      '<div>' +
        '<div class="detail-craft"><span class="tagline">' + escapeHtml(p.tag) + '</span>' +
          '<span class="eyebrow plain">' + p.code + '</span></div>' +
        '<h1 class="detail-title">' + escapeHtml(p.name) + '</h1>' +
        '<p class="detail-sub">' + escapeHtml(p.brief) + '</p>' +
        '<div class="price-row"><span class="price-main"><i>¥</i>' + fmt(p.price) + '</span>' +
          '<span class="price-note">含收藏证书与技艺溯源卡</span></div>' +
        '<div class="meta-table">' +
          '<div class="meta-cell"><span>技艺</span><b>' + escapeHtml(p.craft) + '</b></div>' +
          '<div class="meta-cell"><span>产地</span><b>' + escapeHtml(p.origin) + '</b></div>' +
          '<div class="meta-cell"><span>匠人</span><b>' + escapeHtml(p.artisan) + '</b></div>' +
          '<div class="meta-cell"><span>工期</span><b>' + escapeHtml(p.lead) + '</b></div>' +
          '<div class="meta-cell"><span>档案编号</span><b>' + p.code + '</b></div>' +
          '<div class="meta-cell palette-cell"><span>传统色</span><b>' +
            palette.map(function (n, i) {
              return '<span style="display:inline-flex;align-items:center;gap:4px">' +
                (i > 0 ? '<span style="opacity:.4">·</span>' : '') +
                '<i class="palette-dot" style="background:' + toneOf(n) + '"></i>' + n + '</span>';
            }).join('') + '</b></div>' +
        '</div>' +

        '<div class="opt-block"><div class="opt-label"><span>' + p.sizeLabel + '</span><b id="sizeNow">' + ctx.size + '</b></div>' +
          '<div class="opt-row" id="sizeRow">' + p.sizes.map(function (s) {
            return '<button class="opt ' + (ctx.size === s ? 'on' : '') + '" onclick="pickSize(this,\'' + s + '\')">' + s + '</button>';
          }).join('') + '</div></div>' +

        '<div class="opt-block"><div class="opt-label"><span>包装</span><b id="giftNow">' + ctx.gift + '</b></div>' +
          '<div class="opt-row" id="giftRow">' + ['素纸包装', '礼盒装', '礼盒 + 手写卡'].map(function (g) {
            return '<button class="opt ' + (ctx.gift === g ? 'on' : '') + '" onclick="pickGift(this,\'' + g + '\')">' + g + '</button>';
          }).join('') + '</div></div>' +

        '<div class="buy-row">' +
          '<div class="qty"><button aria-label="减少" onclick="stepDetailQty(-1)">' + svg('minus', 13) + '</button>' +
            '<span id="qtyVal">' + ctx.qty + '</span>' +
            '<button aria-label="增加" onclick="stepDetailQty(1)">' + svg('plus', 13) + '</button></div>' +
          '<button class="btn btn-primary" id="addBtn" onclick="addDetailToCart()">加入购物袋 · ¥' + fmt(p.price * ctx.qty) + '</button>' +
          '<button class="btn btn-line" onclick="buyNow()">立即购买</button>' +
        '</div>' +

        '<div class="assure">' +
          '<span>' + svg('truck', 15) + ' 顺丰包邮保价</span>' +
          '<span>' + svg('archive', 15) + ' 附技艺档案</span>' +
          '<span>' + svg('shield', 15) + ' 七日无理由</span></div>' +

        '<div class="acc">' + accs.map(function (a, i) {
          return '<div class="acc-item ' + (ctx.open === a.id ? 'open' : '') + '" data-acc="' + a.id + '">' +
            '<button class="acc-head" onclick="toggleAcc(\'' + a.id + '\')"><span>' +
            '<span class="acc-idx">' + String(i + 1).padStart(2, '0') + '</span>' + a.title + '</span>' +
            '<span class="acc-sign">' + svg('plus', 16) + '</span></button>' +
            '<div class="acc-body">' + a.body + '</div></div>';
        }).join('') + '</div>' +
      '</div>' +
    '</div>' +

    '<section class="detail-story" style="padding-bottom:var(--sec)"><div class="detail-story-grid">' +
      scrollBox('<div class="detail-story-media"><img src="' + ((scene.process ? assetUrl(scene.process) : '') || artwork('工序', SCENES.hands, 'wide')) + '" alt="匠人在工坊中制作"></div>') +
      '<div><span class="eyebrow">工艺溯源 / ' + escapeHtml(p.artisan) + '</span>' +
        '<h2>这件器物，<br>是怎么做出来的</h2>' +
        '<p>' + escapeHtml(p.story) + '</p>' +
        '<p style="color:var(--muted);font-size:12px">每一件随附的溯源卡上，都有匠人签名、制作年月与工序编号。</p>' +
        '<div class="sign" style="display:flex;align-items:center;gap:12px">' + sealChar('匠', 32, 'outline', -6) +
        '—— ' + escapeHtml(p.artisan) + '，' + escapeHtml(p.origin) + '</div></div>' +
    '</div></section>' +

    '<section style="padding-bottom:var(--sec)">' +
      sectionHead({
        eyebrow: 'More in this craft', title: '同类技艺', seal: '器', action: '浏览全部',
        onAction: "nav('shop',{cat:" + p.category + '})'
      }) +
      gridProducts(rel, 60) +
    '</section>' +
  '</div></main>';
}

/* ==================== 购物袋 ==================== */
function cartItemMeta(it) {
  const p = productById(it.itemId);
  const m = cartMeta[it.itemId] || {};
  return {
    size: m.size || (p ? p.sizes[0] : '标准装'),
    gift: m.gift || '素纸包装',
    code: (p && p.code) || ('SY-' + String(1000 + it.itemId).slice(-4)),
    craft: p ? p.craft : '手作',
    art: assetUrl(it.coverImage || '') || (p ? p.art : '')
  };
}

function pageCart() {
  const subtotal = cartSubtotal();
  const applied = cartCoupon.applied;
  const total = Math.max(0, subtotal - applied);
  const count = cartCount();

  if (!state.cart.length) {
    return '<main><div class="wrap">' +
      '<div class="page-head">' +
        '<div class="crumb"><button onclick="nav(\'home\')">首页</button><span class="sep">/</span><span>购物袋</span></div>' +
        '<h1 class="page-title"><small>YOUR BAG</small>购物袋</h1>' +
      '</div>' +
      '<div class="empty-state" style="margin:calc(var(--sec) * 0.7) 0 var(--sec)">' +
        '<h3>购物袋还是空的</h3>' +
        '<p>去甄选里看看，那些还在被双手做着的器物。</p>' +
        '<button class="btn btn-primary" onclick="nav(\'shop\')">开始挑选 ' + svg('arrow', 15) + '</button>' +
      '</div></div></main>';
  }

  const items = state.cart.map(function (it) {
    const m = cartItemMeta(it);
    return '<div class="cart-item">' +
      '<div class="cart-item-media" onclick="nav(\'product\',{id:' + it.itemId + '})">' +
        '<img src="' + m.art + '" alt="' + escapeHtml(it.itemName) + '"></div>' +
      '<div class="cart-item-main">' +
        '<span class="cart-item-craft">' + escapeHtml(m.craft) + '</span>' +
        '<span class="cart-item-name" onclick="nav(\'product\',{id:' + it.itemId + '})">' + escapeHtml(it.itemName) + '</span>' +
        '<span class="cart-item-spec">' + escapeHtml(m.size) + ' · ' + escapeHtml(m.gift) + ' · ' + m.code + '</span>' +
        '<div class="cart-item-ctrl">' +
          qtyBox(it.quantity, 'changeQty(' + it.itemId + ',' + (it.quantity - 1) + ')', 'changeQty(' + it.itemId + ',' + (it.quantity + 1) + ')') +
          '<button class="remove-link" onclick="removeCart(' + it.itemId + ')">移除</button>' +
        '</div></div>' +
      '<div class="cart-item-price"><b>¥' + fmt(it.subtotal || it.price * it.quantity) + '</b>' +
        '<span>单价 ¥' + fmt(it.price) + '</span></div>' +
    '</div>';
  }).join('');

  return '<main><div class="wrap">' +
    '<div class="page-head">' +
      '<div class="crumb"><button onclick="nav(\'home\')">首页</button><span class="sep">/</span><span>购物袋</span></div>' +
      '<div class="page-title-row">' +
        '<div class="sec-title-row" style="align-items:flex-end">' + sealChar('袋', 40, 'outline', -5) +
          '<h1 class="page-title"><small>YOUR BAG · ' + count + ' ITEMS</small>购物袋</h1></div>' +
        '<p class="page-head-note">手作工期较长，下单后我们会先与匠人确认排期，再通知你发货时间。</p>' +
      '</div>' +
    '</div>' +
    '<div class="cart-layout">' +
      '<div>' +
        '<div class="cart-list">' + items + '</div>' +
        '<div class="cart-note">' + svg('leaf', 16) +
          '<span>本单将捐出 ¥' + Math.round(total * 0.03) + ' 进入「拾遗传习基金」，用于支持青年学徒的学费与材料。这是示例原型中的结算说明。</span>' +
        '</div>' +
      '</div>' +
      '<aside class="summary">' +
        '<h3>订单摘要 ' + sealChar('信', 28, 'outline', -5) + '</h3>' +
        '<div class="summary-line"><span>商品小计</span><span class="val">¥' + fmt(subtotal) + '</span></div>' +
        '<div class="summary-line"><span>顺丰保价运费</span><span class="val">免</span></div>' +
        (applied > 0 ? '<div class="summary-line"><span>优惠</span><span class="val">− ¥' + fmt(applied) + '</span></div>' : '') +
        '<div class="coupon"><input id="couponInput" value="' + escapeHtml(cartCoupon.coupon) + '" ' +
          'oninput="cartCouponInput(this.value)" placeholder="优惠码 / SHIYI50" aria-label="优惠码">' +
          '<button onclick="applyCoupon()">使用</button></div>' +
        (cartCoupon.tried && applied === 0
          ? '<p style="font-size:10.5px;color:var(--cinnabar);margin-top:-6px;margin-bottom:10px">优惠码无效，请检查后重试。</p>' : '') +
        '<div class="summary-total"><span>应付合计</span><b>¥' + fmt(total) + '</b></div>' +
        '<button class="btn btn-primary btn-block" style="margin-top:12px" onclick="nav(\'checkout\')">去结算 ' + svg('arrow', 15) + '</button>' +
        '<p class="summary-foot">支持微信 / 支付宝 / 银联<br>下单后可联系客服修改收货信息</p>' +
      '</aside>' +
    '</div>' +
  '</div></main>';
}

/* ==================== 结算 ==================== */
function defaultCheckout() {
  return {
    form: { name: '', phone: '', region: '江苏省 / 苏州市 / 姑苏区', addr: '', note: '' },
    errors: {}, pay: '微信支付', submitting: false
  };
}

function pageCheckout() {
  if (!coState) coState = defaultCheckout();
  const f = coState.form;
  const e = coState.errors;
  const subtotal = cartSubtotal();
  const count = cartCount();
  const errStyle = 'style="font-size:10.5px;color:var(--cinnabar)"';

  const mini = state.cart.map(function (it) {
    const m = cartItemMeta(it);
    return '<div class="mini-item"><img src="' + m.art + '" alt="">' +
      '<div><div class="mi-name">' + escapeHtml(it.itemName) + '</div>' +
      '<div class="mi-qty">' + escapeHtml(m.size) + ' · ×' + it.quantity + '</div></div>' +
      '<span class="mi-price">¥' + fmt(it.price * it.quantity) + '</span></div>';
  }).join('');

  const field = function (key, label, attrs, val) {
    return '<div class="field"><label>' + label + '</label>' +
      '<input ' + attrs + ' value="' + escapeHtml(val || '') + '">' +
      (e[key] ? '<span ' + errStyle + '>' + e[key] + '</span>' : '') + '</div>';
  };

  return '<main><div class="wrap">' +
    '<div class="page-head">' +
      '<div class="crumb"><button onclick="nav(\'cart\')">购物袋</button><span class="sep">/</span><span>结算</span></div>' +
      '<div class="page-title-row">' +
        '<div class="sec-title-row" style="align-items:flex-end">' + sealChar('订', 40, 'outline', -5) +
          '<h1 class="page-title"><small>CHECKOUT</small>确认订单</h1></div>' +
        '<p class="page-head-note">提交后，我们会先与匠人确认排期。定制类器物一经开工不接受退换。</p>' +
      '</div>' +
    '</div>' +

    '<form class="checkout-grid" onsubmit="submitCheckout(event)" novalidate>' +
      '<div>' +
        '<section class="form-section"><h3>收货信息</h3>' +
          '<div class="field-row">' +
            field('name', '收货人', 'id="coName" placeholder="姓名" oninput="coSet(\'name\',this.value)"', f.name) +
            field('phone', '手机号', 'id="coPhone" placeholder="用于接收发货通知" inputmode="tel" oninput="coSet(\'phone\',this.value)"', f.phone) +
          '</div>' +
          '<div class="field"><label>所在地区</label><select id="coRegion" onchange="coSet(\'region\',this.value)">' +
            ['江苏省 / 苏州市 / 姑苏区', '江苏省 / 南京市 / 秦淮区', '浙江省 / 杭州市 / 上城区',
             '北京市 / 东城区', '广东省 / 深圳市 / 南山区'].map(function (r) {
              return '<option' + (f.region === r ? ' selected' : '') + '>' + r + '</option>';
            }).join('') + '</select></div>' +
          field('addr', '详细地址', 'id="coAddr" placeholder="街道、门牌号、楼层" oninput="coSet(\'addr\',this.value)"', f.addr) +
          '<div class="field"><label>给匠人的留言（选填）</label>' +
            '<textarea id="coNote" placeholder="如希望刻字、指定色系、送礼时间等" oninput="coSet(\'note\',this.value)">' + escapeHtml(f.note) + '</textarea></div>' +
        '</section>' +
        '<section class="form-section"><h3>支付方式</h3><div class="pay-opts">' +
          ['微信支付', '支付宝', '银联卡'].map(function (x) {
            return '<button type="button" class="pay-opt ' + (coState.pay === x ? 'on' : '') + '" onclick="pickPay(\'' + x + '\')">' +
              svg('lock', 16) + ' ' + x + '</button>';
          }).join('') +
        '</div><p class="muted" style="font-size:10.5px;margin-top:12px">原型演示环境，不会产生真实交易。</p></section>' +
      '</div>' +

      '<aside class="summary checkout-summary">' +
        '<h3>本单包含 · ' + count + ' 件</h3>' + mini +
        '<div class="summary-line" style="margin-top:10px"><span>商品小计</span><span class="val">¥' + fmt(subtotal) + '</span></div>' +
        '<div class="summary-line"><span>运费</span><span class="val">免</span></div>' +
        '<div class="summary-total"><span>应付合计</span><b>¥' + fmt(subtotal) + '</b></div>' +
        '<button class="btn btn-primary btn-block" type="submit" id="coSubmit" style="margin-top:12px">提交订单 · ¥' + fmt(subtotal) + '</button>' +
        '<p class="summary-foot">提交即表示同意《拾遗购买与定制条款》</p>' +
      '</aside>' +
    '</form>' +
  '</div></main>';
}

/* ==================== 下单成功 ==================== */
function pageSuccess() {
  let order = null;
  try { order = JSON.parse(sessionStorage.getItem('shiyi_last_order') || 'null'); } catch (e) { order = null; }
  return '<main><div class="success-wrap">' +
    '<div class="success-seal">遗</div>' +
    '<div class="calli-line">敬惜手作 · 以用承传</div>' +
    '<h1>订单已提交</h1>' +
    '<p>谢谢你把一件手作带回家。我们已经把排期需求发给匠人，确认后会以短信通知你发货时间。</p>' +
    '<div class="success-code">订单号 ' + (order && order.code ? order.code : 'SY00000000') + '</div>' +
    '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">' +
      '<button class="btn btn-primary" onclick="nav(\'shop\')">继续看看</button>' +
      '<button class="btn btn-line" onclick="nav(\'home\')">返回首页</button>' +
    '</div>' +
    '<p style="font-size:10.5px;margin-top:28px;letter-spacing:0.1em">原型演示 · 未产生真实交易与支付</p>' +
  '</div></main>';
}

/* ==================== 非遗志 ==================== */
function pageCulture() {
  const timeline = [
    { n: '01 / MATERIAL', t: '选材', d: '三年龄的毛竹、陈放一年的紫泥、霜降后收割的板蓝根。材料决定了作品一半的性格，也决定了它能在日常里待多久。' },
    { n: '02 / HANDWORK', t: '手作', d: '刻版、劈丝、拉坯、掐丝。工序可以被记录，力度与停顿却只能靠身体记住。这是非遗最难被复制的地方。' },
    { n: '03 / TIME', t: '成器', d: '阴干、入窑、退火、养缸。时间参与制作，也参与完成。急着取出来的东西，往往留不住。' }
  ];

  return '<main>' +
    '<section class="cult-hero">' + rosette('cult-rosette', 420, 0.07) +
      '<div class="wrap">' +
        '<div class="crumb"><button onclick="nav(\'home\')">首页</button><span class="sep">/</span><span>非遗志</span></div>' +
        titleSlip('非遗志', 'JOURNAL 2026', 'cult-slip') +
        '<span class="hero-eyebrow">' + sealChar('志', 30, 'filled', -5) +
          '<span class="eyebrow">Journal of Living Heritage · 2026</span></span>' +
        '<h1 class="cult-title" style="margin-top:18px"><span>非遗志</span></h1>' +
        '<div class="cult-intro">' +
          '<p class="cult-lead">非物质文化遗产不是博物馆玻璃柜里的标本。它在染缸里发酵，在窑火里结晶，在某个人的手指上留下茧。这一本志，记录的是还在发生的事。</p>' +
          '<div class="cult-facts">' +
            '<div><b>1557</b><span>国家级代表性项目</span></div>' +
            '<div><b>3056</b><span>国家级传承人</span></div>' +
            '<div><b>43</b><span>UNESCO 名录项目</span></div>' +
          '</div>' +
        '</div>' +
        '<figure class="cult-cover" style="margin:clamp(36px,5vw,60px) 0 0">' +
          '<img src="' + artwork('蓝印花布工坊', SCENES.workshop, 'wide') + '" alt="庭院工坊内晾晒的靛蓝布">' +
          '<figcaption class="caption">江苏南通 · 二甲镇 · 蓝印花布工坊 / 2026</figcaption></figure>' +
      '</div></section>' +

    '<section class="cult-section alt"><div class="wrap">' +
      '<div class="split-head"><h2>七个门类，<br>一种做事的方法</h2>' +
        '<p>传统技艺的分类方式有很多种。我们按材料与手感分成六类，方便你从自己喜欢的那一种材质开始，找到入口。</p></div>' +
      '<div class="heritage-list">' + HERITAGE_TYPES.map(function (h, i) {
        return '<div class="heritage-row reveal">' +
          '<span class="hr-idx">' + String(i + 1).padStart(2, '0') + '</span>' +
          '<span class="tone-swatch" style="background:' + h.tone + '"></span>' +
          '<span class="hr-name">' + h.name + '</span>' +
          '<span class="hr-desc">' + h.desc + '</span>' +
          '<span class="hr-count">' + h.count + '<em class="tone-name">' + h.toneName + '</em></span></div>';
      }).join('') + '</div>' +
      '<p class="muted" style="font-size:10.5px;margin-top:16px;letter-spacing:0.06em">* 项目数量为版面示例数据，用于呈现信息结构。</p>' +
      '<div class="tone-strip">' + TRAD_TONES.map(function (c) {
        return '<div class="tone-card"><span class="tone-block" style="background:' + c.hex + '"></span>' +
          '<b>' + c.name + '</b><span>' + c.en + '</span></div>';
      }).join('') + '</div>' +
      '<p class="muted" style="font-size:10px;margin-top:14px;letter-spacing:0.14em">中国传统色 · 取之于植物、矿物与窑火</p>' +
    '</div></section>' +

    '<section class="cult-section"><div class="wrap">' +
      '<div class="split-head"><h2>一件器物的<br>三个时刻</h2>' +
        '<p>无论织、烧、刻还是髹涂，手作的节奏总是相似的：先理解材料，再与它商量，最后接受它给出的答案。</p></div>' +
      scrollBox('<div class="timeline">' + timeline.map(function (s) {
        return '<div class="tl-step reveal"><span class="tl-num">' + s.n + '</span>' +
          '<h3>' + s.t + '</h3><p>' + s.d + '</p></div>';
      }).join('') + '</div>', 'wood', 'timeline-scroll') +
    '</div></section>' +

    '<section class="cult-section alt"><div class="wrap"><div class="feature-person">' +
      '<div class="reveal"><div class="fp-media">' +
        '<img src="' + artwork('沈芸', SCENES.portrait, 'tall') + '" alt="苏绣传承人沈芸">' +
        titleSlip('传承人', 'NO.034', 'cult-person-slip small') + '</div></div>' +
      '<div class="reveal" style="transition-delay:80ms">' +
        '<span class="eyebrow">传承人 / 034</span>' +
        '<h2 style="font-size:clamp(26px,3vw,38px);margin-top:12px">沈芸 · 苏绣</h2>' +
        '<blockquote class="fp-quote">「以前绣的东西是给人看的，现在我想绣一些<em>能用的</em>。扇子能扇风，衣领能贴着皮肤，手艺才算真的活着。」</blockquote>' +
        '<p style="font-size:13px;line-height:2;color:var(--ink-soft);font-weight:300;max-width:520px">苏州市代表性传承人，从艺三十四年。近五年带出十二位学徒，其中四人已独立开设工作室。她坚持让学徒先学劈丝，再学针法。</p>' +
        '<div class="artisan-meta"><div><b>34</b><span>年从艺</span></div>' +
          '<div><b>12</b><span>在学徒弟</span></div><div><b>3</b><span>件馆藏</span></div></div>' +
        '<button class="btn btn-line" onclick="nav(\'craft\')">查看匠人档案 ' + svg('arrow', 15) + '</button>' +
      '</div></div></div></section>' +

    '<section class="cult-section"><div class="wrap">' +
      sectionHead({ eyebrow: 'Reading', title: '本期阅读', action: '全部文章', onAction: "nav('culture')" }) +
      '<div class="album-grid article-album">' + ARTICLES.map(function (a, i) {
        return '<div class="album-page reveal" style="transition-delay:' + (i * 70) + 'ms">' +
          '<div class="article-card-media"><img src="' + artwork(a.title.slice(0, 4), SCENES.cloth, 'wide') + '" alt="' + a.title + '"></div>' +
          '<div><div class="article-card-meta"><span>' + a.cat + '</span><span>' + a.date + '</span><span>' + a.read + '</span></div>' +
          '<h3>' + a.title + '</h3><p>' + a.excerpt + '</p></div></div>';
      }).join('') + '</div>' +
      '<p class="album-fold-hint">册页 · 三折一册 · 左右翻读</p>' +
    '</div></section>' +

    '<section class="cult-cta"><div class="wrap">' +
      '<span class="eyebrow" style="margin-bottom:16px">Support the Makers</span>' +
      '<h2>每一次购买，都是一次投票</h2>' +
      '<p>选择手作，意味着选择让这门手艺再延续一代人。</p>' +
      '<button class="btn btn-primary" onclick="nav(\'shop\')">进入甄选 ' + svg('arrow', 15) + '</button>' +
    '</div></section>' +
  '</main>';
}

/* ==================== 匠人档案 ==================== */
function pageCraft() {
  return '<main><div class="wrap">' +
    '<div class="page-head">' +
      '<div class="crumb"><button onclick="nav(\'home\')">首页</button><span class="sep">/</span><span>匠人档案</span></div>' +
      '<div class="page-title-row">' +
        '<div class="sec-title-row" style="align-items:flex-end">' + sealChar('匠', 44, 'outline', -5) +
          '<h1 class="page-title"><small>ARTISAN ARCHIVE · 86 MAKERS</small>匠人档案</h1></div>' +
        '<p class="page-head-note">我们只与仍在动手的人合作。档案里记录技艺、年限，也记录他们说话的方式。</p>' +
      '</div>' + huiBand('page-hui', 9) +
    '</div>' +
    '<div style="padding:clamp(34px,5vw,60px) 0 var(--sec)">' +
      '<div style="display:flex;flex-direction:column;gap:clamp(40px,6vw,84px)">' +
        MAKERS.map(function (m, i) {
          return '<div class="reveal"><div class="artisan-grid craft-row' + (i % 2 === 0 ? '' : ' reverse') + '">' +
            '<div class="artisan-media"><img src="' + artwork(m.name, SCENES.portrait, 'tall') + '" alt="' + m.name + '">' +
              '<span class="badge">档案 ' + String(i + 34).padStart(3, '0') + '</span></div>' +
            '<div><span class="eyebrow">' + m.craft + ' · ' + m.area + '</span>' +
              '<div class="artisan-name-row">' + sealChar(m.name, 38, 'outline', -6) +
                '<h2 class="artisan-name">' + m.name + '<span>' + m.craft + '传承人</span></h2></div>' +
              '<blockquote class="artisan-quote">「' + m.quote + '」</blockquote>' +
              '<p style="font-size:13px;line-height:2;color:var(--ink-soft);font-weight:300;max-width:480px">' + m.body + '</p>' +
              '<div class="artisan-meta"><div><b>' + m.years + '</b><span>年从艺</span></div>' +
                '<div><b>' + m.area.split(' · ')[1] + '</b><span>所在地</span></div></div>' +
              '<button class="link-arrow" onclick="nav(\'shop\')">看他的作品 ' + svg('arrow', 14) + '</button>' +
            '</div></div></div>';
        }).join('') +
      '</div>' +
    '</div>' +
  '</div></main>' +
  '<section class="band"><div class="wrap" style="padding-top:calc(var(--sec) * 0.8);padding-bottom:calc(var(--sec) * 0.8);text-align:center">' +
    '<span class="eyebrow" style="color:rgba(243,238,227,.5)">Apprenticeship</span>' +
    '<h2 style="font-size:clamp(26px,3.4vw,42px);margin:16px 0 14px">拾遗传习计划</h2>' +
    '<p style="font-size:13px;color:rgba(243,238,227,.62);max-width:460px;margin:0 auto 26px;line-height:1.95;font-weight:300">' +
      '每笔订单捐出 3%，支持青年学徒的学费与材料。2026 年已资助 18 位学徒进入工坊学习。</p>' +
    '<button class="btn btn-line" style="border-color:rgba(243,238,227,.35);color:var(--paper)" onclick="nav(\'culture\')">了解项目</button>' +
  '</div></section>';
}

/* ==================== 详情页交互 ==================== */
window.setGallery = function (i) {
  if (!detailCtx) return;
  detailCtx.img = i;
  const imgs = document.querySelectorAll('.thumbs button');
  const main = document.getElementById('galleryMain');
  if (!main || !imgs[i]) return;
  const thumbImg = imgs[i].querySelector('img');
  main.src = thumbImg.src;
  main.setAttribute('data-fb', thumbImg.getAttribute('data-fb') || '');
  main.onerror = function () { imgFallback(main); };
  const caps = ['器物 · 正面', '制作现场 · 手工', '工坊 · 原产地', '细节 · 局部'];
  const cap = document.getElementById('galleryCap');
  if (cap) cap.textContent = caps[i];
  imgs.forEach(function (b, k) { b.classList.toggle('on', k === i); });
};
window.pickSize = function (el, name) {
  if (!detailCtx) return;
  detailCtx.size = name;
  document.querySelectorAll('#sizeRow .opt').forEach(function (b) { b.classList.remove('on'); });
  el.classList.add('on');
  const now = document.getElementById('sizeNow');
  if (now) now.textContent = name;
};
window.pickGift = function (el, name) {
  if (!detailCtx) return;
  detailCtx.gift = name;
  document.querySelectorAll('#giftRow .opt').forEach(function (b) { b.classList.remove('on'); });
  el.classList.add('on');
  const now = document.getElementById('giftNow');
  if (now) now.textContent = name;
};
window.stepDetailQty = function (d) {
  if (!detailCtx) return;
  detailCtx.qty = Math.max(1, detailCtx.qty + d);
  const val = document.getElementById('qtyVal');
  if (val) val.textContent = detailCtx.qty;
  const p = productById(detailCtx.id);
  const btn = document.getElementById('addBtn');
  if (btn && p) btn.textContent = '加入购物袋 · ¥' + fmt(p.price * detailCtx.qty);
};
window.toggleAcc = function (id) {
  if (!detailCtx) return;
  detailCtx.open = detailCtx.open === id ? '' : id;
  document.querySelectorAll('.acc-item').forEach(function (el) {
    el.classList.toggle('open', el.getAttribute('data-acc') === detailCtx.open);
  });
};

/* ==================== 购物车动作 ==================== */
function rememberItem(itemId, size, gift) {
  cartMeta[itemId] = { size: size, gift: gift };
  saveCartMeta(cartMeta);
}
function requireLogin() {
  if (getToken()) return true;
  notify('请先登录后再加入购物袋');
  setTimeout(function () { location.href = 'index.html'; }, 900);
  return false;
}

window.quickAdd = async function (itemId) {
  if (!requireLogin()) return;
  const p = productById(itemId);
  try {
    await cartApi.add(itemId, 1);
    rememberItem(itemId, p ? p.sizes[0] : '标准装', '素纸包装');
    await loadCart();
    renderChrome(parseHash().route);
    notify('已放入购物袋 · ' + (p ? p.name : ''));
  } catch (e) { notify(e.message || '加入失败'); }
};

window.addDetailToCart = async function () {
  if (!requireLogin() || !detailCtx) return;
  const p = productById(detailCtx.id);
  try {
    await cartApi.add(detailCtx.id, detailCtx.qty);
    rememberItem(detailCtx.id, detailCtx.size, detailCtx.gift);
    await loadCart();
    renderChrome(parseHash().route);
    notify('已放入购物袋 · ' + (p ? p.name : ''));
  } catch (e) { notify(e.message || '加入失败'); }
};

window.buyNow = async function () {
  if (!requireLogin() || !detailCtx) return;
  try {
    await cartApi.add(detailCtx.id, detailCtx.qty);
    rememberItem(detailCtx.id, detailCtx.size, detailCtx.gift);
    await loadCart();
    renderChrome(parseHash().route);
    nav('cart');
  } catch (e) { notify(e.message || '操作失败'); }
};

window.changeQty = async function (itemId, qty) {
  if (qty < 1) return;
  try {
    await cartApi.update(itemId, qty);
    await loadCart();
    renderChrome(parseHash().route);
    paint(true, true);
  } catch (e) { notify(e.message || '修改失败'); }
};
window.removeCart = async function (itemId) {
  try {
    await cartApi.remove(itemId);
    await loadCart();
    renderChrome(parseHash().route);
    paint(true, true);
    notify('已移除');
  } catch (e) { notify(e.message || '移除失败'); }
};
window.cartCouponInput = function (v) {
  cartCoupon.coupon = v;
};
window.applyCoupon = function () {
  cartCoupon.tried = true;
  if ((cartCoupon.coupon || '').trim().toUpperCase() === 'SHIYI50') {
    cartCoupon.applied = 50;
    notify('优惠码已生效，立减 ¥50');
  } else {
    cartCoupon.applied = 0;
    notify('优惠码无效，试试 SHIYI50');
  }
  paint(true, true);
};

/* ==================== 甄选交互 ==================== */
window.setShopCat = function (cat) {
  shopState.cat = String(cat);
  shopState.visible = 9;
  paint(true, true);
};
window.setShopOrigin = function (origin) {
  shopState.origin = origin;
  shopState.visible = 9;
  paint(true, true);
};
window.setShopBand = function (band) {
  shopState.band = band;
  shopState.visible = 9;
  paint(true, true);
};
window.setShopSort = function (sort) {
  shopState.sort = sort;
  paint(true, true);
};
window.clearFilters = function () {
  shopState.cat = 'all';
  shopState.origin = 'all';
  shopState.band = 'all';
  shopState.visible = 9;
  paint(true, true);
};
window.shopLoadMore = function () {
  const list = shopFiltered();
  const from = shopState.visible;
  shopState.visible = Math.min(list.length, from + 6);
  const grid = document.getElementById('shopGrid');
  if (!grid) return paint(true, true);
  grid.insertAdjacentHTML('beforeend', list.slice(from, shopState.visible).map(function (p, i) {
    return '<div class="reveal" style="transition-delay:' + ((i % 3) * 60) + 'ms">' + productCard(p) + '</div>';
  }).join(''));
  if (shopState.visible >= list.length) {
    const more = document.getElementById('loadMore');
    if (more) more.remove();
  }
  bindReveal();
};

/* ==================== 结算交互 ==================== */
window.coSet = function (key, value) {
  if (!coState) coState = defaultCheckout();
  coState.form[key] = value;
  if (coState.errors[key]) delete coState.errors[key];
};
window.pickPay = function (name) {
  coState.pay = name;
  document.querySelectorAll('.pay-opt').forEach(function (b) {
    b.classList.toggle('on', b.textContent.trim() === name);
  });
};
window.submitCheckout = async function (e) {
  e.preventDefault();
  if (!coState) coState = defaultCheckout();
  const f = coState.form;
  const err = {};
  if (!f.name.trim()) err.name = '请填写收货人';
  if (!/^1[3-9]\d{9}$/.test(f.phone.trim())) err.phone = '请填写有效的手机号';
  if (!f.addr.trim()) err.addr = '请填写详细地址';
  coState.errors = err;
  if (Object.keys(err).length) { paint(true, true); return; }

  const btn = document.getElementById('coSubmit');
  if (btn) { btn.disabled = true; btn.textContent = '提交中…'; }
  try {
    const dto = {
      items: state.cart.map(function (it) { return { itemId: it.itemId, quantity: it.quantity }; }),
      receiver: f.name.trim(),
      phone: f.phone.trim(),
      address: f.region + ' ' + f.addr.trim()
    };
    const order = await orderApi.create(dto, uuid());
    sessionStorage.setItem('shiyi_last_order', JSON.stringify({
      code: (order && order.orderNo) || '', total: cartSubtotal(), count: cartCount(),
      name: f.name, pay: coState.pay
    }));
    try { await cartApi.clear(); } catch (err2) { /* ignore */ }
    Object.keys(cartMeta).forEach(function (k) { delete cartMeta[k]; });
    saveCartMeta(cartMeta);
    await loadCart();
    renderChrome('success');
    go('#/success');
  } catch (err3) {
    notify(err3.message || '下单失败');
    if (btn) { btn.disabled = false; btn.textContent = '提交订单 · ¥' + fmt(cartSubtotal()); }
  }
};

/* ==================== 页面绘制 ==================== */
function pageHtml(view) {
  switch (view.route) {
    case 'shop': return pageShop();
    case 'product': return pageProduct();
    case 'cart': return pageCart();
    case 'checkout': return pageCheckout();
    case 'success': return pageSuccess();
    case 'culture': return pageCulture();
    case 'craft': return pageCraft();
    default: return pageHome();
  }
}

function paint(keepScroll, skipReveal) {
  const view = parseHash();
  const page = document.getElementById('page');
  page.innerHTML = pageHtml(view);
  if (!keepScroll) window.scrollTo(0, 0);
  bindReveal(skipReveal);
  renderChrome(view.route);
}

function bindReveal(skip) {
  const els = document.querySelectorAll('.reveal');
  if (skip || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
    return;
  }
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
  els.forEach(function (el) { io.observe(el); });
}

async function render() {
  const view = parseHash();
  const page = document.getElementById('page');
  page.innerHTML = '<div class="wrap" style="padding:110px 0;text-align:center"><span class="eyebrow">Loading · 请稍候</span></div>';

  /* 页面级状态复位（对应 React 组件卸载/挂载） */
  if (view.route !== lastRoute) {
    if (view.route !== 'cart') cartCoupon = { coupon: '', applied: 0, tried: false };
    if (view.route === 'checkout' && lastRoute !== 'checkout') coState = defaultCheckout();
    lastRoute = view.route;
  }
  if (view.route === 'shop') {
    const key = (view.params.cat || 'all') + '|' + (view.params.q || '');
    if (key !== shopKey) {
      shopKey = key;
      shopState = {
        cat: view.params.cat || 'all', origin: 'all', band: 'all',
        sort: 'default', visible: 9, q: view.params.q || ''
      };
    }
  }

  try {
    if (!(state.products.length || state.categories.length) && view.route !== 'culture' && view.route !== 'craft') {
      await loadCatalog();
    }
    if (view.route === 'cart' || view.route === 'checkout') await loadCart();
    if (view.route === 'product') await ensureDetail(view.params.id);
    paint(true, false);
    if (view.route === 'checkout' && !state.cart.length) { go('#/cart'); return; }
  } catch (err) {
    page.innerHTML = '<div class="wrap" style="padding:90px 0"><div class="empty-state">' +
      '<h3>页面加载失败</h3><p>' + escapeHtml(err.message || '请检查服务是否运行') + '</p>' +
      '<button class="btn btn-line" onclick="location.reload()">重新加载</button></div></div>';
  }
}

/* ==================== 启动 ==================== */
function bootShop() {
  document.getElementById('searchForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const q = document.getElementById('searchInput').value.trim();
    nav('shop', { q: q });
  });

  document.getElementById('cartBtn').addEventListener('click', function () { nav('cart'); });

  const menu = document.getElementById('accountMenu');
  document.getElementById('accountBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
  });
  document.addEventListener('click', function (e) {
    if (!menu.hidden && !menu.contains(e.target)) menu.hidden = true;
  });
  document.getElementById('amLogout').addEventListener('click', function () { logout(); });

  document.getElementById('menuBtn').addEventListener('click', buildDrawer);
  document.getElementById('subForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const v = e.target.querySelector('input').value;
    notify(v ? '已订阅《拾遗月讯》' : '请输入邮箱地址');
    if (v) e.target.reset();
  });

  const footer = document.querySelector('.footer');
  if (footer) footer.insertAdjacentHTML('afterbegin', rosette('foot-rosette', 460, 0.05));

  window.addEventListener('hashchange', render);

  loadCatalog().then(function () {
    if (getToken()) return loadCart();
  }).catch(function () {
    document.getElementById('page').innerHTML = '<div class="wrap" style="padding:90px 0">' +
      '<div class="empty-state"><h3>暂时连不上服务</h3>' +
      '<p>请确认虚拟机的 Tomcat 与 MySQL 已启动。</p>' +
      '<button class="btn btn-line" onclick="location.reload()">重新加载</button></div></div>';
  }).then(function () { render(); });
}

bootShop();
