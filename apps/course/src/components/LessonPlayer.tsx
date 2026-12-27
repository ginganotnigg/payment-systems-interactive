import { useCallback, useEffect, useMemo, useState, type ReactElement } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  getScenario,
  runScenario,
  type GuardId,
  type NodeId,
  type ScenarioTrace,
} from "@payment/sim-engine";
import {
  CompareView,
  EventTimeline,
  GuardToggleBar,
  ImpactMatrix,
  InvariantHUD,
  MoneyBoard,
  QuestionCard,
  SystemDiagram,
  TracePlayer,
} from "@payment/ui-kit";
import { getChapterCopy } from "../i18n/chapters.js";
import { useLocale } from "../i18n/useLocale.js";
import { getLesson } from "../lessons/catalog.js";
import { filterTopology, STATIC_TOPOLOGY } from "../lessons/topologies.js";
import { getWorkflow } from "../lessons/workflows.js";
import { useProgress } from "../hooks/useProgress.js";
import { Chapter01Page } from "../pages/Chapter01Page.js";
import { Chapter02Page } from "../pages/Chapter02Page.js";
import { Chapter03Page } from "../pages/Chapter03Page.js";
import { Chapter08Page } from "../pages/Chapter08Page.js";
import { Chapter11Page } from "../pages/Chapter11Page.js";

const TAG: Record<string, { en: string; vi: string }> = {
  problem: { en: "PROBLEM", vi: "VẤN ĐỀ" },
  scenario: { en: "SCENARIO", vi: "TÌNH HUỐNG" },
  solution: { en: "SOLUTION", vi: "GIẢI PHÁP" },
  question: { en: "QUESTION", vi: "CÂU HỎI" },
  tradeoff: { en: "TRADEOFF", vi: "ĐÁNH ĐỔI" },
  summary: { en: "SUMMARY", vi: "TỔNG KẾT" },
};

const INTERACTIVE: Record<string, () => ReactElement> = {
  "01-money": Chapter01Page,
  "02-ledger": Chapter02Page,
  "03-lifecycle": Chapter03Page,
  "08-reconciliation": Chapter08Page,
  "11-compliance": Chapter11Page,
};

function visibleNodes(
  topology: { nodes: Array<{ id: NodeId; guard?: string }> },
  guards: Iterable<string>,
  hidden: string[] = [],
) {
  const on = new Set(guards);
  const hide = new Set(hidden);
  return topology.nodes.filter((n) => (!n.guard || on.has(n.guard)) && !hide.has(n.id)).map((n) => n.id);
}

export function LessonPlayer() {
  const { slug = "", step } = useParams();
  const { locale, base } = useLocale();
  const navigate = useNavigate();
  const lesson = getLesson(slug);
  const copy = getChapterCopy(slug, locale);
  const { record, complete } = useProgress();

  const index = Math.max(0, Number(step ?? "1") - 1);
  const current = lesson?.steps[index];
  const previous = index > 0 ? lesson?.steps[index - 1] : undefined;
  const [guards, setGuards] = useState<Set<GuardId>>(new Set());
  const [trace, setTrace] = useState<ScenarioTrace | null>(null);
  const [compareTrace, setCompareTrace] = useState<ScenarioTrace | null>(null);
  const [seq, setSeq] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [predictDone, setPredictDone] = useState<string | null>(null);
  const [matrix, setMatrix] = useState<Record<string, boolean>>({});

  const scenarioId = current?.sim?.scenario;
  const scenario = scenarioId ? getScenario(scenarioId) : null;
  const workflow = !scenarioId ? getWorkflow(slug, current?.hideNodes) : null;
  const baseTopology = scenario?.topology ?? STATIC_TOPOLOGY[slug] ?? null;
  const topology = baseTopology ? filterTopology(baseTopology, current?.hideNodes) : null;
  const stepKey = `${slug}:${current?.id ?? ""}`;
  const answered = current?.question?.kind !== "predict" || predictDone === stepKey;

  useEffect(() => {
    setGuards(new Set(current?.sim?.guards ?? []));
    setPlaying(
      (Boolean(current?.sim?.autoplay) || Boolean(!current?.sim?.scenario && getWorkflow(slug, current?.hideNodes))) &&
        current?.question?.kind !== "predict",
    );
    setSeq(0);
    setCompareTrace(null);
    setTrace(null);
    setMatrix({});
  }, [current?.id, slug]);

  useEffect(() => {
    if (!scenarioId || !answered) return;
    let cancel = false;
    runScenario(scenarioId, [...guards], current?.sim?.faults).then((next) => {
      if (cancel) return;
      setTrace(next);
      setSeq(next.frames[0]?.seq ?? 0);
    });
    const other = current?.sim?.compareGuards;
    if (other && scenarioId) {
      runScenario(scenarioId, other, current?.sim?.faults).then((next) => {
        if (!cancel) setCompareTrace(next);
      });
    }
    return () => {
      cancel = true;
    };
  }, [scenarioId, guards, answered, current?.id, current?.sim?.faults, current?.sim?.compareGuards]);

  useEffect(() => {
    if (scenarioId || !workflow || !answered) return;
    setTrace(workflow);
    setSeq(workflow.frames[0]?.seq ?? 0);
  }, [scenarioId, workflow, answered, current?.id]);

  useEffect(() => {
    if (!playing || !trace) return;
    const id = window.setInterval(() => {
      setSeq((s) => {
        const i = trace.frames.findIndex((f) => f.seq === s);
        const next = trace.frames[i + 1];
        if (!next) {
          return trace.frames[0]?.seq ?? s;
        }
        return next.seq;
      });
    }, 900);
    return () => window.clearInterval(id);
  }, [playing, trace]);

  const go = useCallback(
    (nextIndex: number) => {
      if (!lesson) return;
      const clamped = Math.min(lesson.steps.length - 1, Math.max(0, nextIndex));
      navigate(`${base}/chapters/${slug}/${clamped + 1}`);
      if (clamped === lesson.steps.length - 1) complete(slug);
    },
    [lesson, navigate, base, slug, complete],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(index + 1);
      if (e.key === "ArrowLeft") go(index - 1);
      if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.key === "r" || e.key === "R") setSeq(trace?.frames[0]?.seq ?? 0);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, trace]);

  useEffect(() => {
    if (current?.tag !== "summary" || !scenario || scenario.guards.length === 0) return;
    const fix = scenario.presets.fix ?? [];
    let cancel = false;
    (async () => {
      const cells: Record<string, boolean> = {};
      for (const guard of scenario.guards) {
        const enabled = fix.filter((id) => id !== guard.id);
        const result = await runScenario(scenario.id, enabled);
        for (const inv of scenario.invariants) {
          cells[`${guard.id}:${inv.id}`] = result.final.find((f) => f.name === inv.id)?.ok ?? false;
        }
      }
      if (!cancel) setMatrix(cells);
    })();
    return () => {
      cancel = true;
    };
  }, [current?.tag, scenario]);

  const frame = useMemo(
    () => trace?.frames.find((f) => f.seq === seq) ?? trace?.frames[0],
    [trace, seq],
  );
  const opening =
    trace?.frames.find((item) => Object.keys(item.balances).length > 0)?.balances ??
    trace?.frames[0]?.balances ??
    {};
  const closing = trace?.frames[trace.frames.length - 1]?.balances ?? {};

  const added = useMemo(() => {
    if (!topology) return [];
    const now = visibleNodes(topology, current?.sim?.guards ?? [], current?.hideNodes);
    const before = previous
      ? visibleNodes(
          filterTopology(baseTopology ?? topology, previous.hideNodes),
          previous.sim?.guards ?? [],
          previous.hideNodes,
        )
      : now;
    return now.filter((id) => !before.includes(id));
  }, [topology, baseTopology, current?.sim?.guards, current?.hideNodes, previous]);

  if (!lesson || !current) {
    return (
      <div className="layout">
        <p>{locale === "vi" ? "Không có bài này." : "Lesson not found."}</p>
        <Link to={base}>{locale === "vi" ? "Trang chủ" : "Home"}</Link>
      </div>
    );
  }

  const Interactive = INTERACTIVE[slug];
  const maxSeq = trace?.frames[trace.frames.length - 1]?.seq ?? 0;
  const labels = Object.fromEntries((scenario?.invariants ?? []).map((inv) => [inv.id, inv.label[locale]]));
  const introduced = (lesson.terms ?? []).filter((term) => current.introduce?.includes(term.id));
  const orderedLearns = [...lesson.learns].sort((a, b) => {
    const firstStep = (id: string) => {
      const at = lesson.steps.findIndex((step) => step.learns?.includes(id));
      return at < 0 ? lesson.steps.length : at;
    };
    return firstStep(a.id) - firstStep(b.id);
  });
  const changeText =
    current.change?.[locale] ??
    (added.length > 0
      ? locale === "vi"
        ? `Thêm vào sơ đồ: ${added.join(", ")}`
        : `Added to the diagram: ${added.join(", ")}`
      : null);

  return (
    <div className="lesson-layout">
      <header className="lesson-head">
        <p className="lesson-kicker">
          {copy.navLabel} · {locale === "vi" ? "Bước" : "Step"} {index + 1} / {lesson.steps.length}
        </p>
        <h1>{copy.title}</h1>
        <p className="lead">{copy.lead}</p>
      </header>

      <div className="lesson-grid">
        <section className="lesson-stage">
          {trace && scenario && (
            <InvariantHUD
              frame={frame}
              final={trace.final}
              metrics={trace.metrics}
              labels={labels}
              locale={locale}
              violationSeq={trace.firstViolation?.seq}
              onJump={setSeq}
            />
          )}
          {changeText && (
            <p className="lesson-change">
              <strong>{locale === "vi" ? "Đã thay đổi" : "What changed"}:</strong> {changeText}
            </p>
          )}
          {scenario && current.sim?.compareGuards && topology && (
            <CompareView
              topology={topology}
              locale={locale}
              seq={seq}
              divergeLabel={locale === "vi" ? "Khác nhau từ frame" : "First difference at frame"}
              left={{
                label: locale === "vi" ? "Không guard" : "No guard",
                guards: new Set(current.sim.compareGuards),
                trace: compareTrace,
              }}
              right={{
                label: locale === "vi" ? "Có guard" : "With guard",
                guards,
                trace,
              }}
            />
          )}
          {topology && !current.sim?.compareGuards && (
            <SystemDiagram
              topology={topology}
              guards={guards}
              trace={trace}
              seq={seq}
              locale={locale}
              added={added}
            />
          )}
          {trace && frame && (
            <MoneyBoard opening={opening} current={frame.balances} closing={closing} locale={locale} />
          )}
          {scenario && current.sim?.guardsEditable && scenario.guards.length > 0 && (
            <GuardToggleBar
              guards={scenario.guards}
              enabled={guards}
              locale={locale}
              onChange={setGuards}
            />
          )}
          {trace && (
            <>
              <TracePlayer
                seq={seq}
                maxSeq={maxSeq}
                playing={playing}
                onSeq={setSeq}
                onPlaying={setPlaying}
                labels={{
                  play: locale === "vi" ? "Phát lại" : "Replay",
                  pause: locale === "vi" ? "Tạm dừng" : "Pause",
                  step: locale === "vi" ? "Bước" : "Step",
                }}
              />
              <details className="lesson-log">
                <summary>{locale === "vi" ? "Nhật ký kỹ thuật" : "Technical log"}</summary>
                <EventTimeline events={trace.events} currentSeq={seq} onSeek={setSeq} />
              </details>
            </>
          )}
          {Interactive && current.tag === "summary" && <Interactive />}
          {current.tag === "summary" && scenario && Object.keys(matrix).length > 0 && (
            <ImpactMatrix
              guards={scenario.guards}
              invariants={scenario.invariants.map((i) => i.id)}
              cells={matrix}
              locale={locale}
            />
          )}
          <ol className="lesson-timeline" aria-label={locale === "vi" ? "Các bước" : "Steps"}>
            {lesson.steps.map((s, i) => (
              <li key={s.id} className={i === index ? "current" : i < index ? "done" : ""}>
                <Link to={`${base}/chapters/${slug}/${i + 1}`} title={s.title[locale]}>
                  {i + 1}
                </Link>
                <span>{s.title[locale]}</span>
              </li>
            ))}
          </ol>
        </section>

        <aside className="lesson-rail">
          <div className="lesson-card">
            <div className="lesson-tag">{TAG[current.tag][locale]}</div>
            <h2>{current.title[locale]}</h2>
            <p>{current.body[locale]}</p>
            {introduced.map((term) => (
              <p key={term.id} className="lesson-term">
                <strong>{term.name[locale]}.</strong> {term.def[locale]}
              </p>
            ))}
            {current.keyIdea && (
              <p className="lesson-idea">
                <strong>{locale === "vi" ? "Ý chính" : "Key idea"}:</strong> {current.keyIdea[locale]}
              </p>
            )}
            {current.question && (
              <QuestionCard
                key={stepKey}
                kind={current.question.kind}
                prompt={current.question.prompt[locale]}
                options={(current.question.options ?? []).map((o) => ({
                  id: o.id,
                  text: o.text[locale],
                  correct: o.correct,
                  feedback: o.feedback[locale],
                }))}
                choices={(current.question.choices ?? []).map((c) => ({ id: c.id, text: c.text[locale] }))}
                answer={current.question.answer}
                items={(current.question.items ?? []).map((item) => item[locale])}
                feedback={current.question.feedback?.[locale]}
                skipLabel={locale === "vi" ? "Bỏ qua" : "Skip"}
                seeLabel={locale === "vi" ? "Xem trên sơ đồ" : "See on diagram"}
                submitLabel={locale === "vi" ? "Kiểm tra" : "Check"}
                correctLabel={locale === "vi" ? "Đúng." : "Correct."}
                wrongLabel={locale === "vi" ? "Chưa đúng." : "Not yet."}
                onSee={() => trace?.firstViolation && setSeq(trace.firstViolation.seq)}
                onResolved={(result) => {
                  record(`${slug}:${current.id}`, result);
                  if (current.question?.kind === "predict" && !result.skipped) {
                    setPredictDone(stepKey);
                    if (current.sim?.autoplay !== false) setPlaying(true);
                  }
                }}
              />
            )}
            <div className="lesson-nav">
              <button type="button" className="psi-btn" disabled={index === 0} onClick={() => go(index - 1)}>
                {locale === "vi" ? "Quay lại" : "Back"}
              </button>
              <button
                type="button"
                className="psi-btn psi-btn-primary"
                disabled={index >= lesson.steps.length - 1}
                onClick={() => go(index + 1)}
              >
                {locale === "vi" ? "Tiếp" : "Next"}
              </button>
            </div>
          </div>
          <section className="lesson-learns-panel">
            <h3>{locale === "vi" ? "Bạn sẽ học" : "You will learn"}</h3>
            <ul className="lesson-learns">
              {orderedLearns.map((item) => {
                const done = lesson.steps
                  .slice(0, index + 1)
                  .some((s) => s.learns?.includes(item.id));
                return (
                  <li key={item.id} className={done ? "done" : ""}>
                    <span className="lesson-learn-box" aria-hidden="true">
                      {done ? (
                        <svg viewBox="0 0 16 16" width="12" height="12">
                          <path
                            d="M3.5 8.2 6.4 11l6.1-6.4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      ) : null}
                    </span>
                    <span>{item.text[locale]}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
