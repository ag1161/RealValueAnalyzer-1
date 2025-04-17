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
          <Alert className="border-green-500/50 bg-green-500/5">
            <CheckCircle2 className="h-4 w-4 text-green-500" />
            <AlertTitle>API Key Configured</AlertTitle>
            <AlertDescription>
              Your application is configured with a Realty Mole API key. You can now access real estate market data.
            </AlertDescription>
          </Alert>
          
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
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Connection Error</AlertTitle>
              <AlertDescription>
                {setApiKeyMutation.error?.message || "Failed to connect to the API. Please check your network connection."}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}