import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, assessments, promptChanges, auditLogs, InsertAssessment, InsertPromptChange, InsertAuditLog } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Assessment queries
export async function createAssessment(assessment: InsertAssessment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(assessments).values(assessment);
  return result;
}

export async function getAssessmentById(assessmentId: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select()
    .from(assessments)
    .where(eq(assessments.assessmentId, assessmentId))
    .limit(1);
  
  return result[0];
}

export async function getAssessmentsByDeveloper(developerEmail: string) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(assessments)
    .where(eq(assessments.developer, developerEmail))
    .orderBy(desc(assessments.createdAt));
}

export async function getAssessmentsByStatus(status: string) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(assessments)
    .where(eq(assessments.status, status as any))
    .orderBy(desc(assessments.createdAt));
}

export async function getAssessmentsBySwat(swatEmail: string) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(assessments)
    .where(eq(assessments.assignedTo, swatEmail))
    .orderBy(desc(assessments.createdAt));
}

export async function updateAssessmentStatus(assessmentId: string, status: string, updates: Partial<InsertAssessment> = {}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(assessments)
    .set({ status: status as any, ...updates, updatedAt: new Date() })
    .where(eq(assessments.assessmentId, assessmentId));
}

export async function updateAssessment(assessmentId: string, updates: Partial<InsertAssessment>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(assessments)
    .set({ ...updates, updatedAt: new Date() })
    .where(eq(assessments.assessmentId, assessmentId));
}

// Prompt Changes queries
export async function createPromptChange(change: InsertPromptChange) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(promptChanges).values(change);
  return result;
}

export async function getPromptChangesByAssessment(assessmentId: string) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(promptChanges)
    .where(eq(promptChanges.assessmentId, assessmentId))
    .orderBy(desc(promptChanges.submittedAt));
}

export async function updatePromptChangeVerification(changeId: string, verification: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(promptChanges)
    .set({ aiVerification: verification })
    .where(eq(promptChanges.changeId, changeId));
}

// Audit Log queries
export async function createAuditLog(log: InsertAuditLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(auditLogs).values(log);
  return result;
}

export async function getAuditLogsByAssessment(assessmentId: string) {
  const db = await getDb();
  if (!db) return [];
  
  return await db
    .select()
    .from(auditLogs)
    .where(eq(auditLogs.assessmentId, assessmentId))
    .orderBy(desc(auditLogs.timestamp));
}

// Metrics queries
export async function getMetricsSummary(startDate?: Date, endDate?: Date) {
  const db = await getDb();
  if (!db) return null;
  
  const conditions = [];
  if (startDate) {
    conditions.push(sql`${assessments.createdAt} >= ${startDate}`);
  }
  if (endDate) {
    conditions.push(sql`${assessments.createdAt} <= ${endDate}`);
  }
  
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  
  const allAssessments = await db
    .select()
    .from(assessments)
    .where(whereClause);
  
  const totalSubmissions = allAssessments.length;
  const approved = allAssessments.filter(a => a.status === 'APPROVED').length;
  const approvedWithConditions = allAssessments.filter(a => 
    a.swatDecision && a.swatDecision.decision === 'APPROVE_WITH_CONDITIONS'
  ).length;
  const changesRequested = allAssessments.filter(a => a.status === 'CHANGES_REQUESTED').length;
  const rejected = allAssessments.filter(a => a.status === 'REJECTED').length;
  
  const reviewTimes = allAssessments
    .filter(a => a.swatDecision && a.swatDecision.reviewTimeHours)
    .map(a => a.swatDecision!.reviewTimeHours);
  const avgReviewTimeHours = reviewTimes.length > 0 
    ? reviewTimes.reduce((a, b) => a + b, 0) / reviewTimes.length 
    : 0;
  
  const slaMetCount = allAssessments.filter(a => a.slaMet === true).length;
  const slaComplianceRate = totalSubmissions > 0 ? slaMetCount / totalSubmissions : 0;
  
  const riskDistribution = {
    RED: allAssessments.filter(a => a.riskLevel === 'RED').length,
    YELLOW: allAssessments.filter(a => a.riskLevel === 'YELLOW').length,
    GREEN: allAssessments.filter(a => a.riskLevel === 'GREEN').length,
  };
  
  return {
    totalSubmissions,
    approved,
    approvedWithConditions,
    changesRequested,
    rejected,
    avgReviewTimeHours,
    slaComplianceRate,
    riskDistribution,
  };
}
