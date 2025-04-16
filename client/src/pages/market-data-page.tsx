import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RealEstateApiKeySetup } from "@/components/market-data/api-key-setup";
import { PropertySearch } from "@/components/market-data/property-search";
import { MarketAnalysis } from "@/components/market-data/market-analysis";
import { useRealEstateApi } from "@/hooks/use-real-estate-api";

export default function MarketDataPage() {
  const { apiKeySet, setApiKeyMutation } = useRealEstateApi();
  const showApiKeySetup = !apiKeySet && !setApiKeyMutation.isSuccess;

  return (
    <div className="container py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Real Estate Market Data</h1>
        <p className="text-muted-foreground mt-1">
          Access property details, valuations, and market trends to inform your investment decisions
        </p>
      </div>

      {showApiKeySetup ? (
        <div className="py-8">
          <RealEstateApiKeySetup />
        </div>
      ) : (
        <Tabs defaultValue="property" className="w-full">
          <TabsList className="grid grid-cols-2 w-[400px]">
            <TabsTrigger value="property">Property Details</TabsTrigger>
            <TabsTrigger value="market">Market Analysis</TabsTrigger>
          </TabsList>
          <TabsContent value="property" className="mt-6">
            <PropertySearch />
          </TabsContent>
          <TabsContent value="market" className="mt-6">
            <MarketAnalysis />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}