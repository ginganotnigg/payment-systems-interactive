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
      { id: "client", label: L("Amount", "Số tiền"), kind: "actor", pos: [0, 1] },
      { id: "api", label: L("Splitter", "Bộ chia"), kind: "service", pos: [1, 1] },
      { id: "wallet", label: L("Shares", "Các phần"), kind: "store", pos: [2, 1] },
    ],
    edges: [
      { id: "a", from: "client", to: "api" },
      { id: "b", from: "api", to: "wallet" },
    ],
  },
  "02-ledger": {
    nodes: [
      { id: "api", label: L("API", "API"), kind: "service", pos: [0, 1] },
      { id: "ledger", label: L("Ledger", "Sổ cái"), kind: "store", pos: [1, 1] },
      { id: "wallet", label: L("Balance store", "Kho số dư"), kind: "store", pos: [2, 1] },
    ],
    edges: [
      { id: "j", from: "api", to: "ledger" },
      { id: "b", from: "ledger", to: "wallet" },
    ],
  },
  "03-lifecycle": {
    nodes: [
      { id: "client", label: L("Client", "Client"), kind: "actor", pos: [0, 1] },
      { id: "api", label: L("Authorize", "Authorize"), kind: "service", pos: [1, 0] },
      { id: "bank", label: L("Capture", "Capture"), kind: "service", pos: [1, 2] },
      { id: "ledger", label: L("Settle", "Settle"), kind: "store", pos: [2, 1] },
    ],
    edges: [
      { id: "a", from: "client", to: "api" },
      { id: "c", from: "api", to: "bank" },
      { id: "s", from: "bank", to: "ledger" },
    ],
  },
  "08-reconciliation": {
    nodes: [
      { id: "ledger", label: L("Ledger", "Sổ cái"), kind: "store", pos: [0, 1] },
      { id: "recon", label: L("Reconcile", "Đối soát"), kind: "service", pos: [1, 1] },
      { id: "bank", label: L("Bank statement", "Sao kê"), kind: "external", pos: [2, 1] },
    ],
    edges: [
      { id: "l", from: "ledger", to: "recon" },
      { id: "b", from: "bank", to: "recon" },
    ],
  },
  "11-compliance": {
    nodes: [
      { id: "client", label: L("Browser", "Trình duyệt"), kind: "actor", pos: [0, 1] },
      { id: "tokenizer", label: L("Tokenizer", "Tokenizer"), kind: "service", pos: [1, 1] },
      { id: "api", label: L("API", "API"), kind: "service", pos: [2, 1] },
      { id: "ledger", label: L("Database", "Database"), kind: "store", pos: [2, 0] },
    ],
    edges: [
      { id: "t", from: "client", to: "tokenizer" },
      { id: "a", from: "tokenizer", to: "api" },
      { id: "d", from: "api", to: "ledger" },
    ],
    zones: [{ id: "pci", label: L("PCI scope", "Phạm vi PCI"), nodes: ["client", "tokenizer"] }],
  },
};
