// main.js — boot, input and screen flow. Clicks arrive via data-action
// attributes from render.js; keys mirror them (1-9 cards, Space end turn,
// D deck, Esc back). ?seed= fixes the tower; ?shot= stages a real mid-run
// state for screenshots using the game's own functions.

import { seedFromUrl } from './rng.js';
import { CARDS, makeCard } from './cards.js';
import { makeEnemy, chooseMove } from './enemies.js';
import { newRun, enterNode, makeCombatReward, claimRewardCard, buyShopCard,
  buyShopRelic, buyShopPotion, removeCardAt, restHeal, restUpgrade, chooseEvent,
  gainRelic } from './state.js';
import { startCombat, playCard, endTurn, usePotion, livingEnemies, canPlay } from './combat.js';
import { render } from './render.js';
import { sfx, toggleMusic, unlockAudio } from './audio.js';

let run = newRun(seedFromUrl());
let transitionPending = false;

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  document.getElementById('stage').style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);

// After a fight ends, let the last blow land on screen before rewards or
// the defeat screen replace the combat view.
function settleCombat() {
  const c = run.combat;
  if (!c || transitionPending) return;
  if (c.over && c.won && run.screen === 'combat') {
    transitionPending = true;
    setTimeout(() => {
      transitionPending = false;
      makeCombatReward(run);
      render(run);
    }, 1050);
  } else if (run.screen === 'defeat' && c.over) {
    run.screen = 'combat';
    transitionPending = true;
    setTimeout(() => {
      transitionPending = false;
      run.screen = 'defeat';
      render(run);
    }, 1150);
  }
}

function update() {
  render(run);
  settleCombat();
}

function tryPlayCard(index) {
  const c = run.combat;
  if (!c || c.over || transitionPending) return;
  const card = c.hand[index];
  if (!card) return;
  if (!canPlay(run, index)) {
    run.log.push('Not enough energy for that card.');
    render(run);
    return;
  }
  const def = CARDS[card.id];
  if (def.target === 'enemy' && livingEnemies(run).length > 1) {
    run.selectedCard = run.selectedCard === index ? -1 : index;
    sfx.click();
    render(run);
    return;
  }
  const target = livingEnemies(run)[0];
  playCard(run, index, target ? target.uid : null);
  update();
}

const actions = {
  start() { run.screen = 'map'; sfx.toll(); update(); },
  restart() { run = newRun(Math.floor(Math.random() * 900000) + 1000); run.screen = 'map'; update(); },
  node(arg) { if (enterNode(run, arg)) { sfx.click(); update(); } },
  card(arg) { tryPlayCard(Number(arg)); },
  enemy(arg) {
    const c = run.combat;
    if (!c || run.selectedCard < 0 || transitionPending) return;
    playCard(run, run.selectedCard, arg);
    update();
  },
  'end-turn'() {
    if (run.screen !== 'combat' || transitionPending) return;
    sfx.click();
    endTurn(run);
    update();
  },
  potion(arg) {
    if (run.screen === 'combat' && !transitionPending) { usePotion(run, Number(arg)); update(); }
  },
  deck() { run.overlay = 'deck'; render(run); },
  help() { run.overlay = 'help'; render(run); },
  music() { toggleMusic(); render(run); },
  'close-overlay'() { run.overlay = null; render(run); },
  'reward-card'(arg) { claimRewardCard(run, arg || null); update(); },
  'buy-card'(arg) { buyShopCard(run, Number(arg)); render(run); },
  'buy-relic'() { buyShopRelic(run); render(run); },
  'buy-potion'() { buyShopPotion(run); render(run); },
  'remove-open'() { run.overlay = 'remove'; render(run); },
  'remove-card'(arg) { if (removeCardAt(run, Number(arg))) run.overlay = null; render(run); },
  'rest-heal'() { restHeal(run); render(run); },
  'rest-upgrade-open'() { run.overlay = 'upgrade'; render(run); },
  'rest-upgrade'(arg) { if (restUpgrade(run, Number(arg))) run.overlay = null; render(run); },
  'event-choice'(arg) { chooseEvent(run, Number(arg)); render(run); },
  'leave-room'() { run.screen = 'map'; run.shop = null; run.event = null; run.rest = null; sfx.click(); update(); },
};

document.getElementById('stage').addEventListener('click', (event) => {
  unlockAudio();
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el.dataset.arg);
});

window.addEventListener('keydown', (event) => {
  unlockAudio();
  const key = event.key.toLowerCase();
  if (key === 'escape') {
    if (run.overlay) run.overlay = null;
    else run.selectedCard = -1;
    render(run);
    return;
  }
  if (run.overlay) return;
  if (key >= '1' && key <= '9') {
    const index = Number(key) - 1;
    if (run.screen === 'combat') tryPlayCard(index);
    else if (run.screen === 'reward' && run.reward && run.reward.cards[index]) {
      claimRewardCard(run, run.reward.cards[index]);
      update();
    }
    return;
  }
  if ((key === ' ' || key === 'e') && run.screen === 'combat') {
    event.preventDefault();
    actions['end-turn']();
  } else if (key === 'd') {
    run.overlay = 'deck';
    render(run);
  } else if (key === 'enter' && run.screen === 'title') {
    actions.start();
  }
});

// Hover tooltips for relics, potions and map nodes.
const tooltip = document.getElementById('tooltip');
document.getElementById('stage').addEventListener('mousemove', (event) => {
  const el = event.target.closest('[data-tip]');
  if (!el) { tooltip.classList.add('hidden'); return; }
  const stage = document.getElementById('stage').getBoundingClientRect();
  const scale = stage.width / 1280;
  tooltip.innerHTML = el.dataset.tip;
  tooltip.classList.remove('hidden');
  const x = (event.clientX - stage.left) / scale;
  const y = (event.clientY - stage.top) / scale;
  tooltip.style.left = `${Math.min(950, x + 16)}px`;
  tooltip.style.top = `${Math.min(620, y + 18)}px`;
});

// ---- screenshot staging: real states built with the game's own functions ----
function stageShot(kind) {
  document.getElementById('stage').classList.add('shot');
  run.deck.push(makeCard('twin'), makeCard('wildfire'), makeCard('brighter', true),
    makeCard('dawn'), makeCard('beam'), makeCard('anchor'));
  run.gold = 137;
  gainRelic(run, 'brasskey');
  gainRelic(run, 'copperbell');
  gainRelic(run, 'warmstone');
  run.potions = ['ember', 'honey'];

  if (kind === 'map') {
    run.hp = 54;
    run.floor = 4;
    let node = run.map.rows[0][1];
    for (let depth = 0; depth < 3; depth++) {
      node.visited = true;
      node = run.map.nodes[node.next[depth % node.next.length]];
    }
    node.visited = true;
    node.current = true;
    run.currentNodeId = node.id;
    run.stats.rooms = 4;
    run.stats.kills = 7;
    run.screen = 'map';
    return;
  }
  if (kind === 'reward') {
    run.hp = 47;
    run.floor = 5;
    run.reward = {
      title: 'The flood settles', gold: 28, relic: null, potion: true,
      cards: ['finallight', 'storm', 'steady'],
    };
    run.screen = 'reward';
    return;
  }

  // combat and boss share a dressed-up fight
  run.floor = kind === 'boss' ? 10 : 4;
  run.hp = kind === 'boss' ? 39 : 54;
  startCombat(run, kind === 'boss' ? 'boss' : 'combat');
  const c = run.combat;
  if (kind === 'boss') {
    const mother = c.enemies[0];
    mother.hp = 96;
    mother.enraged = true;
    mother.moveIndex = 1;
    mother.intent = chooseMove(mother);
    mother.statuses = { burn: 8, silt: 6, dim: 0, exposed: 2, might: 0 };
    mother.block = 0;
    c.turn = 6;
    c.playerBlock = 11;
    c.statuses.flame = 3;
    c.statuses.dex = 1;
    c.hand = [makeCard('ninth'), makeCard('tideturns'), makeCard('twin'), makeCard('clapper'), makeCard('flask')];
    c.drawPile = c.drawPile.slice(0, 6);
    c.discard = [makeCard('swing'), makeCard('glass'), makeCard('wildfire'), makeCard('beam'), makeCard('anchor')];
    run.log = ['The Mother of Bells is enraged!', 'Burn sears Mother of Bells for 8.', 'Wren plays Echoing Peal.', 'Turn 6. The water keeps rising.'];
    run.fx.push({ type: 'damage', target: mother.uid, amount: 18, blocked: 0, big: true },
      { type: 'status', target: mother.uid, label: 'Exposed +2' });
  } else {
    const crab = makeEnemy(run.rng, 'crab', 4);
    const chorister = makeEnemy(run.rng, 'chorister', 4);
    const wraith = makeEnemy(run.rng, 'wraith', 4);
    crab.hp = 31; crab.block = 10; crab.statuses.burn = 4; crab.moveIndex = 1; crab.intent = chooseMove(crab);
    chorister.hp = 26; chorister.statuses.silt = 5; chorister.statuses.might = 2; chorister.moveIndex = 3; chorister.intent = chooseMove(chorister);
    wraith.maxHp = 44; wraith.hp = 38; wraith.statuses.exposed = 2; wraith.moveIndex = 1; wraith.intent = chooseMove(wraith);
    c.enemies = [chorister, crab, wraith];
    c.turn = 3;
    c.playerBlock = 8;
    c.statuses.flame = 2;
    c.energy = 3;
    c.hand = [makeCard('toll'), makeCard('wildfire'), makeCard('glass'), makeCard('twin'), makeCard('dawn')];
    c.drawPile = c.drawPile.slice(0, 7);
    c.discard = [makeCard('swing'), makeCard('kindle'), makeCard('glass'), makeCard('beam')];
    run.log = ['Drowned Chorister: Hymn of Rust.', 'Silt chokes Drowned Chorister for 5.', 'Wren plays Sweeping Beam.', 'Turn 3. The water keeps rising.'];
    run.fx.push({ type: 'damage', target: crab.uid, amount: 12, blocked: 0, big: false },
      { type: 'damage', target: wraith.uid, amount: 7, blocked: 0, big: false },
      { type: 'status', target: 'player', label: 'Flame +2' });
  }
  run.screen = 'combat';
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

fitStage();
render(run);

// Dev hook for play-testing in the console.
window.__game = { get run() { return run; }, actions };
