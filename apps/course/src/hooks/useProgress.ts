import { useCallback, useState } from "react";

const KEY = "psi-progress-v1";

export interface ProgressState {
  completed: Record<string, boolean>;
  answers: Record<string, { skipped: boolean; correct: boolean }>;
}

function read(): ProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { completed: {}, answers: {} };
    return JSON.parse(raw) as ProgressState;
  } catch {
    return { completed: {}, answers: {} };
  }
}

function write(state: ProgressState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore quota / private mode */
  }
}

export function useProgress() {
  const [state, setState] = useState<ProgressState>(() => read());

  const record = useCallback((id: string, answer: { skipped: boolean; correct: boolean }) => {
    setState((prev) => {
      const next = { ...prev, answers: { ...prev.answers, [id]: answer } };
      write(next);
      return next;
    });
  }, []);

  const complete = useCallback((slug: string) => {
    setState((prev) => {
      const next = { ...prev, completed: { ...prev.completed, [slug]: true } };
      write(next);
      return next;
    });
  }, []);

  return { state, record, complete };
}

export function readProgress(): ProgressState {
  return read();
}
