import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { generateAssessmentId, generateMockAssessments, generateMockPromptChanges } from "./mockData";
import { nanoid } from "nanoid";
import { authenticateSwatUser, getSwatUserById } from "./swatAuth";
// Manual cookie serialization
function serializeCookie(name: string, value: string, options: any) {
  const parts = [`${name}=${encodeURIComponent(value)}`];
  if (options.httpOnly) parts.push('HttpOnly');
  if (options.secure) parts.push('Secure');
  if (options.sameSite) parts.push(`SameSite=${options.sameSite}`);
  if (options.maxAge) parts.push(`Max-Age=${options.maxAge}`);
  if (options.path) parts.push(`Path=${options.path}`);
  return parts.join('; ');
}

// Role-based procedures
const developerProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
  if (ctx.user.role !== "developer" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Developer access required" });
  }
  return next({ ctx });
});

const swatProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
  if (ctx.user.role !== "swat" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "SWAT access required" });
  }
  return next({ ctx });
});

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // SWAT Authentication (separate from OAuth)
  swatAuth: router({
    login: publicProcedure
      .input(z.object({
        username: z.string(),
        password: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {
        const user = await authenticateSwatUser(input.username, input.password);
        
        if (!user) {
          throw new TRPCError({ 
            code: "UNAUTHORIZED", 
            message: "Invalid username or password" 
          });
        }

        // Set SWAT session cookie
        const swatCookie = serializeCookie("swat_session", JSON.stringify(user), {
          httpOnly: true,
          secure: ctx.req.protocol === "https",
          sameSite: "lax",
          maxAge: 60 * 60 * 8, // 8 hours
          path: "/",
        });

        ctx.res.setHeader("Set-Cookie", swatCookie);

        return {
          success: true,
          user: {
            username: user.username,
            fullName: user.fullName,
            email: user.email,
          },
        };
      }),

    me: publicProcedure.query(({ ctx }) => {
      const cookies = ctx.req.headers.cookie || "";
      const swatSessionMatch = cookies.match(/swat_session=([^;]+)/);
      
      if (!swatSessionMatch) {
        return null;
      }

      try {
        const user = JSON.parse(decodeURIComponent(swatSessionMatch[1]));
        return user;
      } catch {
        return null;
      }
    }),

    logout: publicProcedure.mutation(({ ctx }) => {
      ctx.res.setHeader(
        "Set-Cookie",
        serializeCookie("swat_session", "", {
          httpOnly: true,
          secure: ctx.req.protocol === "https",
          sameSite: "lax",
          maxAge: -1,
          path: "/",
        })
      );

      return { success: true };
    }),
  }),

  // Assessment routes
  assessments: router({
    // List assessments with filters
    list: protectedProcedure
      .input(z.object({
        status: z.string().optional(),
        riskLevel: z.enum(["RED", "YELLOW", "GREEN"]).optional(),
        assessmentType: z.enum(["CONCEPT", "PRODUCT"]).optional(),
        developer: z.string().optional(),
        limit: z.number().min(1).max(100).default(20),
      }))
      .query(async ({ input, ctx }) => {
        // For demo purposes, return mock data
        // In production, this would query the database with filters
        let assessments = generateMockAssessments();
        
        // Apply filters
        if (input.status) {
          assessments = assessments.filter(a => (a.status as string) === input.status);
        }
        if (input.riskLevel) {
          assessments = assessments.filter(a => a.riskLevel === input.riskLevel);
        }
        if (input.assessmentType) {
          assessments = assessments.filter(a => a.assessmentType === input.assessmentType);
        }
        if (input.developer) {
          assessments = assessments.filter(a => a.developer === input.developer);
        }
        
        // Filter based on user role
        if (ctx.user?.role === "developer") {
          assessments = assessments.filter(a => a.developer === ctx.user?.email);
        } else if (ctx.user?.role === "swat") {
          assessments = assessments.filter(a => 
            a.status === "UNDER_SWAT_REVIEW" || 
            (a.status as string) === "READY_FOR_FINAL_REVIEW" ||
            a.assignedTo === ctx.user?.email
          );
        }
        
        return {
          assessments: assessments.slice(0, input.limit),
          count: assessments.length,
          nextToken: null,
        };
      }),

    // Get single assessment by ID
    getById: protectedProcedure
      .input(z.object({
        assessmentId: z.string(),
      }))
      .query(async ({ input, ctx }) => {
        const assessments = generateMockAssessments();
        const assessment = assessments.find(a => a.assessmentId === input.assessmentId);
        
        if (!assessment) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Assessment not found" });
        }
        
        // Check access permissions
        if (ctx.user?.role === "developer" && assessment.developer !== ctx.user?.email) {
          throw new TRPCError({ code: "FORBIDDEN", message: "You can only view your own assessments" });
        }
        
        return assessment;
      }),

    // Get assessments for current user (developer view)
    myAssessments: developerProcedure.query(async ({ ctx }) => {
      const assessments = generateMockAssessments();
      return assessments.filter(a => a.developer === ctx.user?.email);
    }),

    // Get assessments assigned to SWAT reviewer
    myQueue: swatProcedure.query(async ({ ctx }) => {
      const assessments = generateMockAssessments();
      return assessments.filter(a => 
        a.assignedTo === ctx.user?.email || 
        a.status === "UNDER_SWAT_REVIEW" ||
        (a.status as string) === "READY_FOR_FINAL_REVIEW"
      );
    }),
  }),

  // SWAT decision routes
  swat: router({
    // Submit decision on assessment
    submitDecision: swatProcedure
      .input(z.object({
        assessmentId: z.string(),
        decision: z.enum(["APPROVE", "APPROVE_WITH_CONDITIONS", "REQUEST_CHANGES", "REJECT"]),
        requiredChanges: z.array(z.string()).optional(),
        comments: z.string(),
        requiresResubmission: z.boolean(),
        conditions: z.array(z.object({
          requirement: z.string(),
          deadline: z.string().optional(),
        })).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // In production, this would:
        // 1. Update assessment in database
        // 2. Create audit log entry
        // 3. Trigger email notification via Agent 5
        // 4. Update SLA tracking
        
        const now = new Date();
        const assessment = generateMockAssessments().find(a => a.assessmentId === input.assessmentId);
        
        if (!assessment) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        
        const reviewTimeHours = assessment.submittedAt 
          ? (now.getTime() - assessment.submittedAt.getTime()) / (1000 * 60 * 60)
          : 0;
        
        const swatDecision = {
          decision: input.decision,
          reviewer: ctx.user?.email || "",
          requiredChanges: input.requiredChanges || [],
          comments: input.comments,
          requiresResubmission: input.requiresResubmission,
          decidedAt: now.toISOString(),
          reviewTimeHours,
        };
        
        let newStatus = "APPROVED";
        if (input.decision === "REQUEST_CHANGES") {
          newStatus = "CHANGES_REQUESTED";
        } else if (input.decision === "REJECT") {
          newStatus = "REJECTED";
        } else if (input.decision === "APPROVE_WITH_CONDITIONS") {
          newStatus = "APPROVED";
        }
        
        // Simulate database update
        console.log(`[SWAT Decision] Assessment ${input.assessmentId} -> ${newStatus}`, swatDecision);
        
        // Simulate audit log
        console.log(`[Audit Log] DECISION_MADE by ${ctx.user?.email} on ${input.assessmentId}`);
        
        // Simulate email notification
        console.log(`[Email] Sending decision notification to ${assessment.developer}`);
        
        return {
          success: true,
          assessmentId: input.assessmentId,
          status: newStatus,
          emailSent: true,
          message: `Decision submitted successfully. Developer will be notified.`,
        };
      }),
  }),

  // Prompt changes routes
  promptChanges: router({
    // Submit prompt changes for verification
    submit: developerProcedure
      .input(z.object({
        assessmentId: z.string(),
        changes: z.array(z.object({
          fixId: z.string(),
          changeRequired: z.string(),
          originalPrompt: z.string().optional(),
          newPrompt: z.string(),
          explanation: z.string(),
        })),
        additionalNotes: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // In production, this would:
        // 1. Create prompt change records in database
        // 2. Trigger Agent 4 (Prompt Verifier) via Step Functions
        // 3. Update assessment status to CLARIFICATION_NEEDED
        // 4. Create audit log entries
        
        const assessment = generateMockAssessments().find(a => a.assessmentId === input.assessmentId);
        
        if (!assessment) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }
        
        if (assessment.developer !== ctx.user?.email) {
          throw new TRPCError({ code: "FORBIDDEN", message: "You can only submit changes for your own assessments" });
        }
        
        // Simulate AI verification (Agent 4)
        const verificationResults = input.changes.map(change => ({
          changeId: nanoid(),
          ...change,
          aiVerification: {
            status: "VERIFIED",
            confidence: 0.90 + Math.random() * 0.09, // 0.90-0.99
            summary: `The updated prompt addresses the security concern effectively. The changes demonstrate understanding of the requirement and implement appropriate safeguards.`,
            concerns: [],
            verifiedAt: new Date().toISOString(),
          },
          submittedAt: new Date(),
          iterationNumber: 1,
        }));
        
        console.log(`[Prompt Changes] Submitted ${input.changes.length} changes for ${input.assessmentId}`);
        console.log(`[Agent 4] AI Verification completed - all changes VERIFIED`);
        console.log(`[Status Update] ${input.assessmentId} -> READY_FOR_FINAL_REVIEW`);
        
        return {
          success: true,
          assessmentId: input.assessmentId,
          changesSubmitted: input.changes.length,
          aiVerificationStatus: "VERIFIED",
          message: `All ${input.changes.length} changes have been verified by AI. Your assessment is now ready for final SWAT review.`,
        };
      }),

    // Get prompt changes for an assessment
    getByAssessment: protectedProcedure
      .input(z.object({
        assessmentId: z.string(),
      }))
      .query(async ({ input }) => {
        const changes = generateMockPromptChanges(input.assessmentId);
        
        return {
          assessmentId: input.assessmentId,
          totalIterations: changes.length,
          changes,
        };
      }),
  }),

  // Metrics routes for leadership dashboard
  metrics: router({
    // Get summary metrics
    summary: protectedProcedure
      .input(z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }))
      .query(async ({ input }) => {
        const assessments = generateMockAssessments();
        
        const totalSubmissions = assessments.length;
        const approved = assessments.filter(a => a.status === "APPROVED").length;
        const approvedWithConditions = assessments.filter(a => 
          a.swatDecision && a.swatDecision.decision === "APPROVE_WITH_CONDITIONS"
        ).length;
        const changesRequested = assessments.filter(a => a.status === "CHANGES_REQUESTED").length;
        const rejected = assessments.filter(a => (a.status as string) === "REJECTED").length;
        
        const reviewTimes = assessments
          .filter(a => a.swatDecision && a.swatDecision.reviewTimeHours)
          .map(a => a.swatDecision!.reviewTimeHours);
        const avgReviewTimeHours = reviewTimes.length > 0 
          ? reviewTimes.reduce((a, b) => a + b, 0) / reviewTimes.length 
          : 0;
        
        const slaMetCount = assessments.filter(a => a.slaMet === true).length;
        const slaComplianceRate = totalSubmissions > 0 ? slaMetCount / totalSubmissions : 0;
        
        const riskDistribution = {
          RED: assessments.filter(a => a.riskLevel === "RED").length,
          YELLOW: assessments.filter(a => a.riskLevel === "YELLOW").length,
          GREEN: assessments.filter(a => a.riskLevel === "GREEN").length,
        };
        
        const byStatus = {
          PENDING: assessments.filter(a => (a.status as string) === "PENDING").length,
          UNDER_SWAT_REVIEW: assessments.filter(a => a.status === "UNDER_SWAT_REVIEW").length,
          APPROVED: assessments.filter(a => a.status === "APPROVED").length,
          CHANGES_REQUESTED: assessments.filter(a => a.status === "CHANGES_REQUESTED").length,
          REJECTED: assessments.filter(a => (a.status as string) === "REJECTED").length,
          READY_FOR_FINAL_REVIEW: assessments.filter(a => (a.status as string) === "READY_FOR_FINAL_REVIEW").length,
        };
        
        // Calculate top risk areas
        const riskAreaCounts: Record<string, number> = {};
        assessments.forEach(a => {
          a.highRiskAreas.forEach(area => {
            riskAreaCounts[area] = (riskAreaCounts[area] || 0) + 1;
          });
        });
        const topRiskAreas = Object.entries(riskAreaCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([area, count]) => ({ area, count }));
        
        // SWAT workload
        const swatWorkload = [
          { reviewer: "sarah@company.com", activeReviews: 2, completedToday: 1 },
          { reviewer: "john@company.com", activeReviews: 1, completedToday: 2 },
        ];
        
        return {
          period: {
            startDate: input.startDate?.toISOString() || null,
            endDate: input.endDate?.toISOString() || null,
          },
          summary: {
            totalSubmissions,
            approved,
            approvedWithConditions,
            changesRequested,
            rejected,
            avgReviewTimeHours: Math.round(avgReviewTimeHours * 10) / 10,
            slaComplianceRate,
          },
          riskDistribution,
          byStatus,
          topRiskAreas,
          swatWorkload,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
