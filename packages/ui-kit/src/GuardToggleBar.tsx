import type { GuardDef, GuardId } from "@payment/sim-engine";

export interface GuardToggleBarProps {
  guards: GuardDef[];
  enabled: ReadonlySet<GuardId>;
  locale: "en" | "vi";
  disabled?: boolean;
  onChange: (next: Set<GuardId>) => void;
}

export function GuardToggleBar({ guards, enabled, locale, disabled, onChange }: GuardToggleBarProps) {
  const toggle = (id: GuardId) => {
    const def = guards.find((g) => g.id === id);
    const next = new Set(enabled);
    if (next.has(id)) {
      next.delete(id);
      for (const other of guards) {
        if (other.requires?.includes(id)) next.delete(other.id);
      }
    } else {
      for (const req of def?.requires ?? []) next.add(req);
      for (const ex of def?.exclusiveWith ?? []) next.delete(ex);
      next.add(id);
    }
    onChange(next);
  };

  return (
    <div className="psi-guards">
      {guards.map((g) => (
        <button
          key={g.id}
          type="button"
          className={`psi-guard ${enabled.has(g.id) ? "on" : ""}`}
          disabled={disabled}
          onClick={() => toggle(g.id)}
        >
          <span>{g.label[locale]}</span>
          <small>
            {locale === "vi" ? "giữ" : "protects"}: {g.protects.join(", ")}
          </small>
        </button>
      ))}
    </div>
  );
}
