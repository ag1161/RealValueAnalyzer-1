import { useState, useEffect } from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { 
  Home, 
  DollarSign, 
  Calculator, 
  PiggyBank, 
  Percent, 
  Calendar,
  BarChart3,
  Building,
  Save,
  Share2,
  Download
} from "lucide-react";

export function AffordaCalc() {
  // State for input values
  const [income, setIncome] = useState(70000);
  const [downPayment, setDownPayment] = useState(50000);
  const [interestRate, setInterestRate] = useState(5.5);
  const [loanTerm, setLoanTerm] = useState(30);
  const [propertyTax, setPropertyTax] = useState(1.2);
  const [homeInsurance, setHomeInsurance] = useState(1500);
  const [hoa, setHoa] = useState(0);
  const [otherDebt, setOtherDebt] = useState(500);

  // State for calculated values
  const [maxHomePrice, setMaxHomePrice] = useState(0);
  const [monthlyPayment, setMonthlyPayment] = useState(0);
  const [debtToIncomeRatio, setDebtToIncomeRatio] = useState(0);

  // Function to format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  // Calculate affordability whenever inputs change
  useEffect(() => {
    calculateAffordability();
  }, [income, downPayment, interestRate, loanTerm, propertyTax, homeInsurance, hoa, otherDebt]);

  const calculateAffordability = () => {
    // Convert annual values to monthly
    const monthlyIncome = income / 12;
    
    // Maximum allowable DTI (debt-to-income ratio) - typically 36-43%
    const maxDTI = 0.43;
    
    // Calculate monthly debts including other debt
    const monthlyDebts = otherDebt;
    
    // Calculate maximum affordable monthly payment
    const maxMonthlyPayment = (monthlyIncome * maxDTI) - monthlyDebts;
    
    // Calculate maximum mortgage amount based on payment, interest rate, and term
    const monthlyInterestRate = interestRate / 100 / 12;
    const numberOfPayments = loanTerm * 12;
    
    // Factor in property tax, insurance, and HOA fees
    const monthlyPropertyTax = (propertyTax / 100) * (maxHomePrice || 300000) / 12;
    const monthlyInsurance = homeInsurance / 12;
    const monthlyHOA = hoa;
    
    // Available for principal and interest
    const availableForPI = maxMonthlyPayment - monthlyPropertyTax - monthlyInsurance - monthlyHOA;
    
    // Maximum loan amount calculation
    let maxLoanAmount = 0;
    if (monthlyInterestRate > 0) {
      maxLoanAmount = availableForPI * 
        ((1 - Math.pow(1 + monthlyInterestRate, -numberOfPayments)) / monthlyInterestRate);
    } else {
      maxLoanAmount = availableForPI * numberOfPayments;
    }
    
    // Maximum home price = loan amount + down payment
    const calculatedMaxHomePrice = maxLoanAmount + downPayment;
    
    // Calculate monthly payment for the maximum home price
    const loanAmount = calculatedMaxHomePrice - downPayment;
    let calculatedMonthlyPI = 0;
    
    if (monthlyInterestRate > 0) {
      calculatedMonthlyPI = loanAmount * 
        (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments)) / 
        (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1);
    } else {
      calculatedMonthlyPI = loanAmount / numberOfPayments;
    }
    
    const calculatedMonthlyPayment = calculatedMonthlyPI + 
      ((propertyTax / 100) * calculatedMaxHomePrice / 12) + 
      (homeInsurance / 12) + 
      monthlyHOA;
    
    // Calculate DTI
    const calculatedDTI = ((calculatedMonthlyPayment + monthlyDebts) / monthlyIncome) * 100;
    
    // Update state with calculated values
    setMaxHomePrice(calculatedMaxHomePrice);
    setMonthlyPayment(calculatedMonthlyPayment);
    setDebtToIncomeRatio(calculatedDTI);
  };

  const handleSliderChange = (name: string, value: number[]) => {
    const newValue = value[0];
    switch(name) {
      case 'income':
        setIncome(newValue);
        break;
      case 'downPayment':
        setDownPayment(newValue);
        break;
      case 'interestRate':
        setInterestRate(newValue);
        break;
      case 'loanTerm':
        setLoanTerm(newValue);
        break;
      case 'propertyTax':
        setPropertyTax(newValue);
        break;
      case 'otherDebt':
        setOtherDebt(newValue);
        break;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const numValue = parseFloat(value);

    if (!isNaN(numValue)) {
      switch(name) {
        case 'income':
          setIncome(numValue);
          break;
        case 'downPayment':
          setDownPayment(numValue);
          break;
        case 'interestRate':
          setInterestRate(numValue);
          break;
        case 'loanTerm':
          setLoanTerm(numValue);
          break;
        case 'propertyTax':
          setPropertyTax(numValue);
          break;
        case 'homeInsurance':
          setHomeInsurance(numValue);
          break;
        case 'hoa':
          setHoa(numValue);
          break;
        case 'otherDebt':
          setOtherDebt(numValue);
          break;
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2 text-primary">
        <Calculator className="h-6 w-6" />
        AffordaCalc - Home Affordability Calculator
      </h1>

      <Tabs defaultValue="inputs" className="w-full">
        <TabsList className="grid grid-cols-2 mb-4">
          <TabsTrigger value="inputs" className="flex items-center gap-2">
            <PiggyBank className="h-4 w-4" />
            <span>Your Information</span>
          </TabsTrigger>
          <TabsTrigger value="results" className="flex items-center gap-2">
            <Home className="h-4 w-4" />
            <span>Results</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="inputs">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PiggyBank className="h-5 w-5 text-primary" />
                  Income & Savings
                </CardTitle>
                <CardDescription>Enter your financial information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="income">Annual Income</Label>
                    <span className="text-sm font-medium">{formatCurrency(income)}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <Slider
                      id="income"
                      min={30000}
                      max={500000}
                      step={1000}
                      value={[income]}
                      onValueChange={(value) => handleSliderChange('income', value)}
                      className="flex-grow"
                    />
                    <div className="relative w-24">
                      <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        name="income"
                        type="number"
                        className="pl-8"
                        value={income}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="downPayment">Down Payment</Label>
                    <span className="text-sm font-medium">{formatCurrency(downPayment)}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <Slider
                      id="downPayment"
                      min={0}
                      max={300000}
                      step={1000}
                      value={[downPayment]}
                      onValueChange={(value) => handleSliderChange('downPayment', value)}
                      className="flex-grow"
                    />
                    <div className="relative w-24">
                      <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        name="downPayment"
                        type="number"
                        className="pl-8"
                        value={downPayment}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="otherDebt">Monthly Debt Payments</Label>
                    <span className="text-sm font-medium">{formatCurrency(otherDebt)}/mo</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <Slider
                      id="otherDebt"
                      min={0}
                      max={5000}
                      step={50}
                      value={[otherDebt]}
                      onValueChange={(value) => handleSliderChange('otherDebt', value)}
                      className="flex-grow"
                    />
                    <div className="relative w-24">
                      <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        name="otherDebt"
                        type="number"
                        className="pl-8"
                        value={otherDebt}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    Include credit cards, car loans, student loans, etc.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-primary" />
                  Mortgage Details
                </CardTitle>
                <CardDescription>Customize your mortgage parameters</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="interestRate">Interest Rate (%)</Label>
                    <span className="text-sm font-medium">{interestRate.toFixed(2)}%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <Slider
                      id="interestRate"
                      min={1}
                      max={12}
                      step={0.1}
                      value={[interestRate]}
                      onValueChange={(value) => handleSliderChange('interestRate', value)}
                      className="flex-grow"
                    />
                    <div className="relative w-24">
                      <Percent className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        name="interestRate"
                        type="number"
                        step="0.1"
                        className="pl-8"
                        value={interestRate}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="loanTerm">Loan Term (Years)</Label>
                    <span className="text-sm font-medium">{loanTerm} years</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <Slider
                      id="loanTerm"
                      min={5}
                      max={30}
                      step={5}
                      value={[loanTerm]}
                      onValueChange={(value) => handleSliderChange('loanTerm', value)}
                      className="flex-grow"
                    />
                    <div className="relative w-24">
                      <Calendar className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        name="loanTerm"
                        type="number"
                        className="pl-8"
                        value={loanTerm}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label htmlFor="propertyTax">Property Tax Rate (%)</Label>
                    <span className="text-sm font-medium">{propertyTax.toFixed(2)}%</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <Slider
                      id="propertyTax"
                      min={0}
                      max={5}
                      step={0.1}
                      value={[propertyTax]}
                      onValueChange={(value) => handleSliderChange('propertyTax', value)}
                      className="flex-grow"
                    />
                    <div className="relative w-24">
                      <Percent className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        name="propertyTax"
                        type="number"
                        step="0.1"
                        className="pl-8"
                        value={propertyTax}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="homeInsurance">Annual Insurance</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        id="homeInsurance"
                        name="homeInsurance"
                        type="number"
                        className="pl-8"
                        value={homeInsurance}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="hoa">Monthly HOA Fees</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-gray-500" />
                      <Input
                        id="hoa"
                        name="hoa"
                        type="number"
                        className="pl-8"
                        value={hoa}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="results">
          <div className="grid grid-cols-1 gap-6">
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
              <CardHeader className="pb-2">
                <CardTitle className="text-2xl font-bold">You Can Afford</CardTitle>
                <CardDescription>Based on your inputs and a 43% debt-to-income ratio</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center justify-center py-6">
                  <span className="text-5xl font-bold font-mono text-primary">
                    {formatCurrency(maxHomePrice)}
                  </span>
                  <span className="text-gray-600 mt-2">Maximum Home Price</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-green-600" />
                      <h3 className="font-medium text-gray-900">Monthly Payment</h3>
                    </div>
                    <p className="text-3xl font-bold font-mono mt-2 text-gray-900">
                      {formatCurrency(monthlyPayment)}<span className="text-sm font-normal text-gray-600">/mo</span>
                    </p>
                    <div className="mt-2 text-sm text-gray-600">
                      Includes principal, interest, taxes, and insurance
                    </div>
                  </div>

                  <div className="bg-white p-4 rounded-lg shadow-sm">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-5 w-5 text-blue-600" />
                      <h3 className="font-medium text-gray-900">Debt-to-Income Ratio</h3>
                    </div>
                    <p className="text-3xl font-bold font-mono mt-2 text-gray-900">
                      {debtToIncomeRatio.toFixed(1)}<span className="text-sm font-normal text-gray-600">%</span>
                    </p>
                    <div className="mt-2 text-sm text-gray-600">
                      {debtToIncomeRatio <= 36 ? "Good" : 
                       debtToIncomeRatio <= 43 ? "Acceptable" : "High"} 
                      (lenders prefer below 43%)
                    </div>
                  </div>
                </div>

                <div className="mt-8 bg-white p-4 rounded-lg shadow-sm">
                  <h3 className="font-medium text-gray-900 mb-3">Purchase Breakdown</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Loan Amount:</span>
                      <span className="font-medium">{formatCurrency(maxHomePrice - downPayment)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Down Payment:</span>
                      <span className="font-medium">{formatCurrency(downPayment)} ({((downPayment / maxHomePrice) * 100).toFixed(1)}%)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Monthly Principal & Interest:</span>
                      <span className="font-medium">
                        {formatCurrency(monthlyPayment - ((propertyTax / 100 * maxHomePrice / 12) + (homeInsurance / 12) + hoa))}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Monthly Property Taxes:</span>
                      <span className="font-medium">{formatCurrency(propertyTax / 100 * maxHomePrice / 12)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Monthly Insurance:</span>
                      <span className="font-medium">{formatCurrency(homeInsurance / 12)}</span>
                    </div>
                    {hoa > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Monthly HOA:</span>
                        <span className="font-medium">{formatCurrency(hoa)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" className="gap-2">
                  <Save className="h-4 w-4" />
                  Save Results
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" className="gap-2">
                    <Share2 className="h-4 w-4" />
                    Share
                  </Button>
                  <Button className="gap-2">
                    <Download className="h-4 w-4" />
                    Download Report
                  </Button>
                </div>
              </CardFooter>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}