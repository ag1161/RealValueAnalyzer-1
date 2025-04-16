import { useState } from "react";
import { useRealEstateApi, MarketData } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { ArrowUpRight, ArrowDownRight, ArrowRight, DollarSign, Clock, BarChart3, Percent, Home, Building } from "lucide-react";

export function MarketAnalysis() {
  const { getMarketDataMutation } = useRealEstateApi();
  const [zipCode, setZipCode] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (zipCode.trim() && zipCode.length === 5 && /^\d+$/.test(zipCode)) {
      getMarketDataMutation.mutate(zipCode);
    }
  };

  return (
    <div className="space-y-6">
      <div className="md:w-2/3 lg:w-1/2">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="flex-1">
            <Input
              placeholder="Enter zip code"
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value)}
              className="w-full"
              maxLength={5}
            />
          </div>
          <Button 
            type="submit" 
            disabled={!zipCode.trim() || zipCode.length !== 5 || !/^\d+$/.test(zipCode) || getMarketDataMutation.isPending}
          >
            Analyze
          </Button>
        </form>
      </div>
      
      {getMarketDataMutation.isPending ? (
        <MarketDataSkeleton />
      ) : getMarketDataMutation.data ? (
        <div className="space-y-6">
          <MarketSummaryCard marketData={getMarketDataMutation.data} />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <MarketMetricCard 
              title="Median Sold Price" 
              value={`$${getMarketDataMutation.data.medianSoldPrice.toLocaleString()}`}
              icon={<DollarSign className="h-6 w-6 text-primary" />}
            />
            <MarketMetricCard 
              title="Median Rental Price" 
              value={`$${getMarketDataMutation.data.medianRentalPrice.toLocaleString()}`}
              icon={<Home className="h-6 w-6 text-primary" />}
            />
            <MarketMetricCard 
              title="Avg Price Per Sq Ft" 
              value={`$${getMarketDataMutation.data.avgPricePerSqFt.toLocaleString()}`}
              icon={<Building className="h-6 w-6 text-primary" />}
            />
            <MarketMetricCard 
              title="Average Cap Rate" 
              value={`${getMarketDataMutation.data.avgCapRate.toFixed(2)}%`}
              icon={<Percent className="h-6 w-6 text-primary" />}
            />
            <MarketMetricCard 
              title="Avg Days on Market" 
              value={getMarketDataMutation.data.daysOnMarket.toString()}
              icon={<Clock className="h-6 w-6 text-primary" />}
            />
            <MarketMetricCard 
              title="Available Properties" 
              value={getMarketDataMutation.data.inventoryCount.toString()}
              icon={<BarChart3 className="h-6 w-6 text-primary" />}
            />
          </div>
        </div>
      ) : getMarketDataMutation.isError ? (
        <div className="p-6 text-center text-muted-foreground">
          <p>Error fetching market data.</p>
          <p className="text-sm">{getMarketDataMutation.error?.message}</p>
        </div>
      ) : (
        <div className="p-6 text-center text-muted-foreground">
          <BarChart3 className="mx-auto h-12 w-12 opacity-20" />
          <p className="mt-2">Enter a zip code to analyze the real estate market</p>
        </div>
      )}
    </div>
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function getTrendText(trend: 'up' | 'down' | 'stable') {
  switch (trend) {
    case 'up':
      return "Appreciating Market";
    case 'down':
      return "Depreciating Market";
    case 'stable':
      return "Stable Market";
    default:
      return "Market Trend Unknown";
  }
}

function getTrendIcon(trend: 'up' | 'down' | 'stable') {
  switch (trend) {
    case 'up':
      return <ArrowUpRight className="h-5 w-5 text-green-500" />;
    case 'down':
      return <ArrowDownRight className="h-5 w-5 text-red-500" />;
    case 'stable':
      return <ArrowRight className="h-5 w-5 text-amber-500" />;
    default:
      return null;
  }
}

function MarketDataSkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-6 w-48 mb-4" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function MarketMetricCard({ 
  title, 
  value,
  icon
}: { 
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}</p>
          </div>
          <div className="bg-primary/10 p-2 rounded-full">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MarketSummaryCard({ marketData }: { marketData: MarketData }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Market Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold">
                {getTrendText(marketData.marketTrend)}
              </h3>
              {getTrendIcon(marketData.marketTrend)}
            </div>
            <p className="text-sm text-muted-foreground">
              This area is currently experiencing a {marketData.marketTrend === 'up' ? 'rising' : marketData.marketTrend === 'down' ? 'falling' : 'stable'} real estate market.
            </p>
          </div>
          
          <div className="space-y-2">
            <div>
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-medium">Market Health Index</h3>
                <span className="text-sm text-muted-foreground">{marketData.marketHealthIndex}/10</span>
              </div>
              <Progress value={marketData.marketHealthIndex * 10} className="h-2" />
            </div>
            <p className="text-sm text-muted-foreground">
              {marketData.marketHealthIndex >= 8 ? 'Very healthy market with strong demand and good investment potential.' :
               marketData.marketHealthIndex >= 6 ? 'Healthy market with steady demand and moderate investment potential.' :
               marketData.marketHealthIndex >= 4 ? 'Neutral market with balanced supply and demand.' :
               'Challenging market with potential oversupply and limited investment opportunities.'}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}