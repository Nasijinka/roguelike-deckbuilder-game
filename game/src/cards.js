// cards.js — every card Wren can carry down the drowned tower.
// Effects are data: combat.js interprets them. `up` holds the upgraded numbers
// a rest site's "stoke the flame" choice swaps in. Statuses: Burn ticks at the
// start of an enemy turn, Silt is stacking poison, Dim weakens attacks,
// Exposed makes a foe take half again as much, Waterlogged saps block.

export const RARITY_LABEL = { starter: 'Starter', common: 'Common', uncommon: 'Uncommon', rare: 'Rare' };

export const CARDS = {
  swing:    { name: 'Lamp Swing', cost: 1, type: 'attack', rarity: 'starter', icon: 'lamp', target: 'enemy',
              text: 'Deal {dmg} damage.', fx: { dmg: 6 }, up: { dmg: 9 } },
  glass:    { name: 'Raise the Glass', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield', target: 'self',
              text: 'Gain {block} Block.', fx: { block: 5 }, up: { block: 8 } },
  kindle:   { name: 'Kindle', cost: 1, type: 'attack', rarity: 'starter', icon: 'flame', target: 'enemy',
              text: 'Deal {dmg} damage. Apply {burn} Burn.', fx: { dmg: 4, burn: 2 }, up: { dmg: 6, burn: 3 } },

  twin:     { name: 'Twin Wicks', cost: 1, type: 'attack', rarity: 'common', icon: 'flame', target: 'enemy',
              text: 'Deal {dmg} damage twice.', fx: { dmg: 4, hits: 2 }, up: { dmg: 5 } },
  oil:      { name: 'Oil Splash', cost: 1, type: 'attack', rarity: 'common', icon: 'drop', target: 'enemy',
              text: 'Deal {dmg} damage. Apply {silt} Silt.', fx: { dmg: 3, silt: 3 }, up: { dmg: 4, silt: 5 } },
  toll:     { name: 'Bell Toll', cost: 2, type: 'attack', rarity: 'common', icon: 'bell', target: 'enemy',
              text: 'Deal {dmg} damage.', fx: { dmg: 12 }, up: { dmg: 17 } },
  beam:     { name: 'Sweeping Beam', cost: 1, type: 'attack', rarity: 'common', icon: 'beam', target: 'all',
              text: 'Deal {dmg} damage to ALL enemies.', fx: { dmg: 5 }, up: { dmg: 8 } },
  shard:    { name: 'Glass Shard', cost: 0, type: 'attack', rarity: 'common', icon: 'shard', target: 'enemy',
              text: 'Deal {dmg} damage. Exhaust.', fx: { dmg: 4, exhaust: true }, up: { dmg: 7 } },
  chain:    { name: 'Heavy Chain', cost: 2, type: 'attack', rarity: 'common', icon: 'chain', target: 'enemy',
              text: 'Deal {dmg} damage. Draw {draw} card.', fx: { dmg: 9, draw: 1 }, up: { dmg: 13, draw: 1 } },
  hook:     { name: 'Silt Hook', cost: 1, type: 'attack', rarity: 'common', icon: 'hook', target: 'enemy',
              text: 'Deal {dmg} damage. Apply {dim} Dim.', fx: { dmg: 5, dim: 1 }, up: { dmg: 8, dim: 2 } },
  trim:     { name: 'Trim the Wick', cost: 1, type: 'skill', rarity: 'common', icon: 'shield', target: 'self',
              text: 'Gain {block} Block.', fx: { block: 9 }, up: { block: 13 } },
  breath:   { name: 'Catch Breath', cost: 1, type: 'skill', rarity: 'common', icon: 'wave', target: 'self',
              text: 'Gain {block} Block. Draw {draw} card.', fx: { block: 6, draw: 1 }, up: { block: 9, draw: 1 } },
  flask:    { name: 'Oil Flask', cost: 0, type: 'skill', rarity: 'common', icon: 'drop', target: 'self',
              text: 'Gain {energy} Energy. Exhaust.', fx: { energy: 1, exhaust: true }, up: { energy: 2 } },
  ward:     { name: 'Lantern Ward', cost: 2, type: 'skill', rarity: 'common', icon: 'lamp', target: 'self',
              text: 'Gain {block} Block.', fx: { block: 14 }, up: { block: 19 } },
  study:    { name: 'Study the Tide', cost: 1, type: 'skill', rarity: 'common', icon: 'eye', target: 'self',
              text: 'Draw {draw} cards.', fx: { draw: 2 }, up: { draw: 3 } },
  dampen:   { name: 'Dampen', cost: 1, type: 'skill', rarity: 'common', icon: 'wave', target: 'enemy',
              text: 'Apply {dim} Dim and {exposed} Exposed.', fx: { dim: 2, exposed: 2 }, up: { dim: 3, exposed: 3 } },
  blackwater:{ name: 'Black Water', cost: 1, type: 'skill', rarity: 'common', icon: 'drop', target: 'enemy',
              text: 'Apply {silt} Silt.', fx: { silt: 6 }, up: { silt: 9 } },

  brighter: { name: 'Brighter Flame', cost: 1, type: 'power', rarity: 'uncommon', icon: 'flame', target: 'self',
              text: 'Gain {flame} Flame. Attacks hit harder.', fx: { flame: 2 }, up: { flame: 3 } },
  steady:   { name: 'Steady Hand', cost: 1, type: 'power', rarity: 'uncommon', icon: 'hand', target: 'self',
              text: 'Gain {dex} Dexterity. Block cards guard more.', fx: { dex: 2 }, up: { dex: 3 } },
  wildfire: { name: 'Wildfire', cost: 2, type: 'skill', rarity: 'uncommon', icon: 'flame', target: 'all',
              text: 'Apply {burn} Burn to ALL enemies.', fx: { burn: 6 }, up: { burn: 9 } },
  dredge:   { name: 'Dredge', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'hook', target: 'enemy',
              text: 'Deal {dmg} damage, plus {perSilt} per Silt on the target.', fx: { dmg: 4, perSilt: 2 }, up: { dmg: 6, perSilt: 3 } },
  peal:     { name: 'Echoing Peal', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'bell', target: 'all',
              text: 'Deal {dmg} damage to ALL. Apply {exposed} Exposed to ALL.', fx: { dmg: 4, exposed: 1 }, up: { dmg: 6, exposed: 2 } },
  rush:     { name: 'Rush of Air', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'wind', target: 'self',
              text: 'Gain {energy} Energy. Draw {draw} cards. Exhaust.', fx: { energy: 1, draw: 2, exhaust: true }, up: { energy: 2, draw: 2 } },
  clapper:  { name: 'Bell Clapper', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'bell', target: 'enemy',
              text: 'Deal {dmg} damage. Apply {dim} Dim and {exposed} Exposed.', fx: { dmg: 10, dim: 2, exposed: 2 }, up: { dmg: 14, dim: 3, exposed: 3 } },
  storm:    { name: 'Glass Storm', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'shard', target: 'all',
              text: 'Deal {dmg} damage to ALL enemies {hits} times.', fx: { dmg: 3, hits: 3 }, up: { dmg: 4 } },
  anchor:   { name: 'Drop Anchor', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'anchor', target: 'self',
              text: 'Gain {block} Block. It stays next turn too.', fx: { block: 8, retainBlock: true }, up: { block: 12 } },
  secondwind:{ name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'wind', target: 'self',
              text: 'Exhaust your hand. Gain {block} Block per card exhausted.', fx: { blockPerHand: 4, exhaustHand: true }, up: { blockPerHand: 6 } },
  furnace:  { name: 'Furnace Heart', cost: 2, type: 'power', rarity: 'uncommon', icon: 'heart', target: 'self',
              text: 'At the start of your turn, apply {burnEachTurn} Burn to a random enemy.', fx: { power: 'furnace', burnEachTurn: 3 }, up: { burnEachTurn: 5 } },
  tidepool: { name: 'Tide Pool', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'wave', target: 'self',
              text: 'Gain {block} Block. Gain {energy} Energy next turn.', fx: { block: 6, energyNext: 1 }, up: { block: 9, energyNext: 1 } },

  ninth:    { name: 'The Ninth Bell', cost: 3, type: 'attack', rarity: 'rare', icon: 'bell', target: 'enemy',
              text: 'Deal {dmg} damage. The tower answers.', fx: { dmg: 26 }, up: { dmg: 36 } },
  dawn:     { name: 'Dawn Chorus', cost: 2, type: 'power', rarity: 'rare', icon: 'sun', target: 'self',
              text: 'Each turn: +{energyEachTurn} Energy, draw {drawEachTurn} extra.', fx: { power: 'dawn', drawEachTurn: 1, energyEachTurn: 1 }, up: { drawEachTurn: 2, energyEachTurn: 1 } },
  sunkensun:{ name: 'Sunken Sun', cost: 2, type: 'power', rarity: 'rare', icon: 'sun', target: 'self',
              text: 'Burn on enemies burns twice as hot.', fx: { power: 'sunkensun' }, up: { cost: 1 } },
  tideturns:{ name: 'The Tide Turns', cost: 2, type: 'skill', rarity: 'rare', icon: 'wave', target: 'self',
              text: 'Gain {block} Block. Draw {draw} cards.', fx: { block: 16, draw: 2 }, up: { block: 22, draw: 3 } },
  pyre:     { name: 'Pyre Keeper', cost: 1, type: 'power', rarity: 'rare', icon: 'flame', target: 'self',
              text: 'Whenever Burn hurts an enemy, gain {flameOnBurn} Flame.', fx: { power: 'pyre', flameOnBurn: 1 }, up: { flameOnBurn: 2 } },
  finallight:{ name: 'Final Light', cost: 2, type: 'attack', rarity: 'rare', icon: 'lamp', target: 'enemy',
              text: 'Deal {dmg} damage, plus {perStatus} per Burn, Silt, Dim and Exposed on the target.', fx: { dmg: 6, perStatus: 2 }, up: { dmg: 9, perStatus: 3 } },
  cathedral:{ name: 'Cathedral of Glass', cost: 3, type: 'skill', rarity: 'rare', icon: 'shield', target: 'self',
              text: 'Gain {block} Block. Gain {flame} Flame and {dex} Dexterity.', fx: { block: 14, flame: 2, dex: 2 }, up: { block: 20, flame: 3, dex: 3 } },
};

export const STARTER_DECK = ['swing', 'swing', 'swing', 'swing', 'swing', 'glass', 'glass', 'glass', 'kindle', 'kindle'];
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

// A card instance in a deck: which card, and whether a rest site stoked it.
export function makeCard(id, upgraded = false) {
  return { id, up: upgraded };
}

export function cardDef(card) {
  return CARDS[card.id];
}

export function cardFx(card) {
  const def = CARDS[card.id];
  return card.up && def.up ? { ...def.fx, ...def.up } : def.fx;
}

export function cardCost(card) {
  const def = CARDS[card.id];
  if (card.up && def.up && def.up.cost !== undefined) return def.up.cost;
  return def.cost;
}

export function cardName(card) {
  return CARDS[card.id].name + (card.up ? '+' : '');
}

export function cardText(card) {
  const fx = cardFx(card);
  return CARDS[card.id].text.replace(/\{(\w+)\}/g, (_, key) => String(fx[key] ?? ''));
}

export function rollRewardCards(rng, count = 3, eliteBonus = false) {
  const out = [];
  let guard = 0;
  while (out.length < count && guard++ < 200) {
    const rarity = rng.weighted(eliteBonus
      ? [['common', 40], ['uncommon', 42], ['rare', 18]]
      : [['common', 58], ['uncommon', 33], ['rare', 9]]);
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !out.includes(id));
    if (pool.length) out.push(rng.pick(pool));
  }
  return out;
}
