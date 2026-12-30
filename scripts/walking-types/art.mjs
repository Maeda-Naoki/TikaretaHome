// 400 × 320 の原画。顔の原点は両目の中心。小物は画面座標で重ねる。
const ink = '#392937';
const milk = '#fff8e7';
const gold = '#ffbe3e';
const red = '#ed5a42';
const leaf = '#148574';
const path = (d, fill, stroke = 'none', width = 0) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const line = (d, color = ink, width = 5) => path(d, 'none', color, width);
const dot = (cx, cy, r, fill = ink) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
const group = (transform, content) => `<g transform="${transform}">${content}</g>`;
const star = (x, y, s = 1, c = gold) =>
  group(
    `translate(${x} ${y}) scale(${s})`,
    path('M0 -22 Q3 -3 18 0 Q3 3 0 22 Q-3 3 -18 0 Q-3 -3 0 -22', c)
  );
const heart = (x, y, s = 1, c = red) =>
  group(
    `translate(${x} ${y}) scale(${s})`,
    path('M0 20 C-55 -12 -14 -37 0 -15 C14 -37 55 -12 0 20', c)
  );

function pup(coat, ear, tilt, expression, floppy = false) {
  const ears = floppy
    ? path('M-58 -57 Q-119 -54 -112 23 Q-104 62 -71 28 L71 28 Q104 62 112 23 Q119 -54 58 -57Z', ear)
    : path(
        'M-85 -12 Q-89 -107 -72 -100 Q-51 -98 -21 -63 H21 Q51 -98 72 -100 Q89 -107 85 -12Z',
        coat
      ) + path('M-72 -35 L-69 -80 L-40 -49 M72 -35 L69 -80 L40 -49', ear);
  const eyes =
    expression === 'happy'
      ? line('M-46 2 Q-35 -12 -24 2 M24 2 Q35 -12 46 2', ink, 7)
      : expression === 'sleep'
        ? line('M-46 0 Q-35 12 -24 0 M24 0 Q35 12 46 0', ink, 6)
        : [-35, 35].map((x) => dot(x, 0, 9) + dot(x + 2, -3, 3, 'white')).join('');
  return (
    path('M126 321 Q130 201 200 204 Q270 201 274 321Z', coat) +
    path('M163 321 Q162 205 200 213 Q238 205 237 321Z', milk) +
    path('M140 215 L260 215 L200 276Z', leaf) +
    dot(200, 251, 10, gold) +
    group(
      `translate(200 157) rotate(${tilt})`,
      ears +
        path('M-86 5 C-86 -94 86 -94 86 5 C105 94 -105 94 -86 5Z', coat) +
        path(
          'M-77 26 Q-70 2 -43 16 Q-14 22 -9 -22 Q0 -49 9 -22 Q14 22 43 16 Q70 2 77 26 C78 83 -78 83 -77 26',
          milk
        ) +
        eyes +
        dot(-56, 25, 10, '#ffab90') +
        dot(56, 25, 10, '#ffab90') +
        (expression === 'sleep' ? '' : path('M-11 34 C-14 64 14 64 11 34Z', '#fc7977', ink, 4)) +
        line('M-21 30 Q-9 43 0 29 Q9 43 21 30 M0 29 V20', ink, 4) +
        path('M-13 16 C-13 8 13 8 13 16 Q0 35 -13 16', ink)
    )
  );
}

const ginger = ['#ec9141', '#aa522c'];
const cocoa = ['#ba7756', '#673c38'];
const biscuit = ['#f7c375', '#cd7541'];
const snow = ['#fffdf3', '#a67361'];
const glasses =
  [-35, 35]
    .map((x) => `<circle cx="${x}" cy="0" r="26" stroke="${ink}" stroke-width="6" fill="none"/>`)
    .join('') + line('M-9 0 Q0 -6 9 0');
const cloud = path('M39 96 Q32 75 54 77 C57 44 95 49 98 74 Q120 71 119 96Z', milk);
const rays = line('M48 148 H81 M55 171 H72 M312 175 H360 M320 197 H343', milk, 9);

export const art = {
  'shade-hunter': [
    '木陰で目を細める茶色の犬',
    '#ade5d3',
    line('M74 275 Q70 109 101 62 M78 159 L46 99', '#85553f', 19) +
      dot(74, 75, 62, leaf) +
      dot(140, 53, 48, leaf) +
      dot(32, 103, 32, leaf) +
      path('M68 77 Q71 33 112 36 Q110 75 68 77', '#93d067') +
      dot(322, 82, 34, gold),
    pup(...ginger, 7, 'happy') + star(321, 162, 0.7, milk),
  ],
  'cold-sensitive': [
    '赤いチェックの布団にくるまって眠る犬',
    '#ffd9bf',
    star(64, 132) + star(321, 76, 0.8),
    pup(...snow, -9, 'sleep', true) +
      path('M43 315 Q42 191 144 220 L337 273 L357 320Z', red) +
      path('M48 300 Q354 112 358 299 L330 320 H80Z', '#fa8263') +
      line(
        'M122 256 L157 316 M183 224 L237 316 M255 202 L331 301 M158 315 L338 237 M90 307 L303 207',
        milk,
        9
      ),
  ],
  'morning-enjoyer': [
    '朝日を背に赤いはちまきを巻く犬',
    '#ffdb91',
    dot(277, 107, 76, '#ff783b') + cloud + rays,
    pup(...biscuit, 9, 'happy') +
      path(
        'M118 96 L283 119 L284 139 L117 118Z M277 125 L358 99 L348 125 L282 135 L350 148 L332 166Z',
        red
      ) +
      dot(200, 118, 10, milk),
  ],
  'evening-relaxer': [
    '三日月と夕焼けの空の下で目を閉じる犬',
    '#a59ecd',
    path('M0 169 Q159 121 400 172 V320 H0Z', '#ff9b80') +
      path('M311 32 A42 42 0 1 0 355 88 Q295 99 311 32', milk) +
      star(89, 85, 1, milk) +
      star(245, 37, 0.55, milk),
    pup(...cocoa, -12, 'sleep', true) + star(327, 188),
  ],
  toughness: [
    '稲妻に囲まれた元気な犬',
    '#ffc859',
    rays +
      path(
        'M87 39 L32 116 L66 114 L46 154 L110 86 L76 89Z M350 80 L296 156 L325 151 L303 201 L377 118 L338 126Z',
        red
      ),
    pup(...ginger, -10, 'open') + star(96, 207, 1, milk) + star(296, 57, 0.8, milk),
  ],
  'my-pace': [
    '丸眼鏡をかけ、頭に葉っぱを乗せた犬',
    '#cde6aa',
    cloud + star(313, 111, 1, milk),
    pup(...snow, 0, 'sleep', true) +
      group('translate(200 157)', glasses) +
      path('M200 92 Q152 92 151 53 Q197 48 200 92 Q197 37 256 40 Q251 93 200 92', leaf),
  ],
  explorer: [
    '虫眼鏡で足あとを調べる犬',
    '#97d6dd',
    star(83, 103, 1, milk),
    pup(...biscuit, 10, 'open', true) +
      line('M301 194 L352 259', ink, 21) +
      dot(273, 155, 59, ink) +
      dot(273, 155, 51, '#ddfaff') +
      dot(273, 166, 18, leaf) +
      dot(248, 145, 8, leaf) +
      dot(273, 133, 9, leaf) +
      dot(298, 145, 8, leaf),
  ],
  cautious: [
    '盾の後ろから顔をのぞかせる犬',
    '#bcd2ef',
    star(298, 73, 1, milk) + star(95, 141),
    pup(...cocoa, -7, 'open') +
      path('M45 182 L106 161 L167 182 Q165 264 106 286 Q47 264 45 182Z', '#496699', milk, 9) +
      star(106, 218, 1.6),
  ],
  'stamina-saver': [
    'ベンチでひと休みする犬と水筒',
    '#b3e3cc',
    cloud + line('M18 195 H385 M18 234 H385', '#c07b47', 32),
    pup(...biscuit, 8, 'sleep', true) +
      line('M50 272 H342', '#8b523c', 24) +
      line('M301 191 V245', '#3484ae', 47) +
      line('M301 165 V177', ink, 27) +
      dot(301, 220, 12, milk),
  ],
  'marking-king': [
    '金の王冠をかぶった犬と赤い旗',
    '#ffd4a4',
    star(71, 149, 1, milk) + line('M320 248 V85', ink, 7) + path('M320 85 L383 111 L320 135Z', red),
    pup(...ginger, 0, 'happy') +
      path('M156 98 L143 40 L177 64 L200 23 L223 64 L257 40 L244 98Z', gold, ink, 5) +
      dot(200, 76, 9, red),
  ],
  'wildlife-watcher': [
    '双眼鏡を首に下げ、小鳥を見上げる犬',
    '#abe0eb',
    cloud +
      path('M280 71 Q316 86 321 56 Q363 36 349 86 Q308 117 280 71', '#286891') +
      dot(332, 66, 4, milk) +
      path('M320 62 L300 69 L320 76', gold),
    pup(...cocoa, -13, 'open', true) +
      line('M162 262 H238', ink, 24) +
      [162, 238]
        .map((x) => dot(x, 268, 31, ink) + dot(x, 268, 22, '#63b7bc') + dot(x - 6, 262, 6, milk))
        .join(''),
  ],
  'routine-keeper': [
    'いつもの家とハートの道しるべの前で笑う犬',
    '#ffda9d',
    path('M21 214 V121 L83 69 L145 121 V214Z', milk) +
      line('M14 127 L83 65 L151 127', red, 18) +
      path('M56 211 V151 H95 V211', leaf),
    pup(...snow, 6, 'happy') +
      path('M316 219 Q230 109 316 106 Q402 109 316 219', red) +
      heart(316, 145, 0.77, milk),
  ],
  'delicate-care': [
    '水色のハートを胸に抱える犬',
    '#e4cbed',
    star(75, 125, 1, milk) + star(320, 87) + star(329, 182, 0.6, milk),
    pup(...biscuit, -6, 'open', true) +
      heart(200, 267, 2.45, '#5cabcf') +
      star(225, 247, 0.6, milk) +
      dot(144, 266, 20, milk) +
      dot(256, 266, 20, milk),
  ],
  'cuddle-seeker': [
    '頭をなでられ、うれしそうに目を細める犬',
    '#ffbfb3',
    heart(65, 137, 0.8) + heart(320, 152) + heart(103, 63, 0.5, milk),
    pup(...ginger, 5, 'happy', true) +
      path(
        'M324 15 L253 50 Q180 33 133 74 Q127 94 154 88 L195 79 Q166 97 184 104 L252 92 L347 52Z',
        '#ffd1a3',
        ink,
        5
      ) +
      line('M235 62 L195 79', ink, 4),
  ],
};

export function illustration(id) {
  const [, sky, back, front] = art[id];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="400" height="320">
  <defs><clipPath id="frame"><rect x="8" y="4" width="384" height="312" rx="156"/></clipPath></defs>
  <g clip-path="url(#frame)" stroke-linecap="round" stroke-linejoin="round">
    <rect width="400" height="320" fill="${sky}"/>
    ${back}
    ${path('M0 262 Q200 211 400 262 V320 H0Z', '#fff2cf')}
    ${front}
  </g></svg>`;
}
