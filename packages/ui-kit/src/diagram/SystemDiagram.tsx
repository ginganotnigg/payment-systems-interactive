import { useEffect, useMemo, useState } from "react";
import type { GuardId, NodeId, ScenarioTrace, Topology } from "@payment/sim-engine";
import { nodePosition } from "./layout.js";

export interface SystemDiagramProps {
  topology: Topology;
  guards: ReadonlySet<GuardId>;
  trace: ScenarioTrace | null;
  seq: number;
  locale: "en" | "vi";
  highlight?: NodeId[];
  added?: NodeId[];
  onNodeClick?: (id: NodeId) => void;
}

const KIND: Record<string, { en: string; vi: string }> = {
  actor: { en: "Actor", vi: "Người / app" },
  service: { en: "Service", vi: "Dịch vụ" },
  store: { en: "Store", vi: "Kho" },
  external: { en: "Outside", vi: "Bên ngoài" },
};

function caption(message: string | undefined, locale: "en" | "vi"): string | null {
  if (!message) return null;
  if (/^Chapter \d+:/.test(message) || message === "Done" || message === "Scenario finished") {
    return locale === "vi" ? "Bắt đầu kịch bản" : "Scenario start";
  }
  return message;
}

export function SystemDiagram({
  topology,
  guards,
  trace,
  seq,
  locale,
  highlight,
  added,
  onNodeClick,
}: SystemDiagramProps) {
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 720,
  );
  const [travel, setTravel] = useState(1);
  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 720);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const visible = topology.nodes.filter((n) => !n.guard || guards.has(n.guard));
  const frame = trace?.frames.find((f) => f.seq === seq) ?? trace?.frames[trace.frames.length - 1];
  const broken = trace?.firstViolation && frame && frame.seq >= trace.firstViolation.seq;
  const width = mobile ? 320 : 640;
  const height = mobile ? 420 : 340;
  const placed = visible.map((node) => nodePosition(topology, node.id, mobile));
  const viewWidth = Math.max(width, ...placed.map((p) => p.x + 90), 200);
  const viewHeight = Math.max(height, ...placed.map((p) => p.y + 50), 160);
  const fromId = frame?.event.from;
  const toId = frame?.event.to;
  useEffect(() => {
    if (!fromId || !toId || fromId === toId) {
      setTravel(1);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTravel(1);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const next = Math.min(1, (now - start) / 420);
      setTravel(next);
      if (next < 1) raf = requestAnimationFrame(tick);
    };
    setTravel(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seq, fromId, toId]);
  const packet = useMemo(() => {
    if (!fromId || !toId) return null;
    const a = nodePosition(topology, fromId, mobile);
    const b = nodePosition(topology, toId, mobile);
    return { x: a.x + (b.x - a.x) * travel, y: a.y + (b.y - a.y) * travel };
  }, [fromId, toId, topology, mobile, travel]);
  const tableLabel = locale === "vi" ? "Bảng thành phần hệ thống" : "System components";

  return (
    <div className="psi-diagram-wrap">
      <svg className="psi-diagram" viewBox={`0 0 ${viewWidth} ${viewHeight}`} role="img" aria-label="System diagram">
        {topology.zones?.map((zone) => (
          <text key={zone.id} x={12} y={18} className="psi-diagram-zone">
            {zone.label[locale]}
          </text>
        ))}
        {topology.edges
          .filter((e) => !e.guard || guards.has(e.guard))
          .map((edge) => {
            const a = nodePosition(topology, edge.from, mobile);
            const b = nodePosition(topology, edge.to, mobile);
            const active = frame?.event.from === edge.from && frame?.event.to === edge.to;
            return (
              <line
                key={edge.id}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                className={active ? "psi-edge active" : "psi-edge"}
              />
            );
          })}
        {visible.map((node) => {
          const p = nodePosition(topology, node.id, mobile);
          const hot = broken && trace?.firstViolation?.node === node.id;
          const focus = highlight?.includes(node.id);
          const isNew = added?.includes(node.id);
          return (
            <g
              key={node.id}
              transform={`translate(${p.x - 64} ${p.y - 32})`}
              className={`psi-node ${hot ? "broken" : ""} ${focus ? "focus" : ""} ${isNew ? "added" : ""}`}
              onClick={() => onNodeClick?.(node.id)}
            >
              <rect width={128} height={64} rx={14} className={`kind-${node.kind}`} />
              {isNew && (
                <text x={8} y={14} className="psi-node-badge">
                  {locale === "vi" ? "mới" : "new"}
                </text>
              )}
              <text x={64} y={28} textAnchor="middle">
                {node.label[locale]}
              </text>
              <text x={64} y={46} textAnchor="middle" className="psi-node-kind">
                {hot
                  ? locale === "vi"
                    ? "Đang lệch"
                    : "Broken"
                  : KIND[node.kind][locale]}
              </text>
            </g>
          );
        })}
        {packet && <circle className="psi-packet" r={7} cx={packet.x} cy={packet.y} />}
      </svg>
      <ul className="psi-legend">
        <li>{locale === "vi" ? "Người / app" : "Actor"}</li>
        <li>{locale === "vi" ? "Dịch vụ" : "Service"}</li>
        <li>{locale === "vi" ? "Kho" : "Store"}</li>
        <li className="fail">{locale === "vi" ? "Đang lệch" : "Broken"}</li>
      </ul>
      <table className="psi-diagram-table">
        <caption>{tableLabel}</caption>
        <thead>
          <tr>
            <th>{locale === "vi" ? "Thành phần" : "Component"}</th>
            <th>{locale === "vi" ? "Loại" : "Kind"}</th>
          </tr>
        </thead>
        <tbody>
          {visible.map((node) => (
            <tr key={node.id}>
              <td>{node.label[locale]}</td>
              <td>{node.kind}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {frame && caption(frame.event.message, locale) && (
        <p className="psi-diagram-event" aria-live="polite">
          {caption(frame.event.message, locale)}
        </p>
      )}
    </div>
  );
}
