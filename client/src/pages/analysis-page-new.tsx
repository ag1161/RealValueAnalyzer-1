import React, { useState } from "react";
import { useLocation } from "wouter";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { useTitle } from "@/hooks/use-title";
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
  Building, 
  DollarSign,
  Percent,
  MoveRight,
  Save,
  Calculator,
  Banknote,
  Receipt
} from "lucide-react";

export default function AnalysisPageNew() {
  useTitle("Property Analysis | REIAnalysis");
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
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Property Analysis</h1>
          <p className="text-muted-foreground">Complete all sections to generate your investment analysis</p>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
          <div>
            <h2 className="text-xl font-semibold">
              {formData.propertyName || "New Property Analysis"}
            </h2>
          </div>
          <div className="mt-4 sm:mt-0">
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
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setActiveTab("income")} className="gap-2">
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                <Button onClick={() => setActiveTab("results")} className="gap-2">
                  Next: Results <MoveRight className="h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
          
          <TabsContent value="results" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Analysis Results</CardTitle>
                <CardDescription>Key investment metrics for this property</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-gray-50 p-4">
                    <CardTitle className="text-sm text-gray-600">Cap Rate</CardTitle>
                    <div className="text-2xl font-mono font-semibold">
                      {metrics.capRate.toFixed(2)}%
                    </div>
                  </Card>
                  
                  <Card className="bg-gray-50 p-4">
                    <CardTitle className="text-sm text-gray-600">Cash on Cash Return</CardTitle>
                    <div className="text-2xl font-mono font-semibold">
                      {metrics.cashOnCashReturn.toFixed(2)}%
                    </div>
                  </Card>
                  
                  <Card className="bg-gray-50 p-4">
                    <CardTitle className="text-sm text-gray-600">Monthly Cash Flow</CardTitle>
                    <div className="text-2xl font-mono font-semibold">
                      {formatCurrency(metrics.monthlyCashFlow)}
                    </div>
                  </Card>
                  
                  <Card className="bg-gray-50 p-4">
                    <CardTitle className="text-sm text-gray-600">Annual Cash Flow</CardTitle>
                    <div className="text-2xl font-mono font-semibold">
                      {formatCurrency(metrics.annualCashFlow)}
                    </div>
                  </Card>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => setActiveTab("expenses")} className="gap-2">
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                <Button onClick={handleSave} className="gap-2">
                  <Save className="h-4 w-4" /> Save Analysis
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}