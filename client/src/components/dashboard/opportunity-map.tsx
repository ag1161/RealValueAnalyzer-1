import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { InfoIcon, MapPinIcon, TrendingUp, ArrowRightCircle, FilterIcon, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

const heatMapColors = {
  hottest: "#EF4444", // red-500
  hot: "#F87171", // red-400
  warm: "#FCD34D", // amber-300
  neutral: "#A7F3D0", // green-200
  cool: "#34D399", // green-400
  coolest: "#059669", // green-600
};

// Fallback market data in case API fails
const fallbackMarketMetrics = [
  {
    id: 1,
    city: "Austin",
    state: "TX",
    score: 92,
    capRate: 5.7,
    priceToRent: 18.5,
    yoyAppreciation: 8.2,
    inventory: "Low",
    status: "hot",
    lat: 30.2672,
    lng: -97.7431
  },
  {
    id: 2,
    city: "Atlanta",
    state: "GA",
    score: 88,
    capRate: 6.2,
    priceToRent: 15.8,
    yoyAppreciation: 7.6,
    inventory: "Moderate",
    status: "hot",
    lat: 33.7488,
    lng: -84.3877
  },
  {
    id: 3,
    city: "Charlotte",
    state: "NC",
    score: 84,
    capRate: 5.9,
    priceToRent: 16.2,
    yoyAppreciation: 6.8,
    inventory: "Low",
    status: "warm",
    lat: 35.2271,
    lng: -80.8431
  },
  {
    id: 4,
    city: "Nashville",
    state: "TN",
    score: 86,
    capRate: 5.8,
    priceToRent: 17.1,
    yoyAppreciation: 7.4,
    inventory: "Low",
    status: "hot",
    lat: 36.1627,
    lng: -86.7816
  },
  {
    id: 5,
    city: "Jacksonville",
    state: "FL",
    score: 81,
    capRate: 6.1,
    priceToRent: 15.9,
    yoyAppreciation: 6.2,
    inventory: "Moderate",
    status: "warm",
    lat: 30.3322,
    lng: -81.6557
  },
  {
    id: 6,
    city: "Dallas",
    state: "TX",
    score: 85,
    capRate: 5.6,
    priceToRent: 16.8,
    yoyAppreciation: 7.0,
    inventory: "Moderate",
    status: "warm",
    lat: 32.7767,
    lng: -96.7970
  },
];

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
  let bgColor = '';
  let textColor = '';
  let label = '';

  switch (status) {
    case 'hottest':
      bgColor = 'bg-red-100';
      textColor = 'text-red-700';
      label = 'Very Hot';
      break;
    case 'hot':
      bgColor = 'bg-red-50';
      textColor = 'text-red-600';
      label = 'Hot';
      break;
    case 'warm':
      bgColor = 'bg-amber-50';
      textColor = 'text-amber-600';
      label = 'Warm';
      break;
    case 'neutral':
      bgColor = 'bg-blue-50';
      textColor = 'text-blue-600';
      label = 'Neutral';
      break;
    case 'cool':
      bgColor = 'bg-green-50';
      textColor = 'text-green-600';
      label = 'Cool';
      break;
    case 'coolest':
      bgColor = 'bg-green-100';
      textColor = 'text-green-700';
      label = 'Very Cool';
      break;
    default:
      bgColor = 'bg-gray-100';
      textColor = 'text-gray-700';
      label = 'Unknown';
  }

  return (
    <Badge variant="outline" className={`${bgColor} ${textColor} border-0`}>
      {label}
    </Badge>
  );
};

export default function OpportunityMap() {
  const [currentMetric, setCurrentMetric] = useState('score');
  const [selectedMarket, setSelectedMarket] = useState<number | null>(null);
  const [marketMetrics, setMarketMetrics] = useState(fallbackMarketMetrics);

  // Fetch opportunity markets from API
  const { isLoading, error, data } = useQuery({
    queryKey: ['/api/opportunity-markets'],
    queryFn: async () => {
      const response = await axios.get('/api/opportunity-markets');
      return response.data;
    }
  });

  // Update market data when API response is received
  useEffect(() => {
    if (data && !isLoading && !error) {
      setMarketMetrics(data);
    }
    
    if (error) {
      console.error("Error loading opportunity markets data:", error);
      // We're already using fallback data as the initial state
    }
  }, [data, isLoading, error]);

  const getMetricDisplay = (metric: string, value: number | string) => {
    switch (metric) {
      case 'capRate':
        return `${value}%`;
      case 'priceToRent':
        return value;
      case 'yoyAppreciation':
        return `${value}%`;
      case 'inventory':
        return value;
      default:
        return value;
    }
  };

  const getMetricTitle = (metric: string) => {
    switch (metric) {
      case 'score':
        return 'REI Score';
      case 'capRate':
        return 'Cap Rate';
      case 'priceToRent':
        return 'Price to Rent Ratio';
      case 'yoyAppreciation':
        return 'YOY Appreciation';
      case 'inventory':
        return 'Inventory Level';
      default:
        return 'Score';
    }
  };

  const handleMarketClick = (id: number) => {
    setSelectedMarket(id === selectedMarket ? null : id);
  };

  return (
    <Card className="border-none shadow-sm">
      <CardHeader className="pb-2 pt-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center">
            <CardTitle className="text-lg font-semibold text-gray-900">Investment Opportunities</CardTitle>
            <Button variant="ghost" size="icon" className="h-8 w-8 ml-1" aria-label="More info">
              <InfoIcon className="h-4 w-4 text-gray-500" />
            </Button>
          </div>
          <Button variant="outline" size="sm" className="h-8 text-xs flex items-center gap-1">
            <FilterIcon className="h-3 w-3" />
            Filter
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-[400px] w-full flex items-center justify-center">
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          </div>
        ) : (
        <Tabs defaultValue="map" className="space-y-4">
          <TabsList>
            <TabsTrigger value="map">Map View</TabsTrigger>
            <TabsTrigger value="list">List View</TabsTrigger>
          </TabsList>
          
          <div className="flex gap-2 flex-wrap">
            <Button 
              variant={currentMetric === 'score' ? 'secondary' : 'outline'} 
              size="sm" 
              className="h-7 text-xs"
              onClick={() => setCurrentMetric('score')}
            >
              REI Score
            </Button>
            <Button 
              variant={currentMetric === 'capRate' ? 'secondary' : 'outline'} 
              size="sm" 
              className="h-7 text-xs"
              onClick={() => setCurrentMetric('capRate')}
            >
              Cap Rate
            </Button>
            <Button 
              variant={currentMetric === 'priceToRent' ? 'secondary' : 'outline'} 
              size="sm" 
              className="h-7 text-xs"
              onClick={() => setCurrentMetric('priceToRent')}
            >
              Price/Rent
            </Button>
            <Button 
              variant={currentMetric === 'yoyAppreciation' ? 'secondary' : 'outline'} 
              size="sm" 
              className="h-7 text-xs"
              onClick={() => setCurrentMetric('yoyAppreciation')}
            >
              Appreciation
            </Button>
          </div>
          
          <TabsContent value="map" className="m-0">
            <div className="bg-gray-100 rounded-md h-[300px] relative overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center">
                <p className="text-gray-500 text-sm">
                  Interactive heat map will be rendered here using Mapbox or Google Maps API
                </p>
              </div>
              
              {/* Simulated map pins */}
              {marketMetrics.map((market) => (
                <div
                  key={market.id}
                  className={`absolute w-8 h-8 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 ${selectedMarket === market.id ? 'z-20 scale-125' : 'z-10'}`}
                  style={{
                    top: `${(1 - (market.lat - 30) / 10) * 80 + 10}%`,
                    left: `${((market.lng + 100) / 20) * 80 + 10}%`,
                  }}
                  onClick={() => handleMarketClick(market.id)}
                >
                  <div className="relative">
                    <MapPinIcon
                      className={`h-8 w-8 ${selectedMarket === market.id ? 'text-primary' : 
                        market.status === 'hot' ? 'text-red-500' : 
                        market.status === 'warm' ? 'text-amber-400' : 'text-blue-500'}`}
                    />
                    <span className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white text-xs font-bold">
                      {market[currentMetric as keyof typeof market] as number > 10 ? 
                        Math.round((market[currentMetric as keyof typeof market] as number) / 10) : 
                        market[currentMetric as keyof typeof market]}
                    </span>
                  </div>
                  
                  {selectedMarket === market.id && (
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-1 bg-white p-2 rounded-md shadow-lg z-30 w-48">
                      <div className="font-medium text-sm">{market.city}, {market.state}</div>
                      <div className="text-xs text-gray-500 mt-1">
                        {getMetricTitle(currentMetric)}: {getMetricDisplay(currentMetric, market[currentMetric as keyof typeof market])}
                      </div>
                      <div className="mt-2 flex justify-between items-center">
                        <StatusBadge status={market.status} />
                        <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                          <ArrowRightCircle className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              
              {/* Legend */}
              <div className="absolute bottom-2 left-2 bg-white/90 p-2 rounded-md text-xs text-gray-700 shadow-sm">
                <div className="font-medium mb-1">Legend: {getMetricTitle(currentMetric)}</div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span>Hot Market</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                  <span>Moderate Opportunity</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span>Cooling Market</span>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="list" className="m-0">
            <div className="rounded-md border overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left font-medium text-gray-500">Market</th>
                    <th className="px-4 py-2 text-center font-medium text-gray-500">Score</th>
                    <th className="px-4 py-2 text-center font-medium text-gray-500">Cap Rate</th>
                    <th className="px-4 py-2 text-center font-medium text-gray-500">Price/Rent</th>
                    <th className="px-4 py-2 text-center font-medium text-gray-500">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {marketMetrics.map((market) => (
                    <tr 
                      key={market.id}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onClick={() => handleMarketClick(market.id)}
                    >
                      <td className="px-4 py-3">
                        <div className="font-medium">{market.city}, {market.state}</div>
                      </td>
                      <td className="px-4 py-3 text-center">{market.score}</td>
                      <td className="px-4 py-3 text-center">{market.capRate}%</td>
                      <td className="px-4 py-3 text-center">{market.priceToRent}</td>
                      <td className="px-4 py-3 text-center">
                        <StatusBadge status={market.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
        )}
      </CardContent>
    </Card>
  );
}