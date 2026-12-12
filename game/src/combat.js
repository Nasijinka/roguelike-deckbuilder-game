// combat.js — the turn engine: draw, play cards, statuses tick, enemies act
// on the intent they showed. Pure state transitions plus an fx queue that
// render.js turns into floating numbers, shakes and sounds.

import { cardDef, cardFx, cardCost, cardName } from './cards.js';
import { ENEMIES, encounterFor, makeEnemy, chooseMove, advanceMove } from './enemies.js';
import { sfx } from './audio.js';

export function logLine(run, text) {
  run.log.push(text);
  if (run.log.length > 30) run.log.shift();
}

function fx(run, event) {
  run.fx.push(event);
}

export function startCombat(run, kind) {
  const rng = run.rng;
  const ids = encounterFor(rng, run.floor, kind);
  const enemies = ids.map((id) => makeEnemy(rng, id, run.floor));
  const combat = {
    kind,
    enemies,
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [],
    discard: [],
    exhaustPile: [],
    energy: 3,
    maxEnergy: 3,
    turn: 1,
    playerBlock: 0,
    retainBlock: false,
    statuses: { flame: 0, dex: 0, dim: 0, exposed: 0, waterlogged: 0 },
    powers: {},
    energyNext: 0,
    over: false,
    won: false,
  };
  run.combat = combat;
  run.screen = 'combat';
  run.selectedCard = -1;

  if (run.relics.includes('brasskey')) combat.playerBlock += 6;
  if (run.relics.includes('sparewick')) combat.statuses.flame += 1;
  if (run.relics.includes('dawnlens')) combat.energy += 1;
  if (run.relics.includes('copperbell')) {
    for (const e of enemies) e.statuses.burn += 4;
  }
  for (const e of enemies) e.intent = chooseMove(e);
  const opening = 5 + (run.relics.includes('tidechart') ? 2 : 0);
  drawCards(run, opening);
  const names = enemies.map((e) => e.name).join(' and ');
  logLine(run, kind === 'boss' ? 'The Mother of Bells tolls for you.' : `${names} rises from the flood.`);
  return combat;
}

export function livingEnemies(run) {
  return run.combat.enemies.filter((e) => e.hp > 0);
}

export function drawCards(run, count) {
  const c = run.combat;
  for (let i = 0; i < count; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
      logLine(run, 'The discard pile is shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function gainBlock(run, amount) {
  const c = run.combat;
  let total = amount + c.statuses.dex;
  if (c.statuses.waterlogged > 0) total = Math.floor(total * 0.75);
  c.playerBlock += Math.max(0, total);
  fx(run, { type: 'block', target: 'player', amount: Math.max(0, total) });
  sfx.block();
}

export function damageEnemy(run, enemy, raw, source = 'attack') {
  if (enemy.hp <= 0) return 0;
  let dmg = raw;
  if (source === 'attack') {
    dmg += run.combat.statuses.flame;
    if (run.combat.statuses.dim > 0) dmg = Math.floor(dmg * 0.75);
    if (enemy.statuses.exposed > 0) dmg = Math.floor(dmg * 1.5);
  }
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  fx(run, { type: 'damage', target: enemy.uid, amount: dealt, blocked, big: dealt >= 14 });
  if (dealt > 0) sfx.hit(dealt >= 14);
  else if (blocked > 0) sfx.block();
  if (enemy.hp <= 0) {
    enemy.hp = 0;
    run.stats.kills += 1;
    fx(run, { type: 'death', target: enemy.uid });
    sfx.death();
    logLine(run, `${enemy.name} sinks beneath the water.`);
  }
  return dealt;
}

export function damagePlayer(run, raw, source = 'attack', attacker = null) {
  const c = run.combat;
  let dmg = raw;
  if (source === 'attack') {
    if (attacker && attacker.statuses.dim > 0) dmg = Math.floor(dmg * 0.75);
    if (c.statuses.exposed > 0) dmg = Math.floor(dmg * 1.5);
  }
  dmg = Math.max(0, dmg);
  const blocked = Math.min(c.playerBlock, dmg);
  c.playerBlock -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  fx(run, { type: 'damage', target: 'player', amount: dealt, blocked, big: dealt >= 12 });
  if (dealt > 0) sfx.hurt();
  else if (blocked > 0) sfx.block();
  if (run.hp <= 0) {
    run.hp = 0;
    c.over = true;
    c.won = false;
    run.screen = 'defeat';
    logLine(run, 'The lantern goes out.');
  }
  return dealt;
}

function applyToEnemy(run, enemy, fxData) {
  const burnBonus = run.relics.includes('emberjar') ? 2 : 0;
  if (fxData.burn) { enemy.statuses.burn += fxData.burn + burnBonus; fx(run, { type: 'status', target: enemy.uid, label: `Burn +${fxData.burn + burnBonus}` }); sfx.burn(); }
  if (fxData.silt) { enemy.statuses.silt += fxData.silt; fx(run, { type: 'status', target: enemy.uid, label: `Silt +${fxData.silt}` }); sfx.silt(); }
  if (fxData.dim) { enemy.statuses.dim += fxData.dim; fx(run, { type: 'status', target: enemy.uid, label: `Dim +${fxData.dim}` }); }
  if (fxData.exposed) { enemy.statuses.exposed += fxData.exposed; fx(run, { type: 'status', target: enemy.uid, label: `Exposed +${fxData.exposed}` }); }
}

export function canPlay(run, handIndex) {
  const c = run.combat;
  if (!c || c.over) return false;
  const card = c.hand[handIndex];
  return !!card && cardCost(card) <= c.energy;
}

// Play hand[handIndex]. Targeted cards need a living enemy uid; area and
// self cards ignore it. Returns true when the card was played.
export function playCard(run, handIndex, targetUid = null) {
  const c = run.combat;
  if (!canPlay(run, handIndex)) return false;
  const card = c.hand[handIndex];
  const def = cardDef(card);
  const data = cardFx(card);
  let targets = [];
  if (def.target === 'enemy') {
    const chosen = livingEnemies(run).find((e) => e.uid === targetUid) || livingEnemies(run)[0];
    if (!chosen) return false;
    targets = [chosen];
  } else if (def.target === 'all') {
    targets = livingEnemies(run);
  }

  c.hand.splice(handIndex, 1);
  c.energy -= cardCost(card);
  run.stats.cardsPlayed += 1;
  run.selectedCard = -1;
  sfx.card();
  fx(run, { type: 'play', label: cardName(card) });
  logLine(run, `Wren plays ${cardName(card)}.`);

  const hits = data.hits || 1;
  for (const enemy of targets) {
    for (let h = 0; h < hits; h++) {
      if (enemy.hp <= 0) break;
      if (data.dmg !== undefined) {
        let raw = data.dmg;
        if (data.perSilt) raw += data.perSilt * enemy.statuses.silt;
        if (data.perStatus) {
          const stacks = enemy.statuses.burn + enemy.statuses.silt + enemy.statuses.dim + enemy.statuses.exposed;
          raw += data.perStatus * stacks;
        }
        damageEnemy(run, enemy, raw);
      }
    }
    if (enemy.hp > 0) applyToEnemy(run, enemy, data);
  }

  if (data.block) gainBlock(run, data.block);
  if (data.retainBlock) c.retainBlock = true;
  if (data.blockPerHand) {
    const exhausted = c.hand.length;
    c.exhaustPile.push(...c.hand);
    c.hand = [];
    gainBlock(run, data.blockPerHand * Math.max(1, exhausted));
    logLine(run, `Second Wind burns ${exhausted} card${exhausted === 1 ? '' : 's'} for shelter.`);
  }
  if (data.energy) c.energy += data.energy;
  if (data.energyNext) c.energyNext += data.energyNext;
  if (data.draw) { drawCards(run, data.draw); sfx.draw(); }
  if (data.flame) { c.statuses.flame += data.flame; fx(run, { type: 'status', target: 'player', label: `Flame +${data.flame}` }); }
  if (data.dex) { c.statuses.dex += data.dex; fx(run, { type: 'status', target: 'player', label: `Dexterity +${data.dex}` }); }
  if (data.power) {
    c.powers[data.power] = { ...(c.powers[data.power] || {}), ...data };
    sfx.power();
    logLine(run, `${def.name} takes hold.`);
  }
  if (def.type === 'power') {
    // Powers stay lit for the rest of the fight; they never enter discard.
  } else if (data.exhaust) {
    c.exhaustPile.push(card);
  } else {
    c.discard.push(card);
  }

  checkCombatEnd(run);
  return true;
}

export function usePotion(run, index) {
  const c = run.combat;
  if (!c || c.over || index < 0 || index >= run.potions.length) return false;
  const potion = run.potions.splice(index, 1)[0];
  sfx.potion();
  if (potion === 'ember') {
    const targets = livingEnemies(run);
    if (targets.length) damageEnemy(run, run.rng.pick(targets), 14, 'potion');
    logLine(run, 'An Ember Draught bursts in the flood.');
  } else if (potion === 'brine') {
    c.playerBlock += 12;
    fx(run, { type: 'block', target: 'player', amount: 12 });
  } else if (potion === 'honey') {
    const healed = Math.min(14, run.maxHp - run.hp);
    run.hp += healed;
    fx(run, { type: 'heal', target: 'player', amount: healed });
    sfx.heal();
  } else if (potion === 'quicksilver') {
    c.energy += 2;
    drawCards(run, 2);
  }
  checkCombatEnd(run);
  return true;
}

function tickStatuses(run, enemy) {
  const c = run.combat;
  if (enemy.statuses.silt > 0 && enemy.hp > 0) {
    const amount = enemy.statuses.silt;
    enemy.statuses.silt = Math.max(0, enemy.statuses.silt - 1);
    logLine(run, `Silt chokes ${enemy.name} for ${amount}.`);
    damageEnemy(run, enemy, amount, 'status');
  }
  if (enemy.statuses.burn > 0 && enemy.hp > 0) {
    const amount = enemy.statuses.burn * (c.powers.sunkensun ? 2 : 1);
    enemy.statuses.burn = Math.floor(enemy.statuses.burn / 2);
    logLine(run, `Burn sears ${enemy.name} for ${amount}.`);
    damageEnemy(run, enemy, amount, 'status');
    if (c.powers.pyre) c.statuses.flame += c.powers.pyre.flameOnBurn || 1;
  }
}

function enemyActs(run, enemy) {
  const c = run.combat;
  const move = enemy.intent || chooseMove(enemy);
  logLine(run, `${enemy.name}: ${move.label}.`);
  if (move.kind === 'attack' || move.kind === 'drain') {
    const hits = move.hits || 1;
    let dealtTotal = 0;
    for (let h = 0; h < hits; h++) {
      dealtTotal += damagePlayer(run, move.dmg + enemy.statuses.might, 'attack', enemy);
      if (run.hp <= 0) return;
    }
    if (move.kind === 'drain' && dealtTotal > 0) {
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + dealtTotal);
      fx(run, { type: 'heal', target: enemy.uid, amount: dealtTotal });
    }
  } else if (move.kind === 'defend') {
    enemy.block += move.block;
    fx(run, { type: 'block', target: enemy.uid, amount: move.block });
    sfx.block();
  } else if (move.kind === 'buff') {
    enemy.statuses.might += move.might;
    fx(run, { type: 'status', target: enemy.uid, label: `Might +${move.might}` });
    sfx.power();
  } else if (move.kind === 'debuff') {
    if (move.dim) c.statuses.dim += move.dim;
    if (move.exposed) c.statuses.exposed += move.exposed;
    if (move.waterlogged) c.statuses.waterlogged += move.waterlogged;
    fx(run, { type: 'status', target: 'player', label: move.label });
    sfx.toll();
  } else if (move.kind === 'summon') {
    enemy.summoned = true;
    if (livingEnemies(run).length < 4) {
      const ally = makeEnemy(run.rng, move.summon, run.floor);
      ally.intent = chooseMove(ally);
      c.enemies.push(ally);
      logLine(run, `${ally.name} answers the call.`);
      sfx.toll();
    }
  }
  advanceMove(enemy);
  if (enemy.statuses.dim > 0) enemy.statuses.dim -= 1;
  if (enemy.statuses.exposed > 0) enemy.statuses.exposed -= 1;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over) return;
  run.selectedCard = -1;
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.statuses.dim > 0) c.statuses.dim -= 1;
  if (c.statuses.exposed > 0) c.statuses.exposed -= 1;
  if (c.statuses.waterlogged > 0) c.statuses.waterlogged -= 1;

  for (const enemy of c.enemies.slice()) {
    if (run.hp <= 0) return;
    if (enemy.hp <= 0) continue;
    enemy.block = 0;
    tickStatuses(run, enemy);
    if (enemy.hp > 0) enemyActs(run, enemy);
    if (checkCombatEnd(run)) return;
  }
  if (checkCombatEnd(run)) return;
  startPlayerTurn(run);
}

function startPlayerTurn(run) {
  const c = run.combat;
  c.turn += 1;
  run.stats.turns += 1;
  if (!c.retainBlock && !run.relics.includes('anchorchain')) c.playerBlock = 0;
  c.retainBlock = false;
  c.energy = c.maxEnergy + c.energyNext;
  c.energyNext = 0;
  if (c.powers.dawn) c.energy += c.powers.dawn.energyEachTurn || 1;
  if (run.relics.includes('stormglass') && c.turn % 3 === 0) c.energy += 1;
  if (c.powers.furnace) {
    const targets = livingEnemies(run);
    if (targets.length) {
      const target = run.rng.pick(targets);
      target.statuses.burn += c.powers.furnace.burnEachTurn || 3;
      fx(run, { type: 'status', target: target.uid, label: 'Furnace Burn' });
    }
  }
  const draw = 5 + (c.powers.dawn ? c.powers.dawn.drawEachTurn || 1 : 0);
  drawCards(run, draw);
  sfx.draw();
  logLine(run, `Turn ${c.turn}. The water keeps rising.`);
}

// True when the fight just ended; state.js turns a win into rewards.
export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return !!c && c.over;
  if (run.hp <= 0) return true;
  if (livingEnemies(run).length === 0) {
    c.over = true;
    c.won = true;
    return true;
  }
  return false;
}

export function intentText(enemy) {
  const move = enemy.intent || chooseMove(enemy);
  const might = enemy.statuses.might;
  switch (move.kind) {
    case 'attack': return { icon: 'sword', label: move.hits > 1 ? `${move.dmg + might}×${move.hits}` : `${move.dmg + might}`, kind: 'attack' };
    case 'drain': return { icon: 'heart', label: `${move.dmg + might} drain`, kind: 'attack' };
    case 'defend': return { icon: 'shield', label: `${move.block}`, kind: 'defend' };
    case 'buff': return { icon: 'up', label: `Might +${move.might}`, kind: 'buff' };
    case 'summon': return { icon: 'swirl', label: 'Summon', kind: 'buff' };
    case 'debuff': {
      const parts = [];
      if (move.dim) parts.push(`Dim ${move.dim}`);
      if (move.exposed) parts.push(`Exposed ${move.exposed}`);
      if (move.waterlogged) parts.push(`Soak ${move.waterlogged}`);
      return { icon: 'swirl', label: parts.join(' · '), kind: 'debuff' };
    }
    default: return { icon: 'question', label: '?', kind: 'buff' };
  }
}

export { ENEMIES };
