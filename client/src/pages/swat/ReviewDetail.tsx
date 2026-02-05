// SWAT uses separate authentication, not OAuth
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { trpc } from "@/lib/trpc";
import { Shield, ArrowLeft, AlertCircle, CheckCircle, FileText } from "lucide-react";
import { Link, useParams, useLocation } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

function RiskBadge({ level }: { level: string }) {
  const riskMap: Record<string, { className: string }> = {
    RED: { className: "risk-red" },
    YELLOW: { className: "risk-yellow" },
    GREEN: { className: "risk-green" },
  };

  const config = riskMap[level] || { className: "bg-gray-100 text-gray-700" };
  
  return <Badge className={config.className}>{level}</Badge>;
}

export default function SwatReviewDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { data: swatUser, isLoading: authLoading } = trpc.swatAuth.me.useQuery();
  const { data: assessment, isLoading } = trpc.assessments.getById.useQuery(
    { assessmentId: id! },
    { enabled: !!swatUser && !!id }
  );

  const [decision, setDecision] = useState<string>("APPROVE");
  const [comments, setComments] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submitDecisionMutation = trpc.swat.submitDecision.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setLocation("/swat");
    },
    onError: (error) => {
      toast.error(error.message);
      setSubmitting(false);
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
    window.location.href = "/swat/login";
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
              <Link href="/swat">Back to Queue</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSubmitDecision = () => {
    if (!comments.trim()) {
      toast.error("Please provide comments for your decision");
      return;
    }

    setSubmitting(true);

    const requiredChanges = decision === "REQUEST_CHANGES" && assessment.requiredFixes
      ? assessment.requiredFixes.map((fix: any) => fix.fixId)
      : [];

    submitDecisionMutation.mutate({
      assessmentId: id!,
      decision: decision as any,
      requiredChanges,
      comments,
      requiresResubmission: decision === "REQUEST_CHANGES",
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/swat">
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
            <span className="text-sm text-muted-foreground">{swatUser?.fullName}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container py-8">
        <div className="max-w-6xl mx-auto grid grid-cols-3 gap-6">
          {/* Left Column - Assessment Details */}
          <div className="col-span-2 space-y-6">
            {/* Header */}
            <div>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-3xl font-bold mb-2">{assessment.projectName}</h1>
                  <p className="text-muted-foreground flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    {assessment.assessmentId}
                  </p>
                </div>
                <RiskBadge level={assessment.riskLevel} />
              </div>
            </div>

            {/* AI Analysis Summary */}
            <Card>
              <CardHeader>
                <CardTitle>AI Analysis Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">AI Recommendation</p>
                    <p className="font-medium">{assessment.aiRecommendation}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Confidence</p>
                    <p className="font-medium">{((assessment.aiConfidence || 0) * 100).toFixed(0)}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Risk Score</p>
                    <p className="font-medium">{assessment.riskScore}/40</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Developer</p>
                    <p className="font-medium">{assessment.developer}</p>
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
            <Card>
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
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-red-600" />
                    Required Fixes ({assessment.requiredFixes.length})
                  </CardTitle>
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
          </div>

          {/* Right Column - Decision Panel */}
          <div className="col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>SWAT Decision</CardTitle>
                <CardDescription>
                  Make your final decision on this assessment
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Decision Radio Group */}
                <div>
                  <Label className="text-sm font-medium mb-3 block">Decision *</Label>
                  <RadioGroup value={decision} onValueChange={setDecision}>
                    <div className="flex items-center space-x-2 mb-2">
                      <RadioGroupItem value="APPROVE" id="approve" />
                      <Label htmlFor="approve" className="font-normal cursor-pointer">
                        <div>
                          <p className="font-medium">Approve</p>
                          <p className="text-xs text-muted-foreground">
                            No changes needed
                          </p>
                        </div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 mb-2">
                      <RadioGroupItem value="APPROVE_WITH_CONDITIONS" id="approve-conditions" />
                      <Label htmlFor="approve-conditions" className="font-normal cursor-pointer">
                        <div>
                          <p className="font-medium">Approve with Conditions</p>
                          <p className="text-xs text-muted-foreground">
                            Minor conditions apply
                          </p>
                        </div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2 mb-2">
                      <RadioGroupItem value="REQUEST_CHANGES" id="request-changes" />
                      <Label htmlFor="request-changes" className="font-normal cursor-pointer">
                        <div>
                          <p className="font-medium">Request Changes</p>
                          <p className="text-xs text-muted-foreground">
                            Developer must fix issues
                          </p>
                        </div>
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="REJECT" id="reject" />
                      <Label htmlFor="reject" className="font-normal cursor-pointer">
                        <div>
                          <p className="font-medium">Reject</p>
                          <p className="text-xs text-muted-foreground">
                            Critical issues, cannot proceed
                          </p>
                        </div>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Comments */}
                <div>
                  <Label htmlFor="comments" className="text-sm font-medium mb-2 block">
                    Comments *
                  </Label>
                  <Textarea
                    id="comments"
                    placeholder="Provide detailed feedback for the developer..."
                    rows={8}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                  />
                </div>

                {/* Submit Button */}
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleSubmitDecision}
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Submitting...
                    </>
                  ) : (
                    <>Submit Decision</>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
