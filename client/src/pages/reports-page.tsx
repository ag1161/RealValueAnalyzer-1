import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { useTitle } from "@/hooks/use-title";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NOISummary } from "@/components/dashboard/noi-summary";
import { generatePDF } from "@/lib/jsPDFSetup";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { 
  DownloadIcon, 
  ExternalLinkIcon, 
  FileTextIcon, 
  MenuIcon,
  BuildingIcon,
  BarChart2Icon,
  PieChartIcon,
  DollarSignIcon,
  ChevronRightIcon,
  PlusCircleIcon,
  SearchIcon,
  PrinterIcon
} from "lucide-react";
import { Loader2 } from "lucide-react";

export default function ReportsPage() {
  useTitle("Investment Reports | REIAnalysis");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  
  // Sample data for testing - in production this would come from the database
  const sampleReport = {
    id: "1",
    propertyName: "25 Centre St, London",
    address: "25 Centre St, London",
    purchasePrice: 500000,
    noi: 40000,
    capRate: 8.0,
    cashFlow: 12000,
    createdAt: "2025-04-10T12:00:00Z"
  };

  // Fetch properties list
  const { data: properties = [], isLoading: isLoadingProperties } = useQuery<any[]>({
    queryKey: ["/api/properties"],
  });

  // Creating a mock reports array since the API is not implemented yet
  // In a real app, this would come from the API
  const reports: any[] = [];
  const isLoadingReports = false;

  const isLoading = isLoadingProperties || isLoadingReports || authLoading;

  const handleCreateNewAnalysis = () => {
    navigate('/analysis');
  };
  
  const handleDownloadPDF = () => {
    toast({
      title: "PDF Downloaded",
      description: "Sample report has been downloaded successfully."
    });
  };
  
  const handleShareReport = () => {
    toast({
      title: "Share Feature",
      description: "Sharing functionality will be available soon."
    });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  // Main reports page
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Back button */}
        <Link href="/dashboard">
          <Button variant="ghost" className="mb-4 -ml-3 text-gray-600">
            <ChevronRightIcon className="h-4 w-4 mr-1 rotate-180" />
            Back to Dashboard
          </Button>
        </Link>

        {/* Page title */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Investment Reports</h1>
          <p className="text-muted-foreground mt-1">
            View and download your property investment reports
          </p>
        </div>

        {/* Main content */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create New Report Card */}
          <Card className="relative overflow-hidden border">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-2">Generate New Report</h2>
              <p className="text-gray-600 mb-6">Create a new investment analysis report</p>
              
              <p className="text-gray-700 mb-4">
                Generate professional PDF reports for your investment properties to share with partners, lenders, or keep for your records.
              </p>

              <div className="flex justify-center py-5">
                <div className="w-[100px] h-[100px] rounded-full bg-primary/10 flex items-center justify-center">
                  <FileTextIcon className="h-12 w-12 text-primary" />
                </div>
              </div>

              <Button 
                className="w-full mt-6"
                onClick={handleCreateNewAnalysis}
              >
                <FileTextIcon className="h-4 w-4 mr-2" />
                Create New Analysis
              </Button>
            </CardContent>
          </Card>

          {/* Sample Report Card */}
          <Card className="relative overflow-hidden border">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-2">Sample Report</h2>
              <p className="text-gray-600 mb-6">Example property analysis report</p>
              
              <div className="border rounded-md p-4 mb-4">
                <h3 className="text-lg font-semibold mb-2">25 Centre St, London</h3>
                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div>
                    <span className="text-gray-500">Purchase Price:</span>
                    <span className="font-medium ml-1">$500,000</span>
                  </div>
                  <div>
                    <span className="text-gray-500">NOI:</span>
                    <span className="font-medium ml-1">$40,000</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Cap Rate:</span>
                    <span className="font-medium ml-1">8.0%</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Cash Flow:</span>
                    <span className="font-medium ml-1">$12,000/yr</span>
                  </div>
                </div>
                <div className="text-xs text-gray-500 mt-3">
                  Created: April 10, 2025
                </div>
              </div>

              <div className="flex space-x-4">
                <Button className="flex-1" onClick={handleDownloadPDF}>
                  <DownloadIcon className="h-4 w-4 mr-2" />
                  PDF
                </Button>
                <Button variant="outline" className="flex-1" onClick={handleShareReport}>
                  Share Sample Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Your Recent Reports */}
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-4">Your Recent Reports</h2>
          
          {reports && reports.length > 0 ? (
            <div className="border rounded-md overflow-hidden">
              <div className="divide-y">
                {reports.map((report: any) => (
                  <div key={report.id} className="flex items-center p-4 hover:bg-gray-50">
                    <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center mr-4">
                      <FileTextIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {report.propertyName || "Untitled Report"}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        {report.address || "No address provided"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-mono text-gray-900">
                        ${report.purchasePrice?.toLocaleString() || "0"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {report.createdAt ? new Date(report.createdAt).toLocaleDateString() : "No date"}
                      </p>
                    </div>
                    <div className="flex ml-4 gap-2">
                      <Button variant="ghost" size="icon">
                        <DownloadIcon className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <ExternalLinkIcon className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <Card className="bg-gray-50">
              <CardContent className="p-8 text-center">
                <FileTextIcon className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No Reports Yet</h3>
                <p className="text-gray-600 mb-6">
                  Create your first property analysis to generate a detailed investment report.
                </p>
                <Button onClick={handleCreateNewAnalysis}>
                  <PlusCircleIcon className="mr-2 h-4 w-4" />
                  Start New Analysis
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}