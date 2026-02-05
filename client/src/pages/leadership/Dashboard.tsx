import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Shield, TrendingUp, Clock, CheckCircle, AlertCircle, XCircle } from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

export default function LeadershipDashboard() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const { data: metrics, isLoading } = trpc.metrics.summary.useQuery(
    {},
    { enabled: isAuthenticated && (user?.role === "admin" || user?.role === "swat") }
  );

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <CardTitle className="mb-2">Authentication Required</CardTitle>
            <Button asChild className="mt-4">
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!metrics) {
    return null;
  }

  const approvalRate = metrics.summary.totalSubmissions > 0
    ? ((metrics.summary.approved + metrics.summary.approvedWithConditions) / metrics.summary.totalSubmissions * 100).toFixed(1)
    : 0;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">SAFER-AI</span>
            <span className="text-sm text-muted-foreground ml-2">Leadership Dashboard</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" size="sm" asChild>
              <Link href="/swat">SWAT Queue</Link>
            </Button>
            <span className="text-sm text-muted-foreground">{user?.email}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container py-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Security Assessment Metrics</h1>
            <p className="text-muted-foreground">
              Overview of SAFER-AI consultation system performance
            </p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-4 gap-4 mb-8">
            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Total Submissions
                </CardDescription>
                <CardTitle className="text-4xl">{metrics.summary.totalSubmissions}</CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Approval Rate
                </CardDescription>
                <CardTitle className="text-4xl text-green-600">{approvalRate}%</CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Avg Review Time
                </CardDescription>
                <CardTitle className="text-4xl">{metrics.summary.avgReviewTimeHours}h</CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardDescription className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  SLA Compliance
                </CardDescription>
                <CardTitle className="text-4xl text-blue-600">
                  {(metrics.summary.slaComplianceRate * 100).toFixed(0)}%
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-8">
            {/* Review Outcomes */}
            <Card>
              <CardHeader>
                <CardTitle>Review Outcomes</CardTitle>
                <CardDescription>Breakdown of SWAT decisions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <span className="text-sm">Approved</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold">{metrics.summary.approved}</span>
                      <span className="text-sm text-muted-foreground">
                        ({metrics.summary.totalSubmissions > 0 
                          ? ((metrics.summary.approved / metrics.summary.totalSubmissions) * 100).toFixed(0) 
                          : 0}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-blue-600" />
                      <span className="text-sm">Approved with Conditions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold">{metrics.summary.approvedWithConditions}</span>
                      <span className="text-sm text-muted-foreground">
                        ({metrics.summary.totalSubmissions > 0 
                          ? ((metrics.summary.approvedWithConditions / metrics.summary.totalSubmissions) * 100).toFixed(0) 
                          : 0}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-5 w-5 text-orange-600" />
                      <span className="text-sm">Changes Requested</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold">{metrics.summary.changesRequested}</span>
                      <span className="text-sm text-muted-foreground">
                        ({metrics.summary.totalSubmissions > 0 
                          ? ((metrics.summary.changesRequested / metrics.summary.totalSubmissions) * 100).toFixed(0) 
                          : 0}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <XCircle className="h-5 w-5 text-red-600" />
                      <span className="text-sm">Rejected</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold">{metrics.summary.rejected}</span>
                      <span className="text-sm text-muted-foreground">
                        ({metrics.summary.totalSubmissions > 0 
                          ? ((metrics.summary.rejected / metrics.summary.totalSubmissions) * 100).toFixed(0) 
                          : 0}%)
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Risk Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Distribution</CardTitle>
                <CardDescription>Assessments by risk level</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-red-500"></div>
                      <span className="text-sm">High Risk (RED)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-red-600">{metrics.riskDistribution.RED}</span>
                      <span className="text-sm text-muted-foreground">
                        ({metrics.summary.totalSubmissions > 0 
                          ? ((metrics.riskDistribution.RED / metrics.summary.totalSubmissions) * 100).toFixed(0) 
                          : 0}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-yellow-500"></div>
                      <span className="text-sm">Medium Risk (YELLOW)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-yellow-600">{metrics.riskDistribution.YELLOW}</span>
                      <span className="text-sm text-muted-foreground">
                        ({metrics.summary.totalSubmissions > 0 
                          ? ((metrics.riskDistribution.YELLOW / metrics.summary.totalSubmissions) * 100).toFixed(0) 
                          : 0}%)
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-green-500"></div>
                      <span className="text-sm">Low Risk (GREEN)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-green-600">{metrics.riskDistribution.GREEN}</span>
                      <span className="text-sm text-muted-foreground">
                        ({metrics.summary.totalSubmissions > 0 
                          ? ((metrics.riskDistribution.GREEN / metrics.summary.totalSubmissions) * 100).toFixed(0) 
                          : 0}%)
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Status Breakdown */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Current Status Breakdown</CardTitle>
              <CardDescription>Assessments by workflow status</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Pending</p>
                  <p className="text-3xl font-bold">{metrics.byStatus.PENDING}</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Under SWAT Review</p>
                  <p className="text-3xl font-bold text-blue-600">{metrics.byStatus.UNDER_SWAT_REVIEW}</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Ready for Final Review</p>
                  <p className="text-3xl font-bold text-purple-600">{metrics.byStatus.READY_FOR_FINAL_REVIEW}</p>
                </div>
                <div className="text-center p-4 bg-orange-50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Changes Requested</p>
                  <p className="text-3xl font-bold text-orange-600">{metrics.byStatus.CHANGES_REQUESTED}</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Approved</p>
                  <p className="text-3xl font-bold text-green-600">{metrics.byStatus.APPROVED}</p>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Rejected</p>
                  <p className="text-3xl font-bold text-red-600">{metrics.byStatus.REJECTED}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Risk Areas */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Top Risk Areas</CardTitle>
              <CardDescription>Most common high-risk areas across assessments</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {metrics.topRiskAreas.map((area: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="text-sm">{area.area}</span>
                    <div className="flex items-center gap-3">
                      <div className="w-48 bg-secondary rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-primary"
                          style={{ width: `${(area.count / metrics.summary.totalSubmissions) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium w-12 text-right">{area.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* SWAT Workload */}
          <Card>
            <CardHeader>
              <CardTitle>SWAT Team Workload</CardTitle>
              <CardDescription>Current reviewer assignments and completion</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.swatWorkload.map((reviewer: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{reviewer.reviewer}</p>
                      <p className="text-sm text-muted-foreground">
                        {reviewer.activeReviews} active reviews
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">{reviewer.completedToday}</p>
                      <p className="text-xs text-muted-foreground">completed today</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
