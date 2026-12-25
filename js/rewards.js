// Rewards: outfits opened by star pieces, the 돌도리 album, and the numbers behind them. No drawing here.
import { STAGES } from './levels.js?v=1ec5c5a5';
// need: star pieces over all stages; 'stars' = every star piece, 'dols' = every 돌도리
export const OUTFITS = [
  { id: 'none', need: 0, ko: '원래 모습', en: 'As usual' },
  { id: 'scarf', need: 20, ko: '빨간 목도리', en: 'Red scarf' },
  { id: 'straw', need: 60, ko: '밀짚모자', en: 'Straw hat' },
  { id: 'party', need: 100, ko: '파티 고깔', en: 'Party hat' },
  { id: 'beanie', need: 140, ko: '방울 털모자', en: 'Bobble hat' },
  { id: 'detective', need: 180, ko: '탐정 모자', en: 'Detective hat' },
  { id: 'chef', need: 220, ko: '요리사 모자', en: 'Chef hat' },
  { id: 'crown', need: 280, ko: '별빛 왕관', en: 'Star crown' },
  { id: 'dol', need: 'dols', ko: '머리 위 돌도리', en: 'Doldori on top' },
  { id: 'helmet', need: 'stars', ko: '우주 헬멧', en: 'Space helmet' },
];
// one page per stage with a hidden 돌도리, in stage order
export const ALBUM = [
  { ko: '마당은~ 낮잠~ 자기~ 좋아~', en: 'The yard~ is good~ for naps~' },
  { ko: '구름은~ 폭신해~ 보여~', en: 'Clouds~ look~ so soft~' },
  { ko: '여기는~ 아무도~ 못 찾을~ 줄 알았는데~', en: 'I thought~ nobody~ would look here~' },
  { ko: '눈이~ 오네~ 천천히~ 구경해~', en: 'It is snowing~ take~ your time~' },
  { ko: '고드름은~ 먹는 거~ 아니래~', en: 'They say~ icicles~ are not snacks~' },
  { ko: '징검다리는~ 한 칸씩~ 건너면~ 돼~', en: 'Stepping stones~ one~ at a time~' },
  { ko: '바닥이~ 움직이니까~ 편하네~', en: 'The floor moves~ by itself~ nice~' },
  { ko: '바람에~ 몸을~ 맡겨~ 봐~', en: 'Just~ let the wind~ carry you~' },
  { ko: '나는~ 숨기~ 고수~ 다~ 찾았네~', en: 'I am~ so good~ at hiding~ you found me~' },
];
export const DOL_STAGES = () => STAGES.map((s, i) => (s.dolTotal ? i : -1)).filter((i) => i >= 0);
// star pieces ever collected on a stage: the best run, or all different pieces of all runs together
export function starsOf(save, i) { const b = save.best[i], got = save.got[i]; return Math.min(STAGES[i].starTotal, Math.max(b ? b.stars : 0, got ? got.length : 0)); }
export function totals(save) {
  const t = { stars: 0, starMax: 0, dols: 0, dolMax: 0 };
  STAGES.forEach((s, i) => { t.stars += starsOf(save, i); t.starMax += s.starTotal; t.dols += save.best[i] && save.best[i].dol ? 1 : 0; t.dolMax += s.dolTotal ? 1 : 0; });
  t.all = t.stars >= t.starMax && t.dols >= t.dolMax;
  return t;
}
export function isOpen(o, t) { return o.need === 'dols' ? t.dols >= t.dolMax : o.need === 'stars' ? t.stars >= t.starMax : t.stars >= o.need; }
export const openIds = (save) => { const t = totals(save); return OUTFITS.filter((o) => isOpen(o, t)).map((o) => o.id); };
