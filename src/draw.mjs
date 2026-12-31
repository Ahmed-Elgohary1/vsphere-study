// Drawings of each lesson's everyday example, one idea each, placed in the lesson by [[draw:66a]].
// Inline SVG, coloured by the CSS variables (teal = compute, amber = storage). Stories read right to left. Coordinates are in a 360-wide box, about the width of a phone.
const t = (x, y, s, c = '') => `<text x="${x}" y="${y}" class="${c}">${s}</text>`;
const person = (x, y, c = '') => `<g class="who ${c}"><circle cx="${x}" cy="${y - 33}" r="7.5"/><path d="M${x - 11} ${y}v-11a11 11 0 0 1 22 0v11z"/></g>`;
const desk = (x, y) => `<path class="desk" d="M${x - 24} ${y - 17}h48v5h-4v12h-4v-12h-32v12h-4v-12h-4z"/>`;
const worker = (x, y, c = '') => person(x, y - 8, c) + desk(x, y);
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
const phone = (x, y) => `<g class="lap"><rect x="${x - 17}" y="${y - 60}" width="34" height="60" rx="6"/><circle class="dot" cx="${x}" cy="${y - 6}" r="2.5"/></g>`;
const tv = (x, y) => `<g class="lap"><rect x="${x - 46}" y="${y - 60}" width="92" height="52" rx="5"/><path d="M${x - 18} ${y - 6}h36v5h-36z"/></g>`;
const router = (x, y) => `<g class="lap"><rect x="${x - 34}" y="${y - 24}" width="68" height="22" rx="5"/><path class="line" d="M${x - 24} ${y - 24}v-24M${x + 24} ${y - 24}v-24"/><circle class="dot" cx="${x - 10}" cy="${y - 13}" r="3"/><circle class="dot" cx="${x}" cy="${y - 13}" r="3"/><circle class="dot" cx="${x + 10}" cy="${y - 13}" r="3"/></g>`;
// A minibus with three seats, the first n of them taken; 'more' marks the last taken seat as a newcomer.
const bus = (x, y, n, c = '') => `<g class="lap ${c}"><rect x="${x - 50}" y="${y - 32}" width="100" height="32" rx="8"/>${[0, 1, 2].map((i) => `<circle class="seat ${i < n ? 'taken' : ''} ${c === 'more' && i === 2 ? 'new' : ''}" cx="${x + 30 - i * 30}" cy="${y - 17}" r="8"/>`).join('')}<circle class="dot" cx="${x - 28}" cy="${y + 2}" r="6"/><circle class="dot" cx="${x + 28}" cy="${y + 2}" r="6"/></g>`;
// One supermarket checkout, cashier on the right; queue() puts its customers in line.
const lane = (y, name, c = '') => room(10, y, 340, 56, '', c) + (c === 'off' ? `<g class="gone">${worker(318, y + 52, 'boss')}</g>` : worker(318, y + 52, 'boss')) + t(42, y + 33, name, 's');
const queue = (y, n) => Array.from({ length: n }, (_, i) => person(262 - i * 34, y + 50)).join('');
// Lesson 79: a car with room for people standing at (x ± 25, y - 8).
const car = (x, y, c = '') => `<g class="lap ${c}"><rect x="${x - 66}" y="${y - 60}" width="132" height="56" rx="14"/><circle class="dot" cx="${x - 38}" cy="${y - 2}" r="8"/><circle class="dot" cx="${x + 38}" cy="${y - 2}" r="8"/></g>`;
// Lesson 65: two drives above two laptops. The file ends on drive `at`; the laptop changes or stays.
const drives = (at) => cloud(270, 40) + cloud(90, 40) + t(337, 30, 'Drive 1', 's') + t(24, 30, 'Drive 2', 's') + (at === 1 ? file(270, 56) : `<g class="gone">${file(270, 56)}</g>` + arrow(216, 40, 144, 40, 'store') + moves(180, 0, file(90, 56)));
const laptops = (change) => laptop(270, 128, change ? 'gone' : '') + laptop(90, 128, change ? '' : 'gone') + (change ? arrow(216, 104, 144, 104) : '') + t(270, 151, 'لابتوب 1') + t(90, 151, 'لابتوب 2') + (change ? yes(90, 101) : yes(270, 101));
// Slides in from (dx, dy) to where it is drawn, over and over; stands still at the end for people who turned motion off.
const moves = (dx, dy, shapes) => `<g class="moves" style="--dx:${dx}px;--dy:${dy}px">${shapes}</g>`;

// Each entry: [height, caption for screen readers, shapes]
const scenes = {
  '65a': [158, 'اللابتوب اتغير والملف مكانه', () => drives(1) + laptops(true)],
  '65b': [158, 'الملف اتنقل من Drive 1 لـ Drive 2 واللابتوب هو هو', () => drives(2) + laptops(false)],
  '65c': [158, 'اللابتوب والملف اتنقلوا مع بعض', () => drives(2) + laptops(true)],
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
  '67a': [150, 'رقم الموبايل بيتنقل من شركة 1 لشركة 2 وهو شغال', () =>
    room(230, 8, 120, 108, 'شركة 1') + room(10, 8, 120, 108, 'شركة 2') + `<g class="gone">${phone(290, 102)}</g>` + arrow(224, 70, 136, 70) +
    moves(220, 0, phone(70, 102)) + t(180, 58, 'نفس الرقم', 'compute') + t(290, 138, 'حساب لوحده') + t(70, 138, 'حساب لوحده')],
  '68a': [150, 'محلين منفصلين: كاشير تعب وزباينه واقفين، والتاني فاضي', () =>
    lane(8, 'محل 1', 'off') + queue(8, 2) + no(334, 24) + lane(72, 'محل 2') + t(200, 102, 'فاضي ومش داري', 's') + t(180, 144, 'الزباين واقفين', 'b')],
  '68b': [150, 'سوبر ماركت واحد: زباين الكاشير اللي تعب راحوا للي جنبه', () =>
    lane(8, 'كاشير 1', 'off') + `<g class="gone">${queue(8, 2)}</g>` + no(334, 24) + lane(72, 'كاشير 2') + moves(0, -64, queue(72, 2)) + t(180, 144, 'المدير وداهم للي جنبه', 'b')],
  '69a': [142, 'سلك اتقطع فيه سلك تاني، موبايل اتكسر فيه موبايل تاني، صور اتمسحت فيه نسخة', () =>
    [300, 180, 60].map((x) => room(x - 54, 8, 108, 76)).join('') +
    `<path class="cable cut" d="M318 20v18m0 12v24"/><path class="cable" d="M284 20v54"/>` + no(318, 44) + yes(284, 44) +
    `<g class="gone">${phone(204, 74)}</g>` + no(204, 46) + phone(158, 74) + yes(158, 46) +
    cloud(60, 48) + file(60, 64) +
    t(300, 106, 'السلك اتقطع', 's') + t(180, 106, 'الموبايل اتكسر', 's') + t(60, 106, 'الصور اتمسحت', 's') +
    t(300, 128, 'سلك تاني', 'b') + t(180, 128, 'موبايل تاني', 'b') + t(60, 128, 'نسخة منها', 'b')],
  '70a': [114, 'اللابتوب مات فالشغل اتفتح على لابتوب تاني', () =>
    laptop(300, 70, 'gone') + no(300, 42) + laptop(60, 70) + arrow(250, 44, 110, 44) + moves(240, 0, file(60, 58)) + t(180, 30, 'لابتوب تاني', 'compute') +
    t(300, 100, 'مات') + t(60, 100, 'كملي هنا', 'b')],
  '70b': [114, 'Windows مهنج فاللابتوب نفسه عمل restart', () =>
    laptop(300, 70) + t(300, 47, 'مهنج', 'bad') + laptop(60, 70) + yes(60, 43) + arrow(250, 44, 110, 44) + t(180, 30, 'restart', 'compute') +
    t(300, 100, 'لابتوبك') + t(60, 100, 'نفس اللابتوب', 'b')],
  '71a': [114, 'بتتصلي بصاحبتك ومفيش رد', () =>
    phone(300, 74) + phone(60, 74) + arrow(272, 44, 88, 44, 'bad') + no(180, 44) + t(180, 22, 'مردتش') + t(300, 100, 'إنتي') + t(60, 100, 'صاحبتك')],
  '71b': [114, 'آخر ظهور من دقيقة يعني هي كويسة', () =>
    phone(300, 74) + say(160, 48, 170, 'آخر ظهور: من دقيقة') + yes(48, 44) + t(300, 100, 'إنتي') + t(160, 100, 'يبقى كويسة', 'b')],
  '72a': [122, 'الـ admin خرج وواحد من الباقيين بقى admin', () =>
    room(10, 8, 340, 72, '', 'team') + person(300, 70, 'boss gone') + no(322, 26) + person(180, 70, 'boss') + person(60, 70) + arrow(276, 54, 204, 54) +
    t(300, 104, 'الـ admin خرج') + t(180, 104, 'admin جديد', 'accent b') + t(60, 104, 'عضو')],
  '72b': [114, 'اللابتوب فصل فالشغل اتفتح من الأول على لابتوب تاني', () =>
    laptop(300, 70, 'gone') + no(300, 42) + laptop(60, 70) + arrow(250, 44, 110, 44) + moves(240, 0, file(60, 58)) + t(180, 30, 'من الأول', 'compute') +
    t(300, 100, 'فصل') + t(60, 100, 'لابتوب تاني', 'b')],
  '73a': [124, 'النت فاصل بين اللابتوب والملف، استني', () =>
    laptop(300, 80) + cloud(60, 48) + file(60, 64) + `<path class="road" d="M250 52h-56M166 52h-56"/>` + no(180, 52) + t(180, 30, 'النت فاصل') +
    t(60, 98, 'الملف موجود', 'storage') + t(180, 114, 'استني شوية', 'b')],
  '73b': [124, 'Drive رد وقال الملف مش موجود، اتصرفي', () =>
    laptop(300, 80) + cloud(60, 48) + t(60, 56, 'فاضي', 'storage') + arrow(110, 52, 250, 52, 'store') + t(180, 38, 'الملف مش موجود', 'storage') +
    t(180, 114, 'متستنيش، اتصرفي', 'b')],
  '74a': [112, '3 ميكروباصات مليانين وواحد عطل، ركابه مالهمش مكان', () =>
    bus(300, 62, 3, 'gone') + no(300, 40) + bus(180, 62, 3) + bus(60, 62, 3) + t(300, 96, 'عطل') + t(120, 96, 'مليانين، مفيش مكان', 'b')],
  '74b': [112, 'كراسي فاضية فركاب الميكروباص العطلان اتوزعوا', () =>
    bus(300, 62, 0, 'gone') + no(300, 40) + bus(180, 62, 3, 'more') + bus(60, 62, 3, 'more') + arrow(246, 20, 70, 20) + t(300, 96, 'عطل') + t(120, 96, 'كل واحد لقى كرسي', 'b')],
  '74c': [112, 'راكب زيادة اتقال له لأ', () =>
    bus(110, 62, 2) + person(310, 68) + arrow(288, 48, 168, 48, 'bad') + no(228, 48) + t(310, 96, 'عايز يركب') + t(110, 96, 'الفاضي للطوارئ', 'b')],
  '75a': [118, 'من بره منور ومن جوه مهنج', () =>
    phone(270, 74) + yes(270, 44) + phone(90, 74) + no(90, 44) + t(270, 100, 'من بره: منور') + t(90, 100, 'من جوه: مهنج', 'bad')],
  '75b': [118, 'نفس الموبايل بعد restart اشتغل', () =>
    phone(270, 74) + no(270, 44) + phone(90, 74) + yes(90, 44) + arrow(240, 44, 120, 44) + t(180, 30, 'restart', 'compute') + t(270, 100, 'مهنج') + t(90, 100, 'نفس الموبايل', 'b')],
  '76a': [118, 'التلفزيون اشتغل قبل الراوتر، مفيش نت', () =>
    tv(300, 74) + t(300, 46, 'مفيش نت', 'bad') + `<g class="gone">${router(60, 70)}</g>` + arrow(246, 46, 108, 46, 'bad') + no(180, 46) + t(300, 104, '1. التلفزيون') + t(60, 104, '2. الراوتر')],
  '76b': [118, 'الراوتر اشتغل الأول وبعده التلفزيون', () =>
    router(300, 70) + tv(60, 74) + yes(60, 42) + arrow(252, 46, 114, 46) + t(180, 34, 'النت جاهز', 'compute') + t(300, 104, '1. الراوتر', 'b') + t(60, 104, '2. التلفزيون', 'b')],
  '77a': [130, 'كاشير 1 قدامه طابور وكاشير 2 فاضي', () =>
    lane(8, 'كاشير 1', 'hot') + queue(8, 5) + lane(72, 'كاشير 2') + t(200, 102, 'فاضي', 's')],
  '77b': [130, 'المدير نقل اتنين لكاشير 2', () =>
    lane(8, 'كاشير 1') + queue(8, 3) + lane(72, 'كاشير 2') + moves(-102, -64, queue(72, 2)) + t(140, 105, 'اتنقلوا هنا', 'compute')],
  '78a': [194, 'اتنين من كاشير 1 اتنقلوا لكاشير 2 وكاشير 3', () =>
    lane(8, 'كاشير 1') + queue(8, 1) + lane(72, 'كاشير 2') + moves(-34, -64, queue(72, 1)) + t(170, 105, 'اتنقلت هنا', 'compute') + lane(136, 'كاشير 3') + moves(-68, -128, queue(136, 1)) + t(170, 169, 'اتنقلت هنا', 'compute')],
  '78b': [130, 'زبونة حاجتها في درج كاشير 1 فمش هتتنقل', () =>
    lane(8, 'كاشير 1') + queue(8, 1) + cabinet(214, 58) + t(150, 38, 'حاجتها هنا', 'storage') + lane(72, 'كاشير 2') + `<g class="gone">${queue(72, 1)}</g>` + no(262, 100) + t(150, 105, 'متنفعش هنا')],
  '78c': [194, 'بالليل كاشير 3 مقفول', () =>
    lane(8, 'كاشير 1') + queue(8, 1) + lane(72, 'كاشير 2') + queue(72, 1) + lane(136, 'كاشير 3', 'off') + `<path class="moon" d="M200 148a14 14 0 1 0 10 24a16 16 0 0 1-10-24z"/>` + t(140, 169, 'مقفول بالليل')],
  '79a': [126, 'كل واحد معاه مفتاح في عربية لوحده', () =>
    car(270, 76) + person(270, 66, 'boss') + car(90, 76) + person(90, 66, 'boss') + t(270, 108, 'إنتي ومفتاح') + t(90, 108, 'أخوكي ومفتاح')],
  '79b': [126, 'الأم والبيبي في نفس العربية', () =>
    car(270, 76) + person(295, 66, 'boss') + person(245, 66, 'boss') + yes(270, 42) + car(90, 76) + t(270, 108, 'الأم والبيبي', 'b') + t(90, 108, 'عربية تانية')],
  '79c': [126, 'تيتة في العربية اللي فيها تكييف', () =>
    car(270, 76) + person(270, 66, 'boss') + car(90, 76) + t(270, 108, 'فيها تكييف', 'b') + t(90, 108, 'من غير تكييف')],
  '79d': [126, 'عربية التكييف عطلت وتيتة ركبت التانية', () =>
    car(270, 76, 'gone') + no(270, 46) + car(90, 76) + moves(180, 0, person(90, 66, 'boss')) + arrow(200, 44, 160, 44) + t(270, 108, 'عطلت') + t(90, 108, 'تيتة ركبت دي', 'b')],
  '79e': [126, 'عربية التكييف عطلت وتيتة فضلت في البيت', () =>
    car(286, 76, 'gone') + no(286, 46) + person(180, 72, 'boss') + arrow(168, 44, 140, 44, 'bad') + car(71, 76) + no(71, 46) + t(286, 108, 'عطلت') + t(180, 108, 'مستنية', 'b') + t(71, 108, 'فاضية')],
  '80a': [130, 'مساعد صغير عند كل كاشير بيقول للمدير فين الزحمة', () =>
    lane(8, 'كاشير 1') + queue(8, 3) + person(110, 58, 'helper') + lane(72, 'كاشير 2') + queue(72, 2) + person(110, 122, 'helper') + t(160, 105, 'مساعد', 'storage')],
  '80b': [150, 'المساعدين مشيوا فكاشير زحمة وكاشير فاضي ومحدش بيوزع', () =>
    lane(8, 'كاشير 1', 'hot') + queue(8, 4) + person(110, 58, 'helper gone') + no(110, 38) + lane(72, 'كاشير 2') + person(110, 122, 'helper gone') + no(110, 102) + t(200, 105, 'فاضي', 's') + t(180, 144, 'شغالين، بس محدش بيوزع', 'b')],
  '80c': [114, 'مساعد غاب وصاحب المحل بعت مساعد جديد', () =>
    person(300, 76, 'helper gone') + no(300, 48) + person(180, 76, 'boss') + arrow(156, 54, 88, 54) + moves(110, 0, person(60, 76, 'helper')) +
    t(300, 102, 'غاب') + t(180, 102, 'صاحب المحل', 'accent') + t(60, 102, 'مساعد جديد', 'b')],
  '81a': [114, 'ملف من Word الجديد مش بيفتح على Word القديم', () =>
    laptop(300, 70) + file(300, 58) + laptop(60, 70) + t(60, 47, '؟', 'b') + arrow(250, 44, 110, 44, 'bad') + no(180, 44) + t(180, 24, 'مش بيفتح') +
    t(300, 100, 'Word جديد') + t(60, 100, 'Word قديم')],
  '81b': [114, 'الاتنين اتفقوا على مميزات القديم فالملف بيفتح عند الاتنين', () =>
    laptop(300, 70) + file(300, 58) + laptop(60, 70) + moves(240, 0, file(60, 58)) + arrow(250, 44, 110, 44) + yes(180, 44) + t(180, 24, 'مميزات القديم بس', 'compute') +
    t(300, 100, 'Word جديد') + t(60, 100, 'Word قديم')],
  '81c': [114, 'التاني عليه برنامج مختلف فمفيش اتفاق', () =>
    laptop(300, 70) + file(300, 58) + laptop(60, 70, 'gone') + arrow(250, 44, 110, 44, 'bad') + no(180, 44) +
    t(300, 100, 'Word') + t(66, 100, 'برنامج مختلف')],
  '82a': [114, '3 لابتوبات، كل واحد هارده لوحده ومحدش شايف التاني', () =>
    [300, 180, 60].map((x) => laptop(x, 70) + file(x, 58) + t(x, 100, '500 GB')).join('') + no(240, 44) + no(120, 44)],
  '82b': [176, 'الـ 3 هاردات اتجمعوا في مساحة واحدة 1.5 تيرا', () =>
    cloud(180, 44) + t(180, 52, '1.5 TB', 'storage') + t(180, 82, 'مساحة واحدة', 'b') +
    arrow(300, 88, 236, 52, 'store') + arrow(60, 88, 124, 52, 'store') + [300, 180, 60].map((x) => laptop(x, 142)).join('') + yes(300, 115) + yes(180, 115) + yes(60, 115) + t(180, 168, 'الـ 3 شايفين نفس الملفات')],
  '82c': [134, 'الرخامة صغيرة وسريعة والمخزن كبير وأبطأ', () =>
    person(330, 78) + room(216, 14, 80, 72, '', 'team') + file(256, 64) + room(10, 14, 176, 72, '', 'store') + [34, 70, 106, 142].map((x) => file(x + 10, 64)).join('') +
    t(256, 106, 'الرخامة', 'b') + t(256, 126, 'صغيرة وسريعة', 's') + t(98, 106, 'المخزن', 'b') + t(98, 126, 'كبير وأبطأ', 's')],
};

export const drawing = (n) => {
  if (!scenes[n]) return '';
  const [h, alt, shapes] = scenes[n];
  return `<svg class="draw" viewBox="0 0 360 ${h}" role="img" aria-label="${alt}">${shapes()}</svg>\n`;
};
