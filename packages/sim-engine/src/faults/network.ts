/** P1: latency, drop, duplicate, reorder on virtual network links. */
export interface NetworkFaultConfig {
  latencyMs?: number;
  dropProbability?: number;
  duplicateProbability?: number;
}

export function applyLatencyMs(base: number, fault: NetworkFaultConfig): number {
  return base + (fault.latencyMs ?? 0);
}