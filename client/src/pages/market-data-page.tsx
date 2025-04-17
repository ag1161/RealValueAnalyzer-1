import { useState } from "react";
import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, TrendingUp, Home, DollarSign } from "lucide-react";

import DashboardLayout from "@/components/layouts/dashboard-layout";
import { PropertySearch } from "@/components/market-data/property-search";
import { MarketAnalysis } from "@/components/market-data/market-analysis";
import { ApiKeySetup } from "@/components/market-data/api-key-setup";
import { RentcastApiSetup } from "@/components/market-data/rentcast-api-setup";
import { RentcastPropertySearch } from "@/components/market-data/rentcast-property-search";
import { useTitle } from "@/hooks/use-title";

export default function MarketDataPage() {
  useTitle("Market Data | REIAnalysis");
  const { isApiKeySet } = useRealEstateApi();
  const [activeTab, setActiveTab] = useState<string>(isApiKeySet ? "property-search" : "setup");
  
  if (!isApiKeySet && activeTab !== "setup") {
    setActiveTab("setup");
  }
  
  const [apiProvider, setApiProvider] = useState<'realtymole' | 'rentcast'>('realtymole');

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Market Data</h1>
          <p className="text-muted-foreground">
            Search property details and analyze real estate market trends
          </p>
        </div>

        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-4"
        >
          <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto">
            <TabsTrigger value="setup">
              <Search className="h-4 w-4 mr-2" />
              API Setup
            </TabsTrigger>
            <TabsTrigger value="property-search">
              <Home className="h-4 w-4 mr-2" />
              Property Search
            </TabsTrigger>
            <TabsTrigger value="market-analysis">
              <TrendingUp className="h-4 w-4 mr-2" />
              Market Analysis
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="setup" className="space-y-6">
            <Tabs defaultValue="realtymole" className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
                <TabsTrigger 
                  value="realtymole" 
                  onClick={() => setApiProvider('realtymole')}
                >
                  Realty Mole API
                </TabsTrigger>
                <TabsTrigger 
                  value="rentcast" 
                  onClick={() => setApiProvider('rentcast')}
                >
                  RentCast API
                </TabsTrigger>
              </TabsList>
              <TabsContent value="realtymole" className="mt-4">
                <ApiKeySetup />
              </TabsContent>
              <TabsContent value="rentcast" className="mt-4">
                <RentcastApiSetup />
              </TabsContent>
            </Tabs>
          </TabsContent>
          
          <TabsContent value="property-search" className="space-y-4">
            <Tabs defaultValue={apiProvider} className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
                <TabsTrigger 
                  value="realtymole" 
                  onClick={() => setApiProvider('realtymole')}
                >
                  Realty Mole Search
                </TabsTrigger>
                <TabsTrigger 
                  value="rentcast" 
                  onClick={() => setApiProvider('rentcast')}
                >
                  RentCast Search
                </TabsTrigger>
              </TabsList>
              <TabsContent value="realtymole" className="mt-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-xl flex items-center">
                      <Home className="h-5 w-5 mr-2 text-primary" />
                      Property Details
                    </CardTitle>
                    <CardDescription>
                      Search for property details, rental estimates, and comparable sales
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <PropertySearch />
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="rentcast" className="mt-4">
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-xl flex items-center">
                      <DollarSign className="h-5 w-5 mr-2 text-primary" />
                      Rental Data
                    </CardTitle>
                    <CardDescription>
                      Search for property data and rental estimates using RentCast
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <RentcastPropertySearch />
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </TabsContent>
          
          <TabsContent value="market-analysis" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-xl flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-primary" />
                  Market Analysis
                </CardTitle>
                <CardDescription>
                  View real estate market trends and investment metrics by zip code
                </CardDescription>
              </CardHeader>
              <CardContent>
                <MarketAnalysis />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}