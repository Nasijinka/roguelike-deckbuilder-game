// map.js — the tower chart: branching rows of rooms Wren climbs from the
// flooded door (bottom) to the Mother of Bells (top). Every row links to the
// next, so a run is a route you choose, not a corridor you endure.

export const NODE_INFO = {
  combat:   { label: 'Combat', icon: 'sword', hint: 'Drowned things nest here. Win a card.' },
  elite:    { label: 'Elite', icon: 'skull', hint: 'A named horror. Win a relic.' },
  rest:     { label: 'Rest', icon: 'camp', hint: 'Dry your coat: heal, or stoke a card stronger.' },
  shop:     { label: 'Shop', icon: 'shop', hint: 'The ferryman sells salvage for gold.' },
  event:    { label: 'Mystery', icon: 'question', hint: 'Something glints under the water.' },
  treasure: { label: 'Treasure', icon: 'chest', hint: 'A strongbox, unguarded. Probably.' },
  boss:     { label: 'The Ninth Bell', icon: 'bell', hint: 'The Mother of Bells waits. End the run, one way or another.' },
};

const ROWS = 9; // climbable rows between the door and the boss

export function generateMap(rng) {
  const rows = [];
  for (let r = 0; r < ROWS; r++) {
    const width = r === 0 ? 3 : rng.int(3, 4);
    const row = [];
    for (let i = 0; i < width; i++) {
      row.push({
        id: `r${r}n${i}`, row: r, col: i, kind: pickKind(rng, r),
        x: 0, y: 0, next: [], visited: false, current: false,
      });
    }
    rows.push(row);
  }
  // Guarantee the run offers its beats: a shop mid-climb, a rest before the
  // boss, at least one elite and one treasure somewhere in the middle rows.
  forceKind(rng, rows, 4, 'shop');
  forceKind(rng, rows, ROWS - 1, 'rest');
  forceKind(rng, rows, rng.int(3, 6), 'elite');
  forceKind(rng, rows, rng.int(2, 6), 'treasure');

  const boss = { id: 'boss', row: ROWS, col: 0, kind: 'boss', x: 0, y: 0, next: [], visited: false, current: false };
  const allRows = [...rows, [boss]];

  // Link each node to one or two nodes in the row above, favouring neighbours
  // so paths braid instead of teleporting across the chart.
  for (let r = 0; r < allRows.length - 1; r++) {
    const here = allRows[r];
    const above = allRows[r + 1];
    for (const node of here) {
      const sorted = above.slice().sort((a, b) => Math.abs(colFrac(a, above) - colFrac(node, here)) - Math.abs(colFrac(b, above) - colFrac(node, here)));
      node.next.push(sorted[0].id);
      if (above.length > 1 && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // No orphan rooms: anything above with no incoming path gets one.
    for (const target of above) {
      if (!here.some((n) => n.next.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(colFrac(a, here) - colFrac(target, above)) - Math.abs(colFrac(b, here) - colFrac(target, above)))[0];
        nearest.next.push(target.id);
      }
    }
  }

  // Lay out in a 760x560 chart area; boss crowns the top, door at the bottom.
  for (const row of allRows) {
    for (const node of row) {
      const frac = colFrac(node, row);
      node.x = 90 + frac * 580 + (node.kind === 'boss' ? 0 : rng.int(-14, 14));
      node.y = 520 - node.row * 56;
    }
  }
  boss.x = 380;
  boss.y = 44;

  const nodes = {};
  for (const row of allRows) for (const node of row) nodes[node.id] = node;
  return { rows: allRows, nodes, bossId: 'boss', totalRows: ROWS };
}

function colFrac(node, row) {
  return row.length === 1 ? 0.5 : node.col / (row.length - 1);
}

function pickKind(rng, row) {
  if (row === 0) return 'combat';
  if (row === ROWS - 1) return rng.weighted([['rest', 55], ['combat', 45]]);
  return rng.weighted([
    ['combat', 46], ['event', 16], ['rest', 12],
    ['shop', 9], ['elite', 10], ['treasure', 7],
  ]);
}

function forceKind(rng, rows, row, kind) {
  const nodes = rows[row];
  if (nodes.some((n) => n.kind === kind)) return;
  rng.pick(nodes).kind = kind;
}

// Nodes Wren may step to next: row 0 at the start, then whatever the current
// node links to.
export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  return map.nodes[currentId].next.slice();
}
