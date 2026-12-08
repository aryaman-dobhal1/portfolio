"use client";
import { useLayoutEffect, useRef, useState } from "react";

/** Architecture as a live flow: columns of nodes, curved links between neighbours, packets riding the links. */
export default function ArchFlow({ arch }: { arch: [string, string][][] }) {
  const root = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<string[]>([]);

  useLayoutEffect(() => {
    const el = root.current; if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const cols = [...el.querySelectorAll<HTMLElement>(".af-col")].map((c) => [...c.querySelectorAll<HTMLElement>(".af-node")].map((n) => n.getBoundingClientRect()));
      const vertical = getComputedStyle(el).flexDirection === "column";
      const out: string[] = [];
      for (let k = 0; k < cols.length - 1; k++) {
        for (const a of cols[k]) for (const b of cols[k + 1]) {
          if (vertical) {
            const x1 = a.left + a.width / 2 - r.left, y1 = a.bottom - r.top, x2 = b.left + b.width / 2 - r.left, y2 = b.top - r.top, my = (y1 + y2) / 2;
            out.push(`M${x1} ${y1}C${x1} ${my} ${x2} ${my} ${x2} ${y2}`);
          } else {
            const x1 = a.right - r.left, y1 = a.top + a.height / 2 - r.top, x2 = b.left - r.left, y2 = b.top + b.height / 2 - r.top, mx = (x1 + x2) / 2;
            out.push(`M${x1} ${y1}C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`);
          }
        }
      }
      setPaths(out);
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    return () => ro.disconnect();
  }, [arch]);

  return (
    <div className="af" ref={root}>
      <svg className="af-svg" aria-hidden="true">
        {paths.map((d, i) => (
          <g key={d}>
            <path d={d} className="af-link" style={{ animationDelay: `${0.2 + i * 0.08}s` }} />
            <circle r="3" className="af-pkt">
              <animateMotion dur={`${1.8 + (i % 3) * 0.5}s`} begin={`${(i * 0.37) % 1.6}s`} repeatCount="indefinite" path={d} />
            </circle>
          </g>
        ))}
      </svg>
      {arch.map((col, k) => (
        <div className="af-col" key={k}>
          <span className="af-tier mono">Stage {k + 1}</span>
          {col.map(([t, s]) => <div className="af-node" key={t}><b>{t}</b><span>{s}</span></div>)}
        </div>
      ))}
    </div>
  );
}
