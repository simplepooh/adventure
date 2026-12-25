// All numbers of the game. Units: pixels and frames at 60 Hz.
export const FRIENDS = ['gombi', 'tai', 'luna', 'pani', 'goldie'];
export const MAX_LV = 5;
export const C = {
  HEARTS: 5, HEARTS_EASY: 7, INV: 100, SPEED: 1.28, GAP: 15, HIT_R: 6,
  MAGNET: 34, BATON_CD: 270, BATON_POW: 2, BATON_INV: 26,
  LEAD_CD: 0.72, LEAD_DMG: 1.35, LEAD_AREA: 1.12,
  RUN: 300 * 60, MAX_EN: 150, MAX_GEM: 170, REROLLS: 2,
  CAGE_AT: [22, 65, 115, 170], CAGE_R: 32, CAGE_T: 95, ELITE_AT: [80, 160, 235],
  XP0: 5, XP1: 3.1, XP2: 0.16,
  DOL_AT: 34, DOL_R: 24, DOL_CD: 1500, DOL_CALM: 240, CALM: 0.42, // 돌도리: hides after 34 s, calms every robot for 4 s every 25 s
  LIT: 540, LAMP_EVERY: 1500,
  FLY: 46, FLY_V: 3.3, FLY_R: 56, PAD_EVERY: 560, CAR_V: 4.4, GATE_EVERY: 760, FUSE: 50, BLAST_R: 32,
  EASY_HP: 0.72, HP_GROW: 0.34, // enemy strength per minute
};
// base values per friend, index = level 1..5
export const SKILL = {
  gombi: { cd: [104, 98, 84, 78, 70], dmg: [4, 5.5, 7, 9, 11], r: [44, 49, 54, 59, 64] },
  tai: { cd: [82, 78, 74, 70, 62], dmg: [5, 7, 8, 10.5, 12], len: [92, 98, 104, 110, 118], n: [1, 1, 2, 2, 3] },
  luna: { cd: [92, 86, 78, 72, 64], dmg: [2.7, 3.6, 4.5, 5.6, 6.6], r: [33, 37, 41, 45, 49] },
  pani: { cd: [170, 160, 150, 135, 120], dmg: [3.6, 4.4, 5.2, 6.4, 7.4], n: [2, 2, 3, 3, 4], every: [24, 23, 21, 19, 17] },
  goldie: { cd: [80, 75, 70, 64, 56], dmg: [4, 5, 6.2, 7.6, 9], hop: [3, 4, 4, 5, 6], n: [1, 1, 2, 2, 3] },
};
export const PASSIVE = {
  kimbap: { max: 3 }, shoes: { max: 3 }, battery: { max: 4 }, notebook: { max: 4 },
  lens: { max: 3 }, magnet: { max: 3 }, cape: { max: 3 }, relay: { max: 3 },
};
export const CAPE_T = [0, 1500, 1080, 720];
export const ENEMY = {
  robot: { hp: 4.4, spd: 0.42, r: 7, h: 12, xp: 1 },
  mini: { hp: 2.8, spd: 0.74, r: 5, h: 8, xp: 1 },
  hop: { hp: 7, spd: 1.35, r: 7, h: 12, xp: 2 },
  drone: { hp: 5, spd: 1.35, r: 6, h: 10, xp: 1 },
  heavy: { hp: 34, spd: 0.34, r: 11, h: 20, xp: 5 },
  shooter: { hp: 8, spd: 0.42, r: 7, h: 13, xp: 3 },
  split: { hp: 10, spd: 0.44, r: 8, h: 14, xp: 2 },
  bomber: { hp: 9, spd: 0.62, r: 7, h: 13, xp: 3 }, // stops next to the player, blinks, bursts; its burst hurts robots too
  elite: { hp: 170, spd: 0.5, r: 14, h: 24, xp: 12 },
};
// spawn plan: from, to (seconds), kind, every (frames), n per spawn
export const MAPS = [
  {
    id: 'yard', hp: 1, bossHp: 6200, boss: 0, hazard: null,
    plan: [
      [0, 40, 'robot', 62, 2], [40, 110, 'robot', 52, 2], [50, 130, 'mini', 80, 2], [110, 200, 'robot', 50, 3], [105, 215, 'hop', 105, 2],
      [150, 240, 'mini', 60, 3], [170, 300, 'heavy', 250, 1], [200, 300, 'robot', 40, 3], [230, 300, 'split', 130, 2], [255, 300, 'mini', 50, 3],
    ],
    events: [[58, 'ring', 'robot', 14], [100, 'line', 'drone', 7], [140, 'ring', 'mini', 18], [190, 'line', 'drone', 10], [216, 'ring', 'robot', 22], [262, 'line', 'drone', 14], [280, 'ring', 'hop', 14]],
  },
  {
    id: 'snow', hp: 1.08, bossHp: 7200, boss: 1, hazard: 'icicle',
    plan: [
      [0, 50, 'robot', 64, 2], [38, 120, 'mini', 92, 2], [65, 150, 'shooter', 230, 1], [50, 170, 'robot', 54, 2], [100, 220, 'hop', 92, 2],
      [140, 230, 'split', 130, 2], [165, 300, 'shooter', 200, 2], [180, 300, 'heavy', 210, 1], [200, 300, 'mini', 46, 3], [225, 300, 'robot', 42, 3],
    ],
    events: [[56, 'ring', 'robot', 13], [92, 'line', 'drone', 9], [132, 'ring', 'hop', 12], [178, 'line', 'drone', 12], [212, 'ring', 'robot', 24], [250, 'line', 'drone', 14], [276, 'ring', 'mini', 26]],
  },
  {
    id: 'factory', hp: 1.16, bossHp: 9000, boss: 2, hazard: 'laser',
    plan: [
      [0, 45, 'robot', 62, 2], [30, 110, 'mini', 86, 2], [55, 140, 'split', 190, 1], [75, 170, 'hop', 112, 2], [110, 200, 'shooter', 210, 1], [45, 110, 'robot', 62, 2],
      [110, 170, 'robot', 54, 3], [170, 220, 'robot', 46, 3], [130, 300, 'heavy', 230, 1], [170, 300, 'split', 110, 2], [200, 300, 'shooter', 170, 2], [210, 300, 'mini', 42, 3], [240, 300, 'hop', 70, 2],
    ],
    events: [[56, 'line', 'drone', 7], [92, 'ring', 'mini', 14], [128, 'line', 'drone', 14], [165, 'ring', 'split', 10], [205, 'ring', 'robot', 26], [240, 'line', 'drone', 18], [270, 'ring', 'hop', 18]],
  },
  {
    id: 'glass', hp: 1.16, bossHp: 9200, boss: 3, hazard: 'water',
    plan: [
      [0, 45, 'robot', 72, 2], [34, 110, 'mini', 92, 2], [45, 170, 'robot', 56, 2], [60, 150, 'hop', 120, 2], [100, 210, 'split', 170, 2],
      [130, 240, 'mini', 56, 3], [160, 300, 'shooter', 210, 2], [170, 300, 'heavy', 240, 1], [200, 300, 'robot', 42, 3], [235, 300, 'hop', 80, 3],
    ],
    events: [[55, 'ring', 'robot', 10], [92, 'line', 'drone', 9], [128, 'ring', 'mini', 18], [168, 'line', 'drone', 12], [208, 'ring', 'hop', 16], [245, 'line', 'drone', 14], [274, 'ring', 'robot', 26]],
  },
  {
    id: 'night', hp: 1.16, bossHp: 9200, boss: 4, hazard: 'dark',
    plan: [
      [0, 50, 'robot', 66, 2], [35, 120, 'mini', 90, 2], [50, 170, 'robot', 58, 2], [75, 180, 'split', 190, 1], [105, 215, 'hop', 110, 2],
      [140, 240, 'mini', 62, 3], [165, 300, 'heavy', 230, 1], [180, 300, 'shooter', 230, 1], [205, 300, 'robot', 44, 3], [235, 300, 'split', 140, 2],
    ],
    events: [[58, 'ring', 'mini', 12], [96, 'line', 'drone', 8], [134, 'ring', 'robot', 18], [172, 'line', 'drone', 12], [212, 'ring', 'mini', 24], [250, 'ring', 'hop', 16], [276, 'line', 'drone', 16]],
  },
  {
    id: 'star', hp: 1.28, bossHp: 9600, boss: 5, hazard: 'meteor',
    plan: [
      [0, 45, 'robot', 56, 2], [25, 110, 'mini', 74, 2], [45, 170, 'robot', 50, 2], [60, 150, 'split', 170, 1], [80, 190, 'hop', 100, 2],
      [110, 220, 'shooter', 200, 1], [130, 300, 'heavy', 220, 1], [165, 300, 'split', 115, 2], [195, 300, 'mini', 44, 3], [210, 300, 'robot', 40, 3], [240, 300, 'shooter', 180, 2],
    ],
    events: [[50, 'line', 'drone', 8], [88, 'ring', 'robot', 18], [126, 'line', 'drone', 13], [164, 'ring', 'split', 9], [204, 'ring', 'mini', 26], [240, 'line', 'drone', 18], [270, 'ring', 'hop', 20]],
  },
  {
    id: 'beach', hp: 1.32, bossHp: 7800, boss: 6, hazard: 'tide',
    plan: [
      [0, 45, 'robot', 64, 2], [30, 110, 'mini', 84, 2], [45, 170, 'robot', 54, 2], [50, 150, 'bomber', 260, 1], [75, 180, 'hop', 112, 2], [110, 220, 'split', 160, 2],
      [150, 300, 'bomber', 190, 1], [160, 300, 'heavy', 240, 1], [190, 300, 'mini', 48, 3], [205, 300, 'robot', 38, 3], [235, 300, 'shooter', 210, 2],
    ],
    events: [[54, 'ring', 'robot', 12], [94, 'line', 'drone', 9], [130, 'ring', 'mini', 20], [170, 'line', 'drone', 13], [208, 'ring', 'robot', 24], [246, 'ring', 'hop', 15], [274, 'line', 'drone', 17]],
  },
  {
    id: 'park', hp: 1.26, bossHp: 9600, boss: 7, hazard: 'park',
    plan: [
      [0, 45, 'robot', 60, 2], [28, 110, 'mini', 80, 2], [45, 170, 'robot', 52, 2], [60, 160, 'hop', 104, 2], [80, 180, 'bomber', 230, 1], [115, 220, 'split', 150, 2],
      [140, 300, 'heavy', 235, 1], [175, 300, 'bomber', 170, 1], [185, 300, 'shooter', 215, 1], [195, 300, 'mini', 46, 3], [215, 300, 'robot', 41, 3], [245, 300, 'hop', 80, 2],
    ],
    events: [[52, 'line', 'drone', 8], [90, 'ring', 'robot', 18], [128, 'ring', 'hop', 12], [166, 'line', 'drone', 14], [206, 'ring', 'mini', 26], [242, 'line', 'drone', 17], [272, 'ring', 'split', 13]],
  },
  {
    id: 'space', hp: 1.36, bossHp: 10800, boss: 8, hazard: 'space',
    plan: [
      [0, 45, 'robot', 56, 2], [25, 110, 'mini', 74, 2], [45, 170, 'robot', 49, 2], [55, 150, 'split', 165, 1], [70, 180, 'bomber', 220, 1], [85, 200, 'hop', 98, 2],
      [105, 220, 'shooter', 200, 1], [130, 300, 'heavy', 215, 1], [165, 300, 'split', 118, 2], [185, 300, 'bomber', 160, 1], [195, 300, 'mini', 44, 3], [210, 300, 'robot', 39, 3], [240, 300, 'shooter', 185, 2],
    ],
    events: [[50, 'line', 'drone', 9], [86, 'ring', 'robot', 18], [124, 'line', 'drone', 14], [162, 'ring', 'split', 10], [202, 'ring', 'mini', 28], [238, 'line', 'drone', 19], [268, 'ring', 'hop', 20]],
  },
];
export const BOSS_SIZE = [[19, 30], [19, 30], [24, 38], [19, 34], [21, 32], [17, 42], [21, 34], [20, 40], [19, 38]]; // radius, height
