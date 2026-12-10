import { useEffect, useRef, useState } from "react";
import { AISLES, GATE, HEIGHT, NODES, SHELVES, WIDTH, toPoints } from "../lib/storeMap";

const GOODS = ["#e84c2d", "#ffd23f", "#3fa36b", "#f29a38", "#5b8def", "#c75d9b", "#ffffff"];

// Point `t` (0..1) of the way along a list of nodes.
function along(nodes, t) {
  const pts = nodes.map((n) => NODES[n]);
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const total = segs.reduce((a, b) => a + b, 0);
  let d = t * total;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) {
      const k = segs[i] ? Math.min(1, d / segs[i]) : 1;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= segs[i];
  }
  return pts[pts.length - 1];
}

/**
 * route: result of planRoute (optional). current: index of the stop being walked to
 * (route.stops.length means "walking back to the checkout").
 */
export default function StoreMap({ route, current = 0, highlightAisles = [], className = "" }) {
  const legs = route ? [...route.stops.map((s) => s.leg), route.exitLeg] : [];
  const leg = legs[current];
  const [walker, setWalker] = useState(NODES[GATE]);
  const raf = useRef(0);

  useEffect(() => {
    if (!leg || leg.length < 2) {
      setWalker(NODES[leg?.[0] ?? GATE]);
      return;
    }
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setWalker(NODES[leg[leg.length - 1]]);
      return;
    }
    const duration = Math.min(2600, 500 + leg.length * 260);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setWalker(along(leg, 1 - (1 - t) ** 2));
      if (t < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, route]);

  return (
    <svg
      viewBox={`-4 -4 ${WIDTH + 8} ${HEIGHT + 30}`}
      className={`block h-auto w-full ${className}`}
      role="img"
      aria-label={route ? `Store map with your route through ${route.stops.length} stops` : "Store floor plan"}
    >
      <defs>
        <pattern id="goods" width="14" height="10" patternUnits="userSpaceOnUse">
          {GOODS.slice(0, 5).map((c, i) => (
            <rect key={i} x={(i * 3) % 14} y={i % 2 ? 5 : 0} width="4" height="4" rx="1" fill={c} opacity=".85" />
          ))}
        </pattern>
        <filter id="lift" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#0a3a26" floodOpacity=".25" />
        </filter>
      </defs>

      {/* floor */}
      <rect x="0" y="0" width={WIDTH} height={HEIGHT} rx="18" fill="rgb(var(--paper))" stroke="rgb(var(--ink) / .7)" strokeWidth="4" />
      {/* entrance gap in the front wall */}
      <rect x="716" y={HEIGHT - 4} width="70" height="8" fill="rgb(var(--paper))" />
      <text x="751" y={HEIGHT + 20} textAnchor="middle" className="fill-muted font-sans" fontSize="13" fontWeight="600">
        Entrance
      </text>

      {/* checkout counters */}
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${470 + i * 74} 368)`}>
          <rect width="52" height="16" rx="4" fill="rgb(var(--leaf) / .18)" stroke="rgb(var(--leaf) / .5)" />
        </g>
      ))}
      <text x="576" y={HEIGHT + 20} textAnchor="middle" className="fill-muted font-sans" fontSize="13" fontWeight="600">
        Checkout
      </text>

      {/* shelving */}
      {SHELVES.map((s, i) => {
        const lit = highlightAisles.some((a) => {
          const ax = AISLES[a - 1]?.x;
          return ax !== undefined && Math.abs(s.x - ax) < 30 + s.w;
        });
        return (
          <g key={i} filter="url(#lift)">
            <rect x={s.x} y={s.y} width={s.w} height={s.h} rx="6" fill={lit ? "rgb(var(--leaf))" : "rgb(var(--deep))"} />
            <rect x={s.x + 4} y={s.y + 6} width={Math.max(0, s.w - 8)} height={s.h - 12} rx="3" fill="url(#goods)" opacity={lit ? 1 : 0.55} />
            <rect x={s.x} y={s.y} width={s.w} height="4" rx="2" fill="#fff" opacity=".25" />
          </g>
        );
      })}

      {/* aisle signs */}
      {AISLES.map((a) => (
        <g key={a.no} transform={`translate(${a.x} 100)`}>
          <rect x="-15" y="-15" width="30" height="30" rx="8" fill="rgb(var(--lemon))" stroke="rgb(var(--deep))" strokeWidth="2" />
          <text y="6" textAnchor="middle" fontSize="17" fontWeight="700" fill="#0a3a26" className="font-display">
            {a.no}
          </text>
        </g>
      ))}

      {route && (
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {legs.map((l, i) => (
            <polyline
              key={i}
              points={toPoints(l)}
              stroke={i < current ? "rgb(var(--leaf) / .45)" : "rgb(var(--ink) / .22)"}
              strokeWidth={i < current ? 6 : 4}
              strokeDasharray={i < current ? "none" : "2 9"}
            />
          ))}
          {leg && <polyline points={toPoints(leg)} stroke="rgb(var(--tomato))" strokeWidth="7" className="route-live" />}
        </g>
      )}

      {/* stop pins */}
      {route?.stops.map((s, i) => {
        const [x, y] = NODES[s.block];
        const done = i < current;
        const active = i === current;
        return (
          <g key={s.block} transform={`translate(${x} ${y})`}>
            <circle r={active ? 17 : 14} fill={done ? "rgb(var(--leaf))" : active ? "rgb(var(--tomato))" : "rgb(var(--bg))"} stroke={done ? "rgb(var(--leaf))" : "rgb(var(--tomato))"} strokeWidth="3" />
            <text y="5" textAnchor="middle" fontSize="14" fontWeight="700" fill={done || active ? "#fff" : "rgb(var(--tomato))"} className="font-display">
              {done ? "✓" : i + 1}
            </text>
          </g>
        );
      })}

      {/* the shopper */}
      {route && (
        <g transform={`translate(${walker[0]} ${walker[1]})`} style={{ pointerEvents: "none" }}>
          <circle r="11" fill="rgb(var(--lemon))" stroke="#0a3a26" strokeWidth="3" />
          <circle r="4" fill="#0a3a26" />
        </g>
      )}
      {!route && (
        <g transform={`translate(${NODES[GATE][0]} ${NODES[GATE][1]})`}>
          <circle r="11" fill="rgb(var(--lemon))" stroke="#0a3a26" strokeWidth="3" />
          <circle r="4" fill="#0a3a26" />
        </g>
      )}
    </svg>
  );
}
