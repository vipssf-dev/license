import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { questionBank } from "./data/questions";
import { SECTIONS, submitExamSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/sections", (_req, res) => {
    const sectionCounts = SECTIONS.map((section) => ({
      name: section,
      count: questionBank.filter((q) => q.section === section).length,
    }));
    res.json(sectionCounts);
  });

  app.get("/api/questions", (req, res) => {
    const sections = (req.query.sections as string)?.split(",") || [...SECTIONS];
    const count = parseInt(req.query.count as string) || 10;
    const questions = storage.getQuestions(sections, count);
    const safeQuestions = questions.map(({ correctAnswer, explanation, ...q }) => ({
      ...q,
      text: (q as any).text || (q as any).question || "",
    }));
    res.json(safeQuestions);
  });

  app.post("/api/submit-exam", async (req, res) => {
    const parsed = submitExamSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.message });
    }

    const { userName, questionIds, answers, timeSpent, timeLimitSeconds } = parsed.data;
    const questions = storage.getQuestionsByIds(questionIds);

    let correctCount = 0;
    let wrongCount = 0;
    let unansweredCount = 0;
    const sectionPerformance: Record<string, { correct: number; total: number; percentage: number }> = {};

    for (const section of SECTIONS) {
      sectionPerformance[section] = { correct: 0, total: 0, percentage: 0 };
    }

    for (const question of questions) {
      sectionPerformance[question.section].total++;
      const userAnswer = answers[question.id.toString()];

      if (userAnswer === null || userAnswer === undefined) {
        unansweredCount++;
      } else {
        const originalQuestion = questionBank.find((q) => q.id === question.id)!;
        const correctOptionText = originalQuestion.options[originalQuestion.correctAnswer];
        const userOptionText = question.options[userAnswer];

        if (userOptionText === correctOptionText) {
          correctCount++;
          sectionPerformance[question.section].correct++;
        } else {
          wrongCount++;
        }
      }
    }

    for (const section of Object.keys(sectionPerformance)) {
      const sp = sectionPerformance[section];
      sp.percentage = sp.total > 0 ? Math.round((sp.correct / sp.total) * 100) : 0;
    }

    const score = correctCount;
    const percentage = Math.round((correctCount / questions.length) * 100);

    const attempt = await storage.saveAttempt({
      userName,
      questionCount: questions.length,
      timeSpent,
      timeLimitSeconds,
      score,
      percentage,
      correctCount,
      wrongCount,
      unansweredCount,
      sectionPerformance,
      answers: answers as Record<string, number | null>,
    });

    const questionsWithAnswers = questions.map((q) => {
      const original = questionBank.find((oq) => oq.id === q.id)!;
      return {
        ...q,
        text: (q as any).text || (q as any).question || "",
        correctAnswer: original.correctAnswer,
        correctAnswerText: original.options[original.correctAnswer],
        explanation: original.explanation,
        options: original.options,
      };
    });

    res.json({ attempt, questions: questionsWithAnswers });
  });

  app.get("/api/attempts", async (req, res) => {
    const userName = req.query.userName as string;
    if (userName) {
      res.json(await storage.getAttemptsByUser(userName));
    } else {
      res.json(await storage.getAllAttempts());
    }
  });

  app.get("/api/attempts/:id", async (req, res) => {
    const attempt = await storage.getAttemptById(req.params.id);
    if (!attempt) {
      return res.status(404).json({ message: "Attempt not found" });
    }
    res.json(attempt);
  });

  app.get("/api/stats", async (req, res) => {
    const userName = req.query.userName as string;
    if (!userName) {
      return res.status(400).json({ message: "userName is required" });
    }

    const attempts = await storage.getAttemptsByUser(userName);
    const totalAttempts = attempts.length;

    if (totalAttempts === 0) {
      return res.json({
        totalAttempts: 0,
        averageScore: 0,
        bestScore: 0,
        lastFiveAttempts: [],
        sectionAverages: {},
        strongSections: [],
        weakSections: [],
      });
    }

    const averageScore = Math.round(
      attempts.reduce((sum, a) => sum + a.percentage, 0) / totalAttempts
    );
    const bestScore = Math.max(...attempts.map((a) => a.percentage));
    const lastFiveAttempts = attempts.slice(0, 5);

    const sectionTotals: Record<string, { totalPercentage: number; count: number }> = {};
    for (const attempt of attempts) {
      const perf = attempt.sectionPerformance as Record<string, { correct: number; total: number; percentage: number }>;
      for (const [section, data] of Object.entries(perf)) {
        if (data.total > 0) {
          if (!sectionTotals[section]) {
            sectionTotals[section] = { totalPercentage: 0, count: 0 };
          }
          sectionTotals[section].totalPercentage += data.percentage;
          sectionTotals[section].count++;
        }
      }
    }

    const sectionAverages: Record<string, number> = {};
    for (const [section, totals] of Object.entries(sectionTotals)) {
      sectionAverages[section] = Math.round(totals.totalPercentage / totals.count);
    }

    const sortedSections = Object.entries(sectionAverages).sort((a, b) => b[1] - a[1]);
    const strongSections = sortedSections.filter(([, avg]) => avg >= 70).map(([name]) => name);
    const weakSections = sortedSections.filter(([, avg]) => avg < 70).map(([name]) => name);

    res.json({
      totalAttempts,
      averageScore,
      bestScore,
      lastFiveAttempts,
      sectionAverages,
      strongSections,
      weakSections,
    });
  });

  return httpServer;
}
