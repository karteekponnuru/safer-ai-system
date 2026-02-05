import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Shield, FileText, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { Link } from "wouter";

export default function DeveloperHome() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <header className="border-b bg-card">
          <div className="container py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold">SAFER-AI</span>
            </div>
            <Button asChild>
              <a href={getLoginUrl()}>Sign In</a>
            </Button>
          </div>
        </header>

        {/* Hero Section */}
        <main className="flex-1 flex items-center justify-center">
          <div className="container max-w-4xl text-center py-20">
            <h1 className="text-5xl font-bold mb-6">
              AI Security Assessment Platform
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Submit your AI projects for security review and get AI-powered consultation
              with actionable recommendations from the SWAT team.
            </p>
            <Button size="lg" asChild>
              <a href={getLoginUrl()}>Get Started</a>
            </Button>

            {/* Features */}
            <div className="grid md:grid-cols-3 gap-6 mt-16">
              <Card>
                <CardHeader>
                  <FileText className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Submit Assessments</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Upload your SAFER-AI assessment PDFs for automated risk analysis
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CheckCircle className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>AI-Powered Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Get instant security consultation with required fixes and ASR task recommendations
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <Clock className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Fast Review</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    SWAT team reviews within 1 business day with clear next steps
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Authenticated user view
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold">SAFER-AI</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="outline" size="sm" asChild>
              <Link href="/my-assessments">My Assessments</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-lg text-muted-foreground mb-8">
            Submit new assessments or check the status of your existing submissions.
          </p>

          <div className="grid md:grid-cols-2 gap-6">
            <Link href="/my-assessments">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardHeader>
                  <FileText className="h-12 w-12 text-primary mb-4" />
                  <CardTitle>My Assessments</CardTitle>
                  <CardDescription>
                    View all your submitted assessments and their current status
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>

            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <AlertCircle className="h-12 w-12 text-orange-500 mb-4" />
                <CardTitle>Submit New Assessment</CardTitle>
                <CardDescription>
                  Upload a SAFER-AI assessment PDF for security review
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" disabled>
                  Coming Soon
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Portal Access */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-4">Portal Access</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="border-2 border-primary/20">
                <CardHeader>
                  <Shield className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>SWAT Command Center</CardTitle>
                  <CardDescription>
                    For SWAT reviewers: Login to review assessments and make approval decisions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <a href="/swat/login">Access SWAT Portal</a>
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-2 border-purple-500/20">
                <CardHeader>
                  <CheckCircle className="h-10 w-10 text-purple-600 mb-2" />
                  <CardTitle>Leadership Dashboard</CardTitle>
                  <CardDescription>
                    View metrics, SLA compliance, and overall system analytics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/leadership">View Dashboard</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="mt-12 grid grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Total Submissions</CardDescription>
                <CardTitle className="text-3xl">3</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardDescription>Approved</CardDescription>
                <CardTitle className="text-3xl text-green-600">1</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <CardDescription>In Review</CardDescription>
                <CardTitle className="text-3xl text-blue-600">2</CardTitle>
              </CardHeader>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
