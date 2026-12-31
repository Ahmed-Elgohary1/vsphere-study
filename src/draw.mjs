// One drawing per lesson of its opening story. Inline SVG, coloured by the site's CSS variables (teal = compute, amber = storage).
// Stories read right to left. Coordinates are in a 360-wide box, about the width of a phone.
const t = (x, y, s, c = '') => `<text x="${x}" y="${y}" class="${c}">${s}</text>`;
const person = (x, y, c = '') => `<g class="who ${c}"><circle cx="${x}" cy="${y - 33}" r="7.5"/><path d="M${x - 11} ${y}v-11a11 11 0 0 1 22 0v11z"/></g>`;
const desk = (x, y) => `<path class="desk" d="M${x - 24} ${y - 17}h48v5h-4v12h-4v-12h-32v12h-4v-12h-4z"/>`;
const worker = (x, y, c = '') => person(x, y - 8, c) + desk(x, y);
const fainted = (x, y) => `<g transform="rotate(62 ${x} ${y - 20})">${person(x, y - 2, 'bad')}</g>${desk(x, y)}`;
const cabinet = (x, y) => `<g class="cab"><rect x="${x - 14}" y="${y - 40}" width="28" height="40" rx="3"/><path d="M${x - 14} ${y - 27}h28M${x - 14} ${y - 14}h28M${x - 4} ${y - 33}h8M${x - 4} ${y - 20}h8M${x - 4} ${y - 7}h8"/></g>`;
const room = (x, y, w, h, title = '', c = '') => `<rect class="room ${c}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8"/>${title && t(x + w / 2, y + 17, title, 'b')}`;
const arrow = (x1, y1, x2, y2, c = '') => {
  const a = Math.atan2(y2 - y1, x2 - x1), p = (d, r) => `${(x2 - r * Math.cos(a + d)).toFixed(1)} ${(y2 - r * Math.sin(a + d)).toFixed(1)}`;
  return `<g class="arrow ${c}"><path d="M${x1} ${y1}L${p(0, 6)}"/><path class="tip" d="M${x2} ${y2}L${p(0.45, 11)}L${p(-0.45, 11)}z"/></g>`;
};
const no = (x, y) => `<g class="no"><circle cx="${x}" cy="${y}" r="10"/><path d="M${x - 4} ${y - 4}l8 8m0-8l-8 8"/></g>`;
const yes = (x, y) => `<g class="yes"><circle cx="${x}" cy="${y}" r="10"/><path d="M${x - 5} ${y}l4 4l6-7"/></g>`;
const say = (x, y, w, s) => `<rect class="say-box" x="${x - w / 2}" y="${y - 16}" width="${w}" height="23" rx="11"/>${t(x, y, s)}`;

const laptop = (x, y, c = '') => `<g class="lap ${c}"><rect x="${x - 36}" y="${y - 50}" width="72" height="46" rx="5"/><path d="M${x - 46} ${y - 2}h92l-5 7h-82z"/></g>`;
const file = (x, y) => `<g class="doc"><path d="M${x - 11} ${y - 30}h15l7 7v23h-22z"/><path d="M${x - 6} ${y - 17}h12M${x - 6} ${y - 11}h12M${x - 6} ${y - 5}h8"/></g>`;
const cloud = (x, y) => `<path class="cloud" d="M${x - 30} ${y + 26}a17 17 0 0 1-3-34a26 26 0 0 1 48-10a19 19 0 0 1 21 20a13 13 0 0 1-4 24z"/>`;
// Slides in from (dx, dy) to where it is drawn, over and over; stands still at the end for people who turned motion off.
const moves = (dx, dy, shapes) => `<g class="moves" style="--dx:${dx}px;--dy:${dy}px">${shapes}</g>`;

// Each entry: [height, caption for screen readers, shapes]
const scenes = {
  65: [150, 'موظفة بتتنقل هي ودولابها من Host A لـ Host B في خطوة واحدة', () =>
    room(225, 10, 125, 100, 'Host A') + worker(315, 100, 'gone') + `<g class="gone">${cabinet(255, 100)}</g>` +
    arrow(215, 65, 147, 65) + t(181, 52, 'مرة واحدة', 's') +
    room(10, 10, 125, 100, 'Host B') + moves(215, 0, worker(100, 100) + cabinet(40, 100)) +
    t(100, 130, 'المكتب: Host', 'compute') + t(258, 130, 'الدولاب: Datastore', 'storage')],
  '66a': [172, 'الملف على Google Drive، واللابتوب القديم والجديد الاتنين شايفينه', () =>
    cloud(180, 44) + file(180, 60) + t(180, 88, 'Google Drive', 'b storage') +
    laptop(300, 130, 'gone') + laptop(60, 130) + yes(60, 106) +
    arrow(266, 92, 228, 62, 'store') + arrow(94, 92, 132, 62, 'store') +
    t(300, 160, 'اللابتوب القديم') + t(60, 160, 'اللابتوب الجديد') + t(180, 130, 'الاتنين شايفينه', 's')],
  '66b': [114, 'الملف جوه اللابتوب القديم، والجديد مش شايفه', () =>
    '<g transform="translate(0 -28)">' + laptop(300, 98) + file(300, 86) + laptop(60, 98) + t(60, 80, '؟', 'b') +
    arrow(100, 72, 256, 72, 'bad') + no(180, 72) +
    t(300, 128, 'الملف جوه القديم', 'b storage') + t(60, 128, 'الجديد مش شايفه') + '</g>'],
  '66c': [114, 'الملف بيتنقل من اللابتوب القديم للجديد', () =>
    '<g transform="translate(0 -28)">' + laptop(300, 98, 'gone') + laptop(60, 98) + arrow(250, 72, 110, 72) +
    moves(240, 0, file(60, 86)) + t(180, 58, 'الملف بيتنقل كمان', 'compute') +
    t(300, 128, 'القديم') + t(60, 128, 'الملف بقى هنا', 'b storage') + '</g>'],
  67: [178, 'شركتين، كل واحدة ليها إدارة وكارنيهات لوحدها، والموظفة بتتنقل بينهم ببيانات دخول', () =>
    room(225, 10, 125, 130, 'شركتك') + say(287, 50, 104, 'إدارة: vCenter') + worker(318, 132, 'gone') + `<g class="gone">${cabinet(258, 132)}</g>` +
    room(10, 10, 125, 130, 'الشركة الشقيقة') + say(72, 50, 104, 'إدارة: vCenter') + moves(215, 0, worker(103, 132) + cabinet(43, 132)) +
    arrow(215, 100, 145, 100) + t(180, 72, 'بيانات', 's') + t(180, 88, 'دخول', 's') +
    t(287, 164, 'كارنيهات: SSO 1', 'accent') + t(72, 164, 'كارنيهات: SSO 2', 'accent')],
  68: [262, 'فوق: 3 موظفين منفصلين. تحت: نفس التلاتة فريق واحد ليه مشرف', () =>
    t(180, 16, 'كل واحد لوحده', 'b') +
    [300, 180, 60].map((x) => room(x - 50, 26, 100, 66)).join('') + fainted(300, 84) + worker(180, 84) + worker(60, 84) +
    t(300, 108, 'تعب، والشغل واقف', 's') + t(120, 108, 'ومحدش داري', 's') +
    room(10, 126, 340, 106, '', 'team') + person(180, 172, 'boss') + t(100, 152, 'المشرف: vCenter', 'accent') + t(275, 152, 'فريق: Cluster', 'b') +
    fainted(300, 224) + worker(180, 224) + worker(60, 224) + arrow(268, 208, 212, 208) +
    t(180, 254, 'واحد تعب، اللي جنبه خد شغله')],
  69: [160, 'قفل للباب وطفاية للحريق ونسخة من الورق، كل واحد لحاجة', () =>
    [300, 180, 60].map((x) => room(x - 52, 10, 104, 94)).join('') +
    `<g class="icon"><rect x="282" y="46" width="36" height="28" rx="4"/><path class="line" d="M290 46v-8a10 10 0 0 1 20 0v8"/></g>` +
    `<g class="icon red"><rect x="169" y="40" width="22" height="38" rx="8"/><path class="line" d="M180 40v-9h-14l-6 9"/></g>` +
    `<g class="icon paper"><rect x="52" y="30" width="30" height="38" rx="3"/><rect x="42" y="38" width="30" height="38" rx="3"/><path class="line" d="M48 50h18M48 58h18M48 66h12"/></g>` +
    t(300, 95, 'قفل للباب') + t(180, 95, 'طفاية للحريق') + t(60, 95, 'نسخة ورق') +
    t(180, 128, 'كل واحد بيحمي من حاجة، ومفيش واحد يكفي', 'b') + t(180, 150, 'vSphere HA واحد منهم: لما السيرفر يقع', 'accent')],
  70: [220, 'المكتب اتقفل: مكتب تاني. أغمى عليها أو البرنامج وقف: نفس المكتب', () =>
    [300, 180, 60].map((x) => room(x - 54, 10, 108, 82)).join('') +
    `<g class="gone">${desk(300, 84)}</g>` + no(300, 50) + fainted(180, 84) + worker(60, 84) + say(60, 27, 84, 'error') +
    t(300, 112, 'المكتب اتقفل', 'b') + t(180, 112, 'أغمى عليها', 'b') + t(60, 112, 'برنامجها وقف', 'b') +
    t(300, 130, 'Host', 's') + t(180, 130, 'OS', 's') + t(60, 130, 'Application', 's') +
    [300, 180, 60].map((x) => arrow(x, 138, x, 164)).join('') +
    say(300, 184, 100, 'مكتب تاني') + say(180, 184, 100, 'نفس المكتب') + say(60, 184, 100, 'نفس المكتب') +
    t(180, 210, 'والشغل بيرجع لوحده', 's')],
  71: [252, 'المشرفة بتتصل بالتليفون، ولو مفيش رد تبص في دفتر الحضور', () =>
    room(250, 10, 100, 96, 'المشرفة') + person(300, 96, 'boss') +
    room(10, 10, 100, 96, 'المكتب') + worker(60, 98) +
    arrow(244, 52, 116, 52, 'bad') + no(180, 52) + t(180, 30, '1. تليفون', 'b') + t(180, 84, 'مردتش!', 's') +
    arrow(300, 110, 232, 160) + t(312, 148, '2. تتأكد', 'b') +
    room(130, 128, 100, 74, '', 'store') +
    `<g class="icon paper"><rect x="158" y="138" width="44" height="34" rx="3"/><path class="line" d="M180 138v34M164 148h10M164 156h10M186 148h10"/></g>` + t(180, 192, 'دفتر الحضور') +
    arrow(66, 110, 126, 156, 'store') + t(62, 148, 'ماضية', 's') +
    t(180, 224, 'ماضية في الدفتر؟ يبقى التليفون هو اللي عطلان', 'b') + t(180, 242, 'Network ثم Datastore Heartbeat', 's')],
  72: [240, 'المشرفة مشيت، الباقيين اختاروا مشرفة جديدة، والموظفة رجعت على مكتب تاني', () =>
    room(10, 10, 340, 62, '', 'off') + t(300, 46, 'الدور 1', 'b') + `<g class="gone">${person(230, 64, 'boss')}${worker(150, 66)}</g>` + no(60, 40) +
    room(10, 82, 340, 62) + t(300, 118, 'الدور 2', 'b') + person(230, 136, 'boss') + say(115, 116, 130, 'المشرفة الجديدة') +
    room(10, 154, 340, 62) + t(300, 190, 'الدور 3', 'b') + desk(150, 210) + moves(0, -144, person(150, 202)) +
    `<path class="hop" d="M118 60C20 80 20 170 112 190"/>` + arrow(100, 188, 118, 191) + t(230, 190, 'رجعت هنا', 'compute') +
    t(180, 235, 'محدش اتصل بالمدير، حصل لوحده', 's')],
  73: [262, 'المكتب سليم والطريق للأرشيف مقطوع. APD نستنى، PDL نتصرف على طول', () =>
    [[8, 'APD', 'الباب مقفول ومش عارفين ليه', 'نستنى شوية'], [136, 'PDL', 'الملفات مش عندنا خلاص', 'نتصرف على طول']].map(([y, name, why, act], i) =>
      room(250, y, 100, 92, 'المكتب') + worker(300, y + 84) + room(10, y, 100, 92, 'الأرشيف', 'store') + `<g class="${i ? 'gone' : ''}">${cabinet(60, y + 84)}</g>` +
      `<path class="road" d="M246 ${y + 58}h-46M160 ${y + 58}h-46"/>` + no(180, y + 58) + t(180, y + 18, name, 'b accent') + t(180, y + 88, act, 'b') +
      t(180, y + 110, why, 's')).join('')],
  74: [246, '3 أدوار، والدور التالت مكاتبه محجوزة فاضية، والموظف الجديد بيتقال له لأ', () =>
    [0, 1].map((i) => room(90, 10 + i * 66, 260, 58, '') + t(325, 44 + i * 66, `دور ${i + 1}`, 's') + [270, 205, 140].map((x) => worker(x, 62 + i * 66)).join('')).join('') +
    room(90, 142, 260, 58, '', 'keep') + t(325, 176, 'دور 3', 's') + [270, 205, 140].map((x) => desk(x, 194)).join('') + t(205, 166, 'محجوز للطوارئ', 'accent') +
    person(34, 194) + arrow(50, 174, 84, 174, 'bad') + say(42, 142, 66, 'لأ') +
    t(180, 222, 'لو دور اتقفل، ناسه تلاقي مكان', 'b') + t(180, 240, 'المديرة دي: Admission Control', 's')],
  75: [196, 'من بره كل حاجة تمام، ومن جوه مغمى عليها', () =>
    room(200, 10, 150, 118, 'من بره') + yes(275, 48) + t(275, 82, 'النور شغال') + t(275, 102, 'Powered On', 's') +
    room(10, 10, 170, 118, 'من جوه') + fainted(60, 118) + person(140, 118, 'boss') + say(122, 58, 96, 'إنتي معايا؟') +
    t(180, 154, 'مردتش؟ يفوقها على نفس المكتب', 'b') + t(180, 176, 'اللي بيعدي عليها: VM Monitoring', 'accent')],
  76: [170, 'اللي معاها المفاتيح تدخل الأول وبعدها الموظفين', () =>
    room(10, 10, 100, 104, 'المبنى') + cabinet(60, 106) +
    person(165, 106, 'boss') + `<g class="key"><circle cx="188" cy="78" r="5"/><path d="M188 83v14m0-5h5"/></g>` + arrow(148, 86, 114, 86) +
    `<path class="door" d="M212 30v78"/>` + person(250, 106) + person(285, 106) + person(320, 106) +
    say(165, 48, 66, 'الأول') + say(285, 48, 74, 'يستنوا') +
    t(165, 134, 'database', 'storage') + t(285, 134, 'البرامج', 'compute') +
    t(180, 160, 'المفاتيح الأول، وبعدها اللي محتاج ملفات', 'b')],
  77: [214, 'دور زحمة ودور فاضي، والمديرة بتنقل موظف وهو شغال', () =>
    room(208, 10, 142, 118, 'دور زحمة', 'hot') + [327, 295, 263, 231].map((x) => person(x, 80)).join('') + worker(316, 122) + worker(242, 122) +
    room(10, 10, 122, 118, 'دور فاضي') + moves(161, -28, person(100, 112)) + desk(100, 120) + desk(42, 120) +
    arrow(204, 64, 136, 64) + t(170, 54, 'vMotion', 'compute') +
    person(180, 176, 'boss') + t(110, 164, 'المديرة: DRS', 'accent') + t(262, 164, 'بتلف طول اليوم', 's') +
    t(180, 202, 'بيتنقل وهو شغال، من غير ما يوقف', 'b')],
  78: [300, 'فوق: اتنين اتنقلوا وواحد فضل عشان ملفاته في درج مقفول. تحت: بالليل الدور التالت نوره مطفي', () =>
    t(180, 16, 'الزحمة', 'b') +
    room(240, 26, 110, 96, 'دور 1', 'hot') + worker(318, 114) + cabinet(265, 114) + `<g class="icon"><rect x="258" y="92" width="14" height="11" rx="2"/><path class="line" d="M261 92v-3a4 4 0 0 1 8 0v3"/></g>` +
    room(125, 26, 100, 96, 'دور 2') + room(10, 26, 100, 96, 'دور 3') + moves(120, 0, person(175, 106)) + moves(235, 0, person(60, 106)) + desk(175, 114) + desk(60, 114) +
    arrow(238, 66, 206, 66) +
    t(294, 140, 'درجه مقفول هنا', 's') + t(118, 140, 'الاتنين دول اتنقلوا', 's') +
    `<path class="split" d="M10 154h340"/>` + t(180, 176, 'بعد الشغل', 'b') +
    room(240, 186, 110, 84, 'دور 1') + worker(320, 262) + worker(268, 262) + room(125, 186, 100, 84, 'دور 2') + worker(175, 262) +
    room(10, 186, 100, 84, 'دور 3', 'off') + `<path class="moon" d="M64 222a14 14 0 1 0 10 24a16 16 0 0 1-10-24z"/>` +
    t(60, 290, 'النور مطفي: DPM', 'accent')],
};

export const drawing = (n) => {
  if (!scenes[n]) return '';
  const [h, alt, shapes] = scenes[n];
  return `<svg class="draw" viewBox="0 0 360 ${h}" role="img" aria-label="${alt}">${shapes()}</svg>\n`;
};
