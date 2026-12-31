// Numbers and tables of the game.
export const W = 28, TOP = 16, GR = 6, ROWS = TOP + 112, FLOOR = 14; // columns, first row of layer 1, grass row, all rows, floor row of the village
export const ORE = [null, { id: 'cu', n: '구리', v: 5 }, { id: 'am', n: '호박', v: 12 }, { id: 'ag', n: '은', v: 26 }, { id: 'et', n: '자수정', v: 55 }, { id: 'st', n: '별조각', v: 0 }, { id: 'go', n: '금', v: 95 }, { id: 'ru', n: '루비', v: 160 }, { id: 'sa', n: '사파이어', v: 260 }, { id: 'ra', n: '무지개석', v: 450 }];
// layers: rows, boss row, metres above the layer, themes, robots
export const LAY = [null, { rows: 112, by: 96, dz: 0, th: 0, bots: ['wcan', 'barrow', 'mole'], n: '뿌리 흙굴', z: [25, 51, 75] }, { rows: 128, by: 112, dz: 110, th: 4, bots: ['brush', 'pup', 'hglass'], n: '화석 골짜기', z: [29, 58, 85] }, { rows: 140, by: 124, dz: 238, th: 8, bots: ['moth', 'hedge', 'mirr'], n: '수정 동굴', z: [29, 61, 94] }];
export const ZONE = [null, ['굵은 뿌리 아래', '버섯이 자는 곳', '차가운 돌 틈', '코골이가 울리는 곳'], ['노을빛 모래 언덕', '갈비뼈 회랑', '바람이 멈춘 사막', '대왕의 발자국'], ['수정 싹이 트는 곳', '빛이 꺾이는 골목', '별이 쏟아진 방', '음악이 새어 나오는 곳']];
export const HP = [0, 2, 5, 13, 1e9, 4, 10, 11, 1, 1e9, .6, 8, 1e9, 11, 1e9]; // soft hard stone bedrock root brick boulder prop liftfloor sand crystal gate bone weakwall
export const STAR = 8;
export const UP = {
  pow: { n: '곡괭이 힘', d: '땅을 더 빨리 팝니다', icon: 'icon_pick', cost: [40, 120, 300, 650, 1300, 2600, 5200, 9500], v: [1, 1.6, 2.4, 3.4, 4.8, 6.5, 9, 12.5, 17] },
  bag: { n: '가방', d: '광석을 더 많이 담습니다', icon: 'ico_cu', cost: [30, 90, 220, 480, 950, 2200, 4800], v: [12, 18, 26, 36, 48, 64, 82, 104] },
  heart: { n: '하트', d: '한 번 더 버틸 수 있습니다', icon: 'ico_heart', cost: [60, 180, 450, 900, 2400, 6000], v: [3, 4, 5, 6, 7, 8, 9] },
  lamp: { n: '등불', d: '더 멀리까지 환하게 비춥니다', icon: 'lamp1', cost: [40, 130, 320, 700, 1900, 4400], v: [205, 240, 280, 325, 380, 430, 480] },
};
export const TOOLS = { pick: { n: '별 곡괭이', d: '세 번째 두드리기가 크게 터집니다.', icon: 'icon_pick' }, drill: { n: '빙글 드릴', d: '누르고 있을수록 빨라집니다. 오래 쓰면 뜨거워져 잠깐 쉽니다.', icon: 'icon_drill', cost: 240, at: '33 m' }, mallet: { n: '고무망치', d: '느리지만 아홉 칸을 한꺼번에 울립니다. 자는 로봇도 넓게 깨웁니다.', icon: 'icon_mallet', cost: 1400, at: '165 m' }, shovel: { n: '부메랑 삽', d: '앞으로 세 칸까지 날아가 파고 돌아옵니다.', icon: 'icon_shovel', cost: 5200, at: '295 m' } };
export const GEAR = { hook: { n: '갈고리 줄', icon: 'hook', d: '천장과 고리에 매달립니다' }, bomb: { n: '폭죽 폭탄', icon: 'icon_bomb', d: '금 간 벽을 부수고, 터질 때 몸을 높이 띄웁니다' }, lamp: { n: '반사 등불', icon: 'lantern', d: '빛줄기를 쏩니다. 거울에 꺾이고 별 자물쇠를 엽니다' } };
export const COGS = {
  greedy: { n: '욕심쟁이', d: '가방이 넘치면 광석값이 1.5배가 됩니다.', c: 'gold' }, echo: { n: '메아리', d: '바위가 한 번 더 튀어 떨어집니다.', c: 'blu' }, dream: { n: '몽유병', d: '잠꼬대 폭풍이 20초 길어집니다.', c: 'vio' }, sock: { n: '두꺼운 양말', d: '땅을 팔 때 나는 소음이 절반이 됩니다.', c: 'teal' },
  magnet: { n: '자석 주머니', d: '멀리 있는 광석도 끌려옵니다.', c: 'red' }, friend: { n: '단짝', d: '친구 기술을 더 자주 쓸 수 있습니다.', c: 'gold' }, spring: { n: '용수철 신발', d: '더 높이 뜁니다.', c: 'teal' }, hard: { n: '돌머리', d: '바위에 맞아도 다치지 않습니다.', c: 'red' },
  sand: { n: '모래 신발', d: '모래를 캘 때마다 별전이 나옵니다.', c: 'gold' }, boom: { n: '큰 폭죽', d: '폭탄이 더 넓게 터집니다.', c: 'red' }, fuse: { n: '빠른 심지', d: '폭탄과 등불이 두 배 빨리 돌아옵니다.', c: 'teal' }, moon: { n: '달빛', d: '잠꼬대 폭풍 동안 파는 힘이 1.6배가 됩니다.', c: 'vio' }, snack: { n: '하트 간식', d: '로봇을 깨우면 하트가 두 배 자주 나옵니다.', c: 'red' },
  prism: { n: '프리즘', d: '등불 빛이 두 배 멀리 나가고 더 셉니다.', c: 'blu' }, glow: { n: '야광', d: '등불이 더 넓게 비추고 꺼지지 않습니다.', c: 'gold' }, feather: { n: '깃털', d: '뛰기를 누르고 있으면 천천히 떨어집니다.', c: 'teal' }, lucky: { n: '네 잎 톱니', d: '광석이 하나 더 나올 때가 많아집니다.', c: 'blu' }, guard: { n: '유리 방패', d: '내려갈 때마다 처음 한 번은 다치지 않습니다.', c: 'vio' },
};
export const WHO = {
  gombi: { n: '곰비', c: '#e07a3a', skill: '쿵 내려찍기', sd: '큰 바위를 깨고 둘레의 로봇을 깨웁니다', trait: '느리지만 넓게 팝니다. 가방이 6칸 큽니다.' }, tai: { n: '타이', c: '#ff9a2e', skill: '돌진 파기', sd: '앞으로 여섯 칸을 뚫고 달립니다', trait: '빠르게 파고 벽을 잘 탑니다.' },
  luna: { n: '루나', c: '#c79bff', skill: '얼음 숨', sd: '로봇과 떨어지는 바위를 얼리고 소음을 줄입니다', trait: '소음이 적고 천천히 떨어집니다.' }, pani: { n: '파니', c: '#8fbf4d', skill: '뚝딱 설치', sd: '발판을 세웁니다. 공중에서는 발밑에 놓습니다', trait: '같은 방향으로 팔수록 빨라집니다.' }, goldie: { n: '골디', c: '#2fc3b4', skill: '공 던지기', sd: '벽에 튕기는 공으로 부수고 주워 옵니다', trait: '가까운 보물 냄새를 맡습니다.' },
};
export const ORDER = ['gombi', 'tai', 'luna', 'pani', 'goldie'];
export const JOINT = { 'gombi+tai': ['유성 돌진', '비스듬히 땅을 가릅니다'], 'gombi+luna': ['얼음 망치', '둘레를 얼려 한꺼번에 깨뜨립니다'], 'gombi+pani': ['초대형 말뚝', '아래로 열다섯 칸을 뚫습니다'], 'gombi+goldie': ['바위 볼링', '큰 바위를 굴립니다'], 'tai+luna': ['눈보라 가르기', '양옆을 두 줄로 가릅니다'], 'tai+pani': ['광차 출동', '광차로 달리며 광석을 담습니다'], 'tai+goldie': ['공 몰고 달리기', '커지는 공으로 길을 냅니다'], 'luna+pani': ['무지개 얼음 다리', '위로 오르는 길을 냅니다'], 'luna+goldie': ['눈덩이 대소동', '커지는 눈덩이가 굴러 내려갑니다'], 'pani+goldie': ['보물 탐지기', '화면의 보물이 보이고 광석값이 오릅니다'] };
export const jkey = (a, b) => (ORDER.indexOf(a) < ORDER.indexOf(b) ? a + '+' + b : b + '+' + a);
export const BOT = { wcan: { n: '물뿌리개봇', hp: 3, dream: '꽃밭에 물을 주는 꿈', coin: 12 }, barrow: { n: '외바퀴 손수레', hp: 4, dream: '짐을 싣고 달리는 꿈', coin: 18 }, mole: { n: '두더지 헬멧', hp: 2, dream: '끝없이 굴을 파는 꿈', coin: 15 }, boss: { n: '드르렁', hp: 100, dream: '세상에서 가장 깊은 구멍을 파는 꿈', coin: 400 },
  brush: { n: '붓질 탐사봇', hp: 14, dream: '화석을 반짝반짝 닦는 꿈', coin: 34 }, pup: { n: '뼈다귀 강아지', hp: 9, dream: '뼈다귀를 숨기는 꿈', coin: 40 }, hglass: { n: '모래시계병', hp: 15, dream: '교대 시간을 기다리는 꿈', coin: 38 }, king: { n: '뼈다귀 대왕', hp: 100, dream: '자신이 공룡이라고 믿는 꿈', coin: 1600 },
  moth: { n: '등불 나방', hp: 14, dream: '가장 밝은 빛을 찾는 꿈', coin: 62 }, hedge: { n: '수정 고슴도치', hp: 30, dream: '가시를 반듯하게 세우는 꿈', coin: 74 }, mirr: { n: '거울 신사', hp: 26, dream: '손님과 똑같이 춤추는 꿈', coin: 80 }, doll: { n: '오르골 아가씨', hp: 100, dream: '관객 없는 무대에서 춤추는 꿈', coin: 4000 } };
export const BIG = ['boss', 'king', 'doll'];
export const RELIC = [['멈춘 회중시계', '바늘이 봄을 가리킨 채 멈춰 있습니다.'], ['바둑무늬 이불', '한 땀 한 땀 손으로 꿰맸습니다. 누가 만들었을까요?'], ['별무늬 찻잔', '아직 온기가 조금 남아 있습니다. 천 년 된 찻잔인데요.'], ['눈 오는 날의 사진', '로봇들이 눈보라를 피해 땅속으로 내려가고 있습니다.'],
  ['천 년 달력', '하루도 빠짐없이 표시했습니다. 마지막 표시는 어제입니다.'], ['발자국 석고', '아주 작은 로봇의 발자국입니다. 아직 덜 말랐습니다.'], ['손때 묻은 모종삽', '손잡이가 닳았습니다. 누군가 길을 계속 고쳐 왔나 봅니다.'], ['보랏빛 털실', '바둑무늬 이불과 같은 실입니다.'], ['작은 등불', '손바닥만 한 등불입니다. 아직 따뜻합니다.'], ['뜨개바늘 한 쌍', '끝이 동그랗게 닳았습니다. 이불을 몇 장이나 떴을까요?'], ['오르골 악보', '「모두 깨어나면 들려줄 노래」라고 적혀 있습니다.'], ['눈을 담은 병', '「아직 추워요. 조금만 더 주무세요.」 작은 쪽지가 붙어 있습니다.']];
export const FOSSIL = ['머리뼈', '갈비뼈', '다리뼈', '꼬리뼈', '앞발', '소라 껍데기', '목긴이 머리뼈', '긴 목뼈', '큰 갈비뼈', '앞다리 기둥', '뒷다리 기둥', '굵은 꼬리뼈', '날개용 머리뼈', '작은 가슴뼈', '오른 날개', '왼 날개', '갈고리 발', '화살 꼬리'];
export const SKEL = [['낮잠용', '앞발이 짧아 이불을 못 덮고 잤답니다.', 600], ['목긴용', '목이 길어 맨 위층 소식을 가장 먼저 들었답니다.', 2200], ['등불날개용', '날개가 얇아 뒤에서 빛을 비추면 무지개가 보였답니다.', 5000]];
export const BLESS = { pow: ['힘이 불끈', '파는 힘이 25% 세집니다', 'icon_pick'], heart: ['하트 하나', '하트를 하나 채웁니다. 가득 차 있으면 최대가 늘어납니다', 'ico_heart'], quiet: ['살금살금', '소음이 25% 줄어듭니다', 'z'], fast: ['바람 신발', '더 빨리 달리고 탑니다', 'icon_drill'], star: ['별 주머니', '별조각을 곧바로 네 개 얻습니다', 'ico_st'], luck: ['반짝 눈', '광석이 더 자주 나옵니다', 'ico_et'], cool: ['단짝 호흡', '친구 기술이 더 빨리 돌아옵니다', 'ico_am'] };
// story rooms of layer 1. . open  , open to the far cave  o rock  s stone  b brick  h hard  d soft  r root  B bedrock, letters are things
export const ROOMS = [
  { d: 4, x: 8, m: ['           ', '  ........ ', ' .......... ', ' .....W.... ', ' dddddddddd '], v: 'first' },
  { d: 11, x: 3, m: [' bbbbbbbbb ', ' b.......b ', ' b.T..z..b ', ' b......C. ', ' bbbbbbbbb '] },
  { d: 17, x: 7, m: ['    ,,,,,,,    ', '  ,,,,,,,,,,,  ', ' ,,,,,,,,,,,,, ', ',,,,,,,,,,,,G, ', ',,,,,,,,,,,ddd ', ',,,,,,,,,,,,,, ', ' ,q,,W,,,p,W,, ', ' ddddddddddddd '] },
  { d: 27, x: 9, m: [' bbbbbbbbb ', '...........', '...........', '..n.L...f..', 'bbbbbbbbbbb'], lift: 1 },
  { d: 33, x: 2, m: ['  .......  ', ' ...ooo... ', ' ...ddd... ', ' ......... ', ' ..sssss.. ', ' ..sP..s.. ', ' bbbbbbbbb '] },
  { d: 39, x: 13, m: ['bbbbbbbbbbbb ', 'b.......bbbb ', 'b.......sG.b ', 'b.U.....sC.b ', 'bbbbbbbbbbbb '] },
  { d: 45, x: 4, m: ['   ,,,,,,,,   ', '  ,,,,,,,,,,  ', ' ,,,,A,,,A,,, ', ' ,,,,,,,,,,,, ', ' ,,,,,,,,,,,, ', ' ,n,,,K,,,,p, ', ' bbbbbbbbbbbb '] },
  { d: 53, x: 10, m: [' bbbbbbbbb ', '...........', '...........', '..f..L..n..', 'bbbbbbbbbbb'], lift: 2 },
  { d: 59, x: 3, m: ['  ,,,A,,,,  ', ' ,G,,,,,,,, ', ' ddd,,,,,,, ', ' ,,,,,,,A,, ', ' ,,,,,,,,,, ', ' ,A,,,,,,F, ', ' ,,,,,,dddd ', ' ,,,,,,,,,, ', ' ,q,M,,,U,, ', ' dddddddddd '] },
  { d: 70, x: 14, m: [' bbbbbbbbbb ', ' b........b ', ' b..T.....b ', ' ..z.zR.z.b ', ' bbbbbbbbbb '] },
  { d: 77, x: 8, m: [' bbbbbbbbb ', '...........', '...........', '..n.L...f..', 'bbbbbbbbbbb'], lift: 3 },
  { d: 83, x: 2, m: ['bbbbbbbbbbb ', 'b..........  ', 'b.ooo....W.  ', 'b.dddd..bbb  ', 'b.G...U....  ', 'bbbbbbbbbbb '] },
  { d: 83, x: 16, m: ['  .......  ', ' ..M...... ', ' .......D. ', ' ..H....C. ', ' sssssssss '] },
];
// layer 2: S sand  x weak wall (bomb)  g gate  X bone  E scales  K gear  1 2 3 robots of the layer
export const ROOMS2 = [
  { d: 5, x: 7, m: ['  .........  ', ' ...SSS..... ', ' ..SSSSS..2. ', ' ddddddddddd '], v: 'first' },
  { d: 12, x: 3, cog: 'sand', m: ['BBBBBBBBBBBBB', 'BSSSSSB.....B', 'BSSSSSB.....B', 'BBBBddB.....B', '......B.....B', '......g.....B', '..n.E.g.G.C.B', 'BBBBBBBBBBBBB'] },
  { d: 22, x: 11, m: ['    ,,,,,,,    ', '  ,,,,,,,,,,,  ', ' ,,,,,,,,,,,,, ', ' ,,,,,,,,,SSS, ', ' ,,,,,,,,SSSSS ', ' ,k,,1,,,,3,,, ', ' XddddddddddXX '] },
  { d: 31, x: 9, m: [' bbbbbbbbb ', '...........', '...........', '..n.L...f..', 'bbbbbbbbbbb'], lift: 1 },
  { d: 38, x: 2, cog: 'boom', m: ['bbbbbbbbbbbbbbBBBBBB', ' ,,,,,,,,,,,,,B....B', ' ,,,,,,,,,,,,,B....B', ' ,,,,,,,,,,,,,x....B', ' ,p,,,K,,,,q,,x.C.GB', ' bbbbbbbbbbbbbBBBBBB'] },
  { d: 47, x: 12, rel: 5, m: [' XXXXXXXXXXX ', ' X...ooo...X ', ' ....ddd.... ', ' ..1.....3.. ', ' ..R........ ', ' ddddddddddd '] },
  { d: 53, x: 2, tool: 'mallet', m: ['BBBBBBBBBB', 'BSSSSSSSSB', 'BSSSSSSSSB', '.SSSS.SSSB', '.SSSSPSSSB', 'BBBBBBBBBB'] },
  { d: 60, x: 10, m: [' bbbbbbbbb ', '...........', '...........', '..f..L..n..', 'bbbbbbbbbbb'], lift: 2 },
  { d: 67, x: 2, rel: 4, m: [' bbbbbbbbbbb ', ' b.........b ', ' b...T.....b ', ' ..z...z.R.b ', ' bbbbbbbbbbb '], tale: 'cal' },
  { d: 74, x: 8, m: ['     ,,,,,,,     ', '   ,,,,,A,,,,,   ', ' ,,,,,,,,,,,,,,, ', ' ,H,,,,,,,,,,,D, ', ' XXX,,,,,,,,,XXX ', ' ,,,,,A,,,A,,,,, ', ' ,,,,,,,,,,,,,,, ', ' ,,SS,,,,,,,,,,, ', ' ,SSSS,k,,1,,2,, ', ' ddddddddddddddd '] },
  { d: 87, x: 8, m: [' bbbbbbbbb ', '...........', '...........', '..n.L...f..', 'bbbbbbbbbbb'], lift: 3 },
  { d: 94, x: 2, cog: 'moon', rel: 6, m: ['BBBBBBBBBBBB', 'BSSSSBxxBBBB', 'BSSSSB.....B', 'BddddB.....B', 'x....B.C.G.B', 'x..R.Bxx...B', 'BBBBBBBBBBBB'] },
  { d: 94, x: 16, cog: 'fuse', m: [' bbbbbbbbb ', ' b.......b ', ' b.......b ', ' .2..2..2G ', ' bbbbbbbbb '] },
];
// layer 3: Y crystal  J light  O star lock  / \ mirrors  i icicle  Q memory
export const ROOMS3 = [
  { d: 5, x: 7, m: ['  Y.......Y  ', ' ........... ', ' .p...1...n. ', ' ddddddddddd '], v: 'first' },
  { d: 12, x: 3, cog: 'prism', m: ['BBBBBBBBBBBBBBBBB', 'J....ddd...OBBBBB', '.....ddd....g...B', '.....ddd....g.G.B', 'BBBBBBBBBBBBBBBBB'] },
  { d: 20, x: 9, m: ['   i,,,i,,i,   ', '  ,,,,,,,,,,,  ', ' ,,,,,,,,,,,,, ', ',,,,,,,,,,,,,, ', ',,,,,,,,,,,Y,, ', ',,,,,,,,,,YYY, ', ' ,q,,2,,,p,,1, ', ' ddddddddddddd '] },
  { d: 31, x: 9, m: [' bbbbbbbbb ', '...........', '...........', '..n.L...n..', 'bbbbbbbbbbb'], lift: 1 },
  { d: 38, x: 2, cog: 'glow', m: ['bbbbbbbbbbbbbbBBBBBB', ' ,,,,,,,,,,,,,B....B', ' ,,,,,,,,,,,,,g....B', ' ,,,,,,,,,,,,,g....B', ' ,p,,,K,,,,q,,O.C.GB', ' bbbbbbbbbbbbbBBBBBB'] },
  { d: 47, x: 11, rel: 8, m: [' bbbbbbbbbbbbb ', ' b...........b ', ' b...........b ', ' ............. ', ' .n..Q....R.p. ', ' bbbbbbbbbbbbb '] },
  { d: 54, x: 5, tool: 'shovel', m: ['BBBBBBBBBBBBBBBB', '......\\.....OBBB', '.......bb...g..B', 'J.....\\.....g.PB', 'BBBBBBBBBBBBBBBB'] },
  { d: 62, x: 10, m: [' bbbbbbbbb ', '...........', '...........', '..n..L..n..', 'bbbbbbbbbbb'], lift: 2 },
  { d: 69, x: 3, cog: 'feather', m: ['BBBBBBBBBBBBBBBBBB', '.i..i..i..i..i...B', '.................B', '.................B', '....3.......3.G.CB', 'BBBBBBBBBBBBBBBBBB'] },
  { d: 77, x: 7, rel: 9, m: ['     ,,,,,,,,     ', '   ,i,,,,,,i,,,   ', ' ,,,,,,A,,,,A,,,, ', ' ,H,,,,,,,,,,,,D, ', ' YYY,,,,,,,,,,YYY ', ' ,,,,,A,,,,A,,,,, ', ' ,,,,,,,,,,,,,,,, ', ' ,,,,,,,,,,,,,,,, ', ' ,q,2,,,,R,,,3,p, ', ' dddddddddddddddd '] },
  { d: 95, x: 8, m: [' bbbbbbbbb ', '...........', '...........', '..n.L...n..', 'bbbbbbbbbbb'], lift: 3 },
  { d: 102, x: 2, cog: 'guard', rel: 10, m: ['BBBBBBBBBBBBBBB', 'O...../.......B', '..............B', '.....ddd.......', '.....ddd.......', 'J.....\\........', 'BBBBBBBBBgBBBBB', 'B.C...G..g..R.B', 'BBBBBBBBBBBBBBB'] },
  { d: 103, x: 19, m: [' bbbbb ', ' b...b ', ' .z.z. ', ' bbbbb '], beds: 1 },
];
export const QUEST = [
  { id: 'q1', who: 'wcan', n: '물뿌리개봇의 부탁', t: '호박 다섯 개를 보고 싶어요. 꽃 색깔이랑 똑같거든요!', need: 5, k: 'am', coin: 90 }, { id: 'q2', who: 'barrow', n: '손수레의 부탁', t: '바위 여섯 개를 굴러떨어지게 해 줘. 그 소리가 시원하거든!', need: 6, k: 'rock', coin: 140 }, { id: 'q3', who: 'mole', n: '두더지 헬멧의 부탁', t: '친구들을 한 번에 두 명 이상 깨워 줄래? 다 같이 일어나면 신나잖아.', need: 2, k: 'combo', coin: 200 },
  { id: 'q4', who: 'brush', n: '탐사봇의 부탁', t: '큰 화석을 세 개만 더 찾아 줄래? 붓은 내가 잔뜩 준비해 뒀어.', need: 3, k: 'fossil', coin: 700 }, { id: 'q5', who: 'pup', n: '강아지의 부탁', t: '멍! 금 여덟 개! 뼈다귀보다 반짝여서 좋아!', need: 8, k: 'go', coin: 800 }, { id: 'q6', who: 'hglass', n: '모래시계병의 부탁', t: '모래를 부어서 친구를 셋 깨워 주십시오. 간지러워야 잘 일어납니다.', need: 3, k: 'sandwake', coin: 900 },
  { id: 'q7', who: 'moth', n: '나방의 부탁', t: '등불 빛으로 친구를 다섯 깨워 줘! 눈부시게!', need: 5, k: 'lightwake', coin: 1800 }, { id: 'q8', who: 'hedge', n: '고슴도치의 부탁', t: '사파이어 여섯 개… 가시 끝에 달고 싶어.', need: 6, k: 'sa', coin: 2200 }, { id: 'q9', who: 'mirr', n: '거울 신사의 부탁', t: '친구를 한 번에 세 명 깨워 주시겠습니까? 박수는 많을수록 좋지요.', need: 3, k: 'combo', coin: 2600 },
];
