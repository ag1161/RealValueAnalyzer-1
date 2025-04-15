import { Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home-page";
import SimpleHomePage from "@/pages/simple-home";
import TestPage from "@/pages/test-page";
import AuthPage from "@/pages/auth-page";
import TestAuth from "@/pages/test-auth";
import ForgotPasswordPage from "@/pages/forgot-password";
import DashboardPage from "@/pages/dashboard-page";
import AnalysisPage from "@/pages/analysis-page";
import ReportsPage from "@/pages/reports-page";
import PortfolioPage from "@/pages/portfolio-page";
import SettingsPage from "@/pages/settings-page";
import { ProtectedRoute } from "./lib/protected-route";

function Router() {
  return (
    <Switch>
      <Route path="/" component={TestPage} />
      <Route path="/simple" component={SimpleHomePage} />
      <Route path="/home" component={HomePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/test-auth" component={TestAuth} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      <ProtectedRoute path="/dashboard" component={DashboardPage} />
      <ProtectedRoute path="/analysis/:id?" component={AnalysisPage} />
      <ProtectedRoute path="/reports/:id?" component={ReportsPage} />
      <ProtectedRoute path="/portfolio" component={PortfolioPage} />
      <ProtectedRoute path="/settings" component={SettingsPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Bypassing router for now and rendering test page directly
  return (
    <>
      <TestPage />
      <Toaster />
    </>
  );
}

export default App;
