// Floor plan of the store and the route planner.
// The 28 walk points ("blocks") and the corridors between them are the same graph
// the original ShoppyMart used: 7 vertical aisles joined by a front and a back corridor.
// Items in the database carry a blockNo that is one of these points.

export const WIDTH = 820;
export const HEIGHT = 420;
export const GATE = 28;
const METERS_PER_UNIT = 0.05; // the floor is ~41 m wide
const WALK_SPEED = 1.1; // m/s with a trolley
const SECONDS_PER_PICK = 20;

const COLS = [50, 150, 270, 390, 510, 630, 750];

export const NODES = {
  1: [50, 40], 5: [150, 40], 9: [270, 40], 13: [390, 40], 17: [510, 40], 21: [630, 40], 25: [750, 40],
  2: [50, 140], 6: [150, 140], 10: [270, 140], 14: [390, 140], 18: [510, 140], 22: [630, 140], 26: [750, 140],
  3: [50, 200], 7: [150, 260], 11: [270, 260], 15: [390, 260], 19: [510, 260], 23: [630, 260], 27: [750, 200],
  4: [50, 340], 8: [150, 340], 12: [270, 340], 16: [390, 340], 20: [510, 340], 24: [630, 340], 28: [750, 340],
};

const EDGES = [
  [1, 2], [1, 5], [3, 2], [3, 4], [4, 8], [8, 7], [7, 6], [6, 5], [5, 9], [9, 10], [10, 11], [11, 12],
  [8, 12], [12, 16], [16, 15], [15, 14], [14, 13], [13, 9], [13, 17], [19, 18], [18, 17], [19, 20],
  [24, 20], [24, 23], [23, 22], [22, 21], [17, 21], [21, 25], [25, 26], [26, 27], [27, 28], [24, 28], [16, 20],
];

export const AISLES = [
  { no: 1, name: "Fruits & vegetables", short: "Produce" },
  { no: 2, name: "Dairy & eggs", short: "Dairy" },
  { no: 3, name: "Bakery & breakfast", short: "Bakery" },
  { no: 4, name: "Staples & grains", short: "Staples" },
  { no: 5, name: "Snacks & sweets", short: "Snacks" },
  { no: 6, name: "Beverages", short: "Drinks" },
  { no: 7, name: "Home & personal care", short: "Home" },
].map((a, i) => ({ ...a, x: COLS[i] }));

export const aisleOf = (block) => Math.min(7, Math.ceil(block / 4));

// Shelving units sit between neighbouring aisles, plus one along each side wall.
export const SHELVES = [
  { x: 6, y: 64, w: 22, h: 266 },
  ...COLS.slice(0, -1).map((c, i) => ({ x: c + 24, y: 70, w: COLS[i + 1] - c - 48, h: 248 })),
  { x: 792, y: 64, w: 22, h: 216 },
];

const adj = {};
for (const [u, v] of EDGES) {
  const [x1, y1] = NODES[u];
  const [x2, y2] = NODES[v];
  const w = Math.hypot(x2 - x1, y2 - y1);
  (adj[u] ||= []).push([v, w]);
  (adj[v] ||= []).push([u, w]);
}

function dijkstra(src) {
  const dist = { [src]: 0 };
  const prev = {};
  const done = new Set();
  for (;;) {
    let u = null;
    for (const k in dist) if (!done.has(+k) && (u === null || dist[k] < dist[u])) u = +k;
    if (u === null) break;
    done.add(u);
    for (const [v, w] of adj[u] || []) {
      const d = dist[u] + w;
      if (dist[v] === undefined || d < dist[v]) {
        dist[v] = d;
        prev[v] = u;
      }
    }
  }
  return { dist, prev };
}

const TREES = {};
const tree = (n) => (TREES[n] ||= dijkstra(n));
const distance = (a, b) => tree(a).dist[b] ?? Infinity;
function walk(a, b) {
  const { prev } = tree(a);
  const path = [b];
  while (path[0] !== a) path.unshift(prev[path[0]]);
  return path;
}

const tourLength = (order) =>
  order.reduce((s, n, i) => s + distance(i ? order[i - 1] : GATE, n), 0) +
  (order.length ? distance(order[order.length - 1], GATE) : 0);

// Visit every block once, starting and ending at the gate:
// nearest-neighbour start, then 2-opt until no swap shortens the walk.
function orderStops(blocks) {
  const left = [...blocks];
  const order = [];
  let at = GATE;
  while (left.length) {
    left.sort((a, b) => distance(at, a) - distance(at, b));
    at = left.shift();
    order.push(at);
  }
  let improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < order.length - 1; i++) {
      for (let j = i + 1; j < order.length; j++) {
        const next = [...order.slice(0, i), ...order.slice(i, j + 1).reverse(), ...order.slice(j + 1)];
        if (tourLength(next) + 1e-6 < tourLength(order)) {
          order.splice(0, order.length, ...next);
          improved = true;
        }
      }
    }
  }
  return order;
}

/**
 * cart: [{ id, name, block, qty, ... }]
 * returns { stops: [{ block, aisle, items, leg: [nodes from previous stop] }], exitLeg, meters, minutes }
 */
export function planRoute(cart) {
  const byBlock = {};
  for (const item of cart) {
    const b = NODES[item.block] && item.block !== GATE ? item.block : 27;
    (byBlock[b] ||= []).push(item);
  }
  const order = orderStops(Object.keys(byBlock).map(Number));
  let from = GATE;
  const stops = order.map((block) => {
    const leg = walk(from, block);
    from = block;
    return { block, aisle: aisleOf(block), items: byBlock[block], leg };
  });
  const exitLeg = walk(from, GATE);
  const meters = Math.round(tourLength(order) * METERS_PER_UNIT);
  const picks = cart.length;
  const minutes = Math.max(1, Math.round((meters / WALK_SPEED + picks * SECONDS_PER_PICK) / 60));
  return { stops, exitLeg, meters, minutes };
}

export const toPoints = (nodes) => nodes.map((n) => NODES[n].join(",")).join(" ");
