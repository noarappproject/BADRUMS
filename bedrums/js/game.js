/* ===== BEDRUMS: ציורים וצלילים משותפים =====
   כל הציורים בפיקסל-ארט: כל ציור בנוי מריבועים.
   אין קווי מתאר שחורים: הצל הוא גוון כהה של אותו צבע. */

var PAL = {
  bg:      '#B1AC1B', // רקע
  hero:    '#FF9F43', // הדמות הראשית
  score:   '#59FF00', // ניקוד ובונוס
  info:    '#22D3EE', // מידע
  danger:  '#FF0000', // סכנה
  surface: '#8B6CFF'  // מסגרות ומשטחים
};

/* גוון כהה או בהיר של צבע קיים. f<1 מכהה, f>1 מבהיר */
function shade(hex, f) {
  var n = parseInt(hex.slice(1), 16);
  var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  function ch(c) {
    if (f <= 1) return Math.round(c * f);
    return Math.round(c + (255 - c) * (f - 1));
  }
  function h(c) { c = Math.max(0, Math.min(255, ch(c))); return (c < 16 ? '0' : '') + c.toString(16); }
  return '#' + h(r) + h(g) + h(b);
}

/* צבעי טקסט: גוונים של צבע הרקע */
var INK = shade(PAL.bg, 0.22);
var INK_LIGHT = shade(PAL.bg, 1.88);

/* כלי ציור על רשת פיקסלים */
function Pix(ctx, ox, oy, s) {
  return function (x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(ox + x * s), Math.round(oy + y * s), Math.ceil(w * s), Math.ceil(h * s));
  };
}

/* ---------- PP: הדמות הראשית ----------
   יצור כתום ועגול עם ציצית, עיניים גדולות ופנס-מצח קטן.
   מצבים: idle, run, jump, hurt, win, lose, attack, collect */
var PP_STATES = [
  ['idle', 'עומד'], ['run', 'רץ'], ['jump', 'קופץ'], ['hurt', 'נפגע'],
  ['win', 'מנצח'], ['lose', 'מפסיד'], ['attack', 'מתקיף'], ['collect', 'אוסף']
];

function drawPP(ctx, x, y, s, state, t, flip) {
  var c = PAL.hero, d = shade(c, 0.7), dd = shade(c, 0.35), l = shade(c, 1.45), w = shade(c, 1.85);
  var f2 = Math.floor(t / 160) % 2, f4 = Math.floor(t / 110) % 4;
  var dy = 0, sq = 0, eyes = 'open', mouth = 'smile', arms = 'down', legs = 0;
  if (state === 'idle') { dy = f2 ? 0 : 1; }
  if (state === 'run') { legs = f4; dy = (f4 % 2) ? -1 : 0; mouth = 'o'; arms = f4 < 2 ? 'swing1' : 'swing2'; }
  if (state === 'jump') {
    var p = (t % 900) / 900; var hgt = Math.sin(p * Math.PI);
    dy = -Math.round(hgt * 6); sq = p < 0.1 || p > 0.9 ? 1 : (hgt > 0.5 ? -1 : 0);
    arms = 'up'; legs = 9; mouth = 'o';
  }
  if (state === 'hurt') {
    if (Math.floor(t / 90) % 2) return; // הבהוב
    eyes = 'x'; mouth = 'zig'; dy = 0; x += (f2 ? 1 : -1) * s;
  }
  if (state === 'win') { var pw = (t % 600) / 600; dy = -Math.round(Math.sin(pw * Math.PI) * 4); arms = 'up'; eyes = 'happy'; mouth = 'big'; }
  if (state === 'lose') { dy = 1; eyes = 'sad'; mouth = 'frown'; arms = 'droop'; sq = 1; }
  if (state === 'attack') { var fa = Math.floor(t / 130) % 3; arms = fa === 0 ? 'down' : 'punch'; eyes = 'angry'; mouth = 'grit'; x += (fa === 2 ? 1 : 0) * s; }
  if (state === 'collect') { arms = 'hold'; eyes = 'happy'; mouth = 'big'; dy = f2 ? -1 : 0; }

  ctx.save();
  if (flip) { ctx.translate(x * 2 + 16 * s, 0); ctx.scale(-1, 1); }
  var P = Pix(ctx, x, y + dy * s, s);
  // צל על הקרקע
  if (state !== 'lose') {
    var sh = Pix(ctx, x, y, s);
    sh(4 + (dy < -3 ? 1 : 0), 15, 8 - (dy < -3 ? 2 : 0), 1, shade(PAL.bg, 0.75));
  }
  // ציצית
  P(7, 0, 2, 1, l); P(8, 1, 1, 1, c);
  // גוף
  var top = 2 + sq, h = 9 - sq;
  P(4, top, 8, 1, c); P(3, top + 1, 10, h - 2, c); P(4, top + h - 1, 8, 1, d);
  P(11, top + 2, 2, h - 3, d); P(3, top + h - 3, 9, 1, d);
  P(5, top + 1, 3, 1, l); P(4, top + 2, 1, 2, l);
  // פנס מצח
  P(7, top, 2, 1, PAL.info); P(7, top + 1, 2, 1, shade(PAL.info, 0.7));
  // עיניים
  var ey = top + 3;
  if (eyes === 'open' || eyes === 'angry') {
    P(5, ey, 2, 2, dd); P(9, ey, 2, 2, dd); P(5, ey, 1, 1, w); P(9, ey, 1, 1, w);
    if (eyes === 'angry') { P(5, ey - 1, 2, 1, d); P(9, ey - 1, 2, 1, d); }
  } else if (eyes === 'happy') {
    P(5, ey + 1, 1, 1, dd); P(6, ey, 1, 1, dd); P(7, ey + 1, 0, 0, dd);
    P(9, ey + 1, 1, 1, dd); P(10, ey, 1, 1, dd);
  } else if (eyes === 'x') {
    P(5, ey, 1, 1, dd); P(6, ey + 1, 1, 1, dd); P(6, ey, 1, 1, dd); P(5, ey + 1, 1, 1, dd);
    P(9, ey, 1, 1, dd); P(10, ey + 1, 1, 1, dd); P(10, ey, 1, 1, dd); P(9, ey + 1, 1, 1, dd);
  } else if (eyes === 'sad') {
    P(5, ey + 1, 2, 1, dd); P(9, ey + 1, 2, 1, dd); P(6, ey + 2, 1, 1, shade(PAL.info, 1.2));
  }
  // פה
  var my = top + 6;
  if (mouth === 'smile') { P(7, my, 2, 1, dd); }
  if (mouth === 'o') { P(7, my, 2, 1, dd); P(7, my + 1, 2, 0.01, dd); }
  if (mouth === 'big') { P(6, my - 1, 4, 1, dd); P(7, my, 2, 1, dd); }
  if (mouth === 'zig') { P(6, my, 1, 1, dd); P(7, my - 1, 1, 1, dd); P(8, my, 1, 1, dd); P(9, my - 1, 1, 1, dd); }
  if (mouth === 'frown') { P(7, my - 1, 2, 1, dd); P(6, my, 1, 1, dd); P(9, my, 1, 1, dd); }
  if (mouth === 'grit') { P(6, my, 4, 1, dd); P(7, my, 1, 1, w); P(9, my, 1, 1, w); }
  // ידיים
  var ay = top + 5;
  if (arms === 'down') { P(2, ay, 1, 2, d); P(13, ay, 1, 2, d); }
  if (arms === 'swing1') { P(2, ay - 1, 1, 2, d); P(13, ay + 1, 1, 2, d); }
  if (arms === 'swing2') { P(2, ay + 1, 1, 2, d); P(13, ay - 1, 1, 2, d); }
  if (arms === 'up') { P(2, ay - 4, 1, 3, d); P(13, ay - 4, 1, 3, d); }
  if (arms === 'droop') { P(3, ay + 2, 1, 2, d); P(12, ay + 2, 1, 2, d); }
  if (arms === 'punch') { P(2, ay, 1, 2, d); P(13, ay, 3, 2, d); P(15, ay - 1, 1, 4, l); }
  if (arms === 'hold') { P(2, ay - 5, 1, 4, d); P(13, ay - 5, 1, 4, d); }
  // רגליים
  var ly = top + h;
  if (legs === 9) { P(5, ly, 2, 1, d); P(9, ly, 2, 1, d); }
  else if (state === 'lose') { P(4, ly - 1, 3, 1, d); P(9, ly - 1, 3, 1, d); }
  else {
    var a = (legs === 1) ? 1 : 0, b = (legs === 3) ? 1 : 0;
    P(5, ly, 2, 2 - a, d); P(9, ly, 2, 2 - b, d);
    if (legs === 1) P(4, ly, 1, 1, d);
    if (legs === 3) P(11, ly, 1, 1, d);
  }
  ctx.restore();
  // מפתח מעל הראש במצב "אוסף"
  if (state === 'collect') drawKey(ctx, x + 4 * s, y + (dy - 6) * s, s * 0.6, t);
}

/* ---------- OP: האויב ----------
   מפלצת-ג׳לי אדומה עם קרניים ועין אחת גדולה.
   מצבים: idle, run, fall, attack */
var OP_STATES = [['idle', 'עומד'], ['run', 'רץ'], ['fall', 'נופל'], ['attack', 'מתקיף']];

function drawOP(ctx, x, y, s, state, t, flip) {
  var c = PAL.danger, d = shade(c, 0.62), dd = shade(c, 0.3), l = shade(c, 1.5), w = shade(c, 1.88);
  var f2 = Math.floor(t / 200) % 2, f4 = Math.floor(t / 120) % 4;
  var dy = 0, wob = 0, eye = 'open', mouth = 'teeth', tilt = 0;
  if (state === 'idle') { wob = f2; }
  if (state === 'run') { wob = f4 % 2; dy = (f4 % 2) ? -1 : 0; }
  if (state === 'fall') {
    var p = (t % 1200) / 1200;
    if (p < 0.4) { tilt = Math.round(p / 0.4 * 4); dy = 0; eye = 'x'; }
    else { tilt = 4; eye = 'x'; dy = 2; }
    mouth = 'flat';
  }
  if (state === 'attack') { var fa = Math.floor(t / 140) % 3; mouth = fa === 0 ? 'teeth' : 'open'; eye = 'angry'; dy = fa === 2 ? -2 : 0; x += (fa === 2 ? -2 : 0) * s; }

  ctx.save();
  if (flip) { ctx.translate(x * 2 + 16 * s, 0); ctx.scale(-1, 1); }
  var sh = Pix(ctx, x, y, s);
  sh(3, 15, 10, 1, shade(PAL.bg, 0.75));
  if (state === 'fall' && tilt >= 4) {
    // שוכב על הצד, שטוח
    var Q = Pix(ctx, x, y, s);
    Q(2, 10, 12, 5, c); Q(2, 14, 12, 1, d); Q(3, 10, 4, 1, l);
    Q(1, 11, 1, 2, d); Q(14, 11, 1, 2, d);
    Q(6, 11, 1, 1, dd); Q(7, 12, 1, 1, dd); Q(7, 11, 1, 1, dd); Q(6, 12, 1, 1, dd);
    Q(9, 12, 3, 1, dd);
    // כוכבים מעל הראש
    var st = Math.floor(t / 150) % 3;
    Q(4 + st * 3, 7, 1, 1, w); Q(10 - st * 2, 8, 1, 1, l);
    ctx.restore(); return;
  }
  var P = Pix(ctx, x, y + (dy + tilt) * s, s);
  // קרניים
  P(3, 1, 1, 2, d); P(4, 2, 1, 1, d); P(12, 1, 1, 2, d); P(11, 2, 1, 1, d);
  // גוף
  P(5, 2, 6, 1, c); P(4, 3, 8, 1, c); P(3, 4, 10, 8 - wob, c);
  P(2, 6, 1, 5 - wob, d); P(13, 6, 1, 5 - wob, d);
  P(11, 5, 2, 6 - wob, d); P(5, 3, 2, 1, l); P(4, 4, 1, 2, l);
  // רגלי ג׳לי
  var by = 12 - wob;
  P(3, by, 2, 2 + wob, c); P(7, by, 2, 2 + (1 - wob), c); P(11, by, 2, 2 + wob, d);
  P(3, by + 1 + wob, 2, 1, d); P(7, by + 2 - wob, 2, 1, d);
  // עין
  if (eye === 'open' || eye === 'angry') {
    P(6, 5, 4, 3, w); P(7, 6, 2, 2, dd); P(7, 6, 1, 1, w);
    if (eye === 'angry') { P(5, 4, 3, 1, dd); P(8, 4, 3, 1, dd); }
  } else {
    P(6, 5, 1, 1, dd); P(7, 6, 1, 1, dd); P(8, 7, 1, 1, dd); P(8, 5, 1, 1, dd); P(6, 7, 1, 1, dd);
  }
  // פה
  if (mouth === 'teeth') { P(5, 9, 6, 1, dd); P(6, 9, 1, 1, w); P(9, 9, 1, 1, w); }
  if (mouth === 'open') { P(5, 9, 6, 2, dd); P(5, 9, 1, 1, w); P(7, 9, 1, 1, w); P(9, 9, 1, 1, w); P(6, 10, 4, 1, l); }
  if (mouth === 'flat') { P(6, 9, 4, 1, dd); }
  ctx.restore();
}

/* ---------- חפצים ---------- */
function drawKey(ctx, x, y, s, t) {
  var c = PAL.info, d = shade(c, 0.6), l = shade(c, 1.6);
  var bob = Math.round(Math.sin((t || 0) / 250) * 1);
  var P = Pix(ctx, x, y + bob * s, s);
  P(2, 2, 4, 1, c); P(1, 3, 1, 4, c); P(6, 3, 1, 4, c); P(2, 7, 4, 1, d); P(2, 3, 1, 1, l);
  P(3, 4, 2, 2, shade(PAL.bg, 1.0)); // חור
  P(7, 4, 7, 2, c); P(7, 5, 7, 1, d); P(11, 6, 1, 2, d); P(13, 6, 1, 3, d);
  // נצנוץ
  if (Math.floor((t || 0) / 300) % 3 === 0) { P(0, 0, 1, 1, l); P(14, 1, 1, 1, l); }
}

function drawFloor(ctx, x, y, s, gx, gy) {
  var P = Pix(ctx, x, y, s);
  P(0, 0, 8, 8, PAL.bg);
  if ((gx + gy) % 2 === 0) P(0, 0, 8, 8, shade(PAL.bg, 0.95));
  if ((gx * 7 + gy * 3) % 5 === 0) { P(2, 3, 1, 1, shade(PAL.bg, 0.8)); P(5, 6, 1, 1, shade(PAL.bg, 1.15)); }
}

function drawWall(ctx, x, y, s, gx, gy) {
  var c = PAL.surface, d = shade(c, 0.6), l = shade(c, 1.35);
  var P = Pix(ctx, x, y, s);
  P(0, 0, 8, 8, c); P(0, 6, 8, 2, d); P(0, 0, 8, 1, l);
  // לבנים
  var off = gy % 2 ? 4 : 0;
  P(off, 3, 1, 3, d); P((off + 4) % 8, 1, 1, 2, d); P(0, 3, 8, 0.01, d);
}

function drawDoor(ctx, x, y, s, open, t) {
  var P = Pix(ctx, x, y, s);
  if (!open) {
    var c = PAL.surface, d = shade(c, 0.5);
    P(0, 0, 8, 8, d); P(1, 1, 6, 7, shade(c, 0.75)); P(1, 1, 6, 1, c);
    P(3, 3, 2, 2, PAL.info); P(3, 5, 2, 1, shade(PAL.info, 0.6));
  } else {
    var g = PAL.score, gd = shade(g, 0.55), gl = shade(g, 1.6);
    P(0, 0, 8, 8, shade(g, 0.35)); P(1, 1, 6, 7, gd);
    var ph = Math.floor((t || 0) / 120) % 4;
    P(2, 2 + ph % 3, 4, 1, g); P(3, 6 - ph % 2, 2, 1, gl); P(2, 4, 1, 1, gl); P(5, 3 + ph % 2, 1, 1, g);
  }
}

function drawHeart(ctx, x, y, s, full) {
  var c = full ? PAL.hero : shade(PAL.bg, 0.7), d = shade(c, 0.7), l = shade(c, 1.5);
  var P = Pix(ctx, x, y, s);
  P(1, 1, 2, 1, c); P(5, 1, 2, 1, c); P(0, 2, 8, 2, c); P(1, 4, 6, 1, c); P(2, 5, 4, 1, d); P(3, 6, 2, 1, d);
  P(1, 2, 1, 1, l); P(6, 2, 1, 2, d);
}

/* ---------- סמלים קטנים (פיקסל 3) ---------- */
var ICONS = [
  ['pause', 'השהיה'], ['play', 'המשך'], ['soundOn', 'צליל פועל'], ['soundOff', 'צליל כבוי'],
  ['restart', 'שוב מההתחלה'], ['music', 'מוזיקה'], ['time', 'זמן'], ['life', 'חיים']
];
function drawIcon(ctx, name, x, y, s, color) {
  var c = color || INK, d = shade(c, color ? 0.7 : 1.6);
  var P = Pix(ctx, x, y, s);
  switch (name) {
    case 'pause': P(2, 1, 2, 6, c); P(5, 1, 2, 6, c); break;
    case 'play': P(2, 1, 1, 7, c); P(3, 2, 1, 5, c); P(4, 3, 1, 3, c); P(5, 4, 1, 1, c); break;
    case 'soundOn': P(0, 3, 2, 3, c); P(2, 2, 1, 5, c); P(3, 1, 1, 7, c); P(5, 3, 1, 3, c); P(7, 2, 1, 5, c); break;
    case 'soundOff': P(0, 3, 2, 3, c); P(2, 2, 1, 5, c); P(3, 1, 1, 7, c); P(5, 3, 1, 1, c); P(6, 4, 1, 1, c); P(7, 5, 1, 1, c); P(7, 3, 1, 1, c); P(5, 5, 1, 1, c); break;
    case 'restart': P(2, 1, 4, 1, c); P(1, 2, 1, 4, c); P(6, 2, 1, 1, c); P(2, 6, 4, 1, c); P(6, 5, 1, 1, c); P(5, 0, 1, 3, c); P(6, 1, 1, 1, c); break;
    case 'music': P(3, 0, 4, 1, c); P(3, 1, 1, 5, c); P(6, 1, 1, 4, c); P(1, 5, 3, 2, c); P(4, 4, 3, 2, c); break;
    case 'time': P(2, 0, 4, 1, c); P(1, 1, 1, 1, c); P(6, 1, 1, 1, c); P(0, 2, 1, 4, c); P(7, 2, 1, 4, c); P(1, 6, 1, 1, c); P(6, 6, 1, 1, c); P(2, 7, 4, 1, c); P(3, 2, 1, 3, c); P(4, 4, 2, 1, c); break;
    case 'life': P(1, 1, 2, 1, c); P(5, 1, 2, 1, c); P(0, 2, 8, 2, c); P(1, 4, 6, 1, c); P(2, 5, 4, 1, c); P(3, 6, 2, 1, c); break;
  }
}

/* ---------- סמל אפליקציה: מבוך קטן ו-PP במרכז ---------- */
var ICON_MAZE = [
  '1111111111111111',
  '1000001000000001',
  '1011101011111101',
  '1010001010000101',
  '1010111010110101',
  '1010000000100101',
  '1011100000101101',
  '1000100000000001',
  '1110100000111101',
  '1000100000100001',
  '1011111010101111',
  '1000000010100001',
  '1011111110111101',
  '1000000000000201',
  '1011111111111001',
  '1111111111111111'
];
function drawAppIcon(ctx, size, t) {
  var s = size / 16;
  ctx.clearRect(0, 0, size, size);
  for (var gy = 0; gy < 16; gy++) for (var gx = 0; gx < 16; gx++) {
    var ch = ICON_MAZE[gy][gx];
    ctx.fillStyle = ch === '1' ? ((gy + gx) % 2 ? PAL.surface : shade(PAL.surface, 0.85)) : (ch === '2' ? PAL.info : PAL.bg);
    ctx.fillRect(Math.floor(gx * s), Math.floor(gy * s), Math.ceil(s), Math.ceil(s));
  }
  drawPP(ctx, size * 0.25, size * 0.24, s * 0.5, 'idle', t || 0);
}

  /* ---------- לוגו: אותיות פיקסל בתוך מבוך ---------- */
var FONT = {
  B: ['1110', '1001', '1001', '1110', '1001', '1001', '1110'],
  E: ['1111', '1000', '1000', '1110', '1000', '1000', '1111'],
  D: ['1110', '1001', '1001', '1001', '1001', '1001', '1110'],
  R: ['1110', '1001', '1001', '1110', '1010', '1001', '1001'],
  U: ['1001', '1001', '1001', '1001', '1001', '1001', '0110'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  S: ['0111', '1000', '1000', '0110', '0001', '0001', '1110']
};
function drawLogo(ctx, W, H, t) {
  var u = Math.floor(W / 70); // יחידת פיקסל
  var cols = Math.floor(W / u), rows = Math.floor(H / u);
  ctx.fillStyle = PAL.bg; ctx.fillRect(0, 0, W, H);
  // מסגרת מבוך
  var wall = PAL.surface, wd = shade(wall, 0.6);
  for (var x = 0; x < cols; x++) for (var y = 0; y < rows; y++) {
    var edge = x < 2 || y < 2 || x >= cols - 2 || y >= rows - 2;
    var gap = (y < 2 && x % 12 > 8) || (y >= rows - 2 && (x + 6) % 12 > 8) || (x < 2 && y > rows / 2 - 2 && y < rows / 2 + 1);
    if (edge && !gap) { ctx.fillStyle = (x + y) % 2 ? wall : wd; ctx.fillRect(x * u, y * u, u, u); }
  }
  // קירות פנימיים קטנים
  ctx.fillStyle = wall;
  [[6, 2, 1, 4], [cols - 7, rows - 6, 1, 4], [12, rows - 5, 5, 1], [cols - 17, 4, 5, 1]].forEach(function (r) { ctx.fillRect(r[0] * u, r[1] * u, r[2] * u, r[3] * u); });
  // אותיות
  var word = 'BEDRUMS', wPix = 0;
  for (var i = 0; i < word.length; i++) wPix += FONT[word[i]][0].length + 1;
  wPix -= 1;
  var s = Math.floor(u * 1.4), ox = Math.floor((W - wPix * s) / 2), oy = Math.floor((H - 7 * s) / 2);
  var cx = ox;
  for (i = 0; i < word.length; i++) {
    var g = FONT[word[i]], bounce = Math.round(Math.sin(t / 220 + i * 0.8) * 1.2);
    for (var r = 0; r < 7; r++) for (var c = 0; c < g[r].length; c++) if (g[r][c] === '1') {
      ctx.fillStyle = shade(PAL.hero, 0.6); ctx.fillRect(cx + c * s, oy + (r + bounce) * s + Math.ceil(s / 3), s, s);
      ctx.fillStyle = r < 2 ? shade(PAL.hero, 1.3) : PAL.hero; ctx.fillRect(cx + c * s, oy + (r + bounce) * s, s, s);
    }
    cx += (g[0].length + 1) * s;
  }
  // PP, מפתח ו-OP
  var ps = u / 2;
  drawPP(ctx, 3 * u, rows / 2 * u - 4 * u, ps, 'run', t);
  drawKey(ctx, cols * u - 10 * u, 3 * u, ps, t);
  drawOP(ctx, cols * u - 11 * u, rows * u - 11 * u, ps, 'idle', t, true);
}

/* ===== צלילים: הכול נוצר בקוד (Web Audio) ===== */
var Sound = (function () {
  var ac = null, sfxOn = true, musicOn = false, musicTimer = null, nextNote = 0, step = 0, master = null, musicGain = null;
  function ctx() {
    if (!ac) {
      var AC = window.AudioContext || window.webkitAudioContext;
      ac = new AC(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(type, f1, f2, dur, vol, when, dest) {
    var a = ctx(), t0 = when || a.currentTime;
    var o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  var sfx = {
    jump:    function () { tone('square', 300, 720, 0.16, 0.25); },
    collect: function () { var t = ctx().currentTime; tone('triangle', 1320, 0, 0.09, 0.35, t); tone('triangle', 1760, 0, 0.22, 0.35, t + 0.07); },
    hit:     function () { tone('sawtooth', 220, 55, 0.4, 0.35); },
    win:     function () { var t = ctx().currentTime; [523, 659, 784, 1047].forEach(function (f, i) { tone('square', f, 0, i === 3 ? 0.45 : 0.14, 0.25, t + i * 0.13); }); },
    lose:    function () { tone('triangle', 440, 70, 1.2, 0.35); },
    click:   function () { tone('square', 1900, 0, 0.03, 0.18); }
  };
  // מוזיקה: לולאה מותחת במינור, 112 פעימות בדקה, בשמיניות
  var BASS = [110, 110, 131, 110, 104, 104, 123, 104];
  var LEAD = [440, 523, 659, 523, 415, 494, 622, 494, 440, 523, 659, 784, 740, 659, 622, 494];
  function schedule() {
    var a = ctx(), spb = 60 / 112 / 2; // שמינית
    while (nextNote < a.currentTime + 0.2) {
      var b = BASS[Math.floor(step / 2) % 8];
      if (step % 2 === 0) tone('triangle', b, 0, spb * 1.6, 0.5, nextNote, musicGain);
      tone('square', LEAD[step % 16], 0, spb * 0.7, 0.13, nextNote, musicGain);
      if (step % 4 === 2) tone('sawtooth', 2400, 800, 0.03, 0.08, nextNote, musicGain);
      nextNote += spb; step++;
    }
  }
  return {
    play: function (name) { if (sfxOn && sfx[name]) sfx[name](); },
    force: function (name) { sfx[name](); },
    setSfx: function (on) { sfxOn = on; }, sfxOn: function () { return sfxOn; },
    startMusic: function () { if (musicOn) return; var a = ctx(); musicOn = true; nextNote = a.currentTime + 0.05; step = 0; musicTimer = setInterval(schedule, 50); },
    stopMusic: function () { musicOn = false; clearInterval(musicTimer); },
    musicOn: function () { return musicOn; }
  };
})();

/* ===== BEDRUMS: המשחק =====
   מחפשים מפתחות במבוך, בורחים ממפלצות ושורדים עד היציאה. */
(function () {
  var T = 64;                       // גודל משבצת: 16 פיקסלים × 4
  var MW = 25, MH = 19;             // גודל המבוך במשבצות
  var VW = 960, VH = 576;           // גודל המסך
  var LEVELS = 5;
  var cv = document.getElementById('game'), ctx = cv.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  var S = { mode: 'start', level: 1, score: 0, lives: 3 };
  var grid, keys, monsters, player, door, distMap, camX = 0, camY = 0, shake = 0;
  var floaters = [], banner = null, timeLeft = 0, now = 0, levelScore = 0;
  var held = {}, lastDir = null;

  /* ---------- העדפות שנשמרות ---------- */
  var prefs = { sfx: true, music: true };
  try { var saved = JSON.parse(localStorage.getItem('bedrums-prefs')); if (saved) prefs = saved; } catch (e) {}
  function savePrefs() { try { localStorage.setItem('bedrums-prefs', JSON.stringify(prefs)); } catch (e) {} }
  Sound.setSfx(prefs.sfx);

  /* ---------- בניית מבוך ---------- */
  function rnd(n) { return Math.floor(Math.random() * n); }
  function buildMaze() {
    grid = [];
    for (var y = 0; y < MH; y++) { grid.push([]); for (var x = 0; x < MW; x++) grid[y].push(1); }
    var stack = [[1, 1]]; grid[1][1] = 0;
    while (stack.length) {
      var c = stack[stack.length - 1], opts = [];
      [[2, 0], [-2, 0], [0, 2], [0, -2]].forEach(function (d) {
        var nx = c[0] + d[0], ny = c[1] + d[1];
        if (nx > 0 && ny > 0 && nx < MW - 1 && ny < MH - 1 && grid[ny][nx] === 1) opts.push([nx, ny, d]);
      });
      if (!opts.length) { stack.pop(); continue; }
      var o = opts[rnd(opts.length)];
      grid[c[1] + o[2][1] / 2][c[0] + o[2][0] / 2] = 0; grid[o[1]][o[0]] = 0; stack.push([o[0], o[1]]);
    }
    // פותחים עוד מעברים: כך יש דרכים לברוח
    for (y = 1; y < MH - 1; y++) for (x = 1; x < MW - 1; x++) {
      if (grid[y][x] === 1 && (x % 2) !== (y % 2) && Math.random() < 0.13) {
        if ((x % 2 === 0 && !grid[y][x - 1] && !grid[y][x + 1]) || (y % 2 === 0 && !grid[y - 1][x] && !grid[y + 1][x])) grid[y][x] = 0;
      }
    }
  }
  function open(x, y) { return x >= 0 && y >= 0 && x < MW && y < MH && grid[y][x] === 0; }
  function bfs(sx, sy) {
    var d = []; for (var y = 0; y < MH; y++) { d.push([]); for (var x = 0; x < MW; x++) d[y].push(-1); }
    var q = [[sx, sy]]; d[sy][sx] = 0;
    for (var i = 0; i < q.length; i++) {
      var c = q[i];
      DIRS.forEach(function (k) { var v = DV[k], nx = c[0] + v[0], ny = c[1] + v[1]; if (open(nx, ny) && d[ny][nx] < 0) { d[ny][nx] = d[c[1]][c[0]] + 1; q.push([nx, ny]); } });
    }
    return d;
  }
  var DIRS = ['up', 'down', 'left', 'right'];
  var DV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  var OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };

  /* ---------- התחלת שלב ---------- */
  function startLevel() {
    buildMaze();
    var start = bfs(1, 1);
    door = { x: MW - 2, y: MH - 2, open: false };
    var cells = [];
    for (var y = 1; y < MH - 1; y += 2) for (var x = 1; x < MW - 1; x += 2) {
      if ((x === 1 && y === 1) || (x === door.x && y === door.y)) continue;
      var walls = DIRS.filter(function (k) { return !open(x + DV[k][0], y + DV[k][1]); }).length;
      cells.push({ x: x, y: y, d: start[y][x], dead: walls === 3 });
    }
    cells.sort(function () { return Math.random() - 0.5; });
    var nKeys = Math.min(2 + S.level, 7);
    var keyCells = cells.filter(function (c) { return c.d >= 6 && c.dead; });
    cells.forEach(function (c) { if (keyCells.length < nKeys + 4 && c.d >= 6 && !c.dead) keyCells.push(c); });
    keys = [];
    keyCells.forEach(function (c) {
      if (keys.length >= nKeys) return;
      if (keys.every(function (k) { return Math.abs(k.x - c.x) + Math.abs(k.y - c.y) > 5; })) keys.push({ x: c.x, y: c.y, got: false });
    });
    keyCells.forEach(function (c) { if (keys.length < nKeys && !keys.some(function (k) { return k.x === c.x && k.y === c.y; })) keys.push({ x: c.x, y: c.y, got: false }); });

    player = mkEnt(1, 1, 4.6);
    player.jump = 0; player.jumpCd = 0; player.atk = 0; player.atkCd = 0; player.hurt = 0; player.inv = 0; player.collect = 0;
    monsters = [];
    var nMon = 1 + S.level;
    var far = cells.filter(function (c) { return c.d >= 12; });
    for (var i = 0; i < nMon && far.length; i++) {
      var c = far.splice(rnd(far.length), 1)[0];
      var m = mkEnt(c.x, c.y, 2.3 + S.level * 0.25); m.stun = 0; m.stunAt = 0; m.chase = false;
      monsters.push(m);
    }
    timeLeft = 80 + S.level * 15;
    levelScore = 0; floaters = []; held = {}; lastDir = null;
    distMap = bfs(1, 1);
    banner = { text: 'שלב ' + S.level + ': אספו ' + keys.length + ' מפתחות', until: now + 2600 };
    updateHud();
  }
  function mkEnt(tx, ty, speed) { return { tx: tx, ty: ty, px: tx * T, py: ty * T, dir: null, moving: false, speed: speed, flip: false, prog: 0, fromX: tx, fromY: ty }; }

  /* ---------- תנועה על הרשת ---------- */
  function stepEnt(e, dt, chooseDir) {
    if (!e.moving) {
      var d = chooseDir(e);
      if (d && open(e.tx + DV[d][0], e.ty + DV[d][1])) {
        e.dir = d; e.moving = true; e.prog = 0; e.fromX = e.tx; e.fromY = e.ty;
        e.tx += DV[d][0]; e.ty += DV[d][1];
        if (d === 'left') e.flip = true; if (d === 'right') e.flip = false;
      }
    }
    if (e.moving) {
      e.prog += e.speed * dt;
      if (e.prog >= 1) { e.prog = 1; e.moving = false; }
      e.px = (e.fromX + (e.tx - e.fromX) * e.prog) * T;
      e.py = (e.fromY + (e.ty - e.fromY) * e.prog) * T;
      if (!e.moving) { e.px = e.tx * T; e.py = e.ty * T; return true; } // הגיע למשבצת
    }
    return false;
  }
  function playerDir() {
    var want = lastDir && held[lastDir] ? lastDir : DIRS.filter(function (k) { return held[k]; })[0];
    if (!want) return null;
    if (open(player.tx + DV[want][0], player.ty + DV[want][1])) return want;
    // אם הכיוון חסום, ממשיכים ישר עד הפנייה
    var other = DIRS.filter(function (k) { return held[k] && k !== want; })[0];
    if (other && open(player.tx + DV[other][0], player.ty + DV[other][1])) return other;
    return null;
  }
  function monsterDir(m) {
    var opts = DIRS.filter(function (k) { return open(m.tx + DV[k][0], m.ty + DV[k][1]); });
    var d = distMap[m.ty][m.tx];
    m.chase = d >= 0 && d <= 6 + S.level;
    if (m.chase && Math.random() < 0.85) {
      var best = null, bd = 1e9;
      opts.forEach(function (k) { var v = distMap[m.ty + DV[k][1]][m.tx + DV[k][0]]; if (v >= 0 && v < bd) { bd = v; best = k; } });
      return best;
    }
    var fwd = opts.filter(function (k) { return k !== OPP[m.dir]; });
    var pool = fwd.length ? fwd : opts;
    return pool[rnd(pool.length)];
  }

  /* ---------- עדכון ---------- */
  function update(dt) {
    timeLeft -= dt;
    if (timeLeft <= 0) {
      loseLife('הזמן נגמר! עוד 30 שניות');
      timeLeft = 30;
      if (S.mode !== 'play') return;
    }
    // שחקן
    var ptx = player.tx, pty = player.ty;
    stepEnt(player, dt, playerDir);
    if (player.tx !== ptx || player.ty !== pty) distMap = bfs(player.tx, player.ty);
    ['jump', 'jumpCd', 'atk', 'atkCd', 'hurt', 'inv', 'collect'].forEach(function (k) { player[k] = Math.max(0, player[k] - dt); });
    var pcx = player.px + T / 2, pcy = player.py + T / 2;

    // מפתחות
    keys.forEach(function (k) {
      if (k.got) return;
      if (Math.hypot(k.x * T + T / 2 - pcx, k.y * T + T / 2 - pcy) < 34) {
        k.got = true; addScore(100, k.x * T + T / 2, k.y * T); Sound.play('collect'); player.collect = 0.5;
        if (keys.every(function (q) { return q.got; })) { door.open = true; banner = { text: 'הדלת נפתחה! רוצו ליציאה', until: now + 2800 }; }
      }
    });
    // יציאה
    if (door.open && player.tx === door.x && player.ty === door.y && player.prog > 0.6) { levelDone(); return; }

    // מפלצות
    monsters.forEach(function (m) {
      if (m.stun > 0) { m.stun -= dt; return; }
      m.speed = (2.3 + S.level * 0.25) * (m.chase ? 1.3 : 1);
      stepEnt(m, dt, monsterDir);
      var dist = Math.hypot(m.px - player.px, m.py - player.py);
      m.near = dist < T * 1.5;
      if (dist < T * 0.62 && player.jump <= 0 && player.inv <= 0) {
        loseLife('אאוץ׳! מפלצת תפסה אותך');
      }
    });
    if (S.mode !== 'play') return;
    floaters = floaters.filter(function (f) { return now - f.t < 900; });

    // מצלמה
    var tx = Math.max(0, Math.min(MW * T - VW, player.px + T / 2 - VW / 2));
    var ty = Math.max(0, Math.min(MH * T - VH, player.py + T / 2 - VH / 2));
    camX += (tx - camX) * Math.min(1, dt * 8); camY += (ty - camY) * Math.min(1, dt * 8);
    shake = Math.max(0, shake - dt);
  }
  function addScore(n, x, y) { S.score += n; levelScore += n; floaters.push({ text: '+' + n, x: x, y: y, t: now }); updateHud(); }
  function loseLife(msg) {
    S.lives--; player.hurt = 0.6; player.inv = 1.6; shake = 0.35;
    Sound.play('hit'); banner = { text: msg, until: now + 1800, danger: true };
    updateHud();
    if (S.lives <= 0) gameOver();
  }
  function doJump() {
    if (S.mode !== 'play' || player.jumpCd > 0) return;
    player.jump = 0.75; player.jumpCd = 1.3; Sound.play('jump');
  }
  function doAttack() {
    if (S.mode !== 'play' || player.atkCd > 0) return;
    player.atk = 0.4; player.atkCd = 0.9; Sound.play('click');
    monsters.forEach(function (m) {
      if (m.stun <= 0 && Math.hypot(m.px - player.px, m.py - player.py) < T * 1.7) {
        m.stun = 2.8; m.stunAt = now; addScore(50, m.px + T / 2, m.py);
      }
    });
  }

  /* ---------- ציור ---------- */
  // כל משבצת מצוירת מ-4 חלקים, כדי שגודל הפיקסל יהיה 4
  function tile(wall, X, Y, x, y) {
    for (var j = 0; j < 2; j++) for (var i = 0; i < 2; i++) {
      if (wall) drawWall(ctx, X + i * 32, Y + j * 32, 4, x * 2 + i, y * 2 + j);
      else drawFloor(ctx, X + i * 32, Y + j * 32, 4, x * 2 + i, y * 2 + j);
    }
  }
  function render() {
    var sx = shake > 0 ? (Math.random() - 0.5) * 12 : 0, sy = shake > 0 ? (Math.random() - 0.5) * 12 : 0;
    var ox = Math.round(-camX + sx), oy = Math.round(-camY + sy);
    ctx.fillStyle = INK; ctx.fillRect(0, 0, VW, VH);
    var x0 = Math.max(0, Math.floor(camX / T) - 1), x1 = Math.min(MW, Math.ceil((camX + VW) / T) + 1);
    var y0 = Math.max(0, Math.floor(camY / T) - 1), y1 = Math.min(MH, Math.ceil((camY + VH) / T) + 1);
    for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) {
      tile(grid[y][x], ox + x * T, oy + y * T, x, y);
    }
    drawDoor(ctx, ox + door.x * T, oy + door.y * T, 8, door.open, now);
    keys.forEach(function (k) { if (!k.got) drawKey(ctx, ox + k.x * T + 2, oy + k.y * T + 8, 4, now + k.x * 97); });
    monsters.forEach(function (m) {
      var st = m.stun > 0 ? 'fall' : (m.near ? 'attack' : (m.moving ? 'run' : 'idle'));
      var tt = st === 'fall' ? Math.min(now - m.stunAt, 1199) : now;
      drawOP(ctx, ox + m.px, oy + m.py, 4, st, tt, m.flip);
    });
    // שחקן
    var ps = 'idle', pt = now, lift = 0;
    if (player.moving) ps = 'run';
    if (player.collect > 0) ps = 'collect';
    if (player.atk > 0) ps = 'attack';
    if (player.jump > 0) { ps = 'jump'; var q = 1 - player.jump / 0.75; pt = 90 + q * 720; lift = Math.sin(q * Math.PI) * 34; }
    if (player.hurt > 0) ps = 'hurt';
    var blink = player.inv > 0 && player.hurt <= 0 && Math.floor(now / 100) % 2;
    if (!blink) drawPP(ctx, ox + player.px, oy + player.py - lift, 4, ps, pt, player.flip);

    // חושך מסביב: הפנס של PP מאיר את הדרך
    var cx = ox + player.px + T / 2, cy = oy + player.py + T / 2;
    var g = ctx.createRadialGradient(cx, cy, 150, cx, cy, 420);
    g.addColorStop(0, 'rgba(39,38,6,0)'); g.addColorStop(1, 'rgba(39,38,6,0.72)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);

    // ניקוד צף
    ctx.direction = 'ltr'; ctx.textAlign = 'center'; ctx.font = '900 30px Rubik, sans-serif';
    floaters.forEach(function (f) {
      var p = (now - f.t) / 900; ctx.globalAlpha = 1 - p;
      ctx.fillStyle = shade(PAL.score, 0.4); ctx.fillText(f.text, ox + f.x + 2, oy + f.y - p * 50 + 2);
      ctx.fillStyle = PAL.score; ctx.fillText(f.text, ox + f.x, oy + f.y - p * 50);
    });
    ctx.globalAlpha = 1;
    // הודעה למעלה
    if (banner && now < banner.until) {
      ctx.direction = 'rtl'; ctx.font = '700 26px Rubik, sans-serif';
      var w = ctx.measureText(banner.text).width + 48;
      ctx.fillStyle = shade(PAL.surface, 0.5); ctx.fillRect(VW / 2 - w / 2, 18, w, 48);
      ctx.fillStyle = banner.danger ? PAL.danger : PAL.info; ctx.fillRect(VW / 2 - w / 2, 62, w, 4);
      ctx.fillStyle = banner.danger ? shade(PAL.danger, 1.7) : PAL.info; ctx.fillText(banner.text, VW / 2, 51);
    }
  }
  // רקע שזז במסך הפתיחה
  function renderAttract() {
    ctx.fillStyle = INK; ctx.fillRect(0, 0, VW, VH);
    var off = now / 25;
    for (var y = 0; y < VH / T + 1; y++) for (var x = -1; x < VW / T + 1; x++) {
      var gx = x + Math.floor(off / T), wall = ((gx * 7 + y * 3) % 5 === 0) || y === 0 || y === 8;
      var px = x * T - (off % T);
      tile(wall, px, y * T, gx, y);
    }
  }

  /* ---------- ממשק ---------- */
  var $ = function (id) { return document.getElementById(id); };
  function updateHud() {
    $('hudScore').textContent = S.score;
    $('hudLevel').textContent = S.level + '/' + LEVELS;
    $('hudLives').textContent = '×' + Math.max(0, S.lives);
    if (keys) $('hudKeys').textContent = keys.filter(function (k) { return k.got; }).length + '/' + keys.length;
    var hh = $('hudHearts'); hh.innerHTML = '';
    for (var i = 0; i < 3; i++) { var c = document.createElement('canvas'); c.width = 24; c.height = 24; drawHeart(c.getContext('2d'), 0, 2, 3, i < S.lives); hh.appendChild(c); }
  }
  function showScreen(id) {
    ['scrStart', 'scrHelp', 'scrPause', 'scrLevel', 'scrWin', 'scrLose'].forEach(function (s) { $(s).classList.toggle('hidden', s !== id); });
    var b = id && $(id).querySelector('.btn-primary'); if (b) setTimeout(function () { b.focus(); }, 50);
  }
  function newGame() { S.level = 1; S.score = 0; S.lives = 3; startLevel(); S.mode = 'play'; showScreen(null); if (prefs.music) Sound.startMusic(); }
  function levelDone() {
    var bonus = Math.ceil(timeLeft) * 5; S.score += bonus; levelScore += bonus;
    Sound.play('win'); updateHud();
    if (S.level >= LEVELS) {
      S.mode = 'win'; Sound.stopMusic();
      $('winText').textContent = 'ניקוד סופי: ' + S.score + '. PP חופשי!';
      showScreen('scrWin');
    } else {
      S.mode = 'level';
      $('levelText').textContent = 'שלב ' + S.level + ' הושלם · בונוס זמן: ' + bonus + ' · ניקוד בשלב: ' + levelScore;
      showScreen('scrLevel');
    }
  }
  function gameOver() {
    S.mode = 'lose'; Sound.stopMusic(); Sound.play('lose');
    $('loseText').textContent = 'הגעת לשלב ' + S.level + ' עם ' + S.score + ' נקודות. עוד ניסיון?';
    showScreen('scrLose');
  }
  function pause() { if (S.mode !== 'play') return; S.mode = 'pause'; Sound.stopMusic(); showScreen('scrPause'); }
  function resume() { if (S.mode !== 'pause') return; S.mode = 'play'; showScreen(null); if (prefs.music) Sound.startMusic(); }

  var helpFrom = 'scrStart';
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    Sound.play('click');
    var a = b.getAttribute('data-act');
    if (a === 'start' && S.mode === 'help-pause') { S.mode = 'pause'; resume(); return; }
    if (a === 'start' || a === 'restart') newGame();
    if (a === 'help') { helpFrom = 'scrStart'; showScreen('scrHelp'); }
    if (a === 'help2') { showScreen('scrHelp'); S.mode = 'help-pause'; }
    if (a === 'resume') resume();
    if (a === 'next') { S.level++; startLevel(); S.mode = 'play'; showScreen(null); }
  });
  $('btnPause').addEventListener('click', function () { Sound.play('click'); if (S.mode === 'play') pause(); else if (S.mode === 'pause') resume(); });
  $('btnSound').addEventListener('click', function () { prefs.sfx = !prefs.sfx; Sound.setSfx(prefs.sfx); savePrefs(); Sound.play('click'); drawToggles(); });
  $('btnMusic').addEventListener('click', function () {
    prefs.music = !prefs.music; savePrefs(); Sound.play('click');
    if (prefs.music && S.mode === 'play') Sound.startMusic(); else Sound.stopMusic();
    drawToggles();
  });
  function drawToggles() {
    var si = $('soundIcon').getContext('2d'); si.clearRect(0, 0, 24, 24); drawIcon(si, prefs.sfx ? 'soundOn' : 'soundOff', 0, 0, 3, INK);
    var mi = $('musicIcon').getContext('2d'); mi.clearRect(0, 0, 24, 24); drawIcon(mi, 'music', 0, 0, 3, INK);
    $('btnSound').classList.toggle('off', !prefs.sfx); $('btnSound').title = prefs.sfx ? 'צליל פועל' : 'צליל כבוי';
    $('btnMusic').classList.toggle('off', !prefs.music); $('btnMusic').title = prefs.music ? 'מוזיקה פועלת' : 'מוזיקה כבויה';
  }

  /* ---------- מקלדת (עובד גם כשהמקלדת בעברית) ---------- */
  var CODES = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  window.addEventListener('keydown', function (e) {
    if (CODES[e.code]) { held[CODES[e.code]] = true; lastDir = CODES[e.code]; e.preventDefault(); }
    if (e.code === 'Space') { if (S.mode === 'play') { doJump(); e.preventDefault(); } }
    if (e.code === 'KeyX') doAttack();
    if (e.code === 'KeyP' || e.code === 'Escape') { if (S.mode === 'play') pause(); else if (S.mode === 'pause') resume(); }
  });
  window.addEventListener('keyup', function (e) { if (CODES[e.code]) held[CODES[e.code]] = false; });
  window.addEventListener('blur', function () { held = {}; pause(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });

  /* ---------- מגע ---------- */
  document.querySelectorAll('[data-dir]').forEach(function (b) {
    var d = b.getAttribute('data-dir');
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); held[d] = true; lastDir = d; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { held[d] = false; }); });
  });
  document.querySelectorAll('[data-touch]').forEach(function (b) {
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); if (b.getAttribute('data-touch') === 'jump') doJump(); else doAttack(); });
  });

  /* ---------- ציורים קטנים בממשק ---------- */
  document.querySelectorAll('canvas[data-icon]').forEach(function (c) {
    var col = c.getAttribute('data-color'); drawIcon(c.getContext('2d'), c.getAttribute('data-icon'), 0, 0, 3, col ? PAL[col] : INK);
  });
  drawKey($('keyIcon').getContext('2d'), 0, 0, 2, 1);
  document.querySelectorAll('canvas[data-mini]').forEach(function (c) {
    var k = c.getAttribute('data-mini'), x = c.getContext('2d');
    if (k === 'key') drawKey(x, 5, 6, 2, 1);
    if (k === 'door') drawDoor(x, 4, 0, 4, true, 0);
    if (k === 'op') drawOP(x, 4, 0, 2, 'idle', 0);
    if (k === 'time') drawIcon(x, 'time', 8, 4, 3, PAL.info);
  });
  drawToggles();
  var logo = $('logoCv').getContext('2d'); logo.imageSmoothingEnabled = false;
  var charCvs = { cvLevel: 'collect', cvWin: 'win', cvLose: 'lose' };

  /* ---------- לולאת המשחק ---------- */
  var last = performance.now();
  function loop(t) {
    var dt = Math.min(0.05, (t - last) / 1000); last = t; now = t;
    if (S.mode === 'play') { update(dt); }
    if (S.mode === 'start' || (S.mode === 'help-start')) renderAttract();
    else if (grid) render();
    if (!$('scrStart').classList.contains('hidden')) drawLogo(logo, 560, 200, t);
    Object.keys(charCvs).forEach(function (id) {
      var c = $(id); if (c.offsetParent === null) return;
      var x = c.getContext('2d'); x.fillStyle = PAL.bg; x.fillRect(0, 0, 128, 128);
      drawPP(x, 32, 40, 4, charCvs[id], t);
    });
    if (S.mode === 'play') {
      var tl = Math.ceil(timeLeft); $('hudTime').textContent = tl; $('hudTime').classList.toggle('low', tl <= 10);
    }
    requestAnimationFrame(loop);
  }
  updateHud();
  window.__bedrums = { S: S, get player() { return player; }, get keys() { return keys; }, get monsters() { return monsters; }, get door() { return door; }, startLevel: startLevel, newGame: newGame, levelDone: levelDone };
  requestAnimationFrame(loop);
})();
