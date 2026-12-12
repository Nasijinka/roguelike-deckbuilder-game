// enemies.js — the drowned things that nest in the tower's flooded floors.
// Each foe has a move pattern; combat.js asks `chooseMove` for its next intent
// so the pill above its head always tells the truth about what comes next.
// Move kinds: attack (dmg, hits), defend (block), buff (might), debuff
// (dim / exposed / waterlogged on Wren), drain (heals itself), summon.

export const ENEMIES = {
  eel: {
    name: 'Silt Eel', hp: [30, 36], art: 'eel', scale: 1,
    flavor: 'It nests in the organ pipes and bites at lamplight.',
    moves: [
      { kind: 'attack', dmg: 7, label: 'Snap' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Coil Strike' },
      { kind: 'defend', block: 8, label: 'Coil Up' },
    ],
  },
  chorister: {
    name: 'Drowned Chorister', hp: [31, 37], art: 'chorister', scale: 1,
    flavor: 'Still singing the service, a century under water.',
    moves: [
      { kind: 'buff', might: 2, label: 'Hymn of Rust' },
      { kind: 'attack', dmg: 8, label: 'Shriek' },
      { kind: 'debuff', dim: 1, label: 'Dirge' },
      { kind: 'attack', dmg: 10, label: 'Crescendo' },
    ],
  },
  crab: {
    name: 'Rust Crab', hp: [38, 45], art: 'crab', scale: 1.05,
    flavor: 'Its shell is a fallen bell. It rings when it walks.',
    moves: [
      { kind: 'defend', block: 10, label: 'Shell Up' },
      { kind: 'attack', dmg: 11, label: 'Bell Claw' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Twin Pinch' },
    ],
  },
  leech: {
    name: 'Cistern Leech', hp: [28, 34], art: 'leech', scale: 0.95,
    flavor: 'It drinks warmth first, then everything else.',
    moves: [
      { kind: 'drain', dmg: 6, label: 'Latch On' },
      { kind: 'attack', dmg: 9, label: 'Lunge' },
      { kind: 'debuff', waterlogged: 1, label: 'Soak' },
    ],
  },
  wraith: {
    name: 'Bell Wraith', hp: [34, 41], art: 'wraith', scale: 1.05,
    flavor: 'The ringer who stayed at his post as the water rose.',
    moves: [
      { kind: 'debuff', exposed: 1, label: 'Funeral Toll' },
      { kind: 'attack', dmg: 12, label: 'Clapper Blow' },
      { kind: 'attack', dmg: 7, hits: 2, label: 'Double Toll' },
    ],
  },
  acolyte: {
    name: 'Flood Acolyte', hp: [33, 40], art: 'acolyte', scale: 1,
    flavor: 'It tends the tide the way Wren tends the flame.',
    moves: [
      { kind: 'debuff', waterlogged: 2, label: 'Baptism' },
      { kind: 'attack', dmg: 9, label: 'Tide Slap' },
      { kind: 'buff', might: 3, label: 'Deep Prayer' },
    ],
  },
  cantor: {
    name: 'The Sunken Cantor', hp: [86, 94], art: 'cantor', scale: 1.35, elite: true,
    flavor: 'His choir drowned. He conducts the silence anyway.',
    moves: [
      { kind: 'summon', summon: 'chorister', label: 'Call the Choir' },
      { kind: 'attack', dmg: 14, label: 'Fortissimo' },
      { kind: 'debuff', dim: 1, exposed: 1, label: 'Requiem' },
      { kind: 'attack', dmg: 8, hits: 3, label: 'Triple Toll' },
      { kind: 'buff', might: 3, label: 'Swell' },
    ],
  },
  leviathan: {
    name: 'Rust Leviathan', hp: [98, 108], art: 'leviathan', scale: 1.4, elite: true,
    flavor: 'A whale that swallowed the tower clock and kept the time.',
    moves: [
      { kind: 'defend', block: 16, label: 'Iron Hide' },
      { kind: 'attack', dmg: 16, label: 'Clockwork Bite' },
      { kind: 'attack', dmg: 9, hits: 2, label: 'Gear Grind' },
      { kind: 'buff', might: 2, label: 'Wind Up' },
    ],
  },
  mother: {
    name: 'Mother of Bells', hp: [152, 162], art: 'mother', scale: 1.75, boss: true,
    flavor: 'The ninth bell was never cast. She cast herself.',
    moves: [
      { kind: 'attack', dmg: 13, label: 'First Toll' },
      { kind: 'debuff', exposed: 1, waterlogged: 1, label: 'Drowning Peal' },
      { kind: 'attack', dmg: 8, hits: 3, label: 'Rain of Clappers' },
      { kind: 'defend', block: 18, label: 'Bronze Veil' },
      { kind: 'buff', might: 2, label: 'Gather the Tide' },
    ],
    enragedMoves: [
      { kind: 'attack', dmg: 16, label: 'Last Toll' },
      { kind: 'attack', dmg: 9, hits: 3, label: 'Bell Storm' },
      { kind: 'debuff', dim: 1, exposed: 2, label: 'Funeral of Light' },
      { kind: 'summon', summon: 'wraith', label: 'Raise the Ringer' },
    ],
  },
};

// Which packs wait on which floors. Early floors are gentle; elites and the
// boss stand alone. `floor` is 1-based from the tower door.
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['mother'];
  if (kind === 'elite') return [rng.pick(['cantor', 'leviathan'])];
  const early = [['eel'], ['leech'], ['chorister'], ['eel', 'leech']];
  const mid = [['crab'], ['wraith'], ['acolyte', 'eel'], ['chorister', 'leech'], ['crab', 'leech']];
  const late = [['wraith', 'acolyte'], ['crab', 'chorister'], ['wraith', 'wraith'], ['acolyte', 'crab'], ['chorister', 'chorister', 'eel']];
  const table = floor <= 2 ? early : floor <= 5 ? mid : late;
  return rng.pick(table).slice();
}

export function makeEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const hp = rng.int(def.hp[0], def.hp[1]) + Math.max(0, floor - 6) * 2;
  return {
    id, name: def.name, art: def.art, scale: def.scale, flavor: def.flavor,
    elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0,
    statuses: { burn: 0, silt: 0, dim: 0, exposed: 0, might: 0 },
    moveIndex: rng.int(0, def.moves.length - 1),
    intent: null, enraged: false, summoned: false, uid: Math.random().toString(36).slice(2, 8),
  };
}

// The next move this enemy will take. Patterns mostly cycle, but a boss below
// half health enrages into a fiercer pattern, and a cantor only summons once.
export function chooseMove(enemy) {
  const def = ENEMIES[enemy.id];
  if (def.boss && !enemy.enraged && enemy.hp <= enemy.maxHp / 2) {
    enemy.enraged = true;
    enemy.moveIndex = 0;
  }
  const moves = enemy.enraged && def.enragedMoves ? def.enragedMoves : def.moves;
  let move = moves[enemy.moveIndex % moves.length];
  if (move.kind === 'summon' && enemy.summoned) {
    enemy.moveIndex += 1;
    move = moves[enemy.moveIndex % moves.length];
  }
  return move;
}

export function advanceMove(enemy) {
  enemy.moveIndex += 1;
  enemy.intent = chooseMove(enemy);
}
