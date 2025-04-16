import { useState } from "react";
import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Loader2, Key } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function RealEstateApiKeySetup() {
  const [apiKey, setApiKey] = useState("");
  const { setApiKeyMutation } = useRealEstateApi();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      setApiKeyMutation.mutate(apiKey.trim());
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>API Key Setup</CardTitle>
          <CardDescription>
            To access real estate market data, you need to set up your Realty Mole API key from RapidAPI
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {setApiKeyMutation.isError && (
              <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>
                  {setApiKeyMutation.error instanceof Error 
                    ? setApiKeyMutation.error.message 
                    : "Failed to set API key. Please try again."}
                </AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="apiKey">Realty Mole API Key</Label>
              <Input
                id="apiKey"
                placeholder="Enter your Realty Mole API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                type="password"
              />
            </div>
            
            <Button 
              type="submit" 
              className="w-full"
              disabled={!apiKey.trim() || setApiKeyMutation.isPending}
            >
              {setApiKeyMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Setting Key...
                </>
              ) : (
                <>
                  <Key className="h-4 w-4 mr-2" />
                  Set API Key
                </>
              )}
            </Button>
          </form>
        </CardContent>
        
        <CardFooter className="flex flex-col items-start border-t px-6 py-4">
          <h4 className="text-sm font-medium">Where to get an API key:</h4>
          <ol className="mt-2 text-sm text-muted-foreground space-y-1 list-decimal list-inside">
            <li>Visit <a href="https://rapidapi.com/realtymole/api/realty-mole-property-api" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">RapidAPI - Realty Mole Property API</a></li>
            <li>Sign up for a free account if you don't have one</li>
            <li>Subscribe to a plan (there's a free tier available)</li>
            <li>Copy your API key from the "X-RapidAPI-Key" field</li>
            <li>Paste it in the field above</li>
          </ol>
        </CardFooter>
      </Card>
    </div>
  );
}