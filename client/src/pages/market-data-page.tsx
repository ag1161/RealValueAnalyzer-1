import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PropertySearch } from "@/components/market-data/property-search";
import { MarketAnalysis } from "@/components/market-data/market-analysis";
import { ApiKeySetup } from "@/components/market-data/api-key-setup";
import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Layout } from "@/components/layout";
import { PageHeader } from "@/components/ui/page-header";
import { Home, TrendingUp, Search, Key } from "lucide-react";

export default function MarketDataPage() {
  const { apiKeySet, setApiKeyMutation } = useRealEstateApi();
  const [activeTab, setActiveTab] = useState<string>("property-search");
  
  const isKeySet = apiKeySet || setApiKeyMutation.isSuccess;
  
  return (
    <Layout>
      <PageHeader 
        title="Market Data" 
        description="Search property data and analyze market trends"
        icon={<TrendingUp className="h-6 w-6" />}
      />
      
      {!isKeySet && (
        <div className="mb-6">
          <ApiKeySetup />
        </div>
      )}
      
      <Tabs 
        defaultValue={activeTab} 
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto">
          <TabsTrigger value="property-search" disabled={!isKeySet}>
            <Search className="h-4 w-4 mr-2" />
            Property Search
          </TabsTrigger>
          <TabsTrigger value="market-analysis" disabled={!isKeySet}>
            <TrendingUp className="h-4 w-4 mr-2" />
            Market Analysis
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="property-search" className="space-y-4">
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
    </Layout>
  );
}