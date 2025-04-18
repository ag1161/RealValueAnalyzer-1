import { lazy, Suspense } from "react";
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
import VerificationPage from "@/pages/verification-page";
import MarketDataPage from "@/pages/market-data-page";
import DocumentationPage from "@/pages/documentation-page";
import NLPAssistantPage from "@/pages/nlp-assistant-page";
import AlertsPage from "@/pages/alerts-page";
import DealFinderPage from "@/pages/deal-finder-page";
import IntegrationsPage from "@/pages/integrations-page";
import ApiSettingsPage from "@/pages/admin/api-settings";
import { ProtectedRoute } from "./lib/protected-route";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

// Lazily loaded components
const DashboardPageEnhanced = lazy(() => import("@/pages/dashboard-page-enhanced"));
const TestReportsPage = lazy(() => import("@/pages/test-reports-page"));

function Router() {
  return (
    <Switch>
      {/* Public routes */}
      <Route path="/" component={HomePage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/test-auth" component={TestAuth} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      <Route path="/verify" component={VerificationPage} />
      <Route path="/documentation" component={DocumentationPage} />
      <Route path="/checkout/:planId?/:billingCycle?">
        {(params: any) => <CheckoutPage 
          planId={params.params?.planId} 
          billingCycle={params.params?.billingCycle} 
        />}
      </Route>
      
      {/* Protected routes - require authentication and verification */}
      <ProtectedRoute path="/dashboard-old" component={DashboardPage} requireVerification={true} />
      <ProtectedRoute 
        path="/dashboard" 
        requireVerification={true}
        component={DashboardPage}
      />
      <ProtectedRoute 
        path="/dashboard-enhanced" 
        requireVerification={true}
        component={() => (
          <Suspense fallback={<LoadingSpinner />}>
            <DashboardPageEnhanced />
          </Suspense>
        )}
      />
      <ProtectedRoute path="/analysis/:id?" component={AnalysisPage} requireVerification={true} />
      <ProtectedRoute path="/reports/:id?" component={ReportsPage} requireVerification={true} />
      <ProtectedRoute path="/portfolio" component={PortfolioPage} requireVerification={true} />
      <ProtectedRoute path="/property/:id" component={PropertyDetailsPage} requireVerification={true} />
      <ProtectedRoute path="/market-data" component={MarketDataPage} requireVerification={true} />
      <ProtectedRoute path="/nlp-assistant" component={NLPAssistantPage} requireVerification={true} />
      <ProtectedRoute path="/deal-finder" component={DealFinderPage} requireVerification={true} />
      <ProtectedRoute path="/integrations" component={IntegrationsPage} requireVerification={true} />
      <ProtectedRoute path="/alerts" component={AlertsPage} requireVerification={true} />
      <ProtectedRoute path="/settings" component={SettingsPage} requireVerification={true} />
      <ProtectedRoute path="/admin/api-settings" component={ApiSettingsPage} requireVerification={true} />
      <ProtectedRoute 
        path="/test-reports" 
        requireVerification={true}
        component={() => (
          <Suspense fallback={<LoadingSpinner />}>
            <TestReportsPage />
          </Suspense>
        )}
      />
      
      {/* 404 catch-all route */}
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
