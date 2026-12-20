import type { Topology } from "@payment/sim-engine";

export function nodePosition(
  topology: Topology,
  id: string,
  mobile: boolean,
): { x: number; y: number } {
  const node = topology.nodes.find((n) => n.id === id);
  if (mobile) {
    const pos = node?.posMobile ?? node?.pos ?? [0, 0];
    const stack = node?.posMobile ? pos[1] : pos[0] + pos[1];
    return { x: 160, y: 64 + stack * 110 };
  }
  const pos = node?.pos || [0, 0];
  return { x: 90 + pos[0] * 180, y: 78 + pos[1] * 110 };
}
