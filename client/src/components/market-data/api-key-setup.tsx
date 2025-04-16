import { useState } from "react";
import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ExternalLink, Lock, AlertCircle, Info } from "lucide-react";

export function ApiKeySetup() {
  const { setApiKeyMutation } = useRealEstateApi();
  const [apiKey, setApiKey] = useState("");
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      setApiKeyMutation.mutate(apiKey);
    }
  };
  
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            Real Estate API Setup
          </CardTitle>
          <CardDescription>
            Connect to the Realty Mole Property API to access real estate market data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert className="border-primary/50 bg-primary/5">
            <Info className="h-4 w-4" />
            <AlertTitle>API Key Required</AlertTitle>
            <AlertDescription>
              This feature requires an API key from Realty Mole Property API. You can get a 
              free API key with limited monthly requests.
            </AlertDescription>
          </Alert>
          
          <div className="space-y-3">
            <h3 className="text-base font-medium">How to get your API key:</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
              <li>Go to <a href="https://rapidapi.com/realtymole/api/realty-mole-property-api/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-primary hover:underline">
                RapidAPI - Realty Mole Property API <ExternalLink className="h-3 w-3 ml-1" />
              </a></li>
              <li>Sign up for a RapidAPI account if you don't have one</li>
              <li>Subscribe to the free Basic plan (up to 10 requests per day)</li>
              <li>Copy your API key from the Code Snippets section</li>
            </ol>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="api-key" className="text-sm font-medium">
                Enter your Realty Mole API Key
              </label>
              <Input
                id="api-key"
                type="password"
                placeholder="Your API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="font-mono text-xs"
              />
              <p className="text-xs text-muted-foreground">
                Your API key is stored securely in your browser's local storage.
              </p>
            </div>
            
            <Button 
              type="submit" 
              disabled={!apiKey.trim() || setApiKeyMutation.isPending} 
              className="w-full sm:w-auto"
            >
              {setApiKeyMutation.isPending ? "Verifying..." : "Connect API"}
            </Button>
          </form>
          
          {setApiKeyMutation.isError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {setApiKeyMutation.error?.message || "Failed to verify API key. Please try again."}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}