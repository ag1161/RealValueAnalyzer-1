import { useState } from "react";
import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, X, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";

export function MarketAnalysis() {
  const [zipCode, setZipCode] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const { apiKeySet, setApiKeyMutation } = useRealEstateApi();
  const { data: marketData, isLoading, isError, error } = useRealEstateApi().useMarketData(
    searchQuery,
    !!searchQuery && (apiKeySet || setApiKeyMutation.isSuccess)
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (zipCode.trim()) {
      setSearchQuery(zipCode.trim());
    }
  };

  const clearSearch = () => {
    setZipCode("");
    setSearchQuery("");
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-5 w-5 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-5 w-5 text-red-500" />;
      case 'stable':
        return <Minus className="h-5 w-5 text-amber-500" />;
    }
  };

  return (
    <div className="w-full">
      <Card>
        <CardHeader>
          <CardTitle>Market Analysis</CardTitle>
          <CardDescription>
            Get real estate market data for a specific zip code
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Input
                placeholder="Enter zip code"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                className="pr-8"
                disabled={!apiKeySet && !setApiKeyMutation.isSuccess}
                maxLength={10}
              />
              {zipCode && (
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={clearSearch}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button 
              type="submit" 
              disabled={!zipCode.trim() || !apiKeySet && !setApiKeyMutation.isSuccess}
            >
              Analyze
            </Button>
          </form>

          {isLoading && (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {isError && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {error instanceof Error 
                  ? error.message 
                  : "Failed to load market data. Please check the zip code and try again."}
              </AlertDescription>
            </Alert>
          )}

          {marketData && (
            <div className="mt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">Median Home Price</h3>
                    <p className="text-2xl font-bold">${marketData.medianSoldPrice.toLocaleString()}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">Average Price Per Sq Ft</h3>
                    <p className="text-2xl font-bold">${marketData.avgPricePerSqFt.toLocaleString()}</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">Median Monthly Rent</h3>
                    <p className="text-2xl font-bold">${marketData.medianRentalPrice.toLocaleString()}</p>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">Average Cap Rate</h3>
                    <p className="text-2xl font-bold">{marketData.avgCapRate.toFixed(2)}%</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">Average Days on Market</h3>
                    <p className="text-2xl font-bold">{marketData.daysOnMarket} days</p>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">Market Trend</h3>
                    <div className="flex items-center gap-2">
                      {getTrendIcon(marketData.marketTrend)}
                      <p className="text-lg font-medium capitalize">{marketData.marketTrend}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="pt-2">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-sm font-medium text-muted-foreground">Market Health Index</h3>
                  <span className="text-sm font-bold">{marketData.marketHealthIndex} / 10</span>
                </div>
                <Progress value={marketData.marketHealthIndex * 10} className="h-2" />
              </div>
              
              <div className="pt-2">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Available Inventory</h3>
                <p className="text-lg">{marketData.inventoryCount.toLocaleString()} properties</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}