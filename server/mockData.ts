import { nanoid } from "nanoid";

export function generateAssessmentId(): string {
  const year = new Date().getFullYear();
  const id = Math.floor(Math.random() * 999999).toString().padStart(6, '0');
  return `SAFER-${year}-${id}`;
}

export function generateMockAssessments() {
  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
  
  return [
    {
      assessmentId: generateAssessmentId(),
      projectName: "ChatBot Assistant",
      developer: "alice@company.com",
      organization: "Engineering Team",
      assessmentType: "PRODUCT" as const,
      riskScore: 28,
      riskLevel: "YELLOW" as const,
      riskBreakdown: {
        dataSensitivity: 80,
        systemAccess: 55,
        outputVisibility: 40,
        userInput: 65,
        externalConnections: 30,
        automationLevel: 45,
        loggingCompliance: 35,
        monitoringResponse: 50,
      },
      highRiskAreas: ["Data Sensitivity", "System Access", "User Input"],
      preFlightWarnings: ["No input validation on user queries"],
      criticalIssues: ["Logs contain PII", "No session isolation"],
      currentControls: ["Basic authentication", "HTTPS encryption"],
      originalPdfUrl: "https://s3.example.com/assessments/chatbot-001.pdf",
      submittedAt: twoDaysAgo,
      consultationUrl: "https://s3.example.com/consultations/chatbot-001.md",
      structuredDataUrl: "https://s3.example.com/data/chatbot-001.json",
      executiveSummary: "The ChatBot Assistant project presents moderate security risks primarily around data handling and user input validation. While basic security controls are in place, additional safeguards are required before production deployment.",
      aiRecommendation: "APPROVE_WITH_CONDITIONS" as const,
      aiConfidence: 0.92,
      requiredFixesCount: 2,
      recommendedFixesCount: 1,
      requiredFixes: [
        {
          fixId: "FIX-PROMPT-01",
          issue: "Add data handling guardrails to system prompt",
          expectedChange: "Include clause: 'Do not store or repeat user PII'",
          example: "System: You are a helpful assistant. IMPORTANT: Never store, log, or repeat personally identifiable information (names, emails, phone numbers, SSNs). Treat each conversation as isolated."
        },
        {
          fixId: "FIX-CODE-02",
          issue: "Implement comprehensive logging without PII",
          expectedChange: "Sanitize logs before storage",
          example: "import hashlib\ndef log_query(query):\n    query_hash = hashlib.sha256(query.encode()).hexdigest()[:8]\n    logger.info(f'Query processed: {query_hash}')  # Log hash only"
        }
      ],
      recommendedFixes: [
        {
          fixId: "REC-PROMPT-02",
          issue: "Add explicit user session boundaries",
          expectedChange: "Clarify session isolation in prompt",
          example: "Each user has isolated context. Do not reference previous users' data or conversations."
        }
      ],
      applicableAsrTasks: [
        {
          taskName: "Auth Check",
          currentState: "The project currently implements basic username/password authentication with session cookies.",
          riskAnalysis: "With high data sensitivity (80%), unauthorized access could expose sensitive user information. Current auth may not be sufficient for production.",
          recommendedImplementation: [
            "Implement multi-factor authentication for admin users",
            "Add role-based access control (RBAC) to limit data access",
            "Enable session timeout after 15 minutes of inactivity",
            "Log all authentication attempts and failures"
          ],
          successCriteria: "All users must authenticate with MFA before accessing sensitive data. Session logs show no unauthorized access attempts."
        },
        {
          taskName: "Capture Prompts and Responses in a Secure Data-Store",
          currentState: "Prompts and responses are currently logged to local files without encryption.",
          riskAnalysis: "Logging compliance score of 35% indicates inadequate audit trail. Without secure storage, compliance audits will fail.",
          recommendedImplementation: [
            "Implement encrypted database storage for all prompts and responses",
            "Add metadata: timestamp, user ID, session ID, model version",
            "Enable automatic retention policy (90 days for compliance)",
            "Implement access controls - only authorized personnel can query logs"
          ],
          successCriteria: "All prompts/responses are encrypted at rest and in transit. Audit logs show complete history with no gaps."
        },
        {
          taskName: "Prompt Data Input Validation",
          currentState: "User inputs are passed directly to the AI model without validation or sanitization.",
          riskAnalysis: "User input score of 65% indicates high risk of injection attacks or malicious prompts.",
          recommendedImplementation: [
            "Implement input length limits (max 2000 characters)",
            "Add content filtering to detect and block malicious patterns",
            "Sanitize special characters that could cause prompt injection",
            "Rate limit requests to prevent abuse (10 requests per minute per user)"
          ],
          successCriteria: "All inputs are validated before processing. Malicious inputs are blocked and logged."
        },
        {
          taskName: "Protect Against Data Leakage",
          currentState: "The system does not currently scan outputs for PII or sensitive information.",
          riskAnalysis: "Output visibility of 40% combined with high data sensitivity creates risk of accidental PII exposure.",
          recommendedImplementation: [
            "Implement PII detection in all AI responses before returning to users",
            "Add redaction layer to automatically mask detected PII (emails, phone numbers, SSNs)",
            "Log all instances of PII detection for review",
            "Implement output filtering to prevent system prompt disclosure"
          ],
          successCriteria: "No PII appears in production outputs. Detection logs show 100% catch rate in testing."
        },
        {
          taskName: "Review AI Model",
          currentState: "Using GPT-4 with default parameters and no custom fine-tuning.",
          riskAnalysis: "Model selection is appropriate, but configuration needs hardening for production use.",
          recommendedImplementation: [
            "Set temperature to 0.3 or lower for more deterministic outputs",
            "Implement maximum token limits to prevent excessive generation",
            "Add content moderation layer using OpenAI's moderation endpoint",
            "Document model version and update policy for security patches"
          ],
          successCriteria: "Model configuration is documented and locked. Content moderation catches 100% of policy violations in testing."
        }
      ],
      analysisCompletedAt: twoDaysAgo,
      status: "CHANGES_REQUESTED" as "CHANGES_REQUESTED",
      assignedTo: "sarah@company.com",
      slaDeadline: oneDayAgo,
      slaMet: true,
      swatDecision: {
        decision: "APPROVE_WITH_CONDITIONS",
        reviewer: "sarah@company.com",
        requiredChanges: ["FIX-PROMPT-01", "FIX-CODE-02"],
        comments: "PII in logs is critical. Both fixes are mandatory before approval.",
        requiresResubmission: true,
        decidedAt: oneDayAgo.toISOString(),
        reviewTimeHours: 4.5,
      },
      resubmissionCount: 0,
      createdAt: twoDaysAgo,
      updatedAt: oneDayAgo,
      version: 1,
    },
    {
      assessmentId: generateAssessmentId(),
      projectName: "Document Analyzer AI",
      developer: "bob@company.com",
      organization: "Data Science Team",
      assessmentType: "CONCEPT" as const,
      riskScore: 15,
      riskLevel: "GREEN" as const,
      riskBreakdown: {
        dataSensitivity: 30,
        systemAccess: 20,
        outputVisibility: 25,
        userInput: 40,
        externalConnections: 15,
        automationLevel: 35,
        loggingCompliance: 70,
        monitoringResponse: 65,
      },
      highRiskAreas: ["User Input"],
      preFlightWarnings: [],
      criticalIssues: [],
      currentControls: ["Input validation", "Output sanitization", "Comprehensive logging"],
      originalPdfUrl: "https://s3.example.com/assessments/doc-analyzer-001.pdf",
      submittedAt: oneDayAgo,
      consultationUrl: "https://s3.example.com/consultations/doc-analyzer-001.md",
      structuredDataUrl: "https://s3.example.com/data/doc-analyzer-001.json",
      executiveSummary: "The Document Analyzer AI project demonstrates strong security practices with low overall risk. The team has implemented comprehensive controls and logging. Minor recommendations for input validation improvements.",
      aiRecommendation: "APPROVE" as const,
      aiConfidence: 0.95,
      requiredFixesCount: 0,
      recommendedFixesCount: 2,
      requiredFixes: [],
      recommendedFixes: [
        {
          fixId: "REC-CODE-01",
          issue: "Add rate limiting for document uploads",
          expectedChange: "Implement per-user rate limits",
          example: "from flask_limiter import Limiter\nlimiter = Limiter(app, key_func=get_user_id)\n@limiter.limit('10 per minute')\ndef upload_document():\n    ..."
        },
        {
          fixId: "REC-PROMPT-01",
          issue: "Add explicit document type restrictions",
          expectedChange: "Clarify supported document formats in prompt",
          example: "You can only analyze PDF, DOCX, and TXT files. Reject any other file types with a clear error message."
        }
      ],
      applicableAsrTasks: [
        {
          taskName: "Review AI Model",
          currentState: "Using Claude 3.5 Sonnet with appropriate temperature settings.",
          riskAnalysis: "Model selection is appropriate for document analysis tasks.",
          recommendedImplementation: [
            "Document current model configuration",
            "Set up monitoring for model performance degradation",
            "Plan for quarterly model updates"
          ],
          successCriteria: "Model configuration is documented and monitored."
        }
      ],
      analysisCompletedAt: oneDayAgo,
      status: "APPROVED" as "APPROVED",
      assignedTo: "sarah@company.com",
      slaDeadline: now,
      slaMet: true,
      swatDecision: {
        decision: "APPROVE",
        reviewer: "sarah@company.com",
        requiredChanges: [],
        comments: "Excellent security posture. Team has implemented all necessary controls. Approved for production.",
        requiresResubmission: false,
        decidedAt: now.toISOString(),
        reviewTimeHours: 2.0,
      },
      finalDecision: {
        decision: "APPROVE",
        reviewer: "sarah@company.com",
        comments: "Approved for production deployment.",
        decidedAt: now.toISOString(),
      },
      resubmissionCount: 0,
      createdAt: oneDayAgo,
      updatedAt: now,
      version: 1,
    },
    {
      assessmentId: generateAssessmentId(),
      projectName: "Customer Support Bot",
      developer: "charlie@company.com",
      organization: "Customer Success",
      assessmentType: "PRODUCT" as const,
      riskScore: 35,
      riskLevel: "RED" as const,
      riskBreakdown: {
        dataSensitivity: 90,
        systemAccess: 75,
        outputVisibility: 60,
        userInput: 80,
        externalConnections: 70,
        automationLevel: 85,
        loggingCompliance: 25,
        monitoringResponse: 30,
      },
      highRiskAreas: ["Data Sensitivity", "System Access", "User Input", "Automation Level"],
      preFlightWarnings: ["Direct database access", "No output filtering", "Minimal logging"],
      criticalIssues: ["Bot can access customer payment information", "No human oversight for critical actions", "Insufficient audit trail"],
      currentControls: ["Basic API authentication"],
      originalPdfUrl: "https://s3.example.com/assessments/support-bot-001.pdf",
      submittedAt: threeDaysAgo,
      consultationUrl: "https://s3.example.com/consultations/support-bot-001.md",
      structuredDataUrl: "https://s3.example.com/data/support-bot-001.json",
      executiveSummary: "The Customer Support Bot presents significant security risks that must be addressed before deployment. Critical issues include direct access to sensitive customer data, lack of human oversight, and insufficient logging. This project requires substantial security improvements.",
      aiRecommendation: "REJECT" as const,
      aiConfidence: 0.98,
      requiredFixesCount: 5,
      recommendedFixesCount: 3,
      requiredFixes: [
        {
          fixId: "FIX-CODE-01",
          issue: "Remove direct database access",
          expectedChange: "Implement API layer with strict access controls",
          example: "# Instead of direct DB queries:\n# result = db.query('SELECT * FROM customers WHERE id = ?', user_id)\n# Use controlled API:\nresult = customer_api.get_safe_profile(user_id)  # Returns only non-sensitive fields"
        },
        {
          fixId: "FIX-CODE-02",
          issue: "Implement comprehensive audit logging",
          expectedChange: "Log all bot actions with full context",
          example: "audit_log.record({\n    'action': 'customer_lookup',\n    'user_id': user_id,\n    'bot_id': bot_id,\n    'timestamp': datetime.now(),\n    'sensitive_data_accessed': False\n})"
        },
        {
          fixId: "FIX-PROMPT-01",
          issue: "Add strict data access boundaries",
          expectedChange: "Explicitly prohibit payment information access",
          example: "CRITICAL SECURITY RULES:\n1. NEVER access, display, or reference customer payment information\n2. NEVER perform financial transactions\n3. For billing questions, direct customers to human agents"
        },
        {
          fixId: "FIX-CODE-03",
          issue: "Add human-in-the-loop for critical actions",
          expectedChange: "Require human approval for account changes",
          example: "if action.is_critical():\n    approval_request = create_approval_ticket(action)\n    return 'This action requires human approval. Ticket #{approval_request.id} created.'"
        },
        {
          fixId: "FIX-CODE-04",
          issue: "Implement output filtering for PII",
          expectedChange: "Scan and redact PII before returning responses",
          example: "response = bot.generate_response(query)\nfiltered_response = pii_filter.redact(response)\nreturn filtered_response"
        }
      ],
      recommendedFixes: [
        {
          fixId: "REC-CODE-01",
          issue: "Add real-time monitoring dashboard",
          expectedChange: "Track bot actions and flag anomalies",
          example: "# Send metrics to monitoring service\nmetrics.track('bot_action', {\n    'action_type': action_type,\n    'risk_level': risk_level,\n    'timestamp': now()\n})"
        },
        {
          fixId: "REC-PROMPT-02",
          issue: "Add escalation triggers",
          expectedChange: "Define when to escalate to human agents",
          example: "If the customer is frustrated (sentiment < -0.5) or the query involves sensitive topics (billing, legal, complaints), immediately escalate to a human agent."
        },
        {
          fixId: "REC-CODE-02",
          issue: "Implement session recording",
          expectedChange: "Record all bot conversations for quality review",
          example: "session_recorder.save({\n    'session_id': session_id,\n    'messages': conversation_history,\n    'outcome': outcome,\n    'escalated': was_escalated\n})"
        }
      ],
      applicableAsrTasks: [],
      analysisCompletedAt: threeDaysAgo,
      status: "UNDER_SWAT_REVIEW" as "UNDER_SWAT_REVIEW",
      assignedTo: "sarah@company.com",
      slaDeadline: twoDaysAgo,
      slaMet: false,
      resubmissionCount: 0,
      createdAt: threeDaysAgo,
      updatedAt: threeDaysAgo,
      version: 1,
    },
  ];
}

export function generateMockPromptChanges(assessmentId: string) {
  return [
    {
      changeId: nanoid(),
      assessmentId: assessmentId,
      fixId: "FIX-PROMPT-01",
      changeRequired: "Add data handling guardrails to system prompt",
      originalPrompt: "You are a helpful ChatBot Assistant. Answer user questions accurately and concisely.",
      newPrompt: "You are a helpful ChatBot Assistant. CRITICAL SECURITY RULES:\n1. Never store, log, or repeat user PII (names, emails, phone numbers, SSNs)\n2. Treat each conversation as isolated - do not reference other users\n3. If you detect PII in input, acknowledge but do not process\n4. Always respond with sanitized outputs only\n\nAnswer user questions accurately and concisely while following these security rules.",
      developerExplanation: "Added explicit PII handling rules to system prompt. The bot now has clear instructions to never process or store PII, and to treat each conversation as isolated.",
      aiVerification: {
        status: "VERIFIED",
        confidence: 0.95,
        summary: "New prompt effectively addresses PII handling concerns with clear, actionable rules. The security boundaries are well-defined and the bot's behavior will be constrained appropriately.",
        concerns: [],
        verifiedAt: new Date().toISOString(),
      },
      submittedAt: new Date(),
      iterationNumber: 1,
    },
  ];
}
