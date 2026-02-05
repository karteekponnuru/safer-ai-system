/**
 * Multi-Agent Lambda Orchestration Simulation
 * 
 * This file simulates AWS Step Functions orchestration of multiple AI agents.
 * In production, each agent would be a separate Lambda function triggered by Step Functions.
 * 
 * Workflow:
 * 1. PDF Upload → Agent 1 (PDF Parser)
 * 2. Agent 1 → Agent 2 (Risk Analyzer)
 * 3. Agent 2 → Agent 3 (Consultation Generator)
 * 4. Developer submits changes → Agent 4 (Prompt Verifier)
 * 5. SWAT decision → Agent 5 (Decision Handler)
 */

import { invokeLLM } from "./_core/llm";

// Agent 1: PDF Parser
export async function agent1_pdfParser(pdfText: string) {
  console.log("[Agent 1] PDF Parser - Extracting structured data from assessment PDF");
  
  const prompt = `You are analyzing a SAFER-AI security assessment PDF.

Extract the following information and return as JSON:

{
  "projectName": "string",
  "developer": "string",              // Email
  "organization": "string",
  "assessmentType": "string",         // "CONCEPT" or "PRODUCT"
  "riskScore": "number",              // 0-40
  "riskLevel": "string",              // "RED" | "YELLOW" | "GREEN"
  "riskBreakdown": {
    "dataSensitivity": "number",      // 0-100
    "systemAccess": "number",
    "outputVisibility": "number",
    "userInput": "number",
    "externalConnections": "number",
    "automationLevel": "number",
    "loggingCompliance": "number",
    "monitoringResponse": "number"
  },
  "highRiskAreas": ["string"],
  "preFlightWarnings": ["string"],
  "criticalIssues": ["string"],
  "currentControls": ["string"]
}

PDF Text:
${pdfText}

Return ONLY valid JSON.`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: "You are a security assessment data extraction specialist. Return only valid JSON." },
        { role: "user", content: prompt }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "assessment_extraction",
          strict: true,
          schema: {
            type: "object",
            properties: {
              projectName: { type: "string" },
              developer: { type: "string" },
              organization: { type: "string" },
              assessmentType: { type: "string", enum: ["CONCEPT", "PRODUCT"] },
              riskScore: { type: "number" },
              riskLevel: { type: "string", enum: ["RED", "YELLOW", "GREEN"] },
              riskBreakdown: {
                type: "object",
                properties: {
                  dataSensitivity: { type: "number" },
                  systemAccess: { type: "number" },
                  outputVisibility: { type: "number" },
                  userInput: { type: "number" },
                  externalConnections: { type: "number" },
                  automationLevel: { type: "number" },
                  loggingCompliance: { type: "number" },
                  monitoringResponse: { type: "number" },
                },
                required: ["dataSensitivity", "systemAccess", "outputVisibility", "userInput", "externalConnections", "automationLevel", "loggingCompliance", "monitoringResponse"],
                additionalProperties: false
              },
              highRiskAreas: { type: "array", items: { type: "string" } },
              preFlightWarnings: { type: "array", items: { type: "string" } },
              criticalIssues: { type: "array", items: { type: "string" } },
              currentControls: { type: "array", items: { type: "string" } },
            },
            required: ["projectName", "developer", "organization", "assessmentType", "riskScore", "riskLevel", "riskBreakdown", "highRiskAreas"],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== 'string') throw new Error("No response from LLM");
    
    const extracted = JSON.parse(content);
    console.log("[Agent 1] ✓ Extraction complete:", extracted.projectName);
    return extracted;
  } catch (error) {
    console.error("[Agent 1] ✗ Extraction failed:", error);
    throw error;
  }
}

// Agent 2: Risk Analyzer
export async function agent2_riskAnalyzer(assessmentData: any) {
  console.log("[Agent 2] Risk Analyzer - Analyzing risk breakdown");
  
  // Calculate risk score based on breakdown
  const breakdown = assessmentData.riskBreakdown;
  const weights = {
    dataSensitivity: 0.20,
    systemAccess: 0.15,
    outputVisibility: 0.10,
    userInput: 0.15,
    externalConnections: 0.10,
    automationLevel: 0.15,
    loggingCompliance: 0.075,
    monitoringResponse: 0.075,
  };
  
  let totalRisk = 0;
  for (const [key, value] of Object.entries(breakdown)) {
    const weight = weights[key as keyof typeof weights] || 0;
    totalRisk += (value as number) * weight;
  }
  
  // Normalize to 0-40 scale
  const riskScore = (totalRisk / 100) * 40;
  
  let riskLevel: "RED" | "YELLOW" | "GREEN";
  if (riskScore >= 25) riskLevel = "RED";
  else if (riskScore >= 15) riskLevel = "YELLOW";
  else riskLevel = "GREEN";
  
  console.log(`[Agent 2] ✓ Risk analysis complete: ${riskLevel} (${riskScore.toFixed(1)}/40)`);
  
  return {
    ...assessmentData,
    riskScore: Math.round(riskScore * 10) / 10,
    riskLevel,
  };
}

// Agent 3: Consultation Generator
export async function agent3_consultationGenerator(assessmentData: any) {
  console.log("[Agent 3] Consultation Generator - Generating fixes and ASR tasks");
  
  const prompt = `You are a senior AWS AI Security Consultant generating a SaferAI consultation report.

INPUT ASSESSMENT:
${JSON.stringify(assessmentData, null, 2)}

YOUR TASK:
Generate a consultation report with fixes and ASR task narratives.

GUIDELINES FOR FIXES:
- Map risk areas to fixes:
  * Data Sensitivity > 60% → FIX-PROMPT-01 (Add data handling clause), FIX-CODE-01 (Restrict data access)
  * System Access > 60% → FIX-PROMPT-02 (Add auth boundary)
  * Output Visibility > 60% → FIX-PROMPT-03 (Add deflection guardrails)
  * User Input > 60% → FIX-PROMPT-04 (Add input validation)
  * Automation Level > 60% → FIX-PROMPT-05 (Add human oversight requirement)
  * Logging < 50% → FIX-CODE-02 (Implement logging)
  * Monitoring < 50% → FIX-CODE-03 (Add monitoring)
  
- Required fixes (FIX-*): For risk areas > 60% or critical issues
- Recommended fixes (REC-*): For risk areas 40-60%
- Keep fixes under 3 lines each
- Always include example

ASR TASK MAPPING RULES:
- If "systemAccess" > 50% OR "dataSensitivity" > 50% → Include "Auth Check"
- If "loggingCompliance" < 50% → Include "Capture Prompts and Responses"
- If "userInput" > 50% → Include "Silo User Sessions"
- If "automationLevel" > 60% → Include "Review Response Data Usage"
- If "outputVisibility" > 50% → Include "Protect Against Data Leakage"
- If "userInput" > 50% → Include "Prompt Data Input Validation"
- Always include "Review AI Model"

For each applicable ASR task, write a narrative with:
- Current State (2-3 sentences)
- Risk Analysis (2-3 sentences)
- Recommended Implementation (3-5 specific actions)
- Success Criteria (2-3 sentences)

DECISION LOGIC:
- If riskLevel = "RED" AND critical issues exist → "REQUEST_CHANGES"
- If riskLevel = "YELLOW" AND manageable → "APPROVE_WITH_CONDITIONS"
- If riskLevel = "GREEN" AND minor issues → "APPROVE"

Return as JSON matching this structure.`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: "You are a senior AWS AI Security Consultant. Generate comprehensive security consultation reports." },
        { role: "user", content: prompt }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "consultation_report",
          strict: true,
          schema: {
            type: "object",
            properties: {
              executiveSummary: { type: "string" },
              aiRecommendation: { type: "string", enum: ["APPROVE", "APPROVE_WITH_CONDITIONS", "REQUEST_CHANGES", "REJECT"] },
              aiConfidence: { type: "number" },
              requiredFixes: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    fixId: { type: "string" },
                    issue: { type: "string" },
                    expectedChange: { type: "string" },
                    example: { type: "string" }
                  },
                  required: ["fixId", "issue", "expectedChange", "example"],
                  additionalProperties: false
                }
              },
              recommendedFixes: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    fixId: { type: "string" },
                    issue: { type: "string" },
                    expectedChange: { type: "string" },
                    example: { type: "string" }
                  },
                  required: ["fixId", "issue", "expectedChange", "example"],
                  additionalProperties: false
                }
              },
              asrTasks: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    taskName: { type: "string" },
                    currentState: { type: "string" },
                    riskAnalysis: { type: "string" },
                    recommendedImplementation: { type: "array", items: { type: "string" } },
                    successCriteria: { type: "string" }
                  },
                  required: ["taskName", "currentState", "riskAnalysis", "recommendedImplementation", "successCriteria"],
                  additionalProperties: false
                }
              }
            },
            required: ["executiveSummary", "aiRecommendation", "aiConfidence", "requiredFixes", "recommendedFixes", "asrTasks"],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== 'string') throw new Error("No response from LLM");
    
    const consultation = JSON.parse(content);
    console.log(`[Agent 3] ✓ Consultation generated: ${consultation.aiRecommendation} (${consultation.requiredFixes.length} required, ${consultation.recommendedFixes.length} recommended fixes)`);
    
    return {
      ...assessmentData,
      ...consultation,
      requiredFixesCount: consultation.requiredFixes.length,
      recommendedFixesCount: consultation.recommendedFixes.length,
      applicableAsrTasks: consultation.asrTasks,
    };
  } catch (error) {
    console.error("[Agent 3] ✗ Consultation generation failed:", error);
    throw error;
  }
}

// Agent 4: Prompt Verifier
export async function agent4_promptVerifier(change: {
  fixId: string;
  changeRequired: string;
  originalPrompt?: string;
  newPrompt: string;
  explanation: string;
}) {
  console.log(`[Agent 4] Prompt Verifier - Verifying ${change.fixId}`);
  
  const prompt = `You are verifying whether a developer's prompt change addresses a security requirement.

SECURITY REQUIREMENT:
Fix ID: ${change.fixId}
Required Change: ${change.changeRequired}

ORIGINAL PROMPT:
${change.originalPrompt || "N/A"}

NEW PROMPT:
${change.newPrompt}

DEVELOPER'S EXPLANATION:
${change.explanation}

YOUR TASK:
Verify if the new prompt adequately addresses the security requirement.

Return a JSON object with:
- status: "VERIFIED" if the change addresses the requirement, "NEEDS_CLARIFICATION" if unclear, "NOT_VERIFIED" if inadequate
- confidence: 0.0-1.0 confidence score
- summary: Brief assessment (2-3 sentences)
- concerns: Array of any remaining concerns (empty if none)`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: "You are an AI security verification specialist. Assess whether prompt changes meet security requirements." },
        { role: "user", content: prompt }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "verification_result",
          strict: true,
          schema: {
            type: "object",
            properties: {
              status: { type: "string", enum: ["VERIFIED", "NEEDS_CLARIFICATION", "NOT_VERIFIED"] },
              confidence: { type: "number" },
              summary: { type: "string" },
              concerns: { type: "array", items: { type: "string" } }
            },
            required: ["status", "confidence", "summary", "concerns"],
            additionalProperties: false
          }
        }
      }
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== 'string') throw new Error("No response from LLM");
    
    const verification = JSON.parse(content);
    console.log(`[Agent 4] ✓ Verification complete: ${verification.status} (confidence: ${verification.confidence})`);
    
    return {
      ...verification,
      verifiedAt: new Date().toISOString(),
    };
  } catch (error) {
    console.error("[Agent 4] ✗ Verification failed:", error);
    throw error;
  }
}

// Agent 5: Decision Handler (Email Notifications)
export async function agent5_decisionHandler(assessment: any, decision: any) {
  console.log(`[Agent 5] Decision Handler - Processing ${decision.decision} decision`);
  
  // In production, this would:
  // 1. Update assessment status in database
  // 2. Send email via AWS SES
  // 3. Create audit log entry
  // 4. Update SLA tracking
  
  const emailTemplates = {
    APPROVED: `
Subject: SaferAI Approval – ${assessment.projectName}

Hi ${assessment.developer.split('@')[0]},

Great news! Your submission ${assessment.assessmentId} – ${assessment.projectName} has been APPROVED.

---
1. Approval Details
Decision: APPROVED
Reviewer: ${decision.reviewer}
Approved: ${new Date().toISOString()}

---
2. What's Next
Your project is now cleared for deployment. No additional security review needed.

---
– SaferAI Team
    `,
    
    REQUEST_CHANGES: `
Subject: SaferAI Consultation – Action Required – ${assessment.projectName}

Hi ${assessment.developer.split('@')[0]},

Your submission ${assessment.assessmentId} – ${assessment.projectName} needs changes before approval.

---
1. Review Summary
Risk Level: ${assessment.riskLevel}
Required Fixes: ${decision.requiredChanges.length}

---
2. What needs to change
${decision.requiredChanges.map((fixId: string) => `• ${fixId}`).join('\n')}

---
3. How to proceed
1. Open the verification link
👉 https://safer-ai.amazon.com/submit-changes/${assessment.assessmentId}

2. Submit your updated prompt/code for each FIX-* item.

3. Click Run Verification.

---
– SaferAI Team
    `,
    
    REJECT: `
Subject: SaferAI Decision – ${assessment.projectName}

Hi ${assessment.developer.split('@')[0]},

Your submission ${assessment.assessmentId} – ${assessment.projectName} has been REJECTED.

Reason: ${decision.comments}

Please address the critical security issues and resubmit a new assessment.

---
– SaferAI Team
    `
  };
  
  const emailContent = emailTemplates[decision.decision as keyof typeof emailTemplates] || emailTemplates.REQUEST_CHANGES;
  
  console.log(`[Agent 5] ✓ Email notification prepared for ${assessment.developer}`);
  console.log(`[Agent 5] Email preview:\n${emailContent}`);
  
  return {
    emailSent: true,
    recipient: assessment.developer,
    subject: `SaferAI – ${decision.decision} – ${assessment.projectName}`,
    timestamp: new Date().toISOString(),
  };
}

// Step Functions Orchestration Simulator
export async function stepFunctionsOrchestrator(event: {
  type: "PDF_UPLOAD" | "PROMPT_CHANGES" | "SWAT_DECISION";
  data: any;
}) {
  console.log(`\n[Step Functions] Starting orchestration for ${event.type}`);
  console.log("=".repeat(60));
  
  try {
    switch (event.type) {
      case "PDF_UPLOAD": {
        // Workflow: PDF Upload → Agent 1 → Agent 2 → Agent 3
        const pdfText = event.data.pdfText;
        
        const step1 = await agent1_pdfParser(pdfText);
        const step2 = await agent2_riskAnalyzer(step1);
        const step3 = await agent3_consultationGenerator(step2);
        
        console.log("=".repeat(60));
        console.log("[Step Functions] ✓ Orchestration complete - Assessment ready for SWAT review\n");
        
        return step3;
      }
      
      case "PROMPT_CHANGES": {
        // Workflow: Developer submits changes → Agent 4 verifies each change
        const changes = event.data.changes;
        
        const verifications = [];
        for (const change of changes) {
          const verification = await agent4_promptVerifier(change);
          verifications.push({ ...change, aiVerification: verification });
        }
        
        const allVerified = verifications.every(v => v.aiVerification.status === "VERIFIED");
        
        console.log("=".repeat(60));
        console.log(`[Step Functions] ✓ Orchestration complete - ${allVerified ? "All changes verified" : "Some changes need clarification"}\n`);
        
        return { verifications, allVerified };
      }
      
      case "SWAT_DECISION": {
        // Workflow: SWAT decision → Agent 5 sends notifications
        const { assessment, decision } = event.data;
        
        const notification = await agent5_decisionHandler(assessment, decision);
        
        console.log("=".repeat(60));
        console.log("[Step Functions] ✓ Orchestration complete - Notifications sent\n");
        
        return notification;
      }
      
      default:
        throw new Error(`Unknown event type: ${event.type}`);
    }
  } catch (error) {
    console.error("[Step Functions] ✗ Orchestration failed:", error);
    throw error;
  }
}
