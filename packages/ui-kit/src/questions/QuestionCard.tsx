import { useEffect, useMemo, useState } from "react";

export interface QuestionOption {
  id: string;
  text: string;
  correct: boolean;
  feedback: string;
}

export interface QuestionCardProps {
  kind?: "predict" | "why" | "whatIf" | "spotTheBug" | "pickGuards" | "order";
  prompt: string;
  options?: QuestionOption[];
  choices?: Array<{ id: string; text: string }>;
  answer?: string[];
  items?: string[];
  feedback?: string;
  skipLabel: string;
  seeLabel: string;
  submitLabel: string;
  correctLabel: string;
  wrongLabel: string;
  onResolved: (result: { optionId?: string; skipped: boolean; correct: boolean }) => void;
  onSee?: () => void;
}

export function QuestionCard({
  kind = "why",
  prompt,
  options = [],
  choices = [],
  answer = [],
  items = [],
  feedback,
  skipLabel,
  seeLabel,
  submitLabel,
  correctLabel,
  wrongLabel,
  onResolved,
  onSee,
}: QuestionCardProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [order, setOrder] = useState<string[]>(() => [...items].reverse());
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState<boolean | null>(null);
  const chosen = options.find((o) => o.id === picked);
  const orderKey = useMemo(() => items.join("|"), [items]);

  useEffect(() => {
    setPicked(null);
    setSelected(new Set());
    setOrder([...items].reverse());
    setSubmitted(false);
    setCorrect(null);
  }, [prompt, kind, orderKey]);

  const move = (index: number, dir: -1 | 1) => {
    const next = [...order];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    const current = next[index];
    const swap = next[target];
    if (current === undefined || swap === undefined) return;
    next[index] = swap;
    next[target] = current;
    setOrder(next);
    setSubmitted(false);
    setCorrect(null);
  };

  const submitGuards = () => {
    const want = [...answer].sort().join(",");
    const got = [...selected].sort().join(",");
    const ok = want === got;
    setSubmitted(true);
    setCorrect(ok);
    onResolved({ skipped: false, correct: ok });
  };

  const submitOrder = () => {
    const ok = order.join("|") === orderKey;
    setSubmitted(true);
    setCorrect(ok);
    onResolved({ skipped: false, correct: ok });
  };

  return (
    <div className="psi-panel psi-question">
      <p>{prompt}</p>
      {(kind === "why" || kind === "predict" || kind === "whatIf" || kind === "spotTheBug") && (
        <div className="psi-question-options">
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              className={`psi-btn ${picked === o.id ? "psi-btn-primary" : ""}`}
              onClick={() => {
                setPicked(o.id);
                onResolved({ optionId: o.id, skipped: false, correct: o.correct });
              }}
            >
              {o.text}
            </button>
          ))}
        </div>
      )}
      {kind === "pickGuards" && (
        <>
          <div className="psi-question-options">
            {choices.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`psi-btn ${selected.has(c.id) ? "psi-btn-primary" : ""}`}
                onClick={() => {
                  const next = new Set(selected);
                  if (next.has(c.id)) next.delete(c.id);
                  else next.add(c.id);
                  setSelected(next);
                  setSubmitted(false);
                  setCorrect(null);
                }}
              >
                {c.text}
              </button>
            ))}
          </div>
          <button type="button" className="psi-btn psi-btn-primary" onClick={submitGuards}>
            {submitLabel}
          </button>
        </>
      )}
      {kind === "order" && (
        <>
          <ol className="psi-order">
            {order.map((item, i) => (
              <li key={item}>
                <span>{item}</span>
                <button type="button" className="psi-btn" onClick={() => move(i, -1)}>
                  ↑
                </button>
                <button type="button" className="psi-btn" onClick={() => move(i, 1)}>
                  ↓
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="psi-btn psi-btn-primary" onClick={submitOrder}>
            {submitLabel}
          </button>
        </>
      )}
      {chosen && <p className="psi-feedback">{chosen.feedback}</p>}
      {submitted && correct != null && (
        <p className={`psi-feedback ${correct ? "ok" : "fail"}`}>
          {correct ? correctLabel : wrongLabel}
          {feedback ? ` ${feedback}` : ""}
        </p>
      )}
      <div className="psi-question-actions">
        <button type="button" className="psi-btn" onClick={() => onResolved({ skipped: true, correct: false })}>
          {skipLabel}
        </button>
        {onSee && (
          <button type="button" className="psi-btn" onClick={onSee}>
            {seeLabel}
          </button>
        )}
      </div>
    </div>
  );
}
