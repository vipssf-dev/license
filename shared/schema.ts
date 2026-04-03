import { z } from "zod";
import { pgTable, uuid, varchar, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: number;
  section: string;
  explanation: string;
}

export const simulationAttempts = pgTable("simulation_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userName: varchar("user_name", { length: 255 }).notNull(),
  questionCount: integer("question_count").notNull(),
  timeSpent: integer("time_spent").notNull(),
  timeLimitSeconds: integer("time_limit_seconds").notNull(),
  score: integer("score").notNull(),
  percentage: integer("percentage").notNull(),
  correctCount: integer("correct_count").notNull(),
  wrongCount: integer("wrong_count").notNull(),
  unansweredCount: integer("unanswered_count").notNull(),
  sectionPerformance: jsonb("section_performance").notNull().$type<Record<string, { correct: number; total: number; percentage: number }>>(),
  answers: jsonb("answers").notNull().$type<Record<string, number | null>>(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAttemptSchema = createInsertSchema(simulationAttempts).omit({ id: true, createdAt: true });
export type InsertAttempt = z.infer<typeof insertAttemptSchema>;
export type SimulationAttempt = typeof simulationAttempts.$inferSelect;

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
  "تجميعات الرخصة المهنية",
] as const;

export type SectionName = (typeof SECTIONS)[number];
