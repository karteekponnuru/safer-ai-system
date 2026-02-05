import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

// Developer Portal Pages
import DeveloperHome from "./pages/developer/Home";
import MyAssessments from "./pages/developer/MyAssessments";
import AssessmentDetail from "./pages/developer/AssessmentDetail";
import SubmitChanges from "./pages/developer/SubmitChanges";

// SWAT Command Center Pages
import SwatLogin from "./pages/swat/Login";
import SwatDashboard from "./pages/swat/Dashboard";
import SwatReview from "./pages/swat/ReviewDetail";

// Leadership Dashboard Pages
import LeadershipDashboard from "./pages/leadership/Dashboard";

function Router() {
  return (
    <Switch>
      {/* Developer Portal Routes */}
      <Route path="/" component={DeveloperHome} />
      <Route path="/my-assessments" component={MyAssessments} />
      <Route path="/assessment/:id" component={AssessmentDetail} />
      <Route path="/submit-changes/:id" component={SubmitChanges} />
      
      {/* SWAT Command Center Routes */}
      <Route path="/swat/login" component={SwatLogin} />
      <Route path="/swat" component={SwatDashboard} />
      <Route path="/swat/review/:id" component={SwatReview} />
      
      {/* Leadership Dashboard Routes */}
      <Route path="/leadership" component={LeadershipDashboard} />
      
      {/* 404 */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
