// Turkey Run — tuning constants. One place holds every number the game balances on,
// so difficulty, speed and scoring can be tuned without touching the game logic.
export const CONFIG = {
  width: 960,
  height: 540,
  groundY: 470,
  gravity: 2600,
  jumpVelocity: -880,
  doubleJumpVelocity: -760,
  turkeyX: 190,
  baseSpeed: 270,
  maxSpeed: 540,
  speedPerMetre: 0.22,
  escapeDistance: 1000,
  startLives: 3,
  startGap: 190,
  catchGap: 26,
  maxGap: 320,
  cornScore: 10,
  nearMissScore: 5,
  invulnerableTime: 1.4,
  spawnMinGap: 300,
  spawnMaxGap: 560,
};

// The run crosses three places on the way out of the farm. Each stage changes the
// palette, the backdrop props and how thick the danger comes.
export const STAGES = [
  { name: 'FARMYARD', from: 0, skyTop: '#f7b733', skyBottom: '#fceabb', ground: '#c98a4b', grass: '#7fae4c' },
  { name: 'BARN', from: 300, skyTop: '#e8893a', skyBottom: '#f6d08a', ground: '#a86a35', grass: '#8a9a3f' },
  { name: 'KITCHEN', from: 700, skyTop: '#8a4b2d', skyBottom: '#d98a4b', ground: '#7a4a30', grass: '#b0713a' },
];

export function stageFor(distance) {
  let stage = STAGES[0];
  for (const s of STAGES) if (distance >= s.from) stage = s;
  return stage;
}
