// Story scenes between the worlds, the ending, the special night, and the friends' room.
import { T } from './tuning.js?v=1ec5c5a5';
import { SPR, WEAR, drawChar, poseOf } from './sprites.js?v=1ec5c5a5';
import { background, panel, rect, item, ground, drawBoss, drawBoss2, drawBoss3 } from './render.js?v=1ec5c5a5';
import { STAGES } from './levels.js?v=1ec5c5a5';
import { OUTFITS, ALBUM, DOL_STAGES, starsOf, totals, isOpen } from './rewards.js?v=1ec5c5a5';

const FLOOR = 184;
const NAME = { ko: { gombi: '곰비', tai: '타이', luna: '루나', pani: '파니', goldie: '골디', pi: '별삐', dol: '돌도리' }, en: { gombi: 'Gombi', tai: 'Tai', luna: 'Luna', pani: 'Pani', goldie: 'Goldie', pi: 'Byeolppi', dol: 'Doldori' } };
const stand = (t, o = 0) => poseOf({ onGround: true, vx: 0, frame: t + o });
const run = (d, t) => poseOf({ onGround: true, vx: 2, runDist: d, frame: t });
const hop = (t, o = 0) => Math.round(Math.abs(Math.sin(t / 8 + o)) * 7);
const jumpPose = (h) => (h > 1 ? poseOf({ onGround: false, vy: -1 }) : poseOf({ onGround: true, vx: 0, frame: 40 }));
// walk from x0 to x1 and stay there
function walk(b, id, x0, x1, t, spd = 2, wait = 0) {
  const u = Math.max(0, t - wait) * spd, d = Math.abs(x1 - x0), dir = x1 >= x0 ? 1 : -1, x = x0 + dir * Math.min(u, d);
  drawChar(b, id, Math.round(x), FLOOR, dir, u < d && u > 0 ? run(u, t) : stand(t, x0));
}
function dol(b, x, y, face, t) { const s = SPR.outfits.dol; b.drawImage(face > 0 ? s.c : s.f, Math.round(x - 10), Math.round(y - 9 + ((t >> 4) % 2 ? 0 : 0))); }
const FAKE = { L: { ents: [] }, p: { x: 0, y: 0 }, sweep: null, frame: 0 };
function robot1(b, x, t, st = 'calm', dir = -1) { drawBoss(b, { ...FAKE, frame: t }, { x, y: FLOOR, st, t, dir, phase: 3, flash: 0, rest: 0 }, 0, 0); }
function robot2(b, x, t, st = 'calm', dir = 1) { drawBoss2(b, { ...FAKE, frame: t }, { x, y: FLOOR, st, t, dir, phase: 1, flash: 0, sink: 0, order: ['gombi', 'tai', 'luna'] }, 0, FLOOR - 176); }
function machine(b, x, y, t, happy) {
  drawBoss3(b, { ...FAKE, frame: t }, { x, y, st: 'dead', t, phase: 1, hp: 0, flash: 0, cool: 0, order: ['tai', 'gombi', 'luna'] }, 0, 0);
  if (!happy) return;
  const sy = y - 24 + Math.round(Math.sin(t / 9) * 2), c = (t >> 2) % 2 ? '#ffe37a' : '#fff3b8';
  rect(b, c, x - 2, sy - 6, 4, 12); rect(b, c, x - 6, sy - 2, 12, 4); rect(b, '#ffffff', x - 1, sy - 1, 2, 2);
  for (const ex of [x - 32, x + 22]) { rect(b, '#ffffff', ex + 1, y - 29, 8, 7); rect(b, '#2f8a3a', ex + 2, y - 27, 2, 2); rect(b, '#2f8a3a', ex + 4, y - 28, 2, 2); rect(b, '#2f8a3a', ex + 6, y - 27, 2, 2); }
  for (let i = 0; i < 3; i++) rect(b, '#4fc24a', x - 33 + i * 6, y - 39, 3, 2);
}
function pi(b, x, y, t) { // 별삐: a small screen with two eyes
  rect(b, '#2a2f3a', x, y, 18, 13); rect(b, '#9fb0d0', x + 1, y + 1, 16, 11); rect(b, '#16233a', x + 2, y + 2, 14, 9);
  const h = t % 130 < 6 ? 1 : 4; rect(b, '#8fe6ff', x + 5, y + 6 - (h >> 1), 2, h); rect(b, '#8fe6ff', x + 11, y + 6 - (h >> 1), 2, h); rect(b, '#ffe37a', x + 8, y - 3, 2, 3);
}
const starFly = (b, t, n, fx, fy, tx, ty, gap = 5) => { for (let k = 0; k < n; k++) { const u = Math.min(1, Math.max(0, (t - k * gap) / 46)); if (u <= 0 || u >= 1) continue; const x = fx(k) + (tx - fx(k)) * u, y = fy(k) + (ty - fy(k)) * u - Math.sin(u * Math.PI) * 26; item(b, SPR.items.star, x, y); } };

// ---------- the night of the special ending ----------
const SKY = Array.from({ length: 90 }, (_, i) => [(i * 97 + 13) % 384, (i * 53 + (i % 7) * 11) % 140, i % 9 === 0 ? 2 : 1]);
const FIG = [[192, 68], [205, 96], [236, 98], [212, 117], [221, 147], [192, 130], [163, 147], [172, 117], [148, 98], [179, 96]]; // a big star of stars
function nightSky(b, t, stars = 0) {
  rect(b, '#0b1033', 0, 0, T.W, 70); rect(b, '#141a48', 0, 70, T.W, 60); rect(b, '#232a63', 0, 130, T.W, 86);
  for (const [x, y, s] of SKY) if ((t + x * 3) % 130 > 14) rect(b, s > 1 ? '#fff3b8' : '#c9d6ff', x, y, s, s);
  const n = Math.min(FIG.length, stars);
  b.strokeStyle = 'rgba(255,227,122,0.55)'; b.lineWidth = 1; b.beginPath();
  for (let i = 0; i < n; i++) { const [x, y] = FIG[i]; if (i) b.lineTo(x + 0.5, y + 0.5); else b.moveTo(x + 0.5, y + 0.5); }
  if (stars > FIG.length) b.closePath(); b.stroke();
  for (let i = 0; i < n; i++) { const [x, y] = FIG[i], w = (t >> 3) % 3 === i % 3 ? 1 : 0; rect(b, '#ffe37a', x - 2 - w, y, 5 + w * 2, 1); rect(b, '#ffe37a', x, y - 2 - w, 1, 5 + w * 2); rect(b, '#ffffff', x - 1, y - 1, 3, 3); }
  b.fillStyle = '#17204a'; for (let x = 0; x < T.W; x += 2) { const h = 34 + Math.round(Math.sin(x * 0.02) * 10 + Math.sin(x * 0.055) * 5); b.fillRect(x, FLOOR - h, 2, h); }
  ground(b, FLOOR); b.fillStyle = 'rgba(12,16,52,0.52)'; b.fillRect(0, FLOOR, T.W, T.H - FLOOR);
}
function shootingStar(b, t, at) { const u = t - at; if (u < 0 || u > 26) return; for (let i = 0; i < 7; i++) rect(b, i ? 'rgba(255,255,255,' + (0.7 - i * 0.09) + ')' : '#ffffff', 300 - u * 7 + i * 5, 20 + u * 3 - i * 2, 3, 2); }
const row = (b, t, xs, faces = {}) => { for (const id in xs) drawChar(b, id, xs[id], FLOOR, faces[id] || 1, stand(t, xs[id])); };

// ---------- scripts ----------
// beat = [speaker, Korean, English, draw(b, t)]; t starts at 0 in every beat
export const STORIES = {
  world2: { next: 4, beats: [
    ['goldie', '우와, 커다란 로봇이 멈췄다! 세 친구 최고!', 'Wow, the giant robot stopped! You three are the best!', (b, t) => { background(b, 'field', 0, t); ground(b, FLOOR); robot1(b, 282, t, 'stun'); row(b, t, { luna: 96, tai: 130, gombi: 164 }); walk(b, 'goldie', -20, 212, t, 2.6); }],
    ['gombi', '잠깐, 계산해 보면… 별조각이 끼어서 고장 났던 거야!', 'Wait, let me calculate… a star piece got stuck inside and broke it!', (b, t) => { background(b, 'field', 0, t); ground(b, FLOOR); robot1(b, 282, t, t < 40 ? 'stun' : 'calm'); row(b, t, { luna: 96, tai: 130, goldie: 212 }); drawChar(b, 'gombi', 164, FLOOR - (t < 50 ? hop(t) : 0), 1, stand(t)); if (t > 30) { const u = Math.min(1, (t - 30) / 40); item(b, SPR.items.star, 282 - u * 100, 160 - Math.sin(u * Math.PI) * 30 + u * 4); } }],
    ['pi', '대왕 청소 로봇, 수리 완료. 이제 착하게 청소합니다.', 'Giant cleaning robot repaired. It cleans nicely again.', (b, t) => { background(b, 'field', 0, t); ground(b, FLOOR); const x = 282 + Math.sin(t / 22) * 34; robot1(b, x, t, 'calm', Math.cos(t / 22) > 0 ? 1 : -1); row(b, t, { luna: 96, tai: 130, gombi: 164, goldie: 212 }); }],
    ['luna', '남은 별조각은 저기, 눈 덮인 산에 떨어졌어.', 'The other star pieces fell over there, on the snow mountain.', (b, t) => { background(b, 'field', 0, t); for (let i = 0; i < 44; i++) { rect(b, i < 14 ? '#ffffff' : '#7f9cc4', 318 - i * 1.5, 96 + i * 2, i * 3, 2); } for (let k = 0; k < 5; k++) if ((t >> 3) % 5 !== k) item(b, SPR.items.star, 296 + k * 11, 134 + (k % 2) * 12); ground(b, FLOOR); row(b, t, { luna: 150, tai: 116, gombi: 84, goldie: 48 }); }],
    ['tai', '눈 산으로 출발한다.', 'To the snow mountain. Let\'s go.', (b, t) => { background(b, 'field', t * 1.6, t); ground(b, FLOOR); const ids = ['tai', 'luna', 'gombi', 'goldie']; ids.forEach((id, i) => drawChar(b, id, 232 - i * 40, FLOOR, 1, run(t * 1.8 + i * 7, t))); item(b, SPR.items.ball, 268 + Math.sin(t / 9) * 5, FLOOR - hop(t)); }],
  ] },
  world3: { next: 8, beats: [
    ['pani', '제설 로봇도 수리 끝! …으악, 눈을 턴다!', 'The snow plow is fixed too! …Aah, it is shaking off the snow!', (b, t) => { background(b, 'snow', 0, t); ground(b, FLOOR, 'snow'); robot2(b, 280 + (t > 60 && t < 120 ? (t % 4 < 2 ? 2 : -2) : 0), t, t < 60 ? 'dizzy' : 'calm', -1); row(b, t, { luna: 84, tai: 118, gombi: 152 }); const s = t > 62 && t < 124; drawChar(b, 'pani', 222, FLOOR - (s ? 4 : 0), 1, s ? jumpPose(4) : stand(t)); if (t > 62) for (let i = 0; i < 12; i++) { const u = (t - 62) * 0.06 + i * 0.5; if (u < 6) rect(b, '#ffffff', 280 + Math.cos(i) * u * 14, 150 + Math.sin(i * 2) * 14 + u * u * 1.6, 2, 2); } }],
    ['gombi', '길을 열어 준대! 이러면 두 배는 빨리 가겠어.', 'It clears the road for us! Now we go twice as fast.', (b, t) => { background(b, 'snow', t * 1.2, t); ground(b, FLOOR, 'snow'); robot2(b, 292, t, 'calm', 1); for (let i = 0; i < 6; i++) rect(b, '#ffffff', 322 + ((t * 3 + i * 17) % 60), 178 - ((t * 2 + i * 13) % 34), 3, 3); ['gombi', 'tai', 'luna'].forEach((id, i) => drawChar(b, id, 216 - i * 40, FLOOR, 1, run(t * 1.5 + i * 7, t))); }],
    ['pi', '경고! 별 기계가 별 공장으로 들어가 폭주하고 있습니다!', 'Warning! The star machine ran into the star factory and is out of control!', (b, t) => { background(b, 'factory', 0, t); machine(b, 270, 120, t, false); rect(b, '#e03a3a', 270 - 31, 92, 6, 5); rect(b, '#e03a3a', 270 + 23, 92, 6, 5); ground(b, FLOOR, 'factory'); if ((t >> 4) % 2) { b.fillStyle = 'rgba(224,58,58,0.18)'; b.fillRect(0, 0, T.W, T.H); } row(b, t, { luna: 70, tai: 104, gombi: 138 }); }],
    ['luna', '골디가 건드린 그 기계잖아. …같이 가 줄게.', 'That is the machine Goldie bumped into. …Fine, I will come along.', (b, t) => { background(b, 'factory', 0, t); ground(b, FLOOR, 'factory'); row(b, t, { luna: 190, tai: 130, gombi: 94, goldie: 246 }, { goldie: -1 }); }],
    ['tai', '마지막이다. 셋이 함께 간다.', 'This is the last one. We go together.', (b, t) => { background(b, 'factory', t * 1.6, t); ground(b, FLOOR, 'factory'); ['tai', 'luna', 'gombi'].forEach((id, i) => drawChar(b, id, 226 - i * 40, FLOOR, 1, run(t * 1.8 + i * 7, t))); }],
  ] },
  ending: { next: 'credits', beats: [
    ['pi', '별조각이 돌아왔습니다. 별 기계, 정상 작동!', 'The star pieces are back. Star machine: working!', (b, t) => { background(b, 'field', 0, t); ground(b, FLOOR); machine(b, 250, 172, t, t > 70); starFly(b, t, 12, (k) => 60 + (k % 3) * 34, () => 160, 250, 150); row(b, t, { luna: 60, tai: 94, gombi: 128 }); }],
    ['goldie', '내가 건드려서 미안해… 공만 보면 그만…', 'Sorry I bumped into it… when I see a ball, I just…', (b, t) => { background(b, 'field', 0, t); ground(b, FLOOR); machine(b, 306, 172, t, true); row(b, t, { luna: 60, tai: 94, gombi: 128 }); drawChar(b, 'goldie', 214, FLOOR + 0, -1, poseOf({ onGround: true, vx: 0, frame: 40, landT: 3 })); item(b, SPR.items.ball, 234, FLOOR); }],
    ['gombi', '계산해 보면, 덕분에 신나는 모험을 했는걸!', 'If I calculate it right, you gave us a great adventure!', (b, t) => { background(b, 'field', 0, t); ground(b, FLOOR); machine(b, 306, 172, t, true); row(b, t, { luna: 60, tai: 94 }); drawChar(b, 'gombi', 128, FLOOR - hop(t), 1, jumpPose(hop(t))); drawChar(b, 'goldie', 214, FLOOR - (t > 60 ? hop(t, 1) : 0), -1, t > 60 ? jumpPose(hop(t, 1)) : stand(t)); item(b, SPR.items.ball, 234, FLOOR); }],
    ['luna', '다음부터는 공 말고 앞을 봐. …다치지는 않았지?', 'Next time watch the road, not the ball. …You are not hurt, are you?', (b, t) => { background(b, 'field', 0, t); ground(b, FLOOR); machine(b, 306, 172, t, true); row(b, t, { tai: 60, gombi: 94, luna: 176, goldie: 214 }, { goldie: -1 }); item(b, SPR.items.ball, 234, FLOOR); }],
    ['tai', '모두 잘했다. 집에 가자.', 'Well done, everyone. Let\'s go home.', (b, t) => { background(b, 'field', -t * 0.8, t); ground(b, FLOOR); ['tai', 'luna', 'gombi', 'goldie', 'pani'].forEach((id, i) => drawChar(b, id, 96 + i * 44, FLOOR, -1, run(t * 1.4 + i * 7, t))); }],
    ['dol', '벌써~ 끝났어~? 나는~ 이제~ 출발했는데~', 'Over~ already~? I just~ got started~', (b, t) => { background(b, 'field', 0, t); ground(b, FLOOR); dol(b, 330 - t * 0.22, FLOOR, -1, t); }],
  ] },
  night: { next: 'title', beats: [
    ['pi', '별조각과 돌도리를 모두 찾았습니다. 별을 하늘로 돌려보냅니다!', 'Every star piece and every Doldori was found. Sending the stars home!', (b, t) => { nightSky(b, t, 0); machine(b, 306, 172, t, true); for (let k = 0; k < 14; k++) { const u = ((t + k * 13) % 150) / 150; item(b, SPR.items.star, 306 + Math.sin(k * 5 + u * 4) * 34 * u, 150 - u * 160); } row(b, t, { pani: 40, gombi: 76, tai: 112, luna: 148, goldie: 184 }); }],
    ['gombi', '우와… 계산이 안 될 만큼 많아!', 'Wow… there are too many to calculate!', (b, t) => { nightSky(b, t, Math.floor(t / 14)); row(b, t, { pani: 96, gombi: 144, tai: 192, luna: 240, goldie: 288 }); }],
    ['luna', '…예쁘네. 정말로.', '…It is beautiful. Really.', (b, t) => { nightSky(b, t, 11); shootingStar(b, t, 40); row(b, t, { pani: 96, gombi: 144, tai: 192, luna: 240, goldie: 288 }); }],
    ['pani', '소원 빌었어? …으악, 별똥별이다!', 'Did you make a wish? …Aah, a shooting star!', (b, t) => { nightSky(b, t, 11); shootingStar(b, t, 50); shootingStar(b, t, 110); const s = t > 50 && t < 100; row(b, t, { gombi: 144, tai: 192, luna: 240, goldie: 288 }); drawChar(b, 'pani', 96, FLOOR - (s ? 5 : 0), 1, s ? jumpPose(5) : stand(t)); }],
    ['goldie', '내일도 같이 놀자! 공도 가져올게!', 'Let\'s play again tomorrow! I will bring the ball!', (b, t) => { nightSky(b, t, 11); row(b, t, { pani: 96, gombi: 144, tai: 192, luna: 240 }); drawChar(b, 'goldie', 288, FLOOR - hop(t), -1, jumpPose(hop(t))); }],
    ['tai', '이 별들, 전부 우리가 찾았다.', 'We found every one of these stars.', (b, t) => { nightSky(b, t, 11); row(b, t, { pani: 96, gombi: 144, tai: 192, luna: 240, goldie: 288 }); }],
    ['dol', '천천히~ 보면~ 더~ 예뻐~', 'Look~ slooowly~ it is~ even prettier~', (b, t) => { nightSky(b, t, 11); row(b, t, { pani: 96, gombi: 144, tai: 192, luna: 240, goldie: 288 }); if (!Object.values(WEAR).includes('dol')) dol(b, 217, FLOOR, 1, t); shootingStar(b, t, 90); }],
  ] },
};
// a beat ends by itself after this many frames (longer texts stay longer)
export const beatLen = (beat, lang) => 150 + beat[lang === 'en' ? 2 : 1].length * 4;
export const beatText = (id, i, lang) => { const q = STORIES[id].beats[i]; return [NAME[lang][q[0]], q[lang === 'en' ? 2 : 1]]; };

function wrap(s, max) { if (s.length <= max) return [s]; let k = s.lastIndexOf(' ', max); if (k < max * 0.4) k = max; return [s.slice(0, k), ...wrap(s.slice(k + 1), max)]; }
export function renderStory(b, id, i, t, ui) {
  const texts = [], S = STORIES[id], q = S.beats[i], [name, line] = beatText(id, i, ui.lang);
  q[3](b, t);
  panel(b, 26, 12, 332, 42);
  rect(b, 'rgba(255,255,255,0.12)', 32, 18, 26, 30);
  if (q[0] === 'pi') pi(b, 36, 26, t); else if (q[0] === 'dol') b.drawImage(SPR.outfits.dol.c, 35, 28); else { const h = SPR.chars[q[0]].head; b.drawImage(h.c, 36, 33 - (h.h >> 1)); }
  texts.push({ s: name, x: 66, y: 17, size: 8, col: '#ffe37a', align: 'left' });
  const n = Math.floor(t / 1.6); let used = 0; // the words appear one after another
  wrap(line, ui.lang === 'en' ? 52 : 34).forEach((s, k) => { texts.push({ s: s.slice(0, Math.max(0, n - used)), x: 66, y: 29 + k * 11, size: 8, col: '#ffffff', align: 'left' }); used += s.length; });
  S.beats.forEach((_, k) => rect(b, k === i ? '#ffe37a' : 'rgba(255,255,255,0.45)', 350 - S.beats.length * 8 + k * 8, 48, 4, 2));
  if (t > 20 && (t >> 5) % 2 === 0) texts.push({ s: ui.t.more, x: T.W - 8, y: 204, size: 8, col: '#ffffff', align: 'right' });
  return texts;
}

export function renderCredits(b, t, ui, save) {
  const texts = [], T0 = totals(save), night = T0.all;
  if (night) nightSky(b, t, 11); else { background(b, 'field', t * 0.4, t); ground(b, FLOOR); }
  for (let k = 0; k < 16; k++) item(b, SPR.items.star, (k * 53 + 20) % T.W, 190 - ((t * (0.6 + (k % 5) * 0.2) + k * 40) % 220));
  ['pani', 'gombi', 'tai', 'luna', 'goldie'].forEach((id, i) => { const h = hop(t, i * 0.8); drawChar(b, id, 104 + i * 44, FLOOR - h, i < 3 ? 1 : -1, jumpPose(h)); });
  panel(b, 42, 10, 300, 126);
  const c = (s, y, size = 8, col = '#ffffff') => texts.push({ s, x: T.W / 2, y, size, col, align: 'center' });
  c(night ? ui.t.endAll : ui.t.endFixed, 17, 14, '#ffe37a');
  c(ui.t.stars + '  ' + T0.stars + ' / ' + T0.starMax + '     ' + ui.t.dol + '  ' + T0.dols + ' / ' + T0.dolMax, 39);
  c(night ? ui.t.endAll2 : ui.t.endMore, 52, 8, '#8fe6ff');
  c(ui.t.cast, 69, 8, '#cfe0ff');
  c(ui.t.castNames, 81);
  c(ui.t.credit1, 96, 8, '#9fb0d0'); c(ui.t.credit2, 108, 8, '#9fb0d0'); c(ui.t.end2, 121, 8, '#ffe9c9');
  if (t > 90 && (t >> 5) % 2 === 0) c(ui.device === 'pad' ? ui.t.toTitlePad : ui.t.toTitle, 142);
  return texts;
}

// ---------- the friends' room: outfits and the 돌도리 album ----------
export const ROOM_N = OUTFITS.length + ALBUM.length + 1; // the last slot is the special night
export function roomInfo(k, save, ui) { // what the cursor points at: [name, line]
  const t = totals(save), L = ui.lang;
  if (k < OUTFITS.length) {
    const o = OUTFITS[k], open = isOpen(o, t);
    return [open ? o[L] : '???', open ? ui.t.roomWear : o.need === 'dols' ? ui.t.needDols.replace('#', t.dolMax - t.dols) : o.need === 'stars' ? ui.t.needAll.replace('#', t.starMax - t.stars) : ui.t.needStars.replace('#', o.need - t.stars)];
  }
  k -= OUTFITS.length;
  if (k < ALBUM.length) { const s = DOL_STAGES()[k], got = save.best[s] && save.best[s].dol; return [STAGES[s].id + ' ' + STAGES[s].name[L], got ? NAME[L].dol + ': ' + ALBUM[k][L] : ui.t.dolHidden]; }
  return [ui.t.nightName, t.all ? ui.t.nightOpen : ui.t.nightNeed];
}
export function renderRoom(b, t, ui, save, cur, who) {
  const texts = [], T0 = totals(save), fresh = (id) => !save.seen.includes(id);
  rect(b, '#5a4470', 0, 0, T.W, 150); for (let x = 0; x < T.W; x += 32) rect(b, '#624c7a', x, 0, 16, 150);
  rect(b, '#3f2f52', 0, 146, T.W, 4); rect(b, '#a9794c', 0, 150, T.W, 66); for (let i = 0; i < 6; i++) { rect(b, '#8f633b', 0, 150 + i * 12, T.W, 1); rect(b, '#8f633b', (i * 97) % T.W, 151 + i * 12, 1, 11); }
  // window with the sky outside
  rect(b, '#3f2f52', 14, 28, 92, 50); rect(b, T0.all ? '#141a48' : '#6ec3ff', 17, 31, 86, 44); if (T0.all) for (let i = 0; i < 14; i++) rect(b, '#fff3b8', 20 + (i * 23) % 80, 34 + (i * 17) % 38, 1 + (i % 3 === 0), 1 + (i % 3 === 0)); else { rect(b, '#ffffff', 28, 42, 22, 5); rect(b, '#ffffff', 34, 38, 12, 4); rect(b, '#7fc67e', 17, 66, 86, 9); } rect(b, '#3f2f52', 59, 31, 2, 44);
  const ids = ['gombi', 'tai', 'luna'];
  rect(b, '#c0486a', 8, 140, 106, 14); rect(b, '#d96a88', 11, 142, 100, 9);
  ids.forEach((id, i) => { const x = 28 + i * 33, on = i === who, h = on ? hop(t) >> 1 : 0; if (on) { rect(b, '#ffe37a', x - 11, 147, 22, 2); if ((t >> 4) % 2) { rect(b, '#ffe37a', x - 1, 100, 3, 3); rect(b, '#ffe37a', x, 103, 1, 1); } } drawChar(b, id, x, 146 - h, 1, h > 1 ? poseOf({ onGround: false, vy: -1 }) : stand(t, i * 9)); });
  texts.push({ s: ui.t.room, x: T.W / 2, y: 6, size: 12, col: '#ffe37a', align: 'center' });
  b.drawImage(SPR.items.star.c, T.W - 78, 6); texts.push({ s: T0.stars + ' / ' + T0.starMax, x: T.W - 66, y: 7, size: 8, col: '#ffffff', align: 'left' });
  texts.push({ s: ui.t.names[who], x: 61, y: 156, size: 8, col: '#ffffff', align: 'center' });
  // outfits: 2 rows of 5
  texts.push({ s: ui.t.outfits, x: 124, y: 24, size: 8, col: '#ffe9c9', align: 'left' });
  const cell = (k, x, y, w, h, open) => { const c = k === cur; rect(b, c ? ((t >> 3) % 2 ? '#ffffff' : '#ffe37a') : '#2a2138', x - 1, y - 1, w + 2, h + 2); rect(b, open ? '#7d6796' : '#3b3049', x, y, w, h); };
  OUTFITS.forEach((o, k) => {
    const x = 124 + (k % 5) * 50, y = 36 + Math.floor(k / 5) * 34, open = isOpen(o, T0); cell(k, x, y, 46, 30, open);
    const s = SPR.outfits[o.id];
    if (!open) { const u = typeof o.need === 'number' ? T0.stars / o.need : o.need === 'dols' ? T0.dols / T0.dolMax : T0.stars / T0.starMax; texts.push({ s: '?', x: x + 23, y: y + 8, size: 10, col: '#9a8bb0', align: 'center' }); rect(b, '#2a2138', x + 5, y + 24, 36, 3); rect(b, '#ffd84a', x + 5, y + 24, Math.floor(36 * Math.min(1, u)), 3); }
    else if (s) b.drawImage(s.c, x + 23 - (s.w >> 1), y + 14 - (s.h >> 1)); else { const h = SPR.chars[ids[who]].head; b.drawImage(h.c, x + 23 - (h.w >> 1), y + 14 - (h.h >> 1)); }
    if ((save.outfit[who] || 'none') === o.id) { rect(b, '#2f8a3a', x + 36, y + 21, 9, 8); rect(b, '#ffffff', x + 38, y + 25, 2, 2); rect(b, '#ffffff', x + 40, y + 23, 3, 2); }
    if (open && o.need && fresh(o.id)) { rect(b, '#e0445a', x + 1, y + 1, 5, 5); rect(b, '#ffffff', x + 3, y + 2, 1, 3); }
  });
  // album: 9 pages and the special night
  texts.push({ s: ui.t.album + '  ' + T0.dols + ' / ' + T0.dolMax, x: 124, y: 107, size: 8, col: '#ffe9c9', align: 'left' });
  DOL_STAGES().forEach((s, k) => { const x = 124 + k * 25, y = 119, got = save.best[s] && save.best[s].dol; cell(OUTFITS.length + k, x, y, 22, 22, got); if (got) b.drawImage(SPR.outfits.dol.c, x + 1, y + 6); else texts.push({ s: '?', x: x + 11, y: y + 5, size: 8, col: '#9a8bb0', align: 'center' }); });
  { const k = ROOM_N - 1; cell(k, 349, 119, 26, 22, T0.all); if (T0.all) { item(b, SPR.items.star, 362, 135); } else texts.push({ s: '?', x: 362, y: 124, size: 8, col: '#9a8bb0', align: 'center' }); }
  const [n, line] = roomInfo(cur, save, ui);
  panel(b, 118, 150, 258, 34); texts.push({ s: n, x: 247, y: 154, size: 8, col: '#ffe37a', align: 'center' }); texts.push({ s: line, x: 247, y: 168, size: 8, col: '#ffffff', align: 'center' });
  texts.push({ s: ui.t.roomHelp, x: T.W / 2, y: 196, size: 8, col: '#ffffff', align: 'center' });
  return texts;
}
