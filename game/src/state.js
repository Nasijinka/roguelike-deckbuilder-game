// state.js — one run of the tower: Wren's health, deck, gold and route, and
// what happens in each kind of room. render.js draws it; combat.js fights it.

import { makeRng } from './rng.js';
import { STARTER_DECK, makeCard, rollRewardCards, CARDS } from './cards.js';
import { RELICS, rollRelic, rollPotion } from './relics.js';
import { generateMap, reachableNodes } from './map.js';
import { startCombat, logLine } from './combat.js';
import { sfx } from './audio.js';

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    screen: 'title',
    hp: 82,
    maxHp: 82,
    gold: 60,
    deck: STARTER_DECK.map((id) => makeCard(id)),
    relics: [],
    potions: ['brine'],
    map: generateMap(rng),
    currentNodeId: null,
    floor: 0,
    combat: null,
    reward: null,
    shop: null,
    event: null,
    rest: null,
    selectedCard: -1,
    overlay: null,
    log: ['The tide took the tower a century ago. Wren goes down anyway.'],
    fx: [],
    stats: { kills: 0, cardsPlayed: 0, turns: 1, rooms: 0, goldEarned: 0 },
    message: '',
  };
}

export function gainGold(run, amount) {
  const total = Math.round(amount * (run.relics.includes('deeppocket') ? 1.25 : 1));
  run.gold += total;
  run.stats.goldEarned += total;
  return total;
}

export function heal(run, amount) {
  const healed = Math.min(amount, run.maxHp - run.hp);
  run.hp += healed;
  return healed;
}

export function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return null;
  run.relics.push(id);
  if (id === 'oilskin') {
    run.maxHp += 12;
    run.hp += 12;
  }
  logLine(run, `Relic claimed: ${RELICS[id].name}.`);
  return id;
}

export function gainPotion(run, id) {
  if (run.potions.length >= 3) return false;
  run.potions.push(id);
  return true;
}

// Step onto a map node and open whatever room it holds.
export function enterNode(run, nodeId) {
  const node = run.map.nodes[nodeId];
  if (!node) return false;
  if (run.currentNodeId) run.map.nodes[run.currentNodeId].current = false;
  node.visited = true;
  node.current = true;
  run.currentNodeId = nodeId;
  run.floor = node.row + 1;
  run.stats.rooms += 1;
  run.message = '';

  if (node.kind === 'combat' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(run, node.kind);
  } else if (node.kind === 'shop') {
    run.shop = makeShop(run);
    run.screen = 'shop';
  } else if (node.kind === 'rest') {
    run.rest = { done: false };
    run.screen = 'rest';
  } else if (node.kind === 'treasure') {
    const gold = gainGold(run, run.rng.int(35, 60));
    const relic = gainRelic(run, rollRelic(run.rng, run.relics));
    const potion = gainPotion(run, rollPotion(run.rng));
    run.reward = { title: 'A strongbox, unguarded after all', gold, relic, potion, cards: [], fromTreasure: true };
    run.screen = 'reward';
    sfx.coin();
  } else if (node.kind === 'event') {
    run.event = makeEvent(run);
    run.screen = 'event';
  }
  return true;
}

export function availableNodeIds(run) {
  return reachableNodes(run.map, run.currentNodeId);
}

// After a won fight: gold, a choice of cards, maybe a potion or relic.
export function makeCombatReward(run) {
  const kind = run.combat.kind;
  if (run.relics.includes('warmstone')) heal(run, 6);
  const baseGold = kind === 'boss' ? 0 : kind === 'elite' ? run.rng.int(45, 70) : run.rng.int(18, 34);
  const gold = baseGold ? gainGold(run, baseGold) : 0;
  const relic = kind === 'elite' ? gainRelic(run, rollRelic(run.rng, run.relics)) : null;
  const potion = run.rng.chance(0.35) ? (gainPotion(run, rollPotion(run.rng)) ? 'potion' : null) : null;
  run.reward = {
    title: kind === 'boss' ? 'The ninth bell is silent' : kind === 'elite' ? 'The horror is stilled' : 'The flood settles',
    gold,
    relic,
    potion: !!potion,
    cards: kind === 'boss' ? [] : rollRewardCards(run.rng, 3, kind === 'elite'),
    boss: kind === 'boss',
  };
  run.screen = kind === 'boss' ? 'victory' : 'reward';
  if (kind === 'boss') sfx.victory();
  else sfx.coin();
}

export function claimRewardCard(run, cardId) {
  if (cardId) {
    run.deck.push(makeCard(cardId));
    logLine(run, `${CARDS[cardId].name} joins the deck.`);
    sfx.card();
  }
  run.reward = null;
  run.screen = 'map';
}

function makeShop(run) {
  const discount = run.relics.includes('haggle') ? 0.75 : 1;
  const price = (n) => Math.max(1, Math.round(n * discount));
  const cardIds = rollRewardCards(run.rng, 5, true);
  return {
    cards: cardIds.map((id) => ({
      id,
      price: price(CARDS[id].rarity === 'rare' ? 150 : CARDS[id].rarity === 'uncommon' ? 90 : 55),
      sold: false,
    })),
    relic: rollRelic(run.rng, run.relics),
    relicPrice: price(160),
    relicSold: false,
    potion: rollPotion(run.rng),
    potionPrice: price(45),
    potionSold: false,
    removePrice: price(75),
    removed: false,
  };
}

export function buyShopCard(run, index) {
  const item = run.shop.cards[index];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push(makeCard(item.id));
  sfx.coin();
  return true;
}

export function buyShopRelic(run) {
  const shop = run.shop;
  if (!shop.relic || shop.relicSold || run.gold < shop.relicPrice) return false;
  run.gold -= shop.relicPrice;
  shop.relicSold = true;
  gainRelic(run, shop.relic);
  sfx.coin();
  return true;
}

export function buyShopPotion(run) {
  const shop = run.shop;
  if (shop.potionSold || run.gold < shop.potionPrice || run.potions.length >= 3) return false;
  run.gold -= shop.potionPrice;
  shop.potionSold = true;
  gainPotion(run, shop.potion);
  sfx.potion();
  return true;
}

export function removeCardAt(run, deckIndex) {
  const shop = run.shop;
  if (!shop || shop.removed || run.gold < shop.removePrice) return false;
  if (deckIndex < 0 || deckIndex >= run.deck.length) return false;
  run.gold -= shop.removePrice;
  shop.removed = true;
  const [gone] = run.deck.splice(deckIndex, 1);
  logLine(run, `${CARDS[gone.id].name} is left with the ferryman.`);
  sfx.coin();
  return true;
}

export function restHeal(run) {
  const healed = heal(run, Math.round(run.maxHp * 0.3));
  run.rest.done = true;
  sfx.heal();
  logLine(run, `Wren dries her coat and recovers ${healed} HP.`);
  return healed;
}

export function restUpgrade(run, deckIndex) {
  const card = run.deck[deckIndex];
  if (!card || card.up || run.rest.done) return false;
  card.up = true;
  run.rest.done = true;
  sfx.power();
  logLine(run, `${CARDS[card.id].name} burns brighter now.`);
  return true;
}

const EVENTS = [
  {
    id: 'shrine', title: 'A Shrine of Dry Matches',
    text: 'Someone built a tiny shrine above the waterline: dry matches, a stub of candle, a name scratched out. The flame here has never gone out.',
    choices: [
      { label: 'Light your lantern from it', detail: 'Heal 18 HP.', apply(run) { heal(run, 18); return 'Warmth spreads through your coat. +18 HP.'; } },
      { label: 'Take the matches', detail: 'Gain a random relic, lose 6 HP to the cold.', apply(run) { run.hp = Math.max(1, run.hp - 6); const r = gainRelic(run, rollRelic(run.rng, run.relics)); return r ? `The shrine dims. You carry away the ${RELICS[r].name}.` : 'The shrine dims. Nothing remains to take.'; } },
      { label: 'Leave it burning', detail: 'Nothing happens.', apply() { return 'Some lights are not yours to spend.'; } },
    ],
  },
  {
    id: 'ferry', title: 'The Ferryman\u2019s Toll',
    text: 'A boat bumps against the stair. The ferryman holds out a palm of river stones. "Gold, or a story, or a scar. The tower accepts all three."',
    choices: [
      { label: 'Pay 40 gold', detail: 'Gain a rare card.', apply(run) { if (run.gold < 40) return 'Your pockets are too light. He rows away.'; run.gold -= 40; const rare = rollRewardCards(run.rng, 3, true).find((id) => CARDS[id].rarity === 'rare') || 'ninth'; run.deck.push(makeCard(rare)); return `He nods, and teaches you ${CARDS[rare].name}.`; } },
      { label: 'Tell him a story', detail: 'Upgrade a random card.', apply(run) { const plain = run.deck.filter((c) => !c.up); if (!plain.length) return 'Every card already burns bright.'; const c = run.rng.pick(plain); c.up = true; return `He laughs like a bell. ${CARDS[c.id].name} is upgraded.`; } },
      { label: 'Offer a scar', detail: 'Lose 8 HP, gain 70 gold.', apply(run) { run.hp = Math.max(1, run.hp - 8); gainGold(run, 70); return 'It barely hurts. The gold is real, and cold.'; } },
    ],
  },
  {
    id: 'choir', title: 'A Song Under the Stairs',
    text: 'From below the flooded stair, a choir rehearses a hymn with one verse missing. The gap in the music has your shape.',
    choices: [
      { label: 'Sing the missing verse', detail: 'Gain 2 potions, lose 5 HP.', apply(run) { run.hp = Math.max(1, run.hp - 5); gainPotion(run, rollPotion(run.rng)); gainPotion(run, rollPotion(run.rng)); return 'The harmony holds. Something presses gifts into your hands.'; } },
      { label: 'Hum along quietly', detail: 'Gain 45 gold.', apply(run) { gainGold(run, 45); return 'Coins surface like bubbles, keeping time.'; } },
      { label: 'Cover your ears', detail: 'Nothing happens.', apply() { return 'The verse stays missing. So do you, briefly.'; } },
    ],
  },
  {
    id: 'vault', title: 'The Drowned Vault',
    text: 'A vault door hangs open on one hinge. Inside: salvage, and the unmistakable sound of something large turning over in its sleep.',
    choices: [
      { label: 'Grab and run', detail: 'Gain 90 gold. 50% chance to lose 10 HP.', apply(run) { gainGold(run, 90); if (run.rng.chance(0.5)) { run.hp = Math.max(1, run.hp - 10); return 'Teeth, briefly. But the gold is yours. -10 HP.'; } return 'Clean away, pockets singing.'; } },
      { label: 'Take only the relic', detail: 'Gain a random relic.', apply(run) { const r = gainRelic(run, rollRelic(run.rng, run.relics)); return r ? `You lift the ${RELICS[r].name} and back away slowly.` : 'The shelf is bare.'; } },
      { label: 'Close the door gently', detail: 'Heal 10 HP.', apply(run) { heal(run, 10); return 'Restraint, it turns out, is restful. +10 HP.'; } },
    ],
  },
];

function makeEvent(run) {
  const def = run.rng.pick(EVENTS);
  return { def, resolved: null };
}

export function chooseEvent(run, index) {
  const event = run.event;
  if (!event || event.resolved !== null) return;
  const choice = event.def.choices[index];
  event.resolved = choice.apply(run);
  sfx.click();
}
