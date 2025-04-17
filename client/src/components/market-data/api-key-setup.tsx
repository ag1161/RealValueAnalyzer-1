import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, Lock, AlertCircle, Info } from "lucide-react";

export function ApiKeySetup() {
  const { setApiKeyMutation } = useRealEstateApi();
  
  const handleVerifyConnection = () => {
    setApiKeyMutation.mutate();
  };
  
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            Real Estate API Connection
          </CardTitle>
          <CardDescription>
            Connect to the Realty Mole Property API for real estate market data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {setApiKeyMutation.isSuccess ? (
            <Alert className="border-green-500/50 bg-green-500/5">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <AlertTitle>API Connection Verified</AlertTitle>
              <AlertDescription>
                Successfully connected to the Realty Mole Property API. You have full access to real estate market data.
              </AlertDescription>
            </Alert>
          ) : (
            <Alert className="border-blue-500/50 bg-blue-500/5">
              <Info className="h-4 w-4 text-blue-500" />
              <AlertTitle>API Key Configured</AlertTitle>
              <AlertDescription>
                Your application is configured with a Realty Mole API key. Please verify the connection before using market data features.
              </AlertDescription>
            </Alert>
          )}
          
          <div className="space-y-4 text-center">
            <p className="text-sm text-muted-foreground">
              Click the button below to verify your API connection
            </p>
            
            <Button 
              onClick={handleVerifyConnection} 
              disabled={setApiKeyMutation.isPending} 
              className="w-full sm:w-auto"
            >
              {setApiKeyMutation.isPending ? "Verifying..." : "Verify API Connection"}
            </Button>
          </div>
          
          {setApiKeyMutation.isError && (
            <Alert variant="destructive" className="space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-1" />
                <div>
                  <AlertTitle>API Connection Error</AlertTitle>
                  <AlertDescription>
                    {setApiKeyMutation.error?.message || "Failed to connect to the Realty Mole API."}
                  </AlertDescription>
                </div>
              </div>
              
              <div className="text-sm pl-6 space-y-1">
                <p>Possible causes:</p>
                <ul className="list-disc pl-5 space-y-1">
                  <li>The RapidAPI service may be experiencing downtime</li>
                  <li>The API key may have expired or reached its request limit</li>
                  <li>Network connection issues</li>
                </ul>
                <p className="mt-2">
                  The application will use previously cached data if available.
                </p>
              </div>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}