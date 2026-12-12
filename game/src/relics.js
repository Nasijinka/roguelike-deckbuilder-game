// relics.js — keepsakes salvaged from the tower. combat.js and state.js read
// these hooks; render.js draws them as brass medallions along the top bar.

export const RELICS = {
  brasskey:  { name: 'Brass Door Key', icon: 'key', text: 'At the start of each combat, gain 6 Block.' },
  oilskin:   { name: 'Oilskin Coat', icon: 'shield', text: 'Raise max HP by 12 and heal 12.' },
  sparewick: { name: 'Spare Wick', icon: 'flame', text: 'At the start of each combat, gain 1 Flame.' },
  tidechart: { name: 'Tide Chart', icon: 'eye', text: 'Draw 2 extra cards on the first turn of each combat.' },
  copperbell:{ name: 'Copper Handbell', icon: 'bell', text: 'At the start of each combat, apply 4 Burn to ALL enemies.' },
  deeppocket:{ name: 'Deep Pocket', icon: 'coin', text: 'Gain 25% more gold from every source.' },
  warmstone: { name: 'Warm Stone', icon: 'heart', text: 'Heal 6 HP after each combat.' },
  stormglass:{ name: 'Storm Glass', icon: 'drop', text: 'Gain 1 Energy on every third turn of combat.' },
  haggle:    { name: 'Ferryman\u2019s Token', icon: 'coin', text: 'The shopkeeper\u2019s prices fall by 25%.' },
  emberjar:  { name: 'Ember Jar', icon: 'flame', text: 'Burn you apply is 2 stronger.' },
  anchorchain:{ name: 'Anchor Chain', icon: 'anchor', text: 'Block no longer fades at the start of your turn.' },
  dawnlens:  { name: 'Dawn Lens', icon: 'sun', text: 'At the start of each combat, gain 1 Energy.' },
};

export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return pool.length ? rng.pick(pool) : null;
}

export const POTIONS = {
  ember:  { name: 'Ember Draught', icon: 'flame', color: '#e2703a', text: 'Deal 14 damage to a random enemy. (Click in combat.)' },
  brine:  { name: 'Brine Tonic', icon: 'drop', color: '#3a9ad9', text: 'Gain 12 Block.' },
  honey:  { name: 'Lamp Honey', icon: 'sun', color: '#e8b93e', text: 'Heal 14 HP.' },
  quicksilver: { name: 'Quicksilver Sip', icon: 'wind', color: '#b8c7d9', text: 'Gain 2 Energy and draw 2 cards.' },
};

export function rollPotion(rng) {
  return rng.pick(Object.keys(POTIONS));
}
