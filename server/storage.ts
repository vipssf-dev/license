import { type SimulationAttempt, type Question } from "@shared/schema";
import { questionBank } from "./data/questions";
import { randomUUID } from "crypto";

export interface IStorage {
  getQuestions(sections: string[], count: number): Question[];
  getQuestionsByIds(ids: number[]): Question[];
  saveAttempt(attempt: Omit<SimulationAttempt, "id">): SimulationAttempt;
  getAttemptsByUser(userName: string): SimulationAttempt[];
  getAllAttempts(): SimulationAttempt[];
  getAttemptById(id: string): SimulationAttempt | undefined;
}

export class MemStorage implements IStorage {
  private attempts: Map<string, SimulationAttempt>;

  constructor() {
    this.attempts = new Map();
  }

  getQuestions(sections: string[], count: number): Question[] {
    let filtered = questionBank.filter((q) => sections.includes(q.section));
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  getQuestionsByIds(ids: number[]): Question[] {
    return questionBank.filter((q) => ids.includes(q.id));
  }

  saveAttempt(attempt: Omit<SimulationAttempt, "id">): SimulationAttempt {
    const id = randomUUID();
    const fullAttempt: SimulationAttempt = { ...attempt, id };
    this.attempts.set(id, fullAttempt);
    return fullAttempt;
  }

  getAttemptsByUser(userName: string): SimulationAttempt[] {
    return Array.from(this.attempts.values())
      .filter((a) => a.userName === userName)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  getAllAttempts(): SimulationAttempt[] {
    return Array.from(this.attempts.values()).sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }

  getAttemptById(id: string): SimulationAttempt | undefined {
    return this.attempts.get(id);
  }
}

export const storage = new MemStorage();
