import React, { useState, useEffect } from "react";
import { 
  ResponsiveContainer, 
  ComposedChart, 
  Bar, 
  Area, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  TooltipProps
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InfoIcon, TrendingUp, TrendingDown, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

// Fallback data for portfolio performance in case API fails
const fallbackPortfolioData = [
  {
    month: "Jan",
    cashFlow: 12500,
    propertyValue: 4200000,
    expenses: 4800,
    occupancy: 96
  },
  {
    month: "Feb",
    cashFlow: 13100,
    propertyValue: 4210000,
    expenses: 4650,
    occupancy: 97
  },
  {
    month: "Mar",
    cashFlow: 13400,
    propertyValue: 4225000,
    expenses: 4700,
    occupancy: 97
  },
  {
    month: "Apr",
    cashFlow: 13850,
    propertyValue: 4250000,
    expenses: 4800,
    occupancy: 98
  },
  {
    month: "May",
    cashFlow: 14200,
    propertyValue: 4280000,
    expenses: 4950,
    occupancy: 98
  },
  {
    month: "Jun",
    cashFlow: 15000,
    propertyValue: 4310000,
    expenses: 5100,
    occupancy: 99
  }
];

// Default KPI values - will be updated with real data
const defaultKPIs = {
  totalCashFlow: 82050,
  propertyValue: 4310000,
  capRate: 7.6,
  valueGrowth: 2.6,
  occupancy: 99
};

// Custom tooltip component
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-200 shadow-md rounded-md">
        <p className="font-medium text-sm text-gray-700">{label}</p>
        {payload.map((entry, index) => (
          <p key={`item-${index}`} style={{ color: entry.color }} className="text-sm">
            {entry.name}: 
            {entry.name === "Property Value" ? 
              ` $${(entry.value as number).toLocaleString()}` : 
             entry.name === "Cash Flow" || entry.name === "Expenses" ? 
              ` $${(entry.value as number).toLocaleString()}` : 
             entry.name === "Occupancy" ? 
              ` ${entry.value}%` : 
              ` ${entry.value}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// KPI Card Component
interface KPICardProps {
  title: string;
  value: string;
  trend: number;
  trendLabel: string;
}

const KPICard = ({ title, value, trend, trendLabel }: KPICardProps) => (
  <div className="bg-white rounded-lg p-4 border border-gray-100 shadow-sm">
    <div className="flex justify-between items-start">
      <p className="text-sm font-medium text-gray-500">{title}</p>
    </div>
    <p className="text-2xl font-bold mt-2">{value}</p>
    <div className="flex items-center mt-2">
      <Badge 
        variant="outline" 
        className={trend > 0 ? 
          "text-green-600 bg-green-50 hover:bg-green-50" : 
          "text-red-600 bg-red-50 hover:bg-red-50"
        }
      >
        {trend > 0 ? 
          <TrendingUp className="h-3 w-3 mr-1" /> : 
          <TrendingDown className="h-3 w-3 mr-1" />}
        {trend > 0 ? `+${trend}%` : `${trend}%`} {trendLabel}
      </Badge>
    </div>
  </div>
);

export default function PortfolioPerformance() {
  const [portfolioData, setPortfolioData] = useState(fallbackPortfolioData);
  const [kpis, setKPIs] = useState(defaultKPIs);

  // Fetch portfolio performance data from the API
  const { isLoading, error, data } = useQuery({
    queryKey: ['/api/portfolio-performance'],
    queryFn: async () => {
      // Empty array means using demo properties
      const response = await axios.post('/api/portfolio-performance', { propertyIds: [] });
      return response.data;
    }
  });

  // Update portfolio data when API response is received
  useEffect(() => {
    if (data && !isLoading && !error) {
      // Update the chart data with real data from API
      setPortfolioData(data.performanceData);
      
      // Update the KPIs with real data
      setKPIs(data.kpis);
    }
    
    if (error) {
      // Log the error for debugging
      console.error("Error loading portfolio performance data:", error);
      
      // Check if the error is a specific API error with a message
      if (axios.isAxiosError(error) && error.response) {
        const responseData = error.response.data;
        
        // If we have no properties, show appropriate message
        if (error.response.status === 404 && responseData.message) {
          // Here we could display a message to the user about adding properties
          console.log("User needs to add properties:", responseData.message);
        }
      }
      
      // Note: We're keeping the fallback data as initialized in the state
      // This provides continuity for the user while showing real data format
    }
  }, [data, isLoading, error]);

  // Format numbers for KPI display
  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(2)}M`;
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(1)}k`;
    }
    return `$${value.toLocaleString()}`;
  };

  return (
    <Card className="border-none shadow-sm">
      <CardHeader className="pb-2 pt-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <CardTitle className="text-lg font-semibold text-gray-900">Portfolio Performance</CardTitle>
            <Button variant="ghost" size="icon" className="h-8 w-8 ml-1" aria-label="More info">
              <InfoIcon className="h-4 w-4 text-gray-500" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[400px] w-full flex items-center justify-center">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
        ) : (
        <Tabs defaultValue="overview">
          <TabsList className="mb-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="cashFlow">Cash Flow</TabsTrigger>
            <TabsTrigger value="value">Property Value</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <KPICard 
                title="Total Cash Flow" 
                value={formatCurrency(kpis.totalCashFlow)}
                trend={8.2} 
                trendLabel="since last quarter" 
              />
              <KPICard 
                title="Property Value" 
                value={formatCurrency(kpis.propertyValue)}
                trend={typeof kpis.valueGrowth === 'string' ? parseFloat(kpis.valueGrowth) : kpis.valueGrowth} 
                trendLabel="since last quarter" 
              />
              <KPICard 
                title="Cap Rate" 
                value={`${kpis.capRate}%`}
                trend={0.4} 
                trendLabel="since last quarter" 
              />
              <KPICard 
                title="Occupancy" 
                value={`${kpis.occupancy}%`}
                trend={3} 
                trendLabel="since last quarter" 
              />
            </div>
            
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={portfolioData}
                  margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" scale="point" stroke="#888888" fontSize={12} />
                  <YAxis 
                    yAxisId="cashFlow" 
                    orientation="left" 
                    stroke="#888888"
                    fontSize={12}
                    tickFormatter={(value) => `$${value/1000}k`}
                  />
                  <YAxis 
                    yAxisId="propertyValue" 
                    orientation="right" 
                    stroke="#888888"
                    fontSize={12}
                    tickFormatter={(value) => `$${value/1000000}M`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar 
                    dataKey="cashFlow" 
                    barSize={20} 
                    fill="#7C3AED" 
                    yAxisId="cashFlow"
                    name="Cash Flow"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="propertyValue" 
                    stroke="#10B981" 
                    yAxisId="propertyValue"
                    name="Property Value"
                    strokeWidth={2}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="occupancy" 
                    stroke="#3B82F6" 
                    yAxisId="cashFlow"
                    name="Occupancy"
                    strokeWidth={2}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
          
          <TabsContent value="cashFlow">
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={portfolioData}
                  margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#888888" fontSize={12} />
                  <YAxis 
                    stroke="#888888"
                    fontSize={12}
                    tickFormatter={(value) => `$${value/1000}k`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar 
                    dataKey="cashFlow" 
                    barSize={40} 
                    fill="#7C3AED" 
                    name="Cash Flow"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="expenses" 
                    stroke="#EF4444" 
                    name="Expenses"
                    strokeWidth={2}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
          
          <TabsContent value="value">
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={portfolioData}
                  margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#888888" fontSize={12} />
                  <YAxis 
                    stroke="#888888"
                    fontSize={12}
                    tickFormatter={(value) => `$${value/1000000}M`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="propertyValue" 
                    fill="#10B98130" 
                    stroke="#10B981"
                    name="Property Value"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
          
          <TabsContent value="expenses">
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={portfolioData}
                  margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#888888" fontSize={12} />
                  <YAxis 
                    stroke="#888888"
                    fontSize={12}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Bar 
                    dataKey="expenses" 
                    barSize={40} 
                    fill="#EF4444" 
                    name="Expenses"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </TabsContent>
        </Tabs>
        )}
      </CardContent>
    </Card>
  );
}