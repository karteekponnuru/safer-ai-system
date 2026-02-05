import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { trpc } from "@/lib/trpc";
import { Shield, ArrowLeft, AlertCircle, CheckCircle, FileText, Clock } from "lucide-react";
import { Link, useParams } from "wouter";

function StatusBadge({ status }: { status: string }) {
  const statusMap: Record<string, { label: string; className: string }> = {
    PENDING: { label: "Pending", className: "status-pending" },
    UNDER_SWAT_REVIEW: { label: "Under Review", className: "status-under-review" },
    APPROVED: { label: "Approved", className: "status-approved" },
    CHANGES_REQUESTED: { label: "Changes Requested", className: "status-changes-requested" },
    REJECTED: { label: "Rejected", className: "status-rejected" },
    READY_FOR_FINAL_REVIEW: { label: "Ready for Final Review", className: "status-ready-for-review" },
  };

  const config = statusMap[status] || { label: status, className: "bg-gray-100 text-gray-700" };
  
  return <Badge className={config.className}>{config.label}</Badge>;
}

function RiskBadge({ level }: { level: string }) {
  const riskMap: Record<string, { className: string }> = {
    RED: { className: "risk-red" },
    YELLOW: { className: "risk-yellow" },
    GREEN: { className: "risk-green" },
  };

  const config = riskMap[level] || { className: "bg-gray-100 text-gray-700" };
  
  return <Badge className={config.className}>{level}</Badge>;
}

export default function AssessmentDetail() {
  const { id } = useParams();
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const { data: assessment, isLoading } = trpc.assessments.getById.useQuery(
    { assessmentId: id! },
    { enabled: isAuthenticated && !!id }
  );

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    window.location.href = "/";
    return null;
  }

  if (!assessment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <CardTitle className="mb-2">Assessment not found</CardTitle>
            <Button asChild className="mt-4">
              <Link href="/my-assessments">Back to My Assessments</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/my-assessments">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Shield className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold">SAFER-AI</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container py-8">
        <div className="max-w-5xl mx-auto">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold mb-2">{assessment.projectName}</h1>
                <p className="text-muted-foreground flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  {assessment.assessmentId}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={assessment.status} />
                <RiskBadge level={assessment.riskLevel} />
              </div>
            </div>

            {/* Quick Actions */}
            {assessment.status === "CHANGES_REQUESTED" && (
              <Card className="bg-orange-50 border-orange-200">
                <CardContent className="py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-5 w-5 text-orange-600" />
                    <div>
                      <p className="font-medium text-orange-900">Changes Required</p>
                      <p className="text-sm text-orange-700">
                        {assessment.requiredFixesCount} required fixes need to be addressed
                      </p>
                    </div>
                  </div>
                  <Button asChild>
                    <Link href={`/submit-changes/${assessment.assessmentId}`}>
                      Submit Changes
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Assessment Overview */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Assessment Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Organization</p>
                  <p className="font-medium">{assessment.organization}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Assessment Type</p>
                  <p className="font-medium">{assessment.assessmentType}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Risk Score</p>
                  <p className="font-medium">{assessment.riskScore}/40</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Submitted</p>
                  <p className="font-medium">
                    {new Date(assessment.submittedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {assessment.executiveSummary && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-medium mb-2">Executive Summary</p>
                    <p className="text-sm text-muted-foreground">{assessment.executiveSummary}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Risk Breakdown */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Risk Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(assessment.riskBreakdown).map(([key, value]) => (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <span className="text-sm font-medium">{value}%</span>
                    </div>
                    <div className="w-full bg-secondary rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          (value as number) >= 70
                            ? 'bg-red-500'
                            : (value as number) >= 50
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                        }`}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Required Fixes */}
          {assessment.requiredFixes && assessment.requiredFixes.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-red-600" />
                  Required Fixes ({assessment.requiredFixes.length})
                </CardTitle>
                <CardDescription>
                  These changes must be implemented before approval
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {assessment.requiredFixes.map((fix: any) => (
                  <div key={fix.fixId} className="border-l-4 border-red-500 pl-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">{fix.fixId}</Badge>
                      <p className="font-medium">{fix.issue}</p>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      <strong>Expected Change:</strong> {fix.expectedChange}
                    </p>
                    <div className="bg-muted p-3 rounded-md">
                      <p className="text-xs font-mono">{fix.example}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Recommended Fixes */}
          {assessment.recommendedFixes && assessment.recommendedFixes.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-yellow-600" />
                  Recommended Fixes ({assessment.recommendedFixes.length})
                </CardTitle>
                <CardDescription>
                  Optional improvements to enhance security posture
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {assessment.recommendedFixes.map((fix: any) => (
                  <div key={fix.fixId} className="border-l-4 border-yellow-500 pl-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">{fix.fixId}</Badge>
                      <p className="font-medium">{fix.issue}</p>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      <strong>Expected Change:</strong> {fix.expectedChange}
                    </p>
                    <div className="bg-muted p-3 rounded-md">
                      <p className="text-xs font-mono">{fix.example}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* ASR Tasks */}
          {assessment.applicableAsrTasks && assessment.applicableAsrTasks.length > 0 && (
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Applicable ASR Tasks ({assessment.applicableAsrTasks.length})</CardTitle>
                <CardDescription>
                  AgentZ Security Review tasks relevant to this project
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {assessment.applicableAsrTasks.map((task: any, idx: number) => (
                  <div key={idx} className="space-y-3">
                    <h4 className="font-semibold text-lg">{task.taskName}</h4>
                    
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Current State</p>
                      <p className="text-sm">{task.currentState}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Risk Analysis</p>
                      <p className="text-sm">{task.riskAnalysis}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Recommended Implementation</p>
                      <ul className="list-disc list-inside space-y-1">
                        {task.recommendedImplementation.map((item: string, i: number) => (
                          <li key={i} className="text-sm">{item}</li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Success Criteria</p>
                      <p className="text-sm">{task.successCriteria}</p>
                    </div>
                    
                    {idx < assessment.applicableAsrTasks.length - 1 && <Separator />}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* SWAT Decision */}
          {assessment.swatDecision && (
            <Card>
              <CardHeader>
                <CardTitle>SWAT Review Decision</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Reviewer</p>
                    <p className="font-medium">{assessment.swatDecision.reviewer}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Review Time</p>
                    <p className="font-medium">{assessment.swatDecision.reviewTimeHours} hours</p>
                  </div>
                </div>
                <Separator />
                <div>
                  <p className="text-sm font-medium mb-2">Comments</p>
                  <p className="text-sm text-muted-foreground">{assessment.swatDecision.comments}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
