import { Switch, Route } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home-page";
import AuthPage from "@/pages/auth-page";
import TestAuth from "@/pages/test-auth";
import ForgotPasswordPage from "@/pages/forgot-password";
import DashboardPage from "@/pages/dashboard-page-new";
import AnalysisPage from "@/pages/analysis-page-new";
import ReportsPage from "@/pages/reports-page-new";
import PortfolioPage from "@/pages/portfolio-page-new";
import PropertyDetailsPage from "@/pages/property-details-page";
import SettingsPage from "@/pages/settings-page";
import CheckoutPage from "@/pages/checkout-page";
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
      <Route path="/analysis/:id?" component={AnalysisPage} />
      <Route path="/reports/:id?" component={ReportsPage} />
      <Route path="/portfolio" component={PortfolioPage} />
      <Route path="/property/:id" component={PropertyDetailsPage} />
      <Route path="/settings" component={SettingsPage} />
      <Route path="/checkout/:planId?/:billingCycle?">
        {(params: any) => <CheckoutPage 
          planId={params.params?.planId} 
          billingCycle={params.params?.billingCycle} 
        />}
      </Route>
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
