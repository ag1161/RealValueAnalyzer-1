import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/ui/header";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NOISummary } from "@/components/dashboard/noi-summary";
import { generatePDF } from "@/lib/jsPDFSetup";
import { useToast } from "@/hooks/use-toast";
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
  const params = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const propertyId = params.id;
  const [sidebarOpen, setSidebarOpen] = useState(false);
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

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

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
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Property list view when no property is selected
  if (!propertyId) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex flex-1">
          <Sidebar />

          {/* Mobile sidebar toggle */}
          <div className="lg:hidden fixed bottom-4 right-4 z-20">
            <Button
              className="rounded-full h-12 w-12 shadow-lg"
              onClick={toggleSidebar}
            >
              <MenuIcon />
            </Button>
          </div>

          {/* Mobile sidebar */}
          {sidebarOpen && (
            <div className="fixed inset-0 z-10 bg-black/50 lg:hidden" onClick={toggleSidebar}>
              <div className="absolute left-0 top-0 bottom-0 w-64 bg-white" onClick={(e) => e.stopPropagation()}>
                <Sidebar />
              </div>
            </div>
          )}

          <main className="flex-1 p-4 lg:p-8">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
                <div>
                  <h1 className="text-2xl font-bold font-poppins text-darkText">
                    Report Center
                  </h1>
                  <p className="text-gray-600">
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
                              <p className="text-sm font-medium text-darkText truncate">
                                {property.name}
                              </p>
                              <p className="text-sm text-gray-500 truncate">
                                {property.address}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-mono text-darkText">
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
          </main>
        </div>
      </div>
    );
  }

  // Single property report view
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />

        {/* Mobile sidebar toggle */}
        <div className="lg:hidden fixed bottom-4 right-4 z-20">
          <Button
            className="rounded-full h-12 w-12 shadow-lg"
            onClick={toggleSidebar}
          >
            <MenuIcon />
          </Button>
        </div>

        {/* Mobile sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-10 bg-black/50 lg:hidden" onClick={toggleSidebar}>
            <div className="absolute left-0 top-0 bottom-0 w-64 bg-white" onClick={(e) => e.stopPropagation()}>
              <Sidebar />
            </div>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
              <div>
                <h1 className="text-2xl font-bold font-poppins text-darkText">
                  {propertyData?.name || "Property"} Report
                </h1>
                <p className="text-gray-600">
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

            <Card className="mb-8">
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
                        <span className="font-mono font-medium">{propertyData.numUnits}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Square Footage:</span>
                        <span className="font-mono font-medium">{propertyData.squareFootage.toLocaleString()} sf</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Year Built:</span>
                        <span className="font-mono font-medium">{propertyData.yearBuilt}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Financial Summary</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Effective Gross Income:</span>
                        <span className="font-mono font-medium">${incomeData.effectiveGrossIncome.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Operating Expenses:</span>
                        <span className="font-mono font-medium">${expenseData.totalOperatingExpenses.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Net Operating Income:</span>
                        <span className="font-mono font-medium text-primary">${resultsData.netOperatingIncome.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Cap Rate:</span>
                        <span className="font-mono font-medium">{resultsData.capRate.toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Cash on Cash Return:</span>
                        <span className="font-mono font-medium">{resultsData.cashOnCashReturn.toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Annual Debt Service:</span>
                        <span className="font-mono font-medium">${(financingData.monthlyPayment * 12).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Annual Cash Flow:</span>
                        <span className="font-mono font-medium">${resultsData.annualCashFlow.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
                <TabsTrigger value="summary" className="flex items-center">
                  <BarChart2Icon className="h-4 w-4 mr-2" />
                  NOI Summary
                </TabsTrigger>
                <TabsTrigger value="income" className="flex items-center">
                  <DollarSignIcon className="h-4 w-4 mr-2" />
                  Income
                </TabsTrigger>
                <TabsTrigger value="expenses" className="flex items-center">
                  <PieChartIcon className="h-4 w-4 mr-2" />
                  Expenses
                </TabsTrigger>
                <TabsTrigger value="financing" className="flex items-center">
                  <BuildingIcon className="h-4 w-4 mr-2" />
                  Financing
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="summary">
                <NOISummary propertyId={propertyId} />
              </TabsContent>
              
              <TabsContent value="income">
                <Card>
                  <CardHeader>
                    <CardTitle>Income Analysis</CardTitle>
                    <CardDescription>
                      Breakdown of property income sources
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold mb-3">Rental Income</h3>
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit Type</th>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"># of Units</th>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Size (SF)</th>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Monthly Rent</th>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Annual Rent</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {incomeData.units.map((unit: any, index: number) => (
                                <tr key={index}>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{unit.unitType}</td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-mono text-gray-900">{unit.numUnits}</td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-mono text-gray-900">{unit.size}</td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-mono text-gray-900">${unit.monthlyRent.toLocaleString()}</td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-mono text-gray-900">${(unit.monthlyRent * unit.numUnits * 12).toLocaleString()}</td>
                                </tr>
                              ))}
                              <tr className="bg-gray-50 font-medium">
                                <td className="px-4 py-2 whitespace-nowrap text-sm">Total</td>
                                <td className="px-4 py-2 whitespace-nowrap text-sm font-mono">
                                  {incomeData.units.reduce((sum: number, unit: any) => sum + unit.numUnits, 0)}
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap text-sm font-mono">
                                  {Math.round(
                                    incomeData.units.reduce(
                                      (sum: number, unit: any) => sum + (unit.size * unit.numUnits), 0
                                    ) / incomeData.units.reduce(
                                      (sum: number, unit: any) => sum + unit.numUnits, 0
                                    )
                                  )} avg
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap text-sm font-mono">
                                  ${Math.round(
                                    incomeData.units.reduce(
                                      (sum: number, unit: any) => sum + (unit.monthlyRent * unit.numUnits), 0
                                    ) / incomeData.units.reduce(
                                      (sum: number, unit: any) => sum + unit.numUnits, 0
                                    )
                                  ).toLocaleString()} avg
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap text-sm font-mono">
                                  ${incomeData.rentalIncome.toLocaleString()}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-3">Other Income</h3>
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Income Source</th>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Monthly Amount</th>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Annual Amount</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {incomeData.otherIncome.map((income: any, index: number) => (
                                <tr key={index}>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{income.source}</td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-mono text-gray-900">${income.monthlyAmount.toLocaleString()}</td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-mono text-gray-900">${(income.monthlyAmount * 12).toLocaleString()}</td>
                                </tr>
                              ))}
                              <tr className="bg-gray-50 font-medium">
                                <td className="px-4 py-2 whitespace-nowrap text-sm">Total Other Income</td>
                                <td className="px-4 py-2 whitespace-nowrap text-sm font-mono">
                                  ${incomeData.otherIncome.reduce(
                                    (sum: number, income: any) => sum + income.monthlyAmount, 0
                                  ).toLocaleString()}
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap text-sm font-mono">
                                  ${incomeData.otherIncomeTotal.toLocaleString()}
                                </td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-3">Income Summary</h3>
                        <div className="bg-gray-50 p-4 rounded-md">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <div className="text-sm text-gray-500">Gross Potential Rental Income</div>
                              <div className="text-xl font-mono font-medium text-darkText">${incomeData.rentalIncome.toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-500">Vacancy & Credit Loss ({incomeData.vacancyRate}%)</div>
                              <div className="text-xl font-mono font-medium text-red-600">-${incomeData.vacancyLoss.toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-500">Other Income</div>
                              <div className="text-xl font-mono font-medium text-darkText">${incomeData.otherIncomeTotal.toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-500">Effective Gross Income</div>
                              <div className="text-xl font-mono font-medium text-darkText">${incomeData.effectiveGrossIncome.toLocaleString()}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="expenses">
                <Card>
                  <CardHeader>
                    <CardTitle>Expense Analysis</CardTitle>
                    <CardDescription>
                      Breakdown of property operating expenses
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <h3 className="text-lg font-semibold mb-3">Operating Expenses</h3>
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expense Category</th>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Monthly Amount</th>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Annual Amount</th>
                                <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {expenseData.operatingExpenses.map((expense: any, index: number) => (
                                <tr key={index}>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{expense.category}</td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-mono text-gray-900">${expense.monthlyAmount.toLocaleString()}</td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-mono text-gray-900">${(expense.monthlyAmount * 12).toLocaleString()}</td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{expense.notes || "-"}</td>
                                </tr>
                              ))}
                              <tr className="bg-gray-50 font-medium">
                                <td className="px-4 py-2 whitespace-nowrap text-sm">Total Operating Expenses</td>
                                <td className="px-4 py-2 whitespace-nowrap text-sm font-mono">
                                  ${(expenseData.totalOperatingExpenses / 12).toLocaleString()}
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap text-sm font-mono">
                                  ${expenseData.totalOperatingExpenses.toLocaleString()}
                                </td>
                                <td></td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                      
                      {expenseData.capitalExpenses && expenseData.capitalExpenses.length > 0 && (
                        <div>
                          <h3 className="text-lg font-semibold mb-3">Capital Expenses</h3>
                          <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expense Category</th>
                                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Monthly Amount</th>
                                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Annual Amount</th>
                                  <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {expenseData.capitalExpenses.map((expense: any, index: number) => (
                                  <tr key={index}>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{expense.category}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm font-mono text-gray-900">${expense.monthlyAmount.toLocaleString()}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm font-mono text-gray-900">${(expense.monthlyAmount * 12).toLocaleString()}</td>
                                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">{expense.notes || "-"}</td>
                                  </tr>
                                ))}
                                <tr className="bg-gray-50 font-medium">
                                  <td className="px-4 py-2 whitespace-nowrap text-sm">Total Capital Expenses</td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-mono">
                                    ${(expenseData.totalCapitalExpenses / 12).toLocaleString()}
                                  </td>
                                  <td className="px-4 py-2 whitespace-nowrap text-sm font-mono">
                                    ${expenseData.totalCapitalExpenses.toLocaleString()}
                                  </td>
                                  <td></td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )}
                      
                      <div>
                        <h3 className="text-lg font-semibold mb-3">Expense Summary</h3>
                        <div className="bg-gray-50 p-4 rounded-md">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <div className="text-sm text-gray-500">Total Operating Expenses</div>
                              <div className="text-xl font-mono font-medium text-darkText">${expenseData.totalOperatingExpenses.toLocaleString()}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-500">Operating Expense Ratio</div>
                              <div className="text-xl font-mono font-medium text-darkText">
                                {((expenseData.totalOperatingExpenses / incomeData.effectiveGrossIncome) * 100).toFixed(1)}%
                              </div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-500">Expense Per Unit</div>
                              <div className="text-xl font-mono font-medium text-darkText">
                                ${Math.round(expenseData.totalOperatingExpenses / propertyData.numUnits).toLocaleString()}
                              </div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-500">Expense Per Square Foot</div>
                              <div className="text-xl font-mono font-medium text-darkText">
                                ${(expenseData.totalOperatingExpenses / propertyData.squareFootage).toFixed(2)}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="financing">
                <Card>
                  <CardHeader>
                    <CardTitle>Financing Details</CardTitle>
                    <CardDescription>
                      Loan information and debt service analysis
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <h3 className="text-lg font-semibold mb-3">Loan Information</h3>
                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Financing Type:</span>
                              <span className="font-medium capitalize">{financingData.financingType}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Purchase Price:</span>
                              <span className="font-mono font-medium">${propertyData.purchasePrice.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Loan Amount:</span>
                              <span className="font-mono font-medium">${financingData.loanAmount.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Down Payment:</span>
                              <span className="font-mono font-medium">${financingData.downPayment.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Loan to Value (LTV):</span>
                              <span className="font-mono font-medium">{financingData.loanToValue}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Interest Rate:</span>
                              <span className="font-mono font-medium">{financingData.interestRate}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Loan Term:</span>
                              <span className="font-mono font-medium">{financingData.loanTerm} years</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Amortization Period:</span>
                              <span className="font-mono font-medium">{financingData.amortizationPeriod} years</span>
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <h3 className="text-lg font-semibold mb-3">Debt Service Analysis</h3>
                          <div className="space-y-3">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Monthly Payment:</span>
                              <span className="font-mono font-medium">${financingData.monthlyPayment.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Annual Debt Service:</span>
                              <span className="font-mono font-medium">${(financingData.monthlyPayment * 12).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Net Operating Income:</span>
                              <span className="font-mono font-medium">${resultsData.netOperatingIncome.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Debt Service Coverage Ratio:</span>
                              <span className="font-mono font-medium">{resultsData.debtServiceCoverageRatio.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Annual Cash Flow:</span>
                              <span className="font-mono font-medium">${resultsData.annualCashFlow.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Monthly Cash Flow:</span>
                              <span className="font-mono font-medium">${(resultsData.annualCashFlow / 12).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Cash on Cash Return:</span>
                              <span className="font-mono font-medium">{resultsData.cashOnCashReturn.toFixed(2)}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Total ROI (5-Year):</span>
                              <span className="font-mono font-medium">{resultsData.totalROI.toFixed(2)}%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
            
            <div className="mt-8 flex justify-between">
              <Button variant="outline" onClick={handleBackToAnalysis}>
                <ExternalLinkIcon className="mr-2 h-4 w-4" />
                Back to Analysis
              </Button>
              <Button onClick={handleGenerateReport} disabled={isGeneratingReport}>
                <FileTextIcon className="mr-2 h-4 w-4" />
                {isGeneratingReport ? "Generating PDF..." : "Download PDF Report"}
              </Button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
