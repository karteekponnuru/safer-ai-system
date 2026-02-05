import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Shield, ArrowLeft, FileText, Clock, AlertCircle, CheckCircle } from "lucide-react";
import { Link } from "wouter";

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

export default function MyAssessments() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const { data, isLoading } = trpc.assessments.myAssessments.useQuery(undefined, {
    enabled: isAuthenticated,
  });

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

  const assessments = data || [];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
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
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">My Assessments</h1>
            <p className="text-muted-foreground">
              Track the status of your security assessment submissions
            </p>
          </div>

          {assessments.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <CardTitle className="mb-2">No assessments yet</CardTitle>
                <CardDescription>
                  Submit your first SAFER-AI assessment to get started
                </CardDescription>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {assessments.map((assessment: any) => (
                <Link key={assessment.assessmentId} href={`/assessment/${assessment.assessmentId}`}>
                  <Card className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <CardTitle className="text-lg">{assessment.projectName}</CardTitle>
                            <StatusBadge status={assessment.status} />
                            <RiskBadge level={assessment.riskLevel} />
                          </div>
                          <CardDescription className="flex items-center gap-4">
                            <span className="flex items-center gap-1">
                              <FileText className="h-4 w-4" />
                              {assessment.assessmentId}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              Submitted {new Date(assessment.submittedAt).toLocaleDateString()}
                            </span>
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-6 text-sm">
                        {assessment.status === "CHANGES_REQUESTED" && (
                          <div className="flex items-center gap-2 text-orange-600">
                            <AlertCircle className="h-4 w-4" />
                            <span className="font-medium">
                              {assessment.requiredFixesCount} required fixes
                            </span>
                          </div>
                        )}
                        {assessment.status === "APPROVED" && (
                          <div className="flex items-center gap-2 text-green-600">
                            <CheckCircle className="h-4 w-4" />
                            <span className="font-medium">Approved for deployment</span>
                          </div>
                        )}
                        {assessment.status === "UNDER_SWAT_REVIEW" && (
                          <div className="flex items-center gap-2 text-blue-600">
                            <Clock className="h-4 w-4" />
                            <span className="font-medium">
                              Under review by {assessment.assignedTo}
                            </span>
                          </div>
                        )}
                        <span className="text-muted-foreground">
                          Risk Score: {assessment.riskScore}/40
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
