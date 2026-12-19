import type { GuardDef, GuardId, InvariantId } from "@payment/sim-engine";

export interface ImpactMatrixProps {
  guards: GuardDef[];
  invariants: InvariantId[];
  cells: Record<string, boolean>;
  locale: "en" | "vi";
}

export function ImpactMatrix({ guards, invariants, cells, locale }: ImpactMatrixProps) {
  return (
    <table className="psi-ledger-table">
      <thead>
        <tr>
          <th>{locale === "vi" ? "Tắt guard" : "Guard off"}</th>
          {invariants.map((id) => (
            <th key={id}>{id}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {guards.map((g) => (
          <tr key={g.id}>
            <td>{g.label[locale]}</td>
            {invariants.map((inv) => {
              const ok = cells[`${g.id}:${inv}`];
              return (
                <td key={inv} style={{ color: ok ? "var(--psi-ok)" : "var(--psi-fail)" }}>
                  {ok ? "OK" : "FAIL"}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function matrixKey(guard: GuardId, invariant: InvariantId): string {
  return `${guard}:${invariant}`;
}
