import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  TooltipProps
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InfoIcon, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

// Default ZIP code for Austin, TX
const DEFAULT_ZIP_CODE = "78701";

// Fallback demo data in case the API is unavailable
const fallbackMarketTrendData = [
  {
    name: "Jan",
    medianPrice: 435000,
    rentalYield: 4.8,
    inventory: 850,
  },
  {
    name: "Feb",
    medianPrice: 440000,
    rentalYield: 4.7,
    inventory: 790,
  },
  {
    name: "Mar",
    medianPrice: 442000,
    rentalYield: 4.7,
    inventory: 720,
  },
  {
    name: "Apr",
    medianPrice: 450000,
    rentalYield: 4.6,
    inventory: 680,
  },
  {
    name: "May",
    medianPrice: 455000,
    rentalYield: 4.6,
    inventory: 650,
  },
  {
    name: "Jun",
    medianPrice: 462000,
    rentalYield: 4.5,
    inventory: 620,
  },
  {
    name: "Jul",
    medianPrice: 470000,
    rentalYield: 4.5,
    inventory: 640,
  },
  {
    name: "Aug",
    medianPrice: 475000,
    rentalYield: 4.6,
    inventory: 660,
  },
  {
    name: "Sep",
    medianPrice: 480000,
    rentalYield: 4.7,
    inventory: 720,
  },
  {
    name: "Oct",
    medianPrice: 478000,
    rentalYield: 4.7,
    inventory: 780,
  },
  {
    name: "Nov",
    medianPrice: 475000,
    rentalYield: 4.8,
    inventory: 820,
  },
  {
    name: "Dec",
    medianPrice: 472000,
    rentalYield: 4.9,
    inventory: 860,
  },
];

// Custom tooltip formatter
const CustomTooltip = ({ active, payload, label }: TooltipProps<number, string>) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-200 shadow-md rounded-md">
        <p className="font-medium text-sm text-gray-700">{label}</p>
        {payload.map((entry, index) => (
          <p key={`item-${index}`} style={{ color: entry.color }} className="text-sm">
            {entry.name}: 
            {entry.name === "Median Price" ? ` $${entry.value?.toLocaleString()}` : 
             entry.name === "Rental Yield" ? ` ${entry.value}%` : 
             entry.name === "Inventory" ? ` ${entry.value?.toLocaleString()} units` : 
             ` ${entry.value}`}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

type TimeFrame = "1M" | "3M" | "6M" | "1Y" | "All";
type DataType = "medianPrice" | "rentalYield" | "inventory";

export default function MarketTrendsChart() {
  const [timeFrame, setTimeFrame] = useState<TimeFrame>("1Y");
  const [activeData, setActiveData] = useState<DataType[]>(["medianPrice", "rentalYield"]);
  const [zipCode, setZipCode] = useState<string>(DEFAULT_ZIP_CODE);
  const [marketTrendData, setMarketTrendData] = useState(fallbackMarketTrendData);

  // Fetch market trends data from API
  const { isLoading, error, data } = useQuery({
    queryKey: ['/api/market-trends', zipCode],
    queryFn: async () => {
      const response = await axios.get(`/api/market-trends/${zipCode}`);
      return response.data;
    }
  });

  // Update market trend data when API response is received
  useEffect(() => {
    if (data && !isLoading && !error) {
      setMarketTrendData(data);
    }
    
    if (error) {
      console.error("Error loading market trends data:", error);
      // We're already using fallback data as the initial state
    }
  }, [data, isLoading, error]);

  // Filter data based on time frame
  const getFilteredData = () => {
    switch (timeFrame) {
      case "1M":
        return marketTrendData.slice(-1);
      case "3M":
        return marketTrendData.slice(-3);
      case "6M":
        return marketTrendData.slice(-6);
      case "1Y":
        return marketTrendData;
      default:
        return marketTrendData;
    }
  };

  const filteredData = getFilteredData();

  // Toggle data visibility
  const toggleDataVisibility = (dataType: DataType) => {
    if (activeData.includes(dataType)) {
      setActiveData(activeData.filter(type => type !== dataType));
    } else {
      setActiveData([...activeData, dataType]);
    }
  };

  return (
    <Card className="border-none shadow-sm">
      <CardHeader className="pb-2 pt-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <CardTitle className="text-lg font-semibold text-gray-900">Market Trends</CardTitle>
            <Button variant="ghost" size="icon" className="h-8 w-8 ml-1" aria-label="More info">
              <InfoIcon className="h-4 w-4 text-gray-500" />
            </Button>
          </div>
          <div className="flex space-x-1">
            {(["1M", "3M", "6M", "1Y", "All"] as TimeFrame[]).map((time) => (
              <Button
                key={time}
                variant={timeFrame === time ? "secondary" : "ghost"}
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => setTimeFrame(time)}
              >
                {time}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-end space-x-3 mb-3">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="medianPrice"
              checked={activeData.includes("medianPrice")}
              onChange={() => toggleDataVisibility("medianPrice")}
              className="h-3 w-3 text-primary rounded"
            />
            <label htmlFor="medianPrice" className="ml-1 text-xs text-gray-600">
              Median Price
            </label>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="rentalYield"
              checked={activeData.includes("rentalYield")}
              onChange={() => toggleDataVisibility("rentalYield")}
              className="h-3 w-3 text-green-500 rounded"
            />
            <label htmlFor="rentalYield" className="ml-1 text-xs text-gray-600">
              Rental Yield
            </label>
          </div>
          <div className="flex items-center">
            <input
              type="checkbox"
              id="inventory"
              checked={activeData.includes("inventory")}
              onChange={() => toggleDataVisibility("inventory")}
              className="h-3 w-3 text-blue-500 rounded"
            />
            <label htmlFor="inventory" className="ml-1 text-xs text-gray-600">
              Inventory
            </label>
          </div>
        </div>
        <div className="h-[300px]">
          {isLoading ? (
            <div className="h-full w-full flex items-center justify-center">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
            </div>
          ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={filteredData}
              margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#888888" fontSize={12} />
              
              {activeData.includes("medianPrice") && (
                <YAxis 
                  yAxisId="price" 
                  orientation="left" 
                  stroke="#888888" 
                  fontSize={12}
                  tickFormatter={(value) => `$${value/1000}k`}
                />
              )}
              
              {activeData.includes("rentalYield") && (
                <YAxis 
                  yAxisId="yield" 
                  orientation="right" 
                  stroke="#888888" 
                  fontSize={12}
                  tickFormatter={(value) => `${value}%`}
                />
              )}
              
              {activeData.includes("inventory") && (
                <YAxis 
                  yAxisId="inventory" 
                  orientation={activeData.includes("rentalYield") ? "left" : "right"}
                  stroke="#888888" 
                  fontSize={12}
                  domain={[0, 'dataMax + 100']}
                />
              )}
              
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              
              {activeData.includes("medianPrice") && (
                <Line
                  type="monotone"
                  dataKey="medianPrice"
                  stroke="#7C3AED"
                  activeDot={{ r: 6 }}
                  yAxisId="price"
                  name="Median Price"
                  strokeWidth={2}
                />
              )}
              
              {activeData.includes("rentalYield") && (
                <Line
                  type="monotone"
                  dataKey="rentalYield"
                  stroke="#10B981"
                  yAxisId="yield"
                  name="Rental Yield"
                  strokeWidth={2}
                />
              )}
              
              {activeData.includes("inventory") && (
                <Line
                  type="monotone"
                  dataKey="inventory"
                  stroke="#3B82F6"
                  yAxisId="inventory"
                  name="Inventory"
                  strokeWidth={2}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
          )}
        </div>
        <div className="mt-2 text-xs text-gray-500 text-center">
          {zipCode} market data (Source: Realty Mole)
        </div>
      </CardContent>
    </Card>
  );
}