import { useState } from "react";
import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { TrendingUp, TrendingDown, Minus, Timer, Home, LineChart, Thermometer } from "lucide-react";
import { MarketData } from "@/hooks/use-real-estate-api";

export function MarketAnalysis() {
  const { getMarketDataMutation } = useRealEstateApi();
  const [zipCode, setZipCode] = useState("");

  const handleMarketSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (zipCode.trim() && zipCode.length === 5) {
      getMarketDataMutation.mutate(zipCode);
    }
  };

  const marketData = getMarketDataMutation.data;
  
  return (
    <div className="space-y-6">
      <div className="md:w-2/3 lg:w-1/2">
        <form onSubmit={handleMarketSearch} className="flex gap-2">
          <div className="flex-1">
            <Input
              placeholder="Enter ZIP code"
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value)}
              maxLength={5}
              className="w-full"
            />
          </div>
          <Button 
            type="submit" 
            disabled={!zipCode.trim() || zipCode.length !== 5 || getMarketDataMutation.isPending}
          >
            Search
          </Button>
        </form>
      </div>
      
      {getMarketDataMutation.isPending ? (
        <MarketDataSkeleton />
      ) : marketData ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <MarketMetricCard 
            title="Median Sale Price" 
            value={formatCurrency(marketData.medianSoldPrice)}
            icon={<Home className="h-5 w-5 text-primary" />}
          />
          <MarketMetricCard 
            title="Median Rental Price" 
            value={formatCurrency(marketData.medianRentalPrice)}
            subtext="per month"
            icon={<Home className="h-5 w-5 text-primary" />}
          />
          <MarketMetricCard 
            title="Avg Price Per Sq Ft" 
            value={`$${Math.round(marketData.avgPricePerSqFt)}`}
            icon={<LineChart className="h-5 w-5 text-primary" />}
          />
          <MarketMetricCard 
            title="Average Cap Rate" 
            value={`${(marketData.avgCapRate * 100).toFixed(2)}%`}
            icon={<LineChart className="h-5 w-5 text-primary" />}
          />
          <MarketMetricCard 
            title="Market Trend" 
            value={getTrendText(marketData.marketTrend)}
            icon={getTrendIcon(marketData.marketTrend)}
          />
          <MarketMetricCard 
            title="Avg Days on Market" 
            value={marketData.daysOnMarket.toString()}
            icon={<Timer className="h-5 w-5 text-primary" />}
          />
          <MarketMetricCard 
            title="Inventory Count" 
            value={marketData.inventoryCount.toString()}
            icon={<Home className="h-5 w-5 text-primary" />}
          />
          <MarketMetricCard 
            title="Market Health" 
            value={`${marketData.marketHealthIndex}/10`}
            icon={<Thermometer className="h-5 w-5 text-primary" />}
          />
          <MarketSummaryCard marketData={marketData} />
        </div>
      ) : getMarketDataMutation.isError ? (
        <div className="p-6 text-center text-muted-foreground">
          <p>Error loading market data.</p>
          <p className="text-sm">{getMarketDataMutation.error?.message}</p>
        </div>
      ) : (
        <div className="p-6 text-center text-muted-foreground">
          <LineChart className="mx-auto h-12 w-12 opacity-20" />
          <p className="mt-2">Enter a ZIP code to view market analysis</p>
        </div>
      )}
    </div>
  );
}

// Formatter for currency values
function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

// Helper to get human-readable trend text
function getTrendText(trend: 'up' | 'down' | 'stable') {
  switch(trend) {
    case 'up': return 'Rising';
    case 'down': return 'Declining';
    default: return 'Stable';
  }
}

// Helper to get trend icon
function getTrendIcon(trend: 'up' | 'down' | 'stable') {
  switch(trend) {
    case 'up': 
      return <TrendingUp className="h-5 w-5 text-emerald-500" />;
    case 'down': 
      return <TrendingDown className="h-5 w-5 text-red-500" />;
    default: 
      return <Minus className="h-5 w-5 text-amber-500" />;
  }
}

// Skeleton for loading state
function MarketDataSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[...Array(8)].map((_, i) => (
        <Card key={i}>
          <CardContent className="p-6">
            <div className="space-y-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-32" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

// Card component for market metrics
function MarketMetricCard({ 
  title, 
  value, 
  subtext, 
  icon 
}: { 
  title: string; 
  value: string; 
  subtext?: string; 
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">{title}</p>
            <div>
              <p className="text-2xl font-bold">{value}</p>
              {subtext && <p className="text-xs text-muted-foreground">{subtext}</p>}
            </div>
          </div>
          <div className="mt-1">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Market summary card with investment analysis
function MarketSummaryCard({ marketData }: { marketData: MarketData }) {
  // Calculate rent-to-price ratio (gross yield)
  const rentToPriceRatio = (marketData.medianRentalPrice * 12) / marketData.medianSoldPrice;
  const rentToPricePercentage = (rentToPriceRatio * 100).toFixed(2);
  
  // Determine if market is good for cash flow
  const isCashFlowPositive = marketData.avgCapRate > 0.05;
  
  // Determine if market is appreciating
  const isAppreciating = marketData.marketTrend === 'up';
  
  // Overall investment rating
  let investmentRating: string;
  if (marketData.marketHealthIndex >= 7 && isCashFlowPositive) {
    investmentRating = "Strong";
  } else if (marketData.marketHealthIndex >= 5) {
    investmentRating = "Moderate";
  } else {
    investmentRating = "Challenging";
  }
  
  return (
    <Card className="md:col-span-2 lg:col-span-3">
      <CardContent className="p-6">
        <h3 className="text-lg font-medium mb-4">Market Summary</h3>
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Rent-to-Price Ratio</p>
              <p className="font-medium">{rentToPricePercentage}%</p>
              <p className="text-xs text-muted-foreground">
                {parseFloat(rentToPricePercentage) > 8 
                  ? "Good for cash flow" 
                  : "Lower cash flow potential"}
              </p>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Market Liquidity</p>
              <p className="font-medium">
                {marketData.daysOnMarket < 30 ? "High" : 
                 marketData.daysOnMarket < 60 ? "Moderate" : "Low"}
              </p>
              <p className="text-xs text-muted-foreground">
                Based on {marketData.daysOnMarket} days on market
              </p>
            </div>
            
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Investment Rating</p>
              <p className="font-medium">{investmentRating}</p>
              <p className="text-xs text-muted-foreground">
                Based on market health and metrics
              </p>
            </div>
          </div>
          
          <Separator />
          
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">Investment Strategy Recommendation</p>
            <p className="text-sm">
              {isAppreciating && isCashFlowPositive 
                ? "This market offers good potential for both cash flow and appreciation. Consider a buy-and-hold strategy with long-term financing."
                : isAppreciating 
                  ? "This market shows strong appreciation potential but lower cash flow. Consider value-add properties or focusing on appreciation gains."
                  : isCashFlowPositive 
                    ? "This market offers strong cash flow but limited appreciation. Focus on maximizing rental income and operational efficiency."
                    : "This market presents challenges for both cash flow and appreciation. Look for deeply discounted properties or special situations."}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}