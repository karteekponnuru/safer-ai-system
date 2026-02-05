// SWAT uses separate authentication, not OAuth
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Shield, FileText, Clock, AlertCircle, LogOut } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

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

function LogoutButton() {
  const [, setLocation] = useLocation();
  const logoutMutation = trpc.swatAuth.logout.useMutation({
    onSuccess: () => {
      toast.success("Logged out successfully");
      setLocation("/swat/login");
    },
  });

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => logoutMutation.mutate()}
      disabled={logoutMutation.isPending}
    >
      <LogOut className="h-4 w-4 mr-2" />
      Logout
    </Button>
  );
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

export default function SwatDashboard() {
  const { data: swatUser, isLoading: authLoading } = trpc.swatAuth.me.useQuery();
  const { data, isLoading } = trpc.assessments.myQueue.useQuery(undefined, {
    enabled: !!swatUser,
  });

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!swatUser) {
    window.location.href = "/swat/login";
    return null;
  }

  const assessments = data || [];
  const underReview = assessments.filter((a: any) => a.status === "UNDER_SWAT_REVIEW");
  const readyForFinal = assessments.filter((a: any) => (a.status as string) === "READY_FOR_FINAL_REVIEW");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">SAFER-AI</span>
            <Badge variant="outline" className="ml-2">SWAT Command Center</Badge>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" asChild>
              <Link href="/leadership">Leadership Dashboard</Link>
            </Button>
            <span className="text-sm text-muted-foreground">{swatUser?.fullName}</span>
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Active Review Queue</h1>
            <p className="text-muted-foreground">
              Review security assessments and make approval decisions
            </p>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Total in Queue</CardDescription>
                <CardTitle className="text-3xl">{assessments.length}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Under Review</CardDescription>
                <CardTitle className="text-3xl text-blue-600">{underReview.length}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Ready for Final Review</CardDescription>
                <CardTitle className="text-3xl text-purple-600">{readyForFinal.length}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* Ready for Final Review Section */}
          {readyForFinal.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-purple-600" />
                Ready for Final Review ({readyForFinal.length})
              </h2>
              <div className="space-y-4">
                {readyForFinal.map((assessment: any) => (
                  <Link key={assessment.assessmentId} href={`/swat/review/${assessment.assessmentId}`}>
                    <Card className="hover:shadow-md transition-shadow cursor-pointer border-l-4 border-purple-500">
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
                              <span>Developer: {assessment.developer}</span>
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-6 text-sm">
                          <div className="flex items-center gap-2 text-purple-600">
                            <AlertCircle className="h-4 w-4" />
                            <span className="font-medium">
                              Developer submitted changes - AI verification complete
                            </span>
                          </div>
                          <span className="text-muted-foreground">
                            Risk Score: {assessment.riskScore}/40
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Under Review Section */}
          <div>
            <h2 className="text-xl font-semibold mb-4">
              Under SWAT Review ({underReview.length})
            </h2>
            {underReview.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <CardTitle className="mb-2">No assessments in review</CardTitle>
                  <CardDescription>
                    All assessments have been reviewed or are awaiting developer changes
                  </CardDescription>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {underReview.map((assessment: any) => (
                  <Link key={assessment.assessmentId} href={`/swat/review/${assessment.assessmentId}`}>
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
                              <span>Developer: {assessment.developer}</span>
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-6 text-sm">
                          {assessment.slaDeadline && (
                            <div className="flex items-center gap-2 text-orange-600">
                              <Clock className="h-4 w-4" />
                              <span className="font-medium">
                                SLA: {new Date(assessment.slaDeadline).toLocaleDateString()}
                              </span>
                            </div>
                          )}
                          <span className="text-muted-foreground">
                            Risk Score: {assessment.riskScore}/40
                          </span>
                          <span className="text-muted-foreground">
                            {assessment.requiredFixesCount} required fixes
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
