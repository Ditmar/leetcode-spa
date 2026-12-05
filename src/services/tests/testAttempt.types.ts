export interface AttemptAnswer {
  questionId: string;
  selectedOptions?: string[];
  code?: string;
  language?: string;
}
export interface AttemptQuestion {
  id: string;
  prompt: string;
  type: 'single' | 'multiple' | 'programming';
  options: { id: string; label: string }[];
  starterCode?: string;
}
export interface AttemptSession {
  completed?: AttemptResult;
  id: string;
  questions: AttemptQuestion[];
  answers: AttemptAnswer[];
  remainingSeconds: () => number;
}
export interface AttemptResult {
  submissionId: string;
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  breakdown: { correct: number; incorrect: number; total: number };
}
export interface AttemptEditorProps {
  value: string;
  language: string;
  disabled: boolean;
  onChange: (code: string, language: string) => void;
}
export interface AttemptTransport {
  resume: (signal: AbortSignal) => Promise<AttemptSession>;
  save: (sessionId: string, answers: AttemptAnswer[], signal: AbortSignal) => Promise<void>;
  submit: (
    sessionId: string,
    answers: AttemptAnswer[],
    signal: AbortSignal
  ) => Promise<AttemptResult>;
}
