// Every picture and sound the game uses. To swap one, replace assets/<id>.png (or .mp3 / .wav for sounds).
// w x h is the space one frame takes up in the game. Files can be any multiple of it (32x32, 64x64, ...).
// Animations are one row of frames side by side. The game counts the frames from the picture's width.
const HERO = [
  ['idle', 2, 'Standing still, breathing. Loops.'], ['run', 4, 'Run cycle. Loops.'], ['jump', 2, 'Frame 1 going up, last frame coming down.'], ['dodge', 4, 'The dodge roll. Plays once.'],
  ['windup', 2, 'Arm pulled back, about to throw. This is the warning players react to, so make it obvious.'], ['throw', 2, 'Arm coming through and follow-through. Plays once.'], ['catch', 1, 'Both hands out in front. Has to read clearly, it is a tiny window.'],
  ['hurt', 1, 'Taking a hit.'], ['win', 2, 'Celebrating. Loops.'], ['out', 3, 'Falling over. Stops on the last frame.']];
const BALLPICS = [['rubber', 'The starter ball everyone owns'], ...[...Balls.BASE, ...Balls.DRAWN].map(b => [b.id, b.name + '. ' + b.blurb])];
const ASSETS = [
  ...HERO.map(([n, f, d]) => ({ id: 'hero_' + n, group: 'Your player', w: 32, h: 32, frames: f, what: d })),
  ...BALLPICS.map(([n, d]) => ({ id: 'ball_' + n, group: 'Balls', w: 24, h: 24, frames: 1, what: d })),
  ...Object.entries({ cap: 'Ball cap', beanie: 'Beanie', party: 'Party hat', cowboy: 'Cowboy hat', chef: 'Chef hat', top: 'Top hat', viking: 'Viking helmet', propeller: 'Propeller hat', halo: 'Halo', crown: 'Crown' }).map(([n, d]) => ({ id: 'hat_' + n, group: 'Hats', w: 24, h: 24, frames: 1, what: d + '. Faces right. The bottom edge of the frame sits right above the eyes.' })),
  { id: 'court_wall', group: 'Gym', w: 480, h: 420, frames: 1, what: 'Everything behind the players. Phones held sideways only see the bottom 170 rows and the middle 320 columns are always on screen.' },
  { id: 'court_floor', group: 'Gym', w: 480, h: 120, frames: 1, what: 'The floor. The center line is at the middle. Usually only the top 65 rows show.' },
  { id: 'fx_hit', group: 'Effects', w: 32, h: 32, frames: 4, what: 'Burst when someone gets hit.' }, { id: 'fx_puff', group: 'Effects', w: 32, h: 32, frames: 4, what: 'Dust for dodges, landings and bounces.' },
  { id: 'fx_boom', group: 'Effects', w: 64, h: 64, frames: 4, what: 'Cherry Bomb and Hot Potato explosion.' }, { id: 'fx_ice', group: 'Effects', w: 72, h: 10, frames: 1, what: 'Ice patch lying on the floor.' },
  { id: 'fx_chick', group: 'Effects', w: 24, h: 24, frames: 2, what: 'The angry chick that runs out of the Bad Egg. Faces right, feet on the bottom. Loops.' },
  { id: 'ui_heart', group: 'Buttons and hearts', w: 16, h: 16, frames: 1, what: 'Full heart.' }, { id: 'ui_heart_empty', group: 'Buttons and hearts', w: 16, h: 16, frames: 1, what: 'Lost heart.' },
  { id: 'ui_coin', group: 'Buttons and hearts', w: 16, h: 16, frames: 1, what: 'Coin.' },
  ...['throw', 'catch', 'jump', 'dodge'].map(n => ({ id: 'ui_' + n, group: 'Buttons and hearts', w: 24, h: 24, frames: 1, what: `Icon on the ${n} button.` })),
  { id: 'ui_logo', group: 'Optional extras', w: 240, h: 96, frames: 1, opt: true, what: 'Daily Dodge logo. Plain lettering is used until this exists.' },
  ...HERO.map(([n, f]) => ({ id: 'rival_' + n, group: 'Optional extras', w: 32, h: 32, frames: f, opt: true, what: `Only if you want the rival to have a different ${n} drawing. Otherwise it is your player with the reds turned blue.` })),
];
const SOUNDS = [['throw', 'Ball leaving the hand'], ['hit', 'Someone gets hit'], ['catch', 'Clean catch'], ['bounce', 'Ball off the floor or wall'], ['jump', 'Jump'], ['dodge', 'Dodge roll'], ['windup', 'Rival about to throw'], ['boom', 'Cherry Bomb'], ['win', 'You beat the rival'], ['lose', 'You got knocked out'], ['unlock', 'New ball for the locker'], ['music', 'Music for the fight. Loops.']]
  .map(([n, d]) => ({ id: 'snd_' + n, group: 'Sounds', sound: true, opt: true, what: d }));
// Files marked opt are only loaded once their id is listed here (so the game doesn't go looking for files that don't exist).
const SHIPPED = {}; // e.g. { ui_logo: 'png', snd_hit: 'wav' }
// The rival is your player with these exact colors swapped, so use these four for the clothes.
const SWAP = [['#e23b2e', '#2f6fe0'], ['#a32126', '#1f3f9c'], ['#ff7a5c', '#7fb4ff'], ['#c4343c', '#2857b8']];
// The shop. Prices are in coins from endless runs.
const HATS = [['cap', 40], ['beanie', 60], ['party', 80], ['cowboy', 120], ['chef', 150], ['propeller', 200], ['top', 250], ['viking', 300], ['halo', 450], ['crown', 750]].map(([id, cost]) => ({ id, cost, name: ASSETS.find(a => a.id === 'hat_' + id).what.split('.')[0] }));
// tones replace the four player reds above, in the same order: main, dark, light, trim.
const COLORS = [{ id: 'red', name: 'Red', cost: 0, tones: SWAP.map(s => s[0]) }, { id: 'blue', name: 'Blue', cost: 30, tones: SWAP.map(s => s[1]) }, { id: 'green', name: 'Forest green', cost: 50, tones: ['#2c7a3f', '#174a27', '#62b06a', '#226434'] }, { id: 'orange', name: 'Orange', cost: 50, tones: ['#f0862a', '#ad5312', '#ffbd72', '#cf6d1c'] },
  { id: 'pink', name: 'Pink', cost: 80, tones: ['#ee6fb0', '#a83a78', '#ffb3da', '#cc5593'] }, { id: 'purple', name: 'Purple', cost: 80, tones: ['#8350c4', '#4f2a85', '#b894ec', '#6a3da6'] }, { id: 'black', name: 'Black', cost: 150, tones: ['#3b3647', '#211c2b', '#6f6880', '#2d2838'] }, { id: 'white', name: 'White', cost: 150, tones: ['#eceaf2', '#a9a6bb', '#ffffff', '#cbc8d8'] }, { id: 'gold', name: 'Gold', cost: 500, tones: ['#f2b81f', '#a8720c', '#ffe57a', '#cf9516'] }];
// Where a hat goes in every frame of the player art: middle of its bottom edge (x, y) and tilt in degrees. Update it when the player art changes.
const HEADS = {"idle": [[16, 15, 0], [16, 16, 0]], "run": [[18, 14, 7], [18, 13, 7], [18, 14, 7], [18, 13, 7]], "jump": [[16, 11, 0], [16, 12, 0]], "dodge": [[16, 21, 0], [19, 24, 90], [16, 27, 180], [13, 24, 270]], "windup": [[14, 15, -10], [13, 15, -13]], "throw": [[17, 15, 13], [19, 16, 16]], "catch": [[14, 16, 3]], "hurt": [[12, 15, -16]], "win": [[16, 15, 0], [16, 12, 0]], "out": [[11, 15, -22], [10, 18, -90], [10, 22, -90]]};
