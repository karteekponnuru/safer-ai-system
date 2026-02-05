import { useParams, Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Shield, ArrowLeft, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { label: string; className: string }> = {
    PENDING: { label: "Pending", className: "status-pending" },
    UNDER_REVIEW: { label: "Under Review", className: "status-under-review" },
    CHANGES_REQUESTED: { label: "Changes Requested", className: "status-changes-requested" },
    READY_FOR_FINAL_REVIEW: { label: "Ready for Final Review", className: "status-ready-for-review" },
    APPROVED: { label: "Approved", className: "status-approved" },
    REJECTED: { label: "Rejected", className: "status-rejected" },
  };
  
  const { label, className } = config[status] || { label: status, className: "bg-gray-100" };
  
  return <Badge className={className}>{label}</Badge>;
}

function RiskBadge({ level }: { level: string }) {
  const riskMap: Record<string, { className: string }> = {
    RED: { className: "risk-red" },
    YELLOW: { className: "risk-yellow" },
    GREEN: { className: "risk-green" },
  };
  
  return <Badge className={riskMap[level]?.className || ""}>{level}</Badge>;
}

export default function SwatReviewDetail() {
  const params = useParams();
  const assessmentId = params.id;
  const [, setLocation] = useLocation();
  const [decisionNotes, setDecisionNotes] = useState("");

  // Check SWAT authentication
  const { data: swatUser, isLoading: authLoading } = trpc.swatAuth.me.useQuery();

  // Fetch assessment details
  const { data: assessment, isLoading, refetch } = trpc.assessments.getById.useQuery(
    { assessmentId: assessmentId! },
    { enabled: !!assessmentId }
  );

  // Submit decision mutation
  const submitDecisionMutation = trpc.swat.submitDecision.useMutation({
    onSuccess: () => {
      toast.success("Decision submitted successfully");
      refetch();
      setDecisionNotes("");
    },
    onError: (error) => {
      toast.error(`Failed to submit decision: ${error.message}`);
    },
  });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!swatUser) {
    setLocation("/swat/login");
    return null;
  }

  if (!assessment) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Assessment Not Found</h2>
          <Button asChild>
            <Link href="/swat/dashboard">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  const handleDecision = (decision: "APPROVE" | "REJECT" | "REQUEST_CHANGES") => {
    if ((decision === "REJECT" || decision === "REQUEST_CHANGES") && !decisionNotes.trim()) {
      toast.error("Please provide notes for this decision");
      return;
    }

    submitDecisionMutation.mutate({
      assessmentId: assessment.assessmentId,
      decision,
      comments: decisionNotes,
      requiresResubmission: decision === "REQUEST_CHANGES",
      requiredChanges: decision === "REQUEST_CHANGES" ? [] : undefined,
    });
  };

  // Parse consultation report - use mock data for now
  const consultation = assessment.requiredFixes ? {
    ai_recommendation: assessment.aiRecommendation,
    required_fixes: assessment.requiredFixes,
    recommended_fixes: [],
    asr_tasks: []
  } : null;
  const requiredFixes = consultation?.required_fixes || [];
  const recommendedFixes = consultation?.recommended_fixes || [];
  const asrTasks = consultation?.asr_tasks || [];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">SAFER-AI</span>
            <Badge variant="outline" className="ml-2">SWAT Review</Badge>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{swatUser.fullName}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container py-8">
        <div className="max-w-7xl mx-auto">
          {/* Back Button */}
          <Button variant="ghost" asChild className="mb-6">
            <Link href="/swat/dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Queue
            </Link>
          </Button>

          {/* Page Title */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">{assessment.projectName}</h1>
            <p className="text-muted-foreground">
              Assessment ID: {assessment.assessmentId} | Submitted by: {assessment.developer}
            </p>
          </div>

          {/* Grid Layout */}
          <div className="grid lg:grid-cols-2 gap-6 mb-6">
            {/* Summary Card */}
            <Card>
              <CardHeader>
                <CardTitle>Assessment Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Assessment Type:</span>
                  <Badge variant="outline">{assessment.assessmentType}</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Risk Level:</span>
                  <RiskBadge level={assessment.riskLevel} />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <StatusBadge status={assessment.status} />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">AI Recommendation:</span>
                  <span className="font-medium">{consultation?.ai_recommendation || "N/A"}</span>
                </div>
                <Separator />
                <div>
                  <span className="text-muted-foreground">Submitted:</span>
                  <p className="font-medium">{new Date(assessment.createdAt).toLocaleString()}</p>
                </div>
              </CardContent>
            </Card>

            {/* Risk Analysis Card */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Analysis</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {assessment.riskBreakdown && Object.entries(assessment.riskBreakdown).map(([key, value]) => (
                  <div key={key} className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <span className="text-sm text-muted-foreground">{value}%</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full transition-all"
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Required Fixes */}
          {requiredFixes.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  Required Fixes ({requiredFixes.length})
                </CardTitle>
                <CardDescription>These issues must be addressed before approval</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {requiredFixes.map((fix: any, idx: number) => (
                    <div key={idx} className="border-l-4 border-red-500 pl-4 py-2">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold">{fix.fix_id}: {fix.title}</h4>
                        <Badge variant="destructive">Required</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{fix.description}</p>
                      <div className="text-sm">
                        <span className="font-medium">Current: </span>
                        <code className="bg-muted px-2 py-1 rounded">{fix.current_state}</code>
                      </div>
                      <div className="text-sm mt-1">
                        <span className="font-medium">Expected: </span>
                        <code className="bg-muted px-2 py-1 rounded">{fix.expected_state}</code>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recommended Fixes */}
          {recommendedFixes.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-yellow-600" />
                  Recommended Fixes ({recommendedFixes.length})
                </CardTitle>
                <CardDescription>Suggested improvements for better security</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recommendedFixes.map((fix: any, idx: number) => (
                    <div key={idx} className="border-l-4 border-yellow-500 pl-4 py-2">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-semibold">{fix.fix_id}: {fix.title}</h4>
                        <Badge variant="outline" className="bg-yellow-50">Recommended</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{fix.description}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* ASR Tasks */}
          {asrTasks.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>ASR (AgentZ Security Review) Tasks</CardTitle>
                <CardDescription>Applicable security review tasks for this assessment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {asrTasks.map((task: any, idx: number) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold">{task.task_id}</h4>
                        <Badge>{task.category}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{task.narrative}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Decision Panel */}
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                SWAT Decision
              </CardTitle>
              <CardDescription>
                Make your final decision on this assessment
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Decision Notes {assessment.status !== "APPROVED" && <span className="text-red-600">*</span>}
                </label>
                <Textarea
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  placeholder="Provide notes for your decision (required for Reject or Request Changes)"
                  className="min-h-[100px]"
                />
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => handleDecision("APPROVE")}
                  disabled={submitDecisionMutation.isPending}
                  className="flex-1"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve
                </Button>
                <Button
                  onClick={() => handleDecision("REQUEST_CHANGES")}
                  disabled={submitDecisionMutation.isPending}
                  variant="outline"
                  className="flex-1"
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Needs Work
                </Button>
                <Button
                  onClick={() => handleDecision("REJECT")}
                  disabled={submitDecisionMutation.isPending}
                  variant="destructive"
                  className="flex-1"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Reject
                </Button>
              </div>

              {submitDecisionMutation.isPending && (
                <div className="text-center text-sm text-muted-foreground">
                  Submitting decision...
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
