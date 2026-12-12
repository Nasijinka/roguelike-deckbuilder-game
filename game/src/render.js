// render.js — draws every screen from run state: title, tower chart, combat,
// rewards, shop, rest, events, victory and defeat. Buttons carry data-action
// attributes; main.js owns the clicking. The fx queue from combat.js becomes
// floating damage numbers, hit flashes and screen shake here.

import { CARDS, RARITY_LABEL, cardCost, cardName, cardText } from './cards.js';
import { RELICS, POTIONS } from './relics.js';
import { NODE_INFO } from './map.js';
import { iconSvg, playerSvg, enemySvg, STATUS_INFO } from './art.js';
import { intentText, livingEnemies } from './combat.js';
import { availableNodeIds } from './state.js';
import { musicPlaying } from './audio.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function backdropHtml() {
  let motes = '';
  for (let i = 0; i < 26; i++) {
    const left = (i * 173) % 1240 + 14;
    const top = 120 + ((i * 97) % 430);
    const size = 3 + (i % 4);
    motes += `<span class="mote" style="left:${left}px;top:${top}px;width:${size}px;height:${size}px;animation-duration:${5 + (i % 5)}s;animation-delay:${(i % 7) * 0.7}s"></span>`;
  }
  return `<div class="backdrop-scene"><div class="arches">${'<div class="arch"></div>'.repeat(5)}</div>
    <div class="waterline"></div>${motes}</div>`;
}

export function topbarHtml(run) {
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  const relics = run.relics.map((id) =>
    `<span class="relic-chip" data-tip="<b>${esc(RELICS[id].name)}</b><br>${esc(RELICS[id].text)}">${iconSvg(RELICS[id].icon)}</span>`).join('');
  const potions = [0, 1, 2].map((i) => {
    const id = run.potions[i];
    if (!id) return '<span class="potion-chip empty"></span>';
    return `<button class="potion-chip" data-action="potion" data-arg="${i}" style="color:${POTIONS[id].color}"
      data-tip="<b>${esc(POTIONS[id].name)}</b><br>${esc(POTIONS[id].text)}">${iconSvg(POTIONS[id].icon)}</button>`;
  }).join('');
  return `<div class="topbar">
    <div class="game-title">${iconSvg('lamp')}TIDE LANTERN</div>
    <div class="hp-wrap"><span class="hud-stat" style="color:#ff9a8a">${iconSvg('heart')}</span>
      <div class="hp-bar"><div class="hp-fill" style="width:${hpPct}%"></div></div>
      <span class="hud-stat">${run.hp}/${run.maxHp}</span></div>
    <span class="hud-stat gold-stat">${iconSvg('coin')}${run.gold}</span>
    <span class="hud-stat floor-stat">${iconSvg('bell')}Floor ${Math.max(1, run.floor)} / 10</span>
    <div class="relic-row">${relics}</div>
    <div class="potion-row">${potions}</div>
    <button class="hud-btn" data-action="deck">${iconSvg('deck')}Deck ${run.deck.length}</button>
    <button class="hud-btn" data-action="music">${iconSvg('bell')}${musicPlaying() ? 'Music on' : 'Music'}</button>
    <button class="hud-btn" data-action="help">?</button>
  </div>`;
}

export function cardHtml(card, opts = {}) {
  const def = CARDS[card.id];
  const size = opts.size || '';
  const key = opts.key ? `<span class="card-key">${opts.key}</span>` : '';
  const action = opts.action ? `data-action="${opts.action}" data-arg="${opts.arg}"` : '';
  const style = opts.style ? `style="${opts.style}"` : '';
  const cls = ['card', `type-${def.type}`, `rarity-${def.rarity}`, size, opts.cls || ''].join(' ');
  return `<div class="${cls}" ${action} ${style} ${opts.attrs || ''}>
    <div class="card-cost">${cardCost(card)}</div>${key}
    <div class="card-name">${esc(cardName(card))}</div>
    <div class="card-art">${iconSvg(def.icon)}</div>
    <div class="card-type">${def.type}</div>
    <div class="card-text">${esc(cardText(card))}</div>
    <div class="card-rarity">${RARITY_LABEL[def.rarity]}</div>
  </div>`;
}

function statusChips(statuses) {
  const chips = [];
  for (const [key, value] of Object.entries(statuses)) {
    if (!value || value <= 0 || !STATUS_INFO[key]) continue;
    const [label, icon, color] = STATUS_INFO[key];
    chips.push(`<span class="status-chip" style="--c:${color}">${iconSvg(icon)}${label} ${value}</span>`);
  }
  return `<div class="status-row">${chips.join('')}</div>`;
}

function hpPlate(name, hp, maxHp, block, isPlayer, extra = '') {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  const blockBadge = block > 0 ? `<span class="block-badge">${iconSvg('shield')}${block}</span>` : '';
  return `<div class="fighter-plate">
    <div class="fighter-name">${esc(name)}${extra}</div>
    <div class="fighter-hp ${isPlayer ? 'player' : ''}">${blockBadge}
      <div class="fill" style="width:${pct}%"></div>
      <div class="hp-text">${hp} / ${maxHp}</div>
    </div></div>`;
}

function playerFighterHtml(run) {
  const c = run.combat;
  return `<div class="fighter player-fighter" data-anchor="player">
    ${playerSvg()}
    ${hpPlate('Wren, Lantern-Keeper', run.hp, run.maxHp, c.playerBlock, true)}
    ${statusChips(c.statuses)}
  </div>`;
}

const ENEMY_SLOTS = { 1: [800], 2: [668, 952], 3: [596, 836, 1076], 4: [540, 748, 956, 1120] };

function enemyFighterHtml(run, enemy, index, total) {
  const c = run.combat;
  const selected = run.selectedCard >= 0 ? c.hand[run.selectedCard] : null;
  const needsTarget = selected && CARDS[selected.id].target === 'enemy';
  const intent = intentText(enemy);
  const move = enemy.intent;
  const left = (ENEMY_SLOTS[Math.min(4, total)] || ENEMY_SLOTS[1])[index] || 800;
  const scale = enemy.boss ? 1.24 : Math.min(enemy.scale, 1.52);
  const bottom = enemy.boss ? 216 : 246;
  const tag = enemy.boss ? ' <span class="elite-tag">· BOSS</span>' : enemy.elite ? ' <span class="elite-tag">· ELITE</span>' : '';
  const enraged = enemy.enraged ? ' <span class="elite-tag">ENRAGED</span>' : '';
  return `<div class="fighter enemy-fighter ${enemy.hp <= 0 ? 'dead' : ''} ${needsTarget && enemy.hp > 0 ? 'targetable' : ''}"
      data-anchor="${enemy.uid}" data-action="enemy" data-arg="${enemy.uid}"
      style="left:${left}px;bottom:${bottom}px;--scale:${scale}">
    ${enemy.hp > 0 ? `<div><span class="intent-pill ${intent.kind}">${iconSvg(intent.icon)}${esc(intent.label)}</span>
      <span class="intent-name">${esc(move ? move.label.toUpperCase() : '')}</span></div>` : ''}
    ${enemySvg(enemy.art)}
    ${hpPlate(enemy.name, enemy.hp, enemy.maxHp, enemy.block, false, tag + enraged)}
    ${statusChips(enemy.statuses)}
  </div>`;
}

function combatHtml(run) {
  const c = run.combat;
  const selected = run.selectedCard >= 0 ? c.hand[run.selectedCard] : null;
  const aiming = selected && CARDS[selected.id].target === 'enemy' && livingEnemies(run).length > 1;
  const handCards = c.hand.map((card, i) => {
    const mid = (c.hand.length - 1) / 2;
    const rot = (i - mid) * 3.4;
    const lift = Math.abs(i - mid) * 5;
    const playable = cardCost(card) <= c.energy;
    return cardHtml(card, {
      key: i + 1,
      action: 'card',
      arg: i,
      cls: `${playable ? '' : 'unplayable'} ${i === run.selectedCard ? 'selected' : ''}`,
      style: `transform:rotate(${rot}deg) translateY(${lift}px);animation-delay:${i * 0.05}s;z-index:${10 + i}`,
    });
  }).join('');
  const enemies = c.enemies.map((e, i) => enemyFighterHtml(run, e, i, c.enemies.length)).join('');
  const log = run.log.slice(-4).map((line) => `<div>${esc(line)}</div>`).join('');
  const kindLabel = c.kind === 'boss' ? 'THE NINTH BELL' : c.kind === 'elite' ? 'ELITE ENCOUNTER' : `FLOOR ${run.floor}`;
  return `${topbarHtml(run)}
  <div class="combat-scene" id="combat-scene">
    <div class="combat-log">${log}</div>
    <div class="turn-banner">${kindLabel} · TURN ${c.turn}</div>
    ${playerFighterHtml(run)}
    ${enemies}
    ${aiming ? `<div class="aim-hint">Choose a target for ${esc(cardName(selected))} — or press Esc</div>` : ''}
    <div class="hand-zone">
      <div class="energy-orb"><div><div class="energy-num">${c.energy}/${c.maxEnergy}</div><div class="energy-label">ENERGY</div></div></div>
      <div class="pile draw-pile">${iconSvg('deck')}<span class="pile-count">${c.drawPile.length}</span><span class="pile-label">DRAW</span></div>
      <div class="hand">${handCards}</div>
      <div class="pile discard-pile">${iconSvg('swirl')}<span class="pile-count">${c.discard.length}</span><span class="pile-label">DISCARD</span></div>
      <button class="end-turn-btn" data-action="end-turn">End Turn<small>SPACE / E</small></button>
    </div>
  </div>`;
}

function mapHtml(run) {
  const available = new Set(availableNodeIds(run));
  const nodes = Object.values(run.map.nodes);
  let paths = '';
  for (const node of nodes) {
    for (const nextId of node.next) {
      const target = run.map.nodes[nextId];
      const walked = node.visited && target.visited;
      const ahead = available.has(target.id) && (node.current || !run.currentNodeId);
      paths += `<line x1="${node.x}" y1="${node.y + 36}" x2="${target.x}" y2="${target.y + 36}"
        stroke="${walked ? '#ffca6a' : ahead ? 'rgba(255,202,106,.75)' : 'rgba(159,216,232,.34)'}"
        stroke-width="${walked || ahead ? 4 : 2.5}" stroke-dasharray="${walked ? '0' : '7 7'}" stroke-linecap="round"/>`;
    }
  }
  const nodeHtml = nodes.map((node) => {
    const info = NODE_INFO[node.kind];
    const isAvailable = available.has(node.id) && !node.visited;
    return `<button class="map-node kind-${node.kind} ${node.visited ? 'visited' : ''} ${node.current ? 'current' : ''} ${isAvailable ? 'available' : ''}"
      style="left:${node.x}px;top:${node.y + 36}px" ${isAvailable ? `data-action="node" data-arg="${node.id}"` : ''}
      data-tip="<b>${info.label}</b><br>${info.hint}">${iconSvg(info.icon)}</button>`;
  }).join('');
  const legend = ['combat', 'elite', 'rest', 'shop', 'event', 'treasure', 'boss'].map((kind) => {
    const info = NODE_INFO[kind];
    return `<div class="legend-row"><span class="legend-dot">${iconSvg(info.icon)}</span>
      <span>${info.label}<small>${info.hint}</small></span></div>`;
  }).join('');
  return `${topbarHtml(run)}
  <div class="map-layout">
    <div class="map-chart panel">
      <svg class="paths" viewBox="0 0 792 634">${paths}</svg>
      ${nodeHtml}
    </div>
    <div class="map-side panel">
      <h2>The Drowned Tower</h2>
      <p>${run.currentNodeId ? 'Choose the next room. Every path climbs to the ninth bell — pick the one your deck can survive.' : 'The flood door stands open. Choose your first room, keeper.'}</p>
      <div class="legend">${legend}</div>
      <div class="run-summary">
        Deck: <b>${run.deck.length} cards</b> · Relics: <b>${run.relics.length}</b><br>
        Rooms cleared: <b>${run.stats.rooms}</b> · Foes sunk: <b>${run.stats.kills}</b>
      </div>
    </div>
  </div>`;
}

function rewardHtml(run) {
  const reward = run.reward;
  const loot = [];
  if (reward.gold) loot.push(`<span class="loot-chip">${iconSvg('coin')}+${reward.gold} gold</span>`);
  if (reward.relic) loot.push(`<span class="loot-chip">${iconSvg(RELICS[reward.relic].icon)}${esc(RELICS[reward.relic].name)}</span>`);
  if (reward.potion) loot.push(`<span class="loot-chip">${iconSvg('drop')}A potion</span>`);
  const cards = reward.cards.map((id, i) =>
    cardHtml({ id, up: false }, { size: 'big', action: 'reward-card', arg: id, key: i + 1 })).join('');
  return `${topbarHtml(run)}
  <div class="center-screen">
    <div class="screen-title">${esc(reward.title)}</div>
    <div class="screen-sub">${reward.cards.length ? 'Choose a card for your deck' : 'The way up is clear'}</div>
    ${loot.length ? `<div class="reward-loot">${loot.join('')}</div>` : ''}
    ${cards ? `<div class="reward-cards">${cards}</div>` : ''}
    <div class="skip-row">
      ${reward.cards.length ? '<button class="ghost-btn" data-action="reward-card" data-arg="">Skip the card</button>' : ''}
      ${!reward.cards.length ? '<button class="big-btn" data-action="reward-card" data-arg="">Climb on</button>' : ''}
    </div>
  </div>`;
}

function shopHtml(run) {
  const shop = run.shop;
  const cards = shop.cards.map((item, i) => {
    if (item.sold) return `<div class="shop-item"><div class="card mini" style="display:grid;place-items:center"><span class="sold-stamp">SOLD</span></div></div>`;
    return `<div class="shop-item">${cardHtml({ id: item.id, up: false }, { size: 'mini', action: 'buy-card', arg: i })}
      <div><span class="price-tag ${run.gold < item.price ? 'cant' : ''}">${iconSvg('coin')}${item.price}</span></div></div>`;
  }).join('');
  const relicShelf = shop.relic ? `<div class="shelf-item panel">
      <span class="relic-chip">${iconSvg(RELICS[shop.relic].icon)}</span>
      <div><h3>${esc(RELICS[shop.relic].name)}</h3><p>${esc(RELICS[shop.relic].text)}</p>
      ${shop.relicSold ? '<span class="sold-stamp">SOLD</span>' :
        `<button class="price-tag ${run.gold < shop.relicPrice ? 'cant' : ''}" data-action="buy-relic">${iconSvg('coin')}${shop.relicPrice}</button>`}
      </div></div>` : '';
  const potionShelf = `<div class="shelf-item panel">
      <span class="potion-chip" style="color:${POTIONS[shop.potion].color}">${iconSvg(POTIONS[shop.potion].icon)}</span>
      <div><h3>${esc(POTIONS[shop.potion].name)}</h3><p>${esc(POTIONS[shop.potion].text)}</p>
      ${shop.potionSold ? '<span class="sold-stamp">SOLD</span>' :
        `<button class="price-tag ${run.gold < shop.potionPrice ? 'cant' : ''}" data-action="buy-potion">${iconSvg('coin')}${shop.potionPrice}</button>`}
      </div></div>`;
  const removeShelf = `<div class="shelf-item panel">
      <span class="relic-chip">${iconSvg('swirl')}</span>
      <div><h3>Card Removal</h3><p>The ferryman will keep one card from your deck, forever.</p>
      ${shop.removed ? '<span class="sold-stamp">DONE</span>' :
        `<button class="price-tag ${run.gold < shop.removePrice ? 'cant' : ''}" data-action="remove-open">${iconSvg('coin')}${shop.removePrice}</button>`}
      </div></div>`;
  return `${topbarHtml(run)}
  <div class="center-screen">
    <div class="screen-title">The Ferryman\u2019s Salvage</div>
    <div class="screen-sub">“Everything drowned is for sale. Everything.” &nbsp;·&nbsp; You carry <b style="color:#ffd98a">${run.gold} gold</b></div>
    <div class="shop-grid">${cards}</div>
    <div class="shop-shelf">${relicShelf}${potionShelf}${removeShelf}</div>
    <div class="skip-row"><button class="big-btn" data-action="leave-room">Climb on</button></div>
  </div>`;
}

function restHtml(run) {
  if (run.rest.done) {
    return `${topbarHtml(run)}<div class="center-screen">
      <div class="screen-title">A Dry Landing</div>
      <div class="screen-sub">The lantern burns steady. The water waits below.</div>
      <div class="skip-row"><button class="big-btn" data-action="leave-room">Climb on</button></div>
    </div>`;
  }
  return `${topbarHtml(run)}<div class="center-screen">
    <div class="screen-title">A Dry Landing</div>
    <div class="screen-sub">Above the waterline, for once. Rest, or stoke the flame.</div>
    <div class="choice-row">
      <button class="choice-card panel" data-action="rest-heal">${iconSvg('camp')}
        <h3>Rest</h3><p>Dry your coat and sleep. Heal ${Math.round(run.maxHp * 0.3)} HP (30% of max).</p></button>
      <button class="choice-card panel" data-action="rest-upgrade-open">${iconSvg('flame')}
        <h3>Stoke the Flame</h3><p>Upgrade a card in your deck. It burns brighter for the rest of the run.</p></button>
    </div>
  </div>`;
}

function eventHtml(run) {
  const event = run.event;
  const choices = event.def.choices.map((choice, i) =>
    `<button class="choice-card panel" data-action="event-choice" data-arg="${i}">
       <h3>${esc(choice.label)}</h3><p>${esc(choice.detail)}</p></button>`).join('');
  return `${topbarHtml(run)}<div class="center-screen">
    <div class="screen-title">${esc(event.def.title)}</div>
    <p class="event-text">${esc(event.def.text)}</p>
    ${event.resolved === null
      ? `<div class="choice-row">${choices}</div>`
      : `<div class="event-result">${esc(event.resolved)}</div>
         <div class="skip-row"><button class="big-btn" data-action="leave-room">Climb on</button></div>`}
  </div>`;
}

function titleHtml(run) {
  return `<div class="title-screen">
    <div class="title-name">TIDE LANTERN</div>
    <div class="title-tag">A roguelike deckbuilder in a drowned bell tower</div>
    <div class="title-art">${playerSvg()}</div>
    <div class="title-how">
      <span class="how-chip">${iconSvg('deck')}Build your deck</span>
      <span class="how-chip">${iconSvg('sword')}Read enemy intents</span>
      <span class="how-chip">${iconSvg('bell')}Silence the ninth bell</span>
    </div>
    <button class="big-btn" data-action="start">Begin the Descent</button>
    <div class="seed-note">Seed ${run.seed} · Click cards or press 1–9 · Space ends your turn · Every run charts a new tower</div>
  </div>`;
}

function endHtml(run, won) {
  const stats = [
    [run.stats.rooms, 'Rooms climbed'],
    [run.stats.kills, 'Foes sunk'],
    [run.stats.cardsPlayed, 'Cards played'],
    [run.deck.length, 'Deck size'],
    [run.stats.goldEarned, 'Gold earned'],
  ].map(([num, lbl]) => `<div class="stat-box panel"><div class="num">${num}</div><div class="lbl">${lbl}</div></div>`).join('');
  return `${topbarHtml(run)}<div class="center-screen">
    <div class="screen-title" style="font-size:56px">${won ? 'THE NINTH BELL IS SILENT' : 'THE LANTERN GOES OUT'}</div>
    <p class="event-text">${won
      ? 'Dawn comes up through the flood like a held breath released. Wren hangs her lantern on the ninth bell, and for the first time in a century, the tower is only a tower.'
      : 'The water closes over the light. Somewhere above, a bell tolls once — for the next keeper, who will find your deck still warm.'}</p>
    <div class="end-stats">${stats}</div>
    <button class="big-btn" data-action="restart">New Run</button>
  </div>`;
}

export function overlayHtml(run) {
  if (!run.overlay) return '';
  if (run.overlay === 'help') {
    return `<div class="screen-title">How to Play</div>
    <div class="help-grid">
      <span><b>Goal</b> — climb 10 floors and defeat the Mother of Bells.</span>
      <span><b>Energy</b> — 3 per turn. Cards cost the number in the brass orb.</span>
      <span><b>Play cards</b> — click a card, or press 1–9. Targeted cards then ask for an enemy.</span>
      <span><b>Intents</b> — the pill above each enemy is exactly what it will do next.</span>
      <span><b>Block</b> — absorbs damage, then fades at the start of your turn.</span>
      <span><b>Burn / Silt</b> — damage over time. Burn halves each tick; Silt fades by 1.</span>
      <span><b>Dim / Exposed</b> — Dim weakens attacks by 25%; Exposed takes 50% more.</span>
      <span><b>End turn</b> — Space, E, or the brass button. Unplayed cards are discarded.</span>
      <span><b>Potions</b> — click one in the top bar during combat.</span>
      <span><b>Deck</b> — D or the Deck button. Esc closes overlays.</span>
    </div>
    <div class="skip-row"><button class="big-btn" data-action="close-overlay">Back</button></div>`;
  }
  const mode = run.overlay; // 'deck' | 'upgrade' | 'remove'
  const titles = { deck: 'Your Deck', upgrade: 'Choose a Card to Upgrade', remove: 'Choose a Card to Remove' };
  const action = mode === 'upgrade' ? 'rest-upgrade' : mode === 'remove' ? 'remove-card' : '';
  const cards = run.deck.map((card, i) => {
    if (mode === 'upgrade' && card.up) return '';
    return cardHtml(card, { size: 'mini', action: action || undefined, arg: i });
  }).join('');
  return `<div class="screen-title">${titles[mode] || 'Your Deck'}</div>
    <div class="screen-sub">${run.deck.length} cards · ${run.relics.length} relics · ${run.gold} gold</div>
    <div class="deck-grid">${cards}</div>
    <div class="skip-row"><button class="big-btn" data-action="close-overlay">Back</button></div>`;
}

export function render(run) {
  const screen = document.getElementById('screen');
  document.getElementById('backdrop').innerHTML = backdropHtml();
  let html = '';
  switch (run.screen) {
    case 'title': html = titleHtml(run); break;
    case 'map': html = mapHtml(run); break;
    case 'combat': html = combatHtml(run); break;
    case 'reward': html = rewardHtml(run); break;
    case 'shop': html = shopHtml(run); break;
    case 'rest': html = restHtml(run); break;
    case 'event': html = eventHtml(run); break;
    case 'victory': html = endHtml(run, true); break;
    case 'defeat': html = endHtml(run, false); break;
    default: html = titleHtml(run);
  }
  screen.innerHTML = html;
  const overlay = document.getElementById('overlay');
  if (run.overlay) {
    overlay.innerHTML = overlayHtml(run);
    overlay.classList.remove('hidden');
  } else {
    overlay.innerHTML = '';
    overlay.classList.add('hidden');
  }
  drainFx(run);
}

// Turn queued combat events into floating numbers over the right fighter.
function drainFx(run) {
  const layer = document.getElementById('floaters');
  if (!run.fx.length) return;
  const events = run.fx.splice(0, run.fx.length);
  let shake = false;
  events.forEach((event, i) => {
    let text = '';
    let cls = '';
    if (event.type === 'damage') {
      if (event.amount > 0) { text = `-${event.amount}`; cls = `damage ${event.big ? 'big' : ''}`; }
      else if (event.blocked > 0) { text = 'Blocked'; cls = 'blocked'; }
      if (event.big) shake = true;
    } else if (event.type === 'block') { text = `+${event.amount} Block`; cls = 'block'; }
    else if (event.type === 'heal') { text = `+${event.amount} HP`; cls = 'heal'; }
    else if (event.type === 'status') { text = event.label; cls = 'status'; }
    else if (event.type === 'play') { text = event.label; cls = 'played'; }
    if (!text) return;
    const anchor = event.target
      ? document.querySelector(`[data-anchor="${event.target}"]`)
      : null;
    const el = document.createElement('div');
    el.className = `floater ${cls}`;
    el.textContent = text;
    if (anchor) {
      const stage = document.getElementById('stage').getBoundingClientRect();
      const rect = anchor.getBoundingClientRect();
      const scale = stage.width / 1280;
      el.style.left = `${(rect.left + rect.width / 2 - stage.left) / scale + (i % 3 - 1) * 34}px`;
      el.style.top = `${(rect.top - stage.top) / scale + 108 + (i % 2) * 34}px`;
      if (event.type === 'damage' && event.amount > 0) {
        anchor.classList.add('hit-flash');
        setTimeout(() => anchor.classList.remove('hit-flash'), 240);
      }
    } else {
      el.style.left = '640px';
      el.style.top = '330px';
    }
    el.style.animationDelay = `${i * 0.09}s`;
    layer.appendChild(el);
    if (!document.getElementById('stage').classList.contains('shot')) {
      setTimeout(() => el.remove(), 1700 + i * 90);
    }
  });
  if (shake) {
    const scene = document.getElementById('combat-scene');
    if (scene) {
      scene.classList.add('shake');
      setTimeout(() => scene.classList.remove('shake'), 420);
    }
  }
}
