# Tide Lantern

[![make.fun competition](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Nasijinka/roguelike-deckbuilder-game/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Nasijinka/roguelike-deckbuilder-game/reward.svg)

A roguelike deckbuilder in a drowned bell tower, entered in the make.fun
[best roguelike deckbuilder game](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
competition.

The tide took the tower a century ago. You are Wren, the lantern-keeper, and
tonight you climb its flooded floors with a deck of lamplight, oil and bell
tolls — past silt eels and drowned choristers, through the ferryman's salvage
shop and dry landings where you can stoke a card brighter — to silence the
Mother of Bells, the ninth bell that was never cast.

## How to play

- **Chart a route**: each run generates a branching tower chart of combat,
  elite, rest, shop, mystery and treasure rooms, crowned by the boss.
- **Fight by intent**: every enemy shows exactly what it will do next in the
  pill above its head — plan your block, your Burn and your Silt around it.
- **Build the deck**: win a choice of 3 cards after each fight (34 cards across
  attack, skill and power, three rarities, all upgradeable), collect relics
  and potions, and spend gold at the ferryman's shop.
- **Controls**: click a card (then click a target if asked), or press 1–9.
  Space or E ends your turn, D shows your deck, Esc backs out. Potions are
  clicked in the top bar.

Statuses to combine: **Burn** sears and halves each tick, **Silt** chokes and
fades, **Dim** weakens attacks, **Exposed** takes half again as much damage,
**Waterlogged** saps block, and your own **Flame** and **Dexterity** grow with
power cards like Dawn Chorus, Furnace Heart and the Sunken Sun.

## Run it

Static files, no build step, no network: serve `game/` with any static server,
or use the included one:

```sh
node serve.ts        # then open http://localhost:8080
```

Add `?seed=1234` for a fixed tower. All art is inline SVG drawn in
`game/src/art.js`; all sound is synthesised with WebAudio in
`game/src/audio.js` (bell tolls, lamp whooshes, a drowned-bell music loop).

## Layout

- `game/src/cards.js` — the 34-card pool, rarities, upgrades, rewards
- `game/src/enemies.js` — foes, intent patterns, elites, the boss's enrage
- `game/src/combat.js` — the turn engine: energy, statuses, enemy turns
- `game/src/map.js` — the branching tower chart
- `game/src/state.js` — run flow: rooms, shop, rest, events, rewards
- `game/src/relics.js` — relics and potions
- `game/src/render.js` — every screen, cards, intent pills, floating damage
- `game/src/art.js` — all SVG artwork and icons
- `game/src/audio.js` — synthesised sound effects and music
- `game/src/main.js` — input, screen flow, screenshot staging
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`

MIT licensed. Original names, art, sounds and writing throughout.
