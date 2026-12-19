export type Locale = "en" | "vi";
export type I18n = { en: string; vi: string };
export type StepTag = "problem" | "scenario" | "solution" | "question" | "tradeoff" | "summary";

export interface QuestionOption {
  id: string;
  text: I18n;
  correct: boolean;
  feedback: I18n;
}

export interface Question {
  kind: "predict" | "why" | "whatIf" | "spotTheBug" | "pickGuards" | "order";
  prompt: I18n;
  options?: QuestionOption[];
  /** pickGuards: ids the learner must select, and no others. */
  choices?: Array<{ id: string; text: I18n }>;
  answer?: string[];
  /** order: the correct sequence. The player shows them reversed. */
  items?: I18n[];
  feedback?: I18n;
}

export interface Term {
  id: string;
  name: I18n;
  def: I18n;
}

export interface LessonStep {
  id: string;
  tag: StepTag;
  title: I18n;
  body: I18n;
  keyIdea?: I18n;
  /** What this step adds or changes, shown as a continuity banner. */
  change?: I18n;
  introduce?: string[];
  /** Hide diagram nodes until a later step introduces them. */
  hideNodes?: string[];
  sim?: {
    scenario: string;
    guards: string[];
    faults?: Record<string, number | boolean>;
    autoplay?: boolean;
    guardsEditable?: boolean;
    /** Second diagram: same seed, these guards. */
    compareGuards?: string[];
  };
  question?: Question;
  learns?: string[];
}

export interface Lesson {
  slug: string;
  scenario?: string;
  minutes: number;
  learns: Array<{ id: string; text: I18n }>;
  terms?: Term[];
  steps: LessonStep[];
}
