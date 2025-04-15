import { Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home-page";
import AuthPage from "@/pages/auth-page";
import TestAuth from "@/pages/test-auth";
import ForgotPasswordPage from "@/pages/forgot-password";
import DashboardPage from "@/pages/dashboard-page";
import SimpleDashboardPage from "@/pages/simple-dashboard";
import AnalysisPage from "@/pages/analysis-page";
import ReportsPage from "@/pages/reports-page";
import PortfolioPage from "@/pages/portfolio-page";
import SettingsPage from "@/pages/settings-page";
import { ProtectedRoute } from "./lib/protected-route";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/test-auth" component={TestAuth} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      {/* Make dashboard a regular route without protection for debugging */}
      <Route path="/dashboard" component={DashboardPage} />
      <ProtectedRoute path="/analysis/:id?" component={AnalysisPage} />
      <ProtectedRoute path="/reports/:id?" component={ReportsPage} />
      <ProtectedRoute path="/portfolio" component={PortfolioPage} />
      <ProtectedRoute path="/settings" component={SettingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <>
      <Router />
      <Toaster />
    </>
  );
}

export default App;
