import { type Question, type SimulationAttempt, type InsertAttempt, simulationAttempts } from "@shared/schema";
import { questionBank } from "./data/questions";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getQuestions(sections: string[], count: number): Question[];
  getQuestionsByIds(ids: number[]): Question[];
  saveAttempt(attempt: InsertAttempt): Promise<SimulationAttempt>;
  getAttemptsByUser(userName: string): Promise<SimulationAttempt[]>;
  getAllAttempts(): Promise<SimulationAttempt[]>;
  getAttemptById(id: string): Promise<SimulationAttempt | undefined>;
}

export class DatabaseStorage implements IStorage {
  getQuestions(sections: string[], count: number): Question[] {
    let filtered = questionBank.filter((q) => sections.includes(q.section));
    const shuffled = [...filtered].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  getQuestionsByIds(ids: number[]): Question[] {
    return questionBank.filter((q) => ids.includes(q.id));
  }

  async saveAttempt(attempt: InsertAttempt): Promise<SimulationAttempt> {
    const [result] = await db.insert(simulationAttempts).values(attempt).returning();
    return result;
  }

  async getAttemptsByUser(userName: string): Promise<SimulationAttempt[]> {
    return db.select().from(simulationAttempts)
      .where(eq(simulationAttempts.userName, userName))
      .orderBy(desc(simulationAttempts.createdAt));
  }

  async getAllAttempts(): Promise<SimulationAttempt[]> {
    return db.select().from(simulationAttempts)
      .orderBy(desc(simulationAttempts.createdAt));
  }

  async getAttemptById(id: string): Promise<SimulationAttempt | undefined> {
    const [result] = await db.select().from(simulationAttempts)
      .where(eq(simulationAttempts.id, id));
    return result;
  }
}

export const storage = new DatabaseStorage();
