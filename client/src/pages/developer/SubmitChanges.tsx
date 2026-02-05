import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Shield, ArrowLeft, AlertCircle, CheckCircle, Send } from "lucide-react";
import { Link, useParams, useLocation } from "wouter";
import { useState } from "react";
import { toast } from "sonner";

export default function SubmitChanges() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const { data: assessment, isLoading } = trpc.assessments.getById.useQuery(
    { assessmentId: id! },
    { enabled: isAuthenticated && !!id }
  );

  const [changes, setChanges] = useState<Record<string, { newPrompt: string; explanation: string }>>({});
  const [submitting, setSubmitting] = useState(false);

  const submitChangesMutation = trpc.promptChanges.submit.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      setLocation(`/assessment/${id}`);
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

  if (!isAuthenticated) {
    window.location.href = "/";
    return null;
  }

  if (!assessment || !assessment.requiredFixes || assessment.requiredFixes.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="py-12 text-center">
            <AlertCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <CardTitle className="mb-2">No changes required</CardTitle>
            <Button asChild className="mt-4">
              <Link href={`/assessment/${id}`}>Back to Assessment</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handleSubmit = async () => {
    // Validate all required fixes have changes
    const missingChanges = assessment.requiredFixes.filter(
      (fix: any) => !changes[fix.fixId] || !changes[fix.fixId].newPrompt || !changes[fix.fixId].explanation
    );

    if (missingChanges.length > 0) {
      toast.error(`Please complete all ${missingChanges.length} required fix(es)`);
      return;
    }

    setSubmitting(true);

    const changesArray = assessment.requiredFixes.map((fix: any) => ({
      fixId: fix.fixId,
      changeRequired: fix.issue,
      originalPrompt: "", // Could be populated from assessment data
      newPrompt: changes[fix.fixId].newPrompt,
      explanation: changes[fix.fixId].explanation,
    }));

    submitChangesMutation.mutate({
      assessmentId: id!,
      changes: changesArray,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/assessment/${id}`}>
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
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Submit Prompt Changes</h1>
            <p className="text-muted-foreground">
              {assessment.projectName} • {assessment.assessmentId}
            </p>
          </div>

          {/* Instructions */}
          <Card className="mb-6 bg-blue-50 border-blue-200">
            <CardContent className="py-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-blue-900 mb-1">How this works</p>
                  <ol className="list-decimal list-inside space-y-1 text-blue-700">
                    <li>For each required fix, provide your updated prompt or code</li>
                    <li>Explain how your change addresses the security concern</li>
                    <li>Click "Submit for AI Verification" when all fixes are complete</li>
                    <li>Agent 4 will verify your changes and update the assessment status</li>
                    <li>SWAT team will perform final review after AI verification</li>
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Required Fixes Forms */}
          <div className="space-y-6">
            {assessment.requiredFixes.map((fix: any, idx: number) => (
              <Card key={fix.fixId}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Badge variant="outline">{fix.fixId}</Badge>
                        <span>{fix.issue}</span>
                      </CardTitle>
                      <CardDescription className="mt-2">
                        <strong>Expected Change:</strong> {fix.expectedChange}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Original Example */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">Original Example</Label>
                    <div className="bg-muted p-3 rounded-md">
                      <pre className="text-xs font-mono whitespace-pre-wrap">{fix.example}</pre>
                    </div>
                  </div>

                  {/* New Prompt/Code */}
                  <div>
                    <Label htmlFor={`new-prompt-${fix.fixId}`} className="text-sm font-medium mb-2 block">
                      Your Updated Prompt/Code *
                    </Label>
                    <Textarea
                      id={`new-prompt-${fix.fixId}`}
                      placeholder="Paste your updated prompt or code here..."
                      rows={6}
                      value={changes[fix.fixId]?.newPrompt || ""}
                      onChange={(e) =>
                        setChanges({
                          ...changes,
                          [fix.fixId]: {
                            ...changes[fix.fixId],
                            newPrompt: e.target.value,
                          },
                        })
                      }
                      className="font-mono text-sm"
                    />
                  </div>

                  {/* Explanation */}
                  <div>
                    <Label htmlFor={`explanation-${fix.fixId}`} className="text-sm font-medium mb-2 block">
                      Explanation of Changes *
                    </Label>
                    <Textarea
                      id={`explanation-${fix.fixId}`}
                      placeholder="Explain how your changes address the security concern..."
                      rows={4}
                      value={changes[fix.fixId]?.explanation || ""}
                      onChange={(e) =>
                        setChanges({
                          ...changes,
                          [fix.fixId]: {
                            ...changes[fix.fixId],
                            explanation: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Submit Button */}
          <div className="mt-8 flex items-center justify-between">
            <Button variant="outline" asChild>
              <Link href={`/assessment/${id}`}>Cancel</Link>
            </Button>
            <Button
              size="lg"
              onClick={handleSubmit}
              disabled={submitting}
              className="gap-2"
            >
              {submitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Submit for AI Verification
                </>
              )}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
