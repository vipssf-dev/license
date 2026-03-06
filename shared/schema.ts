import { z } from "zod";

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  section: string;
  explanation: string;
}

export interface SimulationAttempt {
  id: string;
  userName: string;
  questionCount: number;
  timeSpent: number;
  timeLimitSeconds: number;
  score: number;
  percentage: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  sectionPerformance: Record<string, { correct: number; total: number; percentage: number }>;
  date: string;
  answers: Record<number, number | null>;
}

export const examConfigSchema = z.object({
  questionCount: z.number().min(5).max(50),
  sections: z.array(z.string()).min(1),
  timeLimitMinutes: z.number().min(0).max(120),
  userName: z.string().min(1),
});

export type ExamConfig = z.infer<typeof examConfigSchema>;

export const submitExamSchema = z.object({
  userName: z.string().min(1),
  questionIds: z.array(z.number()),
  answers: z.record(z.string(), z.number().nullable()),
  timeSpent: z.number(),
  timeLimitSeconds: z.number(),
  sections: z.array(z.string()),
});

export type SubmitExam = z.infer<typeof submitExamSchema>;

export const SECTIONS = [
  "شرح أسئلة تربوي عام",
  "القسم اللفظي والكمي",
  "تجميعات رخصة مهنية عام",
  "ملزمة الرخصة المهنية تربوي",
] as const;

export type SectionName = (typeof SECTIONS)[number];
