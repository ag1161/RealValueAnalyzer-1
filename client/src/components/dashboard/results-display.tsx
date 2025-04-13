import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalculatorCard } from "@/components/ui/calculator-card";
import { NOISummary } from "@/components/dashboard/noi-summary";
import { FilePlusIcon, FileTextIcon, PrinterIcon, DownloadIcon } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { generatePDF } from "@/lib/jsPDFSetup";

interface ResultsDisplayProps {
  propertyId: string;
  onBack: () => void;
  onSaveNew: () => void;
}

export function ResultsDisplay({ propertyId, onBack, onSaveNew }: ResultsDisplayProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("summary");
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  // Load all property data for results
  const { data: propertyData, isLoading: isLoadingProperty } = useQuery({
    queryKey: [`/api/properties/${propertyId}`],
    enabled: !!propertyId,
  });

  const { data: incomeData, isLoading: isLoadingIncome } = useQuery({
    queryKey: [`/api/properties/${propertyId}/income`],
    enabled: !!propertyId,
  });

  const { data: expenseData, isLoading: isLoadingExpenses } = useQuery({
    queryKey: [`/api/properties/${propertyId}/expenses`],
    enabled: !!propertyId,
  });

  const { data: financingData, isLoading: isLoadingFinancing } = useQuery({
    queryKey: [`/api/properties/${propertyId}/financing`],
    enabled: !!propertyId,
  });

  const { data: resultsData, isLoading: isLoadingResults } = useQuery({
    queryKey: [`/api/properties/${propertyId}/results`],
    enabled: !!propertyId,
  });

  const isLoading = isLoadingProperty || isLoadingIncome || isLoadingExpenses || isLoadingFinancing || isLoadingResults;

  // Calculate data for charts
  const incomeBreakdown = incomeData?.units?.map((unit: any) => ({
    name: unit.unitType,
    value: unit.monthlyRent * unit.numUnits * 12,
  })) || [];

  if (incomeData?.otherIncome?.length > 0) {
    incomeData.otherIncome.forEach((income: any) => {
      incomeBreakdown.push({
        name: income.source,
        value: income.monthlyAmount * 12,
      });
    });
  }

  const expenseBreakdown = expenseData?.operatingExpenses?.map((expense: any) => ({
    name: expense.category,
    value: expense.monthlyAmount * 12,
  })) || [];

  const cashFlowData = resultsData?.cashFlowProjection?.map((year: any) => ({
    name: `Year ${year.year}`,
    income: year.income,
    expenses: year.expenses,
    cashFlow: year.cashFlow,
  })) || [];

  // Calculate financial metrics
  const metrics = {
    grossIncome: incomeData?.effectiveGrossIncome || 0,
    operatingExpenses: expenseData?.totalOperatingExpenses || 0,
    noi: resultsData?.netOperatingIncome || 0,
    cashFlow: resultsData?.annualCashFlow || 0,
    capRate: resultsData?.capRate || 0,
    cashOnCash: resultsData?.cashOnCashReturn || 0,
    roi: resultsData?.totalROI || 0,
    dscr: resultsData?.debtServiceCoverageRatio || 0,
  };

  // Colors for charts
  const INCOME_COLORS = ['#2E5BFF', '#4C6EFF', '#7190FF', '#95B1FF', '#BAD2FF'];
  const EXPENSE_COLORS = ['#FF647C', '#FF8596', '#FFA6B1', '#FFC7CC', '#FFE8E8'];
  const CASH_FLOW_COLORS = {
    income: '#00C48C',
    expenses: '#FF647C',
    cashFlow: '#2E5BFF',
  };

  const generateDetailedReport = () => {
    if (isLoading) return;
    
    setIsGeneratingReport(true);
    try {
      // Prepare data for PDF generation
      const property = {
        id: propertyId,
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
        description: "Your detailed property analysis report has been generated and downloaded."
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

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div>
              <CardTitle>Analysis Results</CardTitle>
              <CardDescription>
                Review your property analysis and investment metrics
              </CardDescription>
            </div>
            <div className="mt-4 sm:mt-0 flex space-x-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={generateDetailedReport}
                disabled={isGeneratingReport || isLoading}
              >
                <FileTextIcon className="mr-2 h-4 w-4" />
                {isGeneratingReport ? "Generating..." : "Export PDF"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="summary" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="mb-6">
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="income">Income Analysis</TabsTrigger>
              <TabsTrigger value="expenses">Expense Analysis</TabsTrigger>
              <TabsTrigger value="cashflow">Cash Flow</TabsTrigger>
            </TabsList>
            
            <TabsContent value="summary">
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <CalculatorCard
                    title="Effective Gross Income"
                    value={metrics.grossIncome}
                    isLoading={isLoading}
                    tooltip="Total income after vacancy and credit losses"
                  />
                  <CalculatorCard
                    title="Operating Expenses"
                    value={metrics.operatingExpenses}
                    isLoading={isLoading}
                    tooltip="Total annual operating expenses excluding debt service"
                  />
                  <CalculatorCard
                    title="Net Operating Income"
                    value={metrics.noi}
                    isLoading={isLoading}
                    tooltip="Income remaining after operating expenses but before debt service"
                  />
                  <CalculatorCard
                    title="Cash Flow"
                    value={metrics.cashFlow}
                    isLoading={isLoading}
                    tooltip="Annual income after all expenses including debt service"
                  />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <CalculatorCard
                    title="Cap Rate"
                    value={metrics.capRate}
                    isLoading={isLoading}
                    tooltip="Net Operating Income divided by Purchase Price"
                  />
                  <CalculatorCard
                    title="Cash on Cash Return"
                    value={metrics.cashOnCash}
                    isLoading={isLoading}
                    tooltip="Annual cash flow divided by total cash invested"
                  />
                  <CalculatorCard
                    title="Total ROI"
                    value={metrics.roi}
                    isLoading={isLoading}
                    tooltip="Total return on investment including appreciation and cash flow"
                  />
                  <CalculatorCard
                    title="DSCR"
                    value={metrics.dscr}
                    isLoading={isLoading}
                    tooltip="Debt Service Coverage Ratio - NOI divided by annual debt service"
                  />
                </div>
                
                <NOISummary 
                  propertyId={propertyId} 
                  isLoading={isLoading} 
                />
              </div>
            </TabsContent>
            
            <TabsContent value="income">
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Income Composition</CardTitle>
                    </CardHeader>
                    <CardContent className="h-80">
                      {isLoading ? (
                        <div className="h-full flex items-center justify-center">
                          <div className="animate-pulse bg-gray-200 rounded-full h-40 w-40"></div>
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={incomeBreakdown}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                              {incomeBreakdown.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={INCOME_COLORS[index % INCOME_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip 
                              formatter={(value) => [`$${value.toLocaleString()}`, 'Amount']}
                            />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Income Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center py-2 border-b">
                          <span className="text-gray-600">Gross Potential Rental Income</span>
                          <span className="font-mono font-medium">
                            ${incomeData?.rentalIncome?.toLocaleString() || '0'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b">
                          <span className="text-gray-600">Other Income</span>
                          <span className="font-mono font-medium">
                            ${incomeData?.otherIncomeTotal?.toLocaleString() || '0'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b">
                          <span className="text-gray-600">Vacancy & Credit Loss</span>
                          <span className="font-mono font-medium text-red-500">
                            -${incomeData?.vacancyLoss?.toLocaleString() || '0'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b">
                          <span className="text-gray-600">Effective Gross Income</span>
                          <span className="font-mono font-medium">
                            ${incomeData?.effectiveGrossIncome?.toLocaleString() || '0'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600">Income Per Unit (Average)</span>
                          <span className="font-mono font-medium">
                            ${propertyData?.numUnits ? Math.round(incomeData?.effectiveGrossIncome / propertyData.numUnits).toLocaleString() : '0'}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="expenses">
              <div className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Expense Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="h-80">
                      {isLoading ? (
                        <div className="h-full flex items-center justify-center">
                          <div className="animate-pulse bg-gray-200 rounded-full h-40 w-40"></div>
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={expenseBreakdown}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            >
                              {expenseBreakdown.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={EXPENSE_COLORS[index % EXPENSE_COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip 
                              formatter={(value) => [`$${value.toLocaleString()}`, 'Amount']}
                            />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      )}
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Expense Metrics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center py-2 border-b">
                          <span className="text-gray-600">Total Operating Expenses</span>
                          <span className="font-mono font-medium">
                            ${expenseData?.totalOperatingExpenses?.toLocaleString() || '0'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b">
                          <span className="text-gray-600">Operating Expense Ratio</span>
                          <span className="font-mono font-medium">
                            {incomeData?.effectiveGrossIncome 
                              ? ((expenseData?.totalOperatingExpenses / incomeData.effectiveGrossIncome) * 100).toFixed(1) 
                              : '0'}%
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b">
                          <span className="text-gray-600">Expense Per Unit</span>
                          <span className="font-mono font-medium">
                            ${propertyData?.numUnits 
                              ? Math.round(expenseData?.totalOperatingExpenses / propertyData.numUnits).toLocaleString() 
                              : '0'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b">
                          <span className="text-gray-600">Expense Per Square Foot</span>
                          <span className="font-mono font-medium">
                            ${propertyData?.squareFootage 
                              ? (expenseData?.totalOperatingExpenses / propertyData.squareFootage).toFixed(2) 
                              : '0'}
                          </span>
                        </div>
                        <div className="flex justify-between items-center py-2">
                          <span className="text-gray-600">Capital Expenses (Annual)</span>
                          <span className="font-mono font-medium">
                            ${expenseData?.totalCapitalExpenses?.toLocaleString() || '0'}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="cashflow">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">5-Year Cash Flow Projection</CardTitle>
                  </CardHeader>
                  <CardContent className="h-96">
                    {isLoading ? (
                      <div className="h-full flex items-center justify-center">
                        <div className="animate-pulse bg-gray-200 rounded h-60 w-full"></div>
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={cashFlowData}
                          margin={{
                            top: 20,
                            right: 30,
                            left: 20,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, '']} />
                          <Legend />
                          <Bar dataKey="income" name="Income" fill={CASH_FLOW_COLORS.income} />
                          <Bar dataKey="expenses" name="Expenses" fill={CASH_FLOW_COLORS.expenses} />
                          <Bar dataKey="cashFlow" name="Cash Flow" fill={CASH_FLOW_COLORS.cashFlow} />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </CardContent>
                </Card>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <CalculatorCard
                    title="Annual Cash Flow"
                    value={metrics.cashFlow}
                    isLoading={isLoading}
                    tooltip="Annual income after all expenses including debt service"
                  />
                  <CalculatorCard
                    title="Monthly Cash Flow"
                    value={metrics.cashFlow / 12}
                    isLoading={isLoading}
                    tooltip="Monthly income after all expenses including debt service"
                  />
                  <CalculatorCard
                    title="Cash Flow Per Unit"
                    value={propertyData?.numUnits ? metrics.cashFlow / propertyData.numUnits : 0}
                    isLoading={isLoading}
                    tooltip="Annual cash flow divided by number of units"
                  />
                  <CalculatorCard
                    title="Cash on Cash Return"
                    value={metrics.cashOnCash}
                    isLoading={isLoading}
                    tooltip="Annual cash flow divided by total cash invested"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="border-t pt-6 flex justify-between">
          <Button variant="outline" onClick={onBack}>
            Back to Financing
          </Button>
          <Button variant="default" onClick={onSaveNew}>
            <FilePlusIcon className="mr-2 h-4 w-4" />
            New Analysis
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
