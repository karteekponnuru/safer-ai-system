import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, boolean, float } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "swat", "developer"]).default("developer").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * SaferAI Assessments - Main assessment records
 */
export const assessments = mysqlTable("assessments", {
  id: int("id").autoincrement().primaryKey(),
  assessmentId: varchar("assessmentId", { length: 64 }).notNull().unique(), // e.g., SAFER-2026-001234
  
  // Project Info
  projectName: varchar("projectName", { length: 255 }).notNull(),
  developer: varchar("developer", { length: 320 }).notNull(), // Email address
  developerId: int("developerId").references(() => users.id),
  organization: varchar("organization", { length: 255 }),
  assessmentType: mysqlEnum("assessmentType", ["CONCEPT", "PRODUCT"]).notNull(),
  
  // Initial Assessment
  riskScore: float("riskScore").notNull(), // 0-40
  riskLevel: mysqlEnum("riskLevel", ["RED", "YELLOW", "GREEN"]).notNull(),
  riskBreakdown: json("riskBreakdown").$type<{
    dataSensitivity: number;
    systemAccess: number;
    outputVisibility: number;
    userInput: number;
    externalConnections: number;
    automationLevel: number;
    loggingCompliance: number;
    monitoringResponse: number;
  }>().notNull(),
  highRiskAreas: json("highRiskAreas").$type<string[]>().notNull(),
  preFlightWarnings: json("preFlightWarnings").$type<string[]>(),
  criticalIssues: json("criticalIssues").$type<string[]>(),
  currentControls: json("currentControls").$type<string[]>(),
  originalPdfUrl: text("originalPdfUrl"),
  submittedAt: timestamp("submittedAt").notNull(),
  
  // AI Analysis
  consultationUrl: text("consultationUrl"),
  structuredDataUrl: text("structuredDataUrl"),
  executiveSummary: text("executiveSummary"),
  aiRecommendation: mysqlEnum("aiRecommendation", ["APPROVE", "APPROVE_WITH_CONDITIONS", "REQUEST_CHANGES", "REJECT"]),
  aiConfidence: float("aiConfidence"), // 0.0-1.0
  requiredFixesCount: int("requiredFixesCount").default(0),
  recommendedFixesCount: int("recommendedFixesCount").default(0),
  requiredFixes: json("requiredFixes").$type<Array<{
    fixId: string;
    issue: string;
    expectedChange: string;
    example: string;
  }>>(),
  recommendedFixes: json("recommendedFixes").$type<Array<{
    fixId: string;
    issue: string;
    expectedChange: string;
    example: string;
  }>>(),
  applicableAsrTasks: json("applicableAsrTasks").$type<Array<{
    taskName: string;
    currentState: string;
    riskAnalysis: string;
    recommendedImplementation: string[];
    successCriteria: string;
  }>>(),
  analysisCompletedAt: timestamp("analysisCompletedAt"),
  
  // Workflow
  status: mysqlEnum("status", [
    "PENDING",
    "UNDER_SWAT_REVIEW",
    "APPROVED",
    "CHANGES_REQUESTED",
    "REJECTED",
    "CLARIFICATION_NEEDED",
    "READY_FOR_FINAL_REVIEW"
  ]).default("PENDING").notNull(),
  assignedTo: varchar("assignedTo", { length: 320 }), // SWAT reviewer email
  assignedToId: int("assignedToId").references(() => users.id),
  slaDeadline: timestamp("slaDeadline"),
  slaMet: boolean("slaMet"),
  
  // SWAT Decision
  swatDecision: json("swatDecision").$type<{
    decision: string;
    reviewer: string;
    requiredChanges: string[];
    comments: string;
    requiresResubmission: boolean;
    decidedAt: string;
    reviewTimeHours: number;
  }>(),
  
  // Conditions (if approved with conditions)
  conditions: json("conditions").$type<Array<{
    requirement: string;
    status: string;
    completedAt?: string;
  }>>(),
  
  // Resubmission
  resubmissionCount: int("resubmissionCount").default(0),
  resubmittedAt: timestamp("resubmittedAt"),
  developerNotes: text("developerNotes"),
  
  // Final Decision
  finalDecision: json("finalDecision").$type<{
    decision: string;
    reviewer: string;
    comments: string;
    decidedAt: string;
  }>(),
  
  // Metadata
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  version: int("version").default(1),
});

export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = typeof assessments.$inferInsert;

/**
 * Prompt Changes - Track developer prompt change submissions
 */
export const promptChanges = mysqlTable("promptChanges", {
  id: int("id").autoincrement().primaryKey(),
  changeId: varchar("changeId", { length: 64 }).notNull().unique(), // UUID
  
  // Foreign Key
  assessmentId: varchar("assessmentId", { length: 64 }).notNull(),
  assessmentDbId: int("assessmentDbId").references(() => assessments.id),
  
  // Change Info
  fixId: varchar("fixId", { length: 64 }).notNull(), // e.g., FIX-PROMPT-01
  changeRequired: text("changeRequired").notNull(),
  originalPrompt: text("originalPrompt"),
  newPrompt: text("newPrompt").notNull(),
  developerExplanation: text("developerExplanation").notNull(),
  
  // AI Verification
  aiVerification: json("aiVerification").$type<{
    status: string; // "VERIFIED" | "NEEDS_CLARIFICATION" | "NOT_VERIFIED"
    confidence: number;
    summary: string;
    concerns: string[];
    verifiedAt: string;
  }>(),
  
  // Metadata
  submittedAt: timestamp("submittedAt").defaultNow().notNull(),
  iterationNumber: int("iterationNumber").default(1),
});

export type PromptChange = typeof promptChanges.$inferSelect;
export type InsertPromptChange = typeof promptChanges.$inferInsert;

/**
 * Audit Log - Track all system events
 */
export const auditLogs = mysqlTable("auditLogs", {
  id: int("id").autoincrement().primaryKey(),
  logId: varchar("logId", { length: 64 }).notNull().unique(), // UUID
  
  assessmentId: varchar("assessmentId", { length: 64 }),
  assessmentDbId: int("assessmentDbId").references(() => assessments.id),
  
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  eventType: mysqlEnum("eventType", [
    "STATUS_CHANGE",
    "EMAIL_SENT",
    "DECISION_MADE",
    "PROMPT_SUBMITTED",
    "AI_VERIFICATION",
    "ASSESSMENT_CREATED"
  ]).notNull(),
  actor: varchar("actor", { length: 320 }).notNull(), // "AI_SYSTEM" or email
  actorId: int("actorId").references(() => users.id),
  
  details: json("details").$type<{
    oldStatus?: string;
    newStatus?: string;
    additionalInfo?: Record<string, unknown>;
  }>(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = typeof auditLogs.$inferInsert;

/**
 * SWAT Users - Separate authentication for SWAT reviewers
 */
export const swatUsers = mysqlTable("swatUsers", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 64 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  fullName: varchar("fullName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  lastLoginAt: timestamp("lastLoginAt"),
});

export type SwatUser = typeof swatUsers.$inferSelect;
export type InsertSwatUser = typeof swatUsers.$inferInsert;
