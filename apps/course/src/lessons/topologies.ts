import type { Topology } from "@payment/sim-engine";

export function filterTopology(topology: Topology, hidden: string[] = []): Topology {
  const hide = new Set(hidden);
  const nodes = topology.nodes.filter((node) => !hide.has(node.id));
  const ids = new Set(nodes.map((node) => node.id));
  let edges = topology.edges.filter((edge) => ids.has(edge.from) && ids.has(edge.to));
  if (
    ids.has("api") &&
    ids.has("wallet") &&
    !edges.some((edge) => edge.to === "wallet" || edge.from === "wallet")
  ) {
    edges = [...edges, { id: "api-wallet", from: "api", to: "wallet" }];
  }
  return { ...topology, nodes, edges };
}

const L = (en: string, vi: string) => ({ en, vi });

export const STATIC_TOPOLOGY: Record<string, Topology> = {
  "01-money": {
    nodes: [
      { id: "client", label: L("Amount", "Số tiền"), kind: "store", pos: [0, 1], posMobile: [0, 0] },
      { id: "api", label: L("Splitter", "Bộ chia"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "wallet", label: L("Shares", "Các phần"), kind: "store", pos: [2, 1], posMobile: [0, 2] },
    ],
    edges: [
      { id: "a", from: "client", to: "api" },
      { id: "b", from: "api", to: "wallet" },
    ],
  },
  "02-ledger": {
    nodes: [
      { id: "client", label: L("Customer", "Khách"), kind: "actor", pos: [0, 1], posMobile: [0, 0] },
      { id: "api", label: L("App server", "Máy chủ ứng dụng"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "ledger", label: L("Ledger", "Sổ cái"), kind: "store", pos: [2, 0], posMobile: [0, 2] },
      { id: "wallet", label: L("Balance store", "Kho số dư"), kind: "store", pos: [2, 2], posMobile: [0, 3] },
    ],
    edges: [
      { id: "c", from: "client", to: "api" },
      { id: "j", from: "api", to: "ledger" },
      { id: "b", from: "ledger", to: "wallet" },
    ],
  },
  "03-lifecycle": {
    nodes: [
      { id: "client", label: L("Customer", "Khách"), kind: "actor", pos: [0, 1], posMobile: [0, 0] },
      { id: "api", label: L("App server", "Máy chủ ứng dụng"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "bank", label: L("Acme Bank server", "Máy chủ Acme Bank"), kind: "external", pos: [2, 1], posMobile: [0, 2] },
      { id: "ledger", label: L("Ledger", "Sổ cái"), kind: "store", pos: [2, 0], posMobile: [0, 3] },
    ],
    edges: [
      { id: "a", from: "client", to: "api" },
      { id: "c", from: "api", to: "bank" },
      { id: "s", from: "bank", to: "ledger" },
    ],
  },
  "08-reconciliation": {
    nodes: [
      { id: "ledger", label: L("Ledger", "Sổ cái"), kind: "store", pos: [0, 1], posMobile: [0, 0] },
      { id: "recon", label: L("Checker", "Đối soát"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "bank", label: L("Bank statement", "Sao kê"), kind: "external", pos: [2, 1], posMobile: [0, 2] },
    ],
    edges: [
      { id: "l", from: "ledger", to: "recon" },
      { id: "b", from: "bank", to: "recon" },
    ],
  },
  "11-compliance": {
    nodes: [
      { id: "client", label: L("Browser", "Trình duyệt"), kind: "actor", pos: [0, 1], posMobile: [0, 0] },
      { id: "tokenizer", label: L("Card swap", "Đổi thẻ"), kind: "service", pos: [1, 1], posMobile: [0, 1] },
      { id: "api", label: L("App server", "Máy chủ ứng dụng"), kind: "service", pos: [2, 1], posMobile: [0, 2] },
      { id: "ledger", label: L("Database", "Kho dữ liệu"), kind: "store", pos: [2, 0], posMobile: [0, 3] },
    ],
    edges: [
      { id: "t", from: "client", to: "tokenizer" },
      { id: "a", from: "tokenizer", to: "api" },
      { id: "d", from: "api", to: "ledger" },
    ],
    zones: [{ id: "pci", label: L("Card-number zone", "Vùng số thẻ"), nodes: ["client", "tokenizer"] }],
  },
};
