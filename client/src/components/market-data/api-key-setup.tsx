import { useState } from "react";
import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, CheckCircle2 } from "lucide-react";

export function RealEstateApiKeySetup() {
  const [apiKey, setApiKey] = useState("");
  const { apiKeySet, setApiKeyMutation } = useRealEstateApi();
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      setApiKeyMutation.mutate(apiKey);
    }
  };
  
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          Real Estate API Setup
          {(apiKeySet || setApiKeyMutation.isSuccess) && (
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Connected</span>
            </Badge>
          )}
        </CardTitle>
        <CardDescription>
          Enter your RapidAPI key to access real estate market data. You can get a free API key from the
          <a 
            href="https://rapidapi.com/realtymole/api/realty-mole-property-api/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-primary hover:underline ml-1"
          >
            Realty Mole Property API
          </a>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Input
              id="apiKey"
              type="password"
              placeholder="Enter your RapidAPI key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              required
              disabled={apiKeySet || setApiKeyMutation.isSuccess}
            />
            {setApiKeyMutation.isError && (
              <div className="text-destructive flex items-center gap-1 text-sm">
                <AlertCircle className="h-3.5 w-3.5" />
                <span>Error connecting to API. Please check your key and try again.</span>
              </div>
            )}
          </div>
          <Button 
            type="submit" 
            disabled={!apiKey.trim() || setApiKeyMutation.isPending || apiKeySet || setApiKeyMutation.isSuccess}
            className="w-full"
          >
            {setApiKeyMutation.isPending ? "Connecting..." : "Connect API"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="text-sm text-muted-foreground">
        Your API key will be stored securely and only used for real estate data lookups.
      </CardFooter>
    </Card>
  );
}