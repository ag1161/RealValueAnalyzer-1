import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { 
  ArrowLeft, 
  HomeIcon, 
  Building, 
  BarChart, 
  FileText, 
  DollarSign,
  Percent,
  MoveRight,
  Save,
  Calculator,
  Building2,
  Banknote,
  Receipt
} from "lucide-react";

// Functioning analysis page without auth context dependency
export default function AnalysisPageNew() {
  const [location, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("property");
  const [formData, setFormData] = useState({
    // Property Details
    propertyName: "",
    propertyAddress: "",
    propertyType: "multi-family",
    purchasePrice: 500000,
    closingCosts: 5000,
    renovationBudget: 10000,
    numUnits: 4,
    squareFootage: 3000,
    yearBuilt: 1990,
    
    // Income
    rentalIncome: 6000,
    otherIncome: 400,
    vacancyRate: 5,
    
    // Expenses
    propertyTax: 6000,
    insurance: 2400,
    management: 3600,
    repairs: 2400,
    maintenance: 1800,
    utilities: 1200,
    
    // Financing
    downPayment: 100000,
    loanAmount: 400000,
    interestRate: 5.5,
    loanTerm: 30,
    monthlyPayment: 2271.16
  });
  
  // Calculated results
  const calculations = {
    // Income calculations
    grossRentalIncome: formData.rentalIncome * 12,
    grossOtherIncome: formData.otherIncome * 12,
    potentialGrossIncome: (formData.rentalIncome + formData.otherIncome) * 12,
    vacancyLoss: ((formData.rentalIncome + formData.otherIncome) * 12) * (formData.vacancyRate / 100),
    effectiveGrossIncome: ((formData.rentalIncome + formData.otherIncome) * 12) * (1 - formData.vacancyRate / 100),
    
    // Expense calculations
    totalOperatingExpenses: formData.propertyTax + formData.insurance + 
                           formData.management + formData.repairs + 
                           formData.maintenance + formData.utilities,
    
    // Results
    netOperatingIncome: ((formData.rentalIncome + formData.otherIncome) * 12) * (1 - formData.vacancyRate / 100) - 
                        (formData.propertyTax + formData.insurance + 
                         formData.management + formData.repairs + 
                         formData.maintenance + formData.utilities),
  };
  
  // Derived metrics
  const metrics = {
    capRate: (calculations.netOperatingIncome / formData.purchasePrice) * 100,
    cashOnCashReturn: ((calculations.netOperatingIncome - (formData.monthlyPayment * 12)) / 
                      (formData.downPayment + formData.closingCosts + formData.renovationBudget)) * 100,
    debtServiceCoverageRatio: calculations.netOperatingIncome / (formData.monthlyPayment * 12),
    annualCashFlow: calculations.netOperatingIncome - (formData.monthlyPayment * 12),
    monthlyCashFlow: (calculations.netOperatingIncome - (formData.monthlyPayment * 12)) / 12
  };
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'propertyName' || name === 'propertyAddress' || name === 'propertyType' ? value :
              name.includes('Rate') || name === 'interestRate' ? parseFloat(value) : 
              name.includes('year') ? parseInt(value) :
              !isNaN(Number(value)) ? parseFloat(value) : value
    });
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };
  
  const handleSave = () => {
    // In a real implementation, this would save to database
    alert('Analysis saved successfully!');
  };
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };
  
  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold font-poppins text-darkText">
              {formData.propertyName || "New Property Analysis"}
            </h1>
            <p className="text-gray-600">Complete all sections to generate your full analysis</p>
          </div>
          <div className="mt-4 sm:mt-0 flex gap-2">
            <Button onClick={handleSave} className="gap-2">
              <Save className="h-4 w-4" />
              Save Analysis
            </Button>
          </div>
        </div>
        
        <Tabs defaultValue="property" value={activeTab} onValueChange={handleTabChange} className="w-full">
          <TabsList className="grid grid-cols-4 mb-8">
            <TabsTrigger value="property" className="flex items-center gap-2">
              <Building className="h-4 w-4" />
              <span className="hidden md:inline">Property</span>
            </TabsTrigger>
            <TabsTrigger value="income" className="flex items-center gap-2">
              <Banknote className="h-4 w-4" />
              <span className="hidden md:inline">Income</span>
            </TabsTrigger>
            <TabsTrigger value="expenses" className="flex items-center gap-2">
              <Receipt className="h-4 w-4" />
              <span className="hidden md:inline">Expenses</span>
            </TabsTrigger>
            <TabsTrigger value="results" className="flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              <span className="hidden md:inline">Results</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="property" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Property Details</CardTitle>
                <CardDescription>Enter information about the property</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="propertyName">Property Name</Label>
                    <Input 
                      id="propertyName"
                      name="propertyName"
                      placeholder="e.g. Maple Street Apartments"
                      value={formData.propertyName}
                      onChange={handleChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="propertyAddress">Property Address</Label>
                    <Input 
                      id="propertyAddress"
                      name="propertyAddress"
                      placeholder="e.g. 25 Centre St, London, ON"
                      value={formData.propertyAddress}
                      onChange={handleChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="propertyType">Property Type</Label>
                    <Select 
                      value={formData.propertyType} 
                      onValueChange={(value) => handleSelectChange("propertyType", value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select property type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single-family">Single Family</SelectItem>
                        <SelectItem value="multi-family">Multi-Family</SelectItem>
                        <SelectItem value="commercial">Commercial</SelectItem>
                        <SelectItem value="mixed-use">Mixed Use</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="purchasePrice">Purchase Price</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="purchasePrice"
                        name="purchasePrice"
                        className="pl-9"
                        type="number"
                        value={formData.purchasePrice}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="closingCosts">Closing Costs</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="closingCosts"
                        name="closingCosts"
                        className="pl-9"
                        type="number"
                        value={formData.closingCosts}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="renovationBudget">Renovation Budget</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="renovationBudget"
                        name="renovationBudget"
                        className="pl-9"
                        type="number"
                        value={formData.renovationBudget}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="numUnits">Number of Units</Label>
                    <Input 
                      id="numUnits"
                      name="numUnits"
                      type="number"
                      value={formData.numUnits}
                      onChange={handleChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="squareFootage">Square Footage</Label>
                    <Input 
                      id="squareFootage"
                      name="squareFootage"
                      type="number"
                      value={formData.squareFootage}
                      onChange={handleChange}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="yearBuilt">Year Built</Label>
                    <Input 
                      id="yearBuilt"
                      name="yearBuilt"
                      type="number"
                      value={formData.yearBuilt}
                      onChange={handleChange}
                    />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-end">
                <Button onClick={() => setActiveTab("income")} className="gap-2">
                  Next: Income <MoveRight className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          <TabsContent value="income" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Income Details</CardTitle>
                <CardDescription>Enter all income sources for the property</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="rentalIncome">Monthly Rental Income</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="rentalIncome"
                        name="rentalIncome"
                        className="pl-9"
                        type="number"
                        value={formData.rentalIncome}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="otherIncome">Monthly Other Income</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="otherIncome"
                        name="otherIncome"
                        className="pl-9"
                        type="number"
                        value={formData.otherIncome}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="vacancyRate">Vacancy Rate (%)</Label>
                    <div className="relative">
                      <Percent className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="vacancyRate"
                        name="vacancyRate"
                        className="pl-9"
                        type="number"
                        value={formData.vacancyRate}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="mt-6">
                  <h3 className="text-lg font-medium mb-4">Income Summary</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-gray-50 p-4">
                      <CardTitle className="text-sm text-gray-600">Annual Gross Rental Income</CardTitle>
                      <div className="text-2xl font-mono font-semibold">
                        {formatCurrency(calculations.grossRentalIncome)}
                      </div>
                    </Card>
                    
                    <Card className="bg-gray-50 p-4">
                      <CardTitle className="text-sm text-gray-600">Annual Other Income</CardTitle>
                      <div className="text-2xl font-mono font-semibold">
                        {formatCurrency(calculations.grossOtherIncome)}
                      </div>
                    </Card>
                    
                    <Card className="bg-gray-50 p-4">
                      <CardTitle className="text-sm text-gray-600">Potential Gross Income</CardTitle>
                      <div className="text-2xl font-mono font-semibold">
                        {formatCurrency(calculations.potentialGrossIncome)}
                      </div>
                    </Card>
                    
                    <Card className="bg-gray-50 p-4">
                      <CardTitle className="text-sm text-gray-600">Vacancy Loss</CardTitle>
                      <div className="text-2xl font-mono font-semibold text-red-600">
                        -{formatCurrency(calculations.vacancyLoss)}
                      </div>
                    </Card>
                    
                    <Card className="bg-primary/5 col-span-1 md:col-span-2 p-4">
                      <CardTitle className="text-sm text-gray-600">Effective Gross Income</CardTitle>
                      <div className="text-2xl font-mono font-semibold text-primary">
                        {formatCurrency(calculations.effectiveGrossIncome)}
                      </div>
                    </Card>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setActiveTab("property")} className="gap-2">
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                <Button onClick={() => setActiveTab("expenses")} className="gap-2">
                  Next: Expenses <MoveRight className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          <TabsContent value="expenses" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Expense Details</CardTitle>
                <CardDescription>Enter all annual expenses for the property</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="propertyTax">Annual Property Tax</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="propertyTax"
                        name="propertyTax"
                        className="pl-9"
                        type="number"
                        value={formData.propertyTax}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="insurance">Annual Insurance</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="insurance"
                        name="insurance"
                        className="pl-9"
                        type="number"
                        value={formData.insurance}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="management">Annual Property Management</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="management"
                        name="management"
                        className="pl-9"
                        type="number"
                        value={formData.management}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="repairs">Annual Repairs</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="repairs"
                        name="repairs"
                        className="pl-9"
                        type="number"
                        value={formData.repairs}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="maintenance">Annual Maintenance</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="maintenance"
                        name="maintenance"
                        className="pl-9"
                        type="number"
                        value={formData.maintenance}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="utilities">Annual Utilities</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                      <Input 
                        id="utilities"
                        name="utilities"
                        className="pl-9"
                        type="number"
                        value={formData.utilities}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>
                
                <div className="mt-6">
                  <h3 className="text-lg font-medium mb-4">Expense Summary</h3>
                  <Card className="bg-red-50 p-4">
                    <CardTitle className="text-sm text-gray-600">Total Operating Expenses</CardTitle>
                    <div className="text-2xl font-mono font-semibold text-red-700">
                      {formatCurrency(calculations.totalOperatingExpenses)}
                    </div>
                  </Card>
                </div>
                
                <div className="mt-6">
                  <h3 className="text-lg font-medium mb-4">Financing</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="downPayment">Down Payment</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                        <Input 
                          id="downPayment"
                          name="downPayment"
                          className="pl-9"
                          type="number"
                          value={formData.downPayment}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="loanAmount">Loan Amount</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                        <Input 
                          id="loanAmount"
                          name="loanAmount"
                          className="pl-9"
                          type="number"
                          value={formData.loanAmount}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="interestRate">Interest Rate (%)</Label>
                      <div className="relative">
                        <Percent className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                        <Input 
                          id="interestRate"
                          name="interestRate"
                          className="pl-9"
                          type="number"
                          step="0.01"
                          value={formData.interestRate}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="loanTerm">Loan Term (years)</Label>
                      <Input 
                        id="loanTerm"
                        name="loanTerm"
                        type="number"
                        value={formData.loanTerm}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="monthlyPayment">Monthly Payment</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                        <Input 
                          id="monthlyPayment"
                          name="monthlyPayment"
                          className="pl-9"
                          type="number"
                          step="0.01"
                          value={formData.monthlyPayment}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setActiveTab("income")} className="gap-2">
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                <Button onClick={() => setActiveTab("results")} className="gap-2">
                  View Results <MoveRight className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          <TabsContent value="results" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Investment Analysis Results</CardTitle>
                <CardDescription>
                  {formData.propertyName || "Property"} Financial Overview
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-8">
                  <div className="grid grid-cols-1 gap-6">
                    <Card className="bg-green-50 p-6">
                      <div className="flex flex-col md:flex-row justify-between">
                        <div>
                          <CardTitle className="text-gray-600 mb-1">Net Operating Income (NOI)</CardTitle>
                          <div className="text-3xl font-mono font-bold text-green-700">
                            {formatCurrency(calculations.netOperatingIncome)}/year
                          </div>
                        </div>
                        <div className="mt-4 md:mt-0">
                          <CardTitle className="text-gray-600 mb-1">Cap Rate</CardTitle>
                          <div className="text-3xl font-mono font-bold text-green-700">
                            {metrics.capRate.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="p-4">
                      <CardTitle className="text-sm text-gray-600">Cash Flow</CardTitle>
                      <div className={`text-2xl font-mono font-semibold ${metrics.annualCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(metrics.annualCashFlow)}/year
                      </div>
                      <div className={`text-sm font-mono ${metrics.monthlyCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(metrics.monthlyCashFlow)}/month
                      </div>
                    </Card>
                    
                    <Card className="p-4">
                      <CardTitle className="text-sm text-gray-600">Cash on Cash Return</CardTitle>
                      <div className={`text-2xl font-mono font-semibold ${metrics.cashOnCashReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {metrics.cashOnCashReturn.toFixed(2)}%
                      </div>
                      <div className="text-sm text-gray-500">
                        Based on {formatCurrency(formData.downPayment + formData.closingCosts + formData.renovationBudget)} cash invested
                      </div>
                    </Card>
                    
                    <Card className="p-4">
                      <CardTitle className="text-sm text-gray-600">Debt Service Coverage Ratio</CardTitle>
                      <div className={`text-2xl font-mono font-semibold ${metrics.debtServiceCoverageRatio >= 1.2 ? 'text-green-600' : metrics.debtServiceCoverageRatio >= 1 ? 'text-yellow-600' : 'text-red-600'}`}>
                        {metrics.debtServiceCoverageRatio.toFixed(2)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {metrics.debtServiceCoverageRatio >= 1.2 ? 'Excellent' : metrics.debtServiceCoverageRatio >= 1 ? 'Acceptable' : 'Poor'}
                      </div>
                    </Card>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="p-4">
                      <CardTitle className="text-sm text-gray-600 mb-4">Income Breakdown</CardTitle>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Potential Gross Income</span>
                          <span className="font-mono">{formatCurrency(calculations.potentialGrossIncome)}</span>
                        </div>
                        <div className="flex justify-between text-red-600">
                          <span>Vacancy Loss</span>
                          <span className="font-mono">-{formatCurrency(calculations.vacancyLoss)}</span>
                        </div>
                        <div className="flex justify-between font-semibold">
                          <span>Effective Gross Income</span>
                          <span className="font-mono">{formatCurrency(calculations.effectiveGrossIncome)}</span>
                        </div>
                      </div>
                    </Card>
                    
                    <Card className="p-4">
                      <CardTitle className="text-sm text-gray-600 mb-4">Expense Breakdown</CardTitle>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Property Tax</span>
                          <span className="font-mono">{formatCurrency(formData.propertyTax)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Insurance</span>
                          <span className="font-mono">{formatCurrency(formData.insurance)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Management</span>
                          <span className="font-mono">{formatCurrency(formData.management)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Repairs & Maintenance</span>
                          <span className="font-mono">{formatCurrency(formData.repairs + formData.maintenance)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Utilities</span>
                          <span className="font-mono">{formatCurrency(formData.utilities)}</span>
                        </div>
                        <div className="flex justify-between font-semibold">
                          <span>Total Operating Expenses</span>
                          <span className="font-mono">{formatCurrency(calculations.totalOperatingExpenses)}</span>
                        </div>
                      </div>
                    </Card>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-6">
                    <Card className="bg-blue-50 p-4">
                      <CardTitle className="text-sm text-gray-600 mb-4">Purchase Information</CardTitle>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <div className="text-sm text-gray-500">Purchase Price</div>
                          <div className="font-mono font-semibold">{formatCurrency(formData.purchasePrice)}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Price Per Unit</div>
                          <div className="font-mono font-semibold">{formatCurrency(formData.purchasePrice / formData.numUnits)}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Price Per Sq Ft</div>
                          <div className="font-mono font-semibold">${(formData.purchasePrice / formData.squareFootage).toFixed(2)}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Total Investment</div>
                          <div className="font-mono font-semibold">{formatCurrency(formData.purchasePrice + formData.closingCosts + formData.renovationBudget)}</div>
                        </div>
                      </div>
                    </Card>
                    
                    <Card className="bg-indigo-50 p-4">
                      <CardTitle className="text-sm text-gray-600 mb-4">Financing Details</CardTitle>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <div className="text-sm text-gray-500">Down Payment</div>
                          <div className="font-mono font-semibold">{formatCurrency(formData.downPayment)}</div>
                          <div className="text-xs text-gray-500">
                            ({((formData.downPayment / formData.purchasePrice) * 100).toFixed(1)}%)
                          </div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Loan Amount</div>
                          <div className="font-mono font-semibold">{formatCurrency(formData.loanAmount)}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Interest Rate</div>
                          <div className="font-mono font-semibold">{formData.interestRate}%</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-500">Monthly Payment</div>
                          <div className="font-mono font-semibold">{formatCurrency(formData.monthlyPayment)}</div>
                          <div className="text-xs text-gray-500">
                            {formData.interestRate}% for {formData.loanTerm} years
                          </div>
                        </div>
                      </div>
                    </Card>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setActiveTab("expenses")} className="gap-2">
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                <Button onClick={handleSave} className="gap-2">
                  <Save className="h-4 w-4" />
                  Save Analysis
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}