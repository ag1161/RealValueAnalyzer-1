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
  useTitle("Report Center | REIAnalysis");
  const params = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const propertyId = params.id;
  const [activeTab, setActiveTab] = useState("summary");
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Fetch properties list when no specific property ID is provided
  const { data: properties = [], isLoading: isLoadingProperties } = useQuery<any[]>({
    queryKey: ["/api/properties"],
    enabled: !propertyId,
  });

  // Fetch property data
  const { data: propertyData = {
    name: "Property",
    address: "",
    propertyType: "",
    purchasePrice: 0,
    numUnits: 0,
    squareFootage: 0,
    yearBuilt: 0
  }, isLoading: isLoadingProperty } = useQuery<any>({
    queryKey: [`/api/properties/${propertyId}`],
    enabled: !!propertyId,
  });

  // Fetch income data
  const { data: incomeData = {
    rentalIncome: 0,
    otherIncomeTotal: 0,
    vacancyLoss: 0,
    effectiveGrossIncome: 0,
    units: []
  }, isLoading: isLoadingIncome } = useQuery<any>({
    queryKey: [`/api/properties/${propertyId}/income`],
    enabled: !!propertyId,
  });

  // Fetch expense data
  const { data: expenseData = {
    operatingExpenses: [],
    totalOperatingExpenses: 0
  }, isLoading: isLoadingExpenses } = useQuery<any>({
    queryKey: [`/api/properties/${propertyId}/expenses`],
    enabled: !!propertyId,
  });

  // Fetch financing data
  const { data: financingData = {
    loanAmount: 0,
    interestRate: 0,
    loanTerm: 0,
    monthlyPayment: 0,
    amortizationPeriod: 0
  }, isLoading: isLoadingFinancing } = useQuery<any>({
    queryKey: [`/api/properties/${propertyId}/financing`],
    enabled: !!propertyId,
  });

  // Fetch results data
  const { data: resultsData = {
    netOperatingIncome: 0,
    capRate: 0,
    cashOnCashReturn: 0,
    annualCashFlow: 0,
    debtServiceCoverageRatio: 0
  }, isLoading: isLoadingResults } = useQuery<any>({
    queryKey: [`/api/properties/${propertyId}/results`],
    enabled: !!propertyId,
  });

  const isLoading = propertyId ? (isLoadingProperty || isLoadingIncome || isLoadingExpenses || isLoadingFinancing || isLoadingResults) : isLoadingProperties;

  const handleGenerateReport = () => {
    if (isLoading || !propertyId) return;
    
    setIsGeneratingReport(true);
    try {
      // Prepare data for PDF generation
      const property = {
        id: propertyId || "",
        name: propertyData.name,
        address: propertyData.address,
        propertyType: propertyData.propertyType,
        purchasePrice: propertyData.purchasePrice,
        units: propertyData.numUnits,
        squareFootage: propertyData.squareFootage,
        yearBuilt: propertyData.yearBuilt
      };
      
      const income = {
        totalRentalIncome: incomeData.rentalIncome,
        otherIncome: incomeData.otherIncomeTotal,
        vacancyLoss: incomeData.vacancyLoss,
        effectiveGrossIncome: incomeData.effectiveGrossIncome
      };
      
      const expenses = {
        propertyTax: expenseData.operatingExpenses.find((e: any) => e.category.toLowerCase().includes('tax'))?.monthlyAmount * 12 || 0,
        insurance: expenseData.operatingExpenses.find((e: any) => e.category.toLowerCase().includes('insurance'))?.monthlyAmount * 12 || 0,
        management: expenseData.operatingExpenses.find((e: any) => e.category.toLowerCase().includes('management'))?.monthlyAmount * 12 || 0,
        maintenance: expenseData.operatingExpenses.find((e: any) => e.category.toLowerCase().includes('maintenance'))?.monthlyAmount * 12 || 0,
        utilities: expenseData.operatingExpenses.find((e: any) => e.category.toLowerCase().includes('utilities'))?.monthlyAmount * 12 || 0,
        administrative: expenseData.operatingExpenses.find((e: any) => e.category.toLowerCase().includes('administrative'))?.monthlyAmount * 12 || 0,
        totalOperatingExpenses: expenseData.totalOperatingExpenses
      };
      
      const financing = {
        loanAmount: financingData.loanAmount,
        interestRate: financingData.interestRate,
        loanTerm: financingData.loanTerm,
        monthlyPayment: financingData.monthlyPayment,
        amortization: financingData.amortizationPeriod
      };
      
      const results = {
        effectiveGrossIncome: incomeData.effectiveGrossIncome,
        totalOperatingExpenses: expenseData.totalOperatingExpenses,
        netOperatingIncome: resultsData.netOperatingIncome,
        capRate: resultsData.capRate,
        cashOnCashReturn: resultsData.cashOnCashReturn
      };
      
      // Generate PDF
      const doc = generatePDF(property, income, expenses, financing, results);
      
      // Save the PDF
      doc.save(`${propertyData.name.replace(/\s+/g, '_')}_Analysis.pdf`);
      
      toast({
        title: "Report Generated",
        description: "Your detailed property analysis report has been downloaded."
      });
    } catch (error) {
      console.error("Error generating report:", error);
      toast({
        title: "Report Generation Failed",
        description: "There was an error generating your report. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleBackToAnalysis = () => {
    if (propertyId) {
      navigate(`/analysis/${propertyId}`);
    } else {
      navigate('/analysis');
    }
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

  // Property list view when no property is selected
  if (!propertyId) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Report Center</h1>
              <p className="text-muted-foreground">
                Generate and view detailed property reports
              </p>
            </div>
            <div className="mt-4 sm:mt-0">
              <Link href="/analysis">
                <Button>
                  <PlusCircleIcon className="mr-2 h-4 w-4" />
                  New Analysis
                </Button>
              </Link>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Select a Property</CardTitle>
              <CardDescription>
                Choose a property to generate or view detailed reports
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative w-full max-w-sm mb-6">
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search properties..."
                  className="pl-10"
                />
              </div>

              {properties?.length > 0 ? (
                <div className="border rounded-md overflow-hidden">
                  <div className="divide-y">
                    {properties.map((property: any) => (
                      <div
                        key={property.id}
                        className="flex items-center p-4 hover:bg-gray-50 cursor-pointer"
                        onClick={() => navigate(`/reports/${property.id}`)}
                      >
                        <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center mr-4">
                          <FileTextIcon className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {property.name}
                          </p>
                          <p className="text-sm text-gray-500 truncate">
                            {property.address}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-mono text-gray-900">
                            ${property.purchasePrice?.toLocaleString()}
                          </p>
                          {property.financingComplete && (
                            <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-800">
                              Ready for report
                            </span>
                          )}
                        </div>
                        <ChevronRightIcon className="h-4 w-4 text-gray-400 ml-4" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center p-8 border rounded-md">
                  <FileTextIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                  <h3 className="text-sm font-medium text-gray-900">No properties available</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Create a property analysis first to generate reports.
                  </p>
                  <div className="mt-6">
                    <Link href="/analysis">
                      <Button>
                        <PlusCircleIcon className="mr-2 h-4 w-4" />
                        New Analysis
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  // Single property report view
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {propertyData?.name || "Property"} Report
            </h1>
            <p className="text-muted-foreground">
              Property Analysis and Reporting
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex gap-2">
            <Button 
              variant="outline"
              onClick={handleBackToAnalysis}
            >
              <ExternalLinkIcon className="mr-2 h-4 w-4" />
              Back to Analysis
            </Button>
            <Button 
              onClick={handleGenerateReport}
              disabled={isGeneratingReport}
            >
              <DownloadIcon className="mr-2 h-4 w-4" />
              {isGeneratingReport ? "Generating..." : "Download PDF"}
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Property Overview</CardTitle>
            <CardDescription>
              Summary of property information and key metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-semibold mb-4">Property Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Property Name:</span>
                    <span className="font-medium">{propertyData.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Address:</span>
                    <span className="font-medium">{propertyData.address}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Property Type:</span>
                    <span className="font-medium">{propertyData.propertyType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Purchase Price:</span>
                    <span className="font-mono font-medium">${propertyData.purchasePrice.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Number of Units:</span>
                    <span className="font-medium">{propertyData.numUnits}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Square Footage:</span>
                    <span className="font-medium">{propertyData.squareFootage.toLocaleString()} sq ft</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Year Built:</span>
                    <span className="font-medium">{propertyData.yearBuilt}</span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-4">Key Metrics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <Card className="bg-gray-50">
                    <CardContent className="p-4">
                      <p className="text-sm text-gray-600">Cap Rate</p>
                      <p className="text-2xl font-semibold font-mono">{resultsData.capRate.toFixed(2)}%</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gray-50">
                    <CardContent className="p-4">
                      <p className="text-sm text-gray-600">Cash on Cash</p>
                      <p className="text-2xl font-semibold font-mono">{resultsData.cashOnCashReturn.toFixed(2)}%</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gray-50">
                    <CardContent className="p-4">
                      <p className="text-sm text-gray-600">Annual Cash Flow</p>
                      <p className="text-2xl font-semibold font-mono">${resultsData.annualCashFlow.toLocaleString()}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gray-50">
                    <CardContent className="p-4">
                      <p className="text-sm text-gray-600">DSCR</p>
                      <p className="text-2xl font-semibold font-mono">{resultsData.debtServiceCoverageRatio.toFixed(2)}</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <NOISummary
          effectiveGrossIncome={incomeData.effectiveGrossIncome}
          operatingExpenses={expenseData.totalOperatingExpenses}
          netOperatingIncome={resultsData.netOperatingIncome}
        />
      </div>
    </DashboardLayout>
  );
}