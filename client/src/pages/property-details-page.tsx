import React, { useState, useEffect } from "react";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Building, BarChart3, FileText, ExternalLink, MapPin, Search, Loader2 } from "lucide-react";
import { PropertyMap } from "@/components/map/property-map";
import { PropertySearchMap } from "@/components/map/property-search-map";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import DashboardLayout from "@/components/layouts/dashboard-layout";

// Sample property data (same as in portfolio-page-new.tsx)
const sampleProperties = [
  {
    id: 1,
    name: "Maple Street Apartments",
    address: "25 Centre St, London, ON",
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
    address: "101 Richmond St, London, ON",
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
    address: "45 Oxford St, London, ON",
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

// Format currency
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};

export default function PropertyDetailsPage() {
  // Get the property ID from the URL
  const [, params] = useRoute<{ id: string }>("/property/:id");
  const propertyId = params?.id ? parseInt(params.id) : null;
  
  // State for map tabs and authentication
  const [activeMapTab, setActiveMapTab] = useState<string>("property-map");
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
  
  // Find the property
  const property = sampleProperties.find(prop => prop.id === propertyId);
  
  if (!property) {
    return (
      <DashboardLayout>
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center mb-6">
            <Link href="/portfolio">
              <Button variant="ghost" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Portfolio
              </Button>
            </Link>
          </div>
          
          <Card className="text-center p-8">
            <CardTitle className="mb-4">Property Not Found</CardTitle>
            <p className="mb-4">The property you're looking for doesn't exist or has been removed.</p>
            <Link href="/portfolio">
              <Button>Return to Portfolio</Button>
            </Link>
          </Card>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center mb-6">
          <Link href="/portfolio">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Portfolio
            </Button>
          </Link>
        </div>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold font-poppins text-darkText">{property.name}</h1>
            <p className="text-gray-600">{property.address}</p>
          </div>
          <div className="mt-4 md:mt-0 flex gap-2">
            <Link href={`/analysis/${property.id}`}>
              <Button variant="outline" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Edit Analysis
              </Button>
            </Link>
            <Link href={`/reports/${property.id}`}>
              <Button className="gap-2">
                <FileText className="h-4 w-4" />
                Generate Report
              </Button>
            </Link>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="md:col-span-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle>Property Location</CardTitle>
                <CardDescription>View and search for properties</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Tabs value={activeMapTab} onValueChange={setActiveMapTab} className="w-full">
                  <TabsList className="grid grid-cols-2 m-4">
                    <TabsTrigger value="property-map" className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>Property Map</span>
                    </TabsTrigger>
                    <TabsTrigger value="search-map" className="flex items-center gap-2">
                      <Search className="h-4 w-4" />
                      <span>Search Map</span>
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="property-map" className="mt-0">
                    <PropertyMap address={property.address} />
                  </TabsContent>
                  
                  <TabsContent value="search-map" className="mt-0">
                    <PropertySearchMap initialAddress={property.address} />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
          
          <Card>
            <CardHeader>
              <CardTitle>Property Overview</CardTitle>
              <CardDescription>Key details about {property.name}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Property Type</p>
                  <p className="font-medium capitalize">{property.type}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Number of Units</p>
                  <p className="font-medium">{property.units}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Purchase Price</p>
                  <p className="font-mono font-medium">{formatCurrency(property.purchasePrice)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Price Per Unit</p>
                  <p className="font-mono font-medium">{formatCurrency(property.purchasePrice / property.units)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Last Updated</p>
                  <p className="font-medium">{property.lastUpdated}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Map</p>
                  <a 
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary flex items-center hover:underline"
                  >
                    View in Google Maps
                    <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="p-4">
            <CardTitle className="text-sm text-gray-600">Monthly Income</CardTitle>
            <div className="text-2xl font-mono font-semibold">{formatCurrency(property.monthlyIncome)}</div>
            <div className="text-sm text-gray-500 mt-1">{formatCurrency(property.monthlyIncome * 12)} annually</div>
          </Card>
          
          <Card className="p-4">
            <CardTitle className="text-sm text-gray-600">Monthly Expenses</CardTitle>
            <div className="text-2xl font-mono font-semibold">{formatCurrency(property.monthlyExpenses)}</div>
            <div className="text-sm text-gray-500 mt-1">{formatCurrency(property.monthlyExpenses * 12)} annually</div>
          </Card>
          
          <Card className="p-4">
            <CardTitle className="text-sm text-gray-600">Net Operating Income</CardTitle>
            <div className="text-2xl font-mono font-semibold">{formatCurrency(property.noi)}</div>
            <div className="text-sm text-gray-500 mt-1">{formatCurrency(property.noi / 12)} monthly</div>
          </Card>
          
          <Card className="p-4">
            <CardTitle className="text-sm text-gray-600">Monthly Cash Flow</CardTitle>
            <div className={`text-2xl font-mono font-semibold ${property.cashFlow >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(property.cashFlow)}
            </div>
            <div className="text-sm text-gray-500 mt-1">{formatCurrency(property.cashFlow * 12)} annually</div>
          </Card>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <CardTitle>Cap Rate</CardTitle>
                <CardDescription>Return on total investment</CardDescription>
              </div>
              <div className={`text-3xl font-mono font-bold ${property.capRate >= 7 ? 'text-green-600' : property.capRate >= 5 ? 'text-yellow-600' : 'text-red-600'}`}>
                {property.capRate.toFixed(2)}%
              </div>
            </div>
            <p className="text-sm text-gray-600">
              The capitalization rate is the ratio between the net operating income and the property value.
              A higher cap rate indicates a better return on investment.
            </p>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <CardTitle>Cash on Cash Return</CardTitle>
                <CardDescription>Return on cash invested</CardDescription>
              </div>
              <div className={`text-3xl font-mono font-bold ${property.cashOnCash >= 12 ? 'text-green-600' : property.cashOnCash >= 8 ? 'text-yellow-600' : 'text-red-600'}`}>
                {property.cashOnCash.toFixed(2)}%
              </div>
            </div>
            <p className="text-sm text-gray-600">
              The cash on cash return measures the annual return on the cash actually invested in the property, 
              taking into account leverage from financing.
            </p>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}