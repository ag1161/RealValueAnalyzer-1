import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  ArrowLeft, 
  Building2, 
  PieChart, 
  TrendingUp, 
  DollarSign, 
  Percent, 
  PlusCircle,
  Edit,
  FileText,
  MoreHorizontal,
  Search,
  Trash
} from "lucide-react";

// Sample property data
const sampleProperties = [
  {
    id: 1,
    name: "Maple Street Apartments",
    address: "25 Centre St, London",
    type: "multi-family",
    units: 4,
    purchasePrice: 500000,
    monthlyIncome: 6000,
    monthlyExpenses: 2850,
    noi: 37800,
    capRate: 7.56,
    cashFlow: 1000,
    cashOnCash: 12.0,
    lastUpdated: "2025-04-01"
  },
  {
    id: 2,
    name: "Downtown Commercial",
    address: "101 Richmond St, London",
    type: "commercial",
    units: 2,
    purchasePrice: 750000,
    monthlyIncome: 8500,
    monthlyExpenses: 3200,
    noi: 63600,
    capRate: 8.48,
    cashFlow: 2800,
    cashOnCash: 16.8,
    lastUpdated: "2025-04-10"
  },
  {
    id: 3,
    name: "Oxford Street Duplex",
    address: "45 Oxford St, London",
    type: "multi-family",
    units: 2,
    purchasePrice: 425000,
    monthlyIncome: 3600,
    monthlyExpenses: 1900,
    noi: 20400,
    capRate: 4.8,
    cashFlow: 500,
    cashOnCash: 6.0,
    lastUpdated: "2025-03-15"
  }
];

// Calculate portfolio metrics
const portfolioMetrics = {
  totalValue: sampleProperties.reduce((sum, property) => sum + property.purchasePrice, 0),
  propertyCount: sampleProperties.length,
  avgCapRate: sampleProperties.reduce((sum, property) => sum + property.capRate, 0) / sampleProperties.length,
  totalMonthlyIncome: sampleProperties.reduce((sum, property) => sum + property.monthlyIncome, 0),
  totalMonthlyExpenses: sampleProperties.reduce((sum, property) => sum + property.monthlyExpenses, 0),
  totalMonthlyCashFlow: sampleProperties.reduce((sum, property) => sum + property.cashFlow, 0),
  totalAnnualCashFlow: sampleProperties.reduce((sum, property) => sum + (property.cashFlow * 12), 0),
  totalUnits: sampleProperties.reduce((sum, property) => sum + property.units, 0),
  avgCashOnCash: sampleProperties.reduce((sum, property) => sum + property.cashOnCash, 0) / sampleProperties.length,
  avgPricePerUnit: sampleProperties.reduce((sum, property) => sum + property.purchasePrice, 0) / 
                   sampleProperties.reduce((sum, property) => sum + property.units, 0)
};

// Format currency
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

// Portfolio page that uses DashboardLayout
export default function PortfolioPageNew() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  // Fetch the user information
  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch('/api/user', {
          credentials: 'include'
        });
        
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchUser();
  }, []);

  // Show loading state while authenticating
  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }
  
  // Filter properties based on search query
  const filteredProperties = sampleProperties.filter(property => {
    const query = searchQuery.toLowerCase();
    return (
      property.name.toLowerCase().includes(query) ||
      property.address.toLowerCase().includes(query) ||
      property.type.toLowerCase().includes(query)
    );
  });
  
  // Show filtered metrics
  const filteredMetrics = {
    totalValue: filteredProperties.reduce((sum, property) => sum + property.purchasePrice, 0),
    propertyCount: filteredProperties.length,
    avgCapRate: filteredProperties.length > 0 
      ? filteredProperties.reduce((sum, property) => sum + property.capRate, 0) / filteredProperties.length 
      : 0,
    totalMonthlyIncome: filteredProperties.reduce((sum, property) => sum + property.monthlyIncome, 0),
    totalMonthlyExpenses: filteredProperties.reduce((sum, property) => sum + property.monthlyExpenses, 0),
    totalMonthlyCashFlow: filteredProperties.reduce((sum, property) => sum + property.cashFlow, 0),
    totalAnnualCashFlow: filteredProperties.reduce((sum, property) => sum + (property.cashFlow * 12), 0),
    totalUnits: filteredProperties.reduce((sum, property) => sum + property.units, 0),
    avgCashOnCash: filteredProperties.length > 0
      ? filteredProperties.reduce((sum, property) => sum + property.cashOnCash, 0) / filteredProperties.length
      : 0,
    avgPricePerUnit: filteredProperties.reduce((sum, property) => sum + property.units, 0) > 0
      ? filteredProperties.reduce((sum, property) => sum + property.purchasePrice, 0) / 
        filteredProperties.reduce((sum, property) => sum + property.units, 0)
      : 0
  };
  
  return (
    <DashboardLayout>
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
            <h1 className="text-2xl font-bold font-poppins text-darkText">Portfolio Overview</h1>
            <p className="text-gray-600">Track and analyze all your real estate investments</p>
          </div>
          <div className="mt-4 sm:mt-0">
            <Link href="/analysis">
              <Button className="gap-2">
                <PlusCircle className="h-4 w-4" />
                Add Property
              </Button>
            </Link>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-4">
            <CardTitle className="text-sm text-gray-600">Total Portfolio Value</CardTitle>
            <div className="text-3xl font-mono font-semibold">{formatCurrency(portfolioMetrics.totalValue)}</div>
            <div className="text-sm text-gray-500 mt-1">{portfolioMetrics.propertyCount} properties</div>
          </Card>
          
          <Card className="p-4">
            <CardTitle className="text-sm text-gray-600">Average Cap Rate</CardTitle>
            <div className="text-3xl font-mono font-semibold">{portfolioMetrics.avgCapRate.toFixed(2)}%</div>
            <div className="text-sm text-gray-500 mt-1">Target: 7.0%</div>
          </Card>
          
          <Card className="p-4">
            <CardTitle className="text-sm text-gray-600">Monthly Cash Flow</CardTitle>
            <div className="text-3xl font-mono font-semibold">{formatCurrency(portfolioMetrics.totalMonthlyCashFlow)}</div>
            <div className="text-sm text-gray-500 mt-1">{formatCurrency(portfolioMetrics.totalAnnualCashFlow)} annually</div>
          </Card>
        </div>
        
        <Card className="mb-8 overflow-hidden">
          <CardHeader>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <CardTitle>Your Property Portfolio</CardTitle>
                <CardDescription>Manage and compare all your investment properties</CardDescription>
              </div>
              <div className="relative w-full md:max-w-sm">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="text"
                  placeholder="Search by name or address..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableCaption>
                {filteredProperties.length === 0 
                  ? 'No properties found matching your search' 
                  : `Showing ${filteredProperties.length} of ${sampleProperties.length} properties`}
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Property Name</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Units</TableHead>
                  <TableHead>Purchase Price</TableHead>
                  <TableHead>Monthly Income</TableHead>
                  <TableHead>Monthly Expenses</TableHead>
                  <TableHead>NOI</TableHead>
                  <TableHead>Cap Rate</TableHead>
                  <TableHead>Cash Flow</TableHead>
                  <TableHead>COC Return</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProperties.map((property) => (
                  <TableRow key={property.id}>
                    <TableCell className="font-medium">
                      <Link href={`/property/${property.id}`} className="text-primary hover:underline">
                        {property.name}
                      </Link>
                    </TableCell>
                    <TableCell>{property.address}</TableCell>
                    <TableCell>
                      <span className="capitalize">{property.type}</span>
                    </TableCell>
                    <TableCell>{property.units}</TableCell>
                    <TableCell className="font-mono">{formatCurrency(property.purchasePrice)}</TableCell>
                    <TableCell className="font-mono">{formatCurrency(property.monthlyIncome)}</TableCell>
                    <TableCell className="font-mono">{formatCurrency(property.monthlyExpenses)}</TableCell>
                    <TableCell className="font-mono">{formatCurrency(property.noi)}</TableCell>
                    <TableCell className="font-mono">{property.capRate.toFixed(2)}%</TableCell>
                    <TableCell className="font-mono">
                      <span className={property.cashFlow >= 0 ? "text-green-600" : "text-red-600"}>
                        {formatCurrency(property.cashFlow)}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono">
                      <span className={property.cashOnCash >= 8 ? "text-green-600" : property.cashOnCash >= 5 ? "text-yellow-600" : "text-red-600"}>
                        {property.cashOnCash.toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/analysis/${property.id}`}>
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon" asChild>
                          <Link href={`/reports/${property.id}`}>
                            <FileText className="h-4 w-4" />
                            <span className="sr-only">Report</span>
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Portfolio Metrics</CardTitle>
              <CardDescription>Key investment indicators across your portfolio</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-2 border-b">
                  <div className="flex items-center">
                    <Building2 className="h-5 w-5 text-primary mr-2" />
                    <span>Total Properties</span>
                  </div>
                  <span className="font-mono">{portfolioMetrics.propertyCount}</span>
                </div>
                <div className="flex justify-between items-center p-2 border-b">
                  <div className="flex items-center">
                    <Building2 className="h-5 w-5 text-primary mr-2" />
                    <span>Total Units</span>
                  </div>
                  <span className="font-mono">{portfolioMetrics.totalUnits}</span>
                </div>
                <div className="flex justify-between items-center p-2 border-b">
                  <div className="flex items-center">
                    <TrendingUp className="h-5 w-5 text-primary mr-2" />
                    <span>Average Cap Rate</span>
                  </div>
                  <span className="font-mono">{portfolioMetrics.avgCapRate.toFixed(2)}%</span>
                </div>
                <div className="flex justify-between items-center p-2 border-b">
                  <div className="flex items-center">
                    <Percent className="h-5 w-5 text-primary mr-2" />
                    <span>Average Cash on Cash</span>
                  </div>
                  <span className="font-mono">{portfolioMetrics.avgCashOnCash.toFixed(2)}%</span>
                </div>
                <div className="flex justify-between items-center p-2 border-b">
                  <div className="flex items-center">
                    <DollarSign className="h-5 w-5 text-primary mr-2" />
                    <span>Average Price Per Unit</span>
                  </div>
                  <span className="font-mono">{formatCurrency(portfolioMetrics.avgPricePerUnit)}</span>
                </div>
                <div className="flex justify-between items-center p-2">
                  <div className="flex items-center">
                    <DollarSign className="h-5 w-5 text-primary mr-2" />
                    <span>Total Monthly Cash Flow</span>
                  </div>
                  <span className="font-mono">{formatCurrency(portfolioMetrics.totalMonthlyCashFlow)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Property Type Allocation</CardTitle>
              <CardDescription>Breakdown of your investment properties by type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[250px] flex items-center justify-center">
                <div className="grid grid-cols-2 gap-6 w-full">
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <div className="w-4 h-4 rounded-full bg-blue-500 mr-2"></div>
                      <span>Multi-Family</span>
                      <span className="ml-auto font-mono">67%</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 rounded-full bg-green-500 mr-2"></div>
                      <span>Commercial</span>
                      <span className="ml-auto font-mono">33%</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 rounded-full bg-purple-500 mr-2"></div>
                      <span>Single Family</span>
                      <span className="ml-auto font-mono">0%</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 rounded-full bg-yellow-500 mr-2"></div>
                      <span>Mixed Use</span>
                      <span className="ml-auto font-mono">0%</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-center">
                    <div className="relative h-32 w-32">
                      <div className="absolute inset-0 rounded-full border-8 border-blue-500"></div>
                      <div className="absolute top-0 right-0 bottom-0 left-0 rounded-full border-8 border-transparent border-t-green-500 border-r-green-500" style={{ transform: 'rotate(-120deg)' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}