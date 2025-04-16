import { useState } from "react";
import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Key, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function ApiKeySetup() {
  const { setApiKeyMutation } = useRealEstateApi();
  const [apiKey, setApiKey] = useState("");
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (apiKey.trim()) {
      setApiKeyMutation.mutate(apiKey, {
        onSuccess: () => {
          toast({
            title: "API Key Saved",
            description: "Your Realty Mole API key has been saved successfully.",
          });
        },
        onError: (error) => {
          toast({
            title: "Error Saving API Key",
            description: error.message,
            variant: "destructive",
          });
        }
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="h-5 w-5 text-primary" />
          API Key Setup
        </CardTitle>
        <CardDescription>
          Enter your Realty Mole API key to access real estate market data
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Alert className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>API Key Required</AlertTitle>
          <AlertDescription className="text-sm">
            <p className="mb-2">
              To use the market data features, you need a Realty Mole Property API key from RapidAPI.
            </p>
            <ol className="list-decimal ml-4 space-y-1 text-sm">
              <li>Sign up for a free account at <a href="https://rapidapi.com" target="_blank" rel="noopener noreferrer" className="text-primary underline">RapidAPI</a></li>
              <li>Subscribe to the <a href="https://rapidapi.com/realtymole/api/realty-mole-property-api" target="_blank" rel="noopener noreferrer" className="text-primary underline flex items-center">Realty Mole Property API <ExternalLink className="h-3 w-3 ml-1" /></a></li>
              <li>Copy your API key from RapidAPI and paste it below</li>
            </ol>
          </AlertDescription>
        </Alert>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Input
              id="apiKey"
              type="password"
              placeholder="Enter your Realty Mole API key"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              autoComplete="off"
            />
            {setApiKeyMutation.isError && (
              <p className="text-sm text-destructive">{setApiKeyMutation.error.message}</p>
            )}
          </div>
          
          <Button 
            type="submit" 
            className="w-full"
            disabled={!apiKey.trim() || setApiKeyMutation.isPending}
          >
            {setApiKeyMutation.isPending ? "Saving..." : "Save API Key"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex justify-between">
        <p className="text-xs text-muted-foreground">
          Your API key is stored securely in your browser and is never shared.
        </p>
      </CardFooter>
    </Card>
  );
}