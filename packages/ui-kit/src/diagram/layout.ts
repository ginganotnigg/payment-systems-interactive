import type { Topology } from "@payment/sim-engine";

export function nodePosition(
  topology: Topology,
  id: string,
  mobile: boolean,
  visibleIds?: string[],
): { x: number; y: number } {
  const node = topology.nodes.find((n) => n.id === id);
  const pos = node?.pos ?? [0, 0];
  if (mobile) {
    const ids = visibleIds ?? topology.nodes.map((item) => item.id);
    const stack = Math.max(0, ids.indexOf(id));
    return { x: 170, y: 86 + stack * 168 };
  }
  const col = pos[0];
  const row = pos[1];
  return {
    x: 340 + (col - row) * 156,
    y: 128 + (col + row) * 86,
  };
}
