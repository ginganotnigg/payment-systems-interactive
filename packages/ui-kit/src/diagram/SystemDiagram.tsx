import { useEffect, useMemo, useState } from "react";
import type { GuardId, NodeId, ScenarioTrace, Topology } from "@payment/sim-engine";
import { humanCaption } from "./captions.js";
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

const ROLE: Record<string, { en: string; vi: string }> = {
  client: { en: "Client", vi: "Khách" },
  app: { en: "App server", vi: "Máy chủ ứng dụng" },
  db: { en: "Database", vi: "Cơ sở dữ liệu" },
  bank: { en: "Bank server", vi: "Máy chủ ngân hàng" },
  extra: { en: "Added in this lesson", vi: "Thêm trong bài" },
};

const FACE: Record<string, { top: string; left: string; right: string }> = {
  actor: { top: "#4d86b8", left: "#2b5678", right: "#1f415c" },
  service: { top: "#8b78c9", left: "#56498a", right: "#40386a" },
  store: { top: "#4aaf8d", left: "#2d7560", right: "#215748" },
  external: { top: "#d4a24a", left: "#8d6828", right: "#6b4e1d" },
};

const CROWD_TONES = ["#f0c36a", "#8fd0ff", "#f4a6c1", "#9be7c4", "#d7b4ff", "#ffd08a", "#f7f1e4"];

function money(amount: number, locale: "en" | "vi"): string {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US").format(amount);
}

function nodeMoney(id: NodeId, balances: Record<string, number> | undefined, locale: "en" | "vi"): string | null {
  if (!balances) return null;
  const customer = balances.client ?? balances["client-wallet"] ?? balances.customer;
  const shop = balances.merchant;
  if (id === "client" && balances.amount !== undefined) return money(balances.amount, locale);
  if (id === "client" && customer !== undefined) {
    return money(customer, locale);
  }
  if (id === "wallet") {
    if (balances.shares !== undefined) return `${locale === "vi" ? "Tổng" : "Total"} ${money(balances.shares, locale)}`;
    if (customer !== undefined && shop !== undefined) {
      return `${locale === "vi" ? "Khách" : "Cust."} ${money(customer, locale)} · ${locale === "vi" ? "CH" : "Shop"} ${money(shop, locale)}`;
    }
    if (shop !== undefined) return `${locale === "vi" ? "Cửa hàng" : "Shop"} ${money(shop, locale)}`;
  }
  if (id === "ledger") {
    if (balances.ledger !== undefined) return money(balances.ledger, locale);
    if (customer !== undefined && shop !== undefined) {
      return `${locale === "vi" ? "Khách" : "Cust."} ${money(customer, locale)} · ${locale === "vi" ? "CH" : "Shop"} ${money(shop, locale)}`;
    }
  }
  if (id === "bank" && balances.bank !== undefined) return money(balances.bank, locale);
  if (id === "api" && balances.held !== undefined && balances.held > 0) {
    return `${locale === "vi" ? "Giữ" : "Held"} ${money(balances.held, locale)}`;
  }
  return null;
}

function isClientCrowd(node: { id: string; kind: string; label: { en: string } }): boolean {
  if (node.kind !== "actor") return false;
  return !/amount|splitter/i.test(node.label.en);
}

function clientPeople(nodeId: string): number {
  if (nodeId === "client") return 8;
  return 6;
}

function visualNodeId(id: string | undefined, visibleIds?: string[]): string | undefined {
  if (id === "worker-a" || id === "worker-b") return "client";
  if (id === "webhook" && visibleIds && !visibleIds.includes("webhook")) return "api";
  return id;
}

function nodeRole(node: { id: string; kind: string; label: { en: string; vi: string } }): keyof typeof ROLE {
  if (isClientCrowd(node)) return "client";
  const text = `${node.id} ${node.label.en} ${node.label.vi}`.toLowerCase();
  if (node.id === "bank") return "bank";
  if (node.id === "api" && /app server|máy chủ ứng dụng/.test(text)) return "app";
  if (node.kind === "store" && !/amount|shares|số tiền|các phần/.test(text)) return "db";
  return "extra";
}

function Person({ x, y, tone }: { x: number; y: number; tone: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(0.48)`} className="psi-person">
      <ellipse cx={0} cy={26} rx={7} ry={3} fill="#0b1016" opacity={0.35} />
      <circle cx={0} cy={0} r={7.5} fill={tone} />
      <path d="M-8 10 Q0 5 8 10 L7 24 L-7 24 Z" fill={tone} />
    </g>
  );
}

function BuildingIcon({ kind }: { kind: string }) {
  if (kind === "store") {
    return (
      <g className="psi-building-icon" fill="none" stroke="#f4efe6" strokeWidth={1.5}>
        <ellipse cx={0} cy={-5} rx={8} ry={3} />
        <path d="M-8 -5 V6 C-8 8 8 8 8 6 V-5" />
      </g>
    );
  }
  if (kind === "external") {
    return (
      <g className="psi-building-icon" fill="none" stroke="#f4efe6" strokeWidth={1.5}>
        <path d="M-8 6 V-1 L0 -7 L8 -1 V6 Z" />
        <path d="M-3 6 V1 H3 V6" />
      </g>
    );
  }
  return (
    <g className="psi-building-icon" fill="none" stroke="#f4efe6" strokeWidth={1.5}>
      <rect x={-7} y={-6} width={14} height={12} rx={2} />
      <path d="M-4 -2 H4 M-4 2 H4" />
    </g>
  );
}

function Building({
  x,
  y,
  kind,
  broken,
  added,
}: {
  x: number;
  y: number;
  kind: string;
  broken: boolean;
  added: boolean;
}) {
  const face = FACE[kind] ?? FACE.service;
  const stroke = broken ? "#e08a72" : added ? "#e0b15a" : "#f3eadc";
  if (kind === "store") {
    return (
      <g transform={`translate(${x} ${y})`}>
        <ellipse cx={0} cy={28} rx={28} ry={10} fill={face.right} />
        <path d="M-28 0 V28 C-28 38 28 38 28 28 V0" fill={face.left} stroke={stroke} strokeWidth={added || broken ? 2 : 1} />
        <ellipse cx={0} cy={0} rx={28} ry={12} fill={face.top} stroke={stroke} strokeWidth={added || broken ? 2 : 1} />
        <g transform="translate(0 2)">
          <BuildingIcon kind={kind} />
        </g>
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <polygon points="0,-22 42,0 0,22 -42,0" fill={face.top} stroke={stroke} strokeWidth={added || broken ? 2 : 1} />
      <polygon points="-42,0 0,22 0,54 -42,32" fill={face.left} stroke={stroke} strokeWidth={1} />
      <polygon points="42,0 0,22 0,54 42,32" fill={face.right} stroke={stroke} strokeWidth={1} />
      <BuildingIcon kind={kind} />
    </g>
  );
}

function packetColor(flow: string | undefined): string {
  if (flow === "response" || flow === "replay") return "#9be7c4";
  if (flow === "timeout" || flow === "crash" || flow === "drop") return "#f47171";
  if (flow === "write" || flow === "read") return "#d7b4ff";
  return "#f0c36a";
}

function pillWidth(text: string, fontSize: number): number {
  return Math.max(34, Math.ceil(text.length * fontSize * 0.62) + 16);
}

function Pill({
  x,
  y,
  text,
  kind,
}: {
  x: number;
  y: number;
  text: string;
  kind: "name" | "role" | "money" | "status" | "new";
}) {
  const fontSize = kind === "name" ? 11 : 10;
  const width = pillWidth(text, fontSize);
  const height = 18;
  return (
    <g className={`psi-pill psi-pill-${kind}`}>
      <rect x={x - width / 2} y={y} width={width} height={height} rx={9} />
      <text x={x} y={y + 13} textAnchor="middle" fontSize={fontSize}>
        {text}
      </text>
    </g>
  );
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
  const [travel, setTravel] = useState(0);
  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 720);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const visible = topology.nodes.filter((n) => !n.guard || guards.has(n.guard));
  const visibleIds = visible.map((node) => node.id);
  const place = (id: string) => nodePosition(topology, id, mobile, visibleIds);
  const frame = trace?.frames.find((f) => f.seq === seq) ?? trace?.frames[trace.frames.length - 1];
  const broken = Boolean(trace?.firstViolation && frame && frame.seq >= trace.firstViolation.seq);
  const placed = visible.map((node) => place(node.id));
  const minX = Math.min(0, ...placed.map((p) => p.x - 110));
  const minY = Math.min(0, ...placed.map((p) => p.y - 78));
  const maxX = Math.max(mobile ? 340 : 740, ...placed.map((p) => p.x + 130));
  const maxY = Math.max(mobile ? 460 : 400, ...placed.map((p) => p.y + 168));
  const viewWidth = maxX - minX;
  const viewHeight = maxY - minY;
  const fromId = visualNodeId(frame?.event.from, visibleIds);
  const toId = visualNodeId(frame?.event.to, visibleIds);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !fromId || !toId || fromId === toId) {
      setTravel(1);
      return;
    }
    setTravel(0);
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const next = Math.min(1, (now - start) / 700);
      setTravel(next);
      if (next < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seq, fromId, toId]);

  const packet = useMemo(() => {
    if (!fromId || !toId) return null;
    const a = place(fromId);
    const b = place(toId);
    return { x: a.x + (b.x - a.x) * travel, y: a.y + (b.y - a.y) * travel };
  }, [fromId, toId, topology, mobile, travel, visibleIds.join("|")]);
  const tableLabel = locale === "vi" ? "Bảng thành phần hệ thống" : "System components";

  return (
    <div className="psi-diagram-wrap">
      <svg
        className="psi-diagram psi-iso"
        viewBox={`${minX} ${minY} ${viewWidth} ${viewHeight}`}
        role="img"
        aria-label="System diagram"
      >
        <rect x={minX} y={minY} width={viewWidth} height={viewHeight} fill="#16120e" />
        {topology.zones?.map((zone) => (
          <text key={zone.id} x={minX + 16} y={minY + 22} className="psi-diagram-zone">
            {zone.label[locale]}
          </text>
        ))}
        {topology.edges
          .filter((e) => !e.guard || guards.has(e.guard))
          .map((edge) => {
            const a = place(edge.from);
            const b = place(edge.to);
            const active =
              (fromId === edge.from && toId === edge.to) || (fromId === edge.to && toId === edge.from);
            return (
              <line
                key={edge.id}
                x1={a.x}
                y1={a.y + 12}
                x2={b.x}
                y2={b.y + 12}
                className={active ? "psi-edge active" : "psi-edge"}
              />
            );
          })}
        {visible.map((node) => {
          const p = place(node.id);
          const hot = broken && trace?.firstViolation?.node === node.id;
          const focus = highlight?.includes(node.id);
          const isNew = added?.includes(node.id);
          const amount = nodeMoney(node.id, frame?.balances, locale);
          const people = isClientCrowd(node) ? clientPeople(node.id) : 0;
          const role = nodeRole(node);
          const roleText = ROLE[role][locale];
          const showRole = role !== "extra" && roleText !== node.label[locale];
          const labelY = p.y + (people > 0 ? 50 : 68);
          const pills: Array<{ text: string; kind: "name" | "role" | "money" | "status" | "new" }> = [
            { text: node.label[locale], kind: "name" },
          ];
          if (showRole) pills.push({ text: roleText, kind: "role" });
          if (amount) pills.push({ text: amount, kind: "money" });
          if (hot) pills.push({ text: locale === "vi" ? "Đang lệch" : "Broken", kind: "status" });
          if (isNew) pills.push({ text: locale === "vi" ? "mới" : "new", kind: "new" });
          return (
            <g
              key={node.id}
              className={`psi-node ${hot ? "broken" : ""} ${focus ? "focus" : ""} ${isNew ? "added" : ""}`}
              onClick={() => onNodeClick?.(node.id)}
            >
              {people > 0 ? (
                <g>
                  <polygon
                    points={`${p.x},${p.y - 6} ${p.x + 48},${p.y + 16} ${p.x},${p.y + 38} ${p.x - 48},${p.y + 16}`}
                    fill="#2a241c"
                    stroke="#6b5a45"
                    strokeWidth={1}
                  />
                  {Array.from({ length: people }, (_, index) => {
                    const col = index % 4;
                    const row = Math.floor(index / 4);
                    return (
                      <Person
                        key={index}
                        x={p.x - 18 + col * 12 + row * 4}
                        y={p.y - 2 + row * 12 - col * 1.5}
                        tone={CROWD_TONES[index % CROWD_TONES.length]}
                      />
                    );
                  })}
                </g>
              ) : (
                <Building x={p.x} y={p.y} kind={node.kind} broken={Boolean(hot)} added={Boolean(isNew)} />
              )}
              {pills.map((pill, index) => (
                <Pill key={`${pill.kind}-${pill.text}`} x={p.x} y={labelY + index * 22} text={pill.text} kind={pill.kind} />
              ))}
            </g>
          );
        })}
        {packet && (
          <circle
            className="psi-packet"
            r={6}
            cx={packet.x}
            cy={packet.y + 12}
            fill={packetColor(frame?.event.flow)}
          />
        )}
      </svg>
      <ul className="psi-legend">
        <li>{locale === "vi" ? "Khách: vài người trên một ô" : "Client: a few people on one tile"}</li>
        <li>{locale === "vi" ? "Máy chủ ứng dụng" : "App server"}</li>
        <li>{locale === "vi" ? "Cơ sở dữ liệu" : "Database"}</li>
        <li>{locale === "vi" ? "Máy chủ ngân hàng" : "Bank server"}</li>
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
              <td>{ROLE[nodeRole(node)][locale]}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {frame && humanCaption(frame.event.message, locale, frame.event.payload) && (
        <p className="psi-diagram-event" aria-live="polite">
          {humanCaption(frame.event.message, locale, frame.event.payload)}
        </p>
      )}
    </div>
  );
}
