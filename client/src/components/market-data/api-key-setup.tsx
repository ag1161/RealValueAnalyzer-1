import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, Lock, AlertCircle, Info, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

export function ApiKeySetup() {
  const { setApiKeyMutation, checkApiStatusMutation } = useRealEstateApi();
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  
  // Check API status when component mounts
  useEffect(() => {
    checkApiStatusMutation.mutate();
  }, []);

  const handleVerifyConnection = () => {
    setApiKeyMutation.mutate();
    setLastChecked(new Date());
  };

  const handleCheckStatus = () => {
    checkApiStatusMutation.mutate();
    setLastChecked(new Date());
  };
  
  // Format the last checked time
  const getLastCheckedText = () => {
    if (!lastChecked) return "Not checked yet";
    
    const now = new Date();
    const diffMs = now.getTime() - lastChecked.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "Just now";
    if (diffMins === 1) return "1 minute ago";
    if (diffMins < 60) return `${diffMins} minutes ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours === 1) return "1 hour ago";
    
    return `${diffHours} hours ago`;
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
          ) : checkApiStatusMutation.data?.isAvailable ? (
            <Alert className="border-green-500/50 bg-green-500/5">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <AlertTitle>API Available</AlertTitle>
              <AlertDescription>
                The Realty Mole API service is available. You can use all market data features.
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
            
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Button 
                onClick={handleVerifyConnection} 
                disabled={setApiKeyMutation.isPending} 
                className="w-full sm:w-auto"
              >
                {setApiKeyMutation.isPending ? "Verifying..." : "Verify API Connection"}
              </Button>
              
              <Button 
                onClick={handleCheckStatus} 
                disabled={checkApiStatusMutation.isPending} 
                variant="outline"
                className="w-full sm:w-auto"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${checkApiStatusMutation.isPending ? 'animate-spin' : ''}`} />
                Check API Status
              </Button>
            </div>
            
            {lastChecked && (
              <p className="text-xs text-muted-foreground">
                Last checked: {getLastCheckedText()}
              </p>
            )}
          </div>
          
          {(setApiKeyMutation.isError || (checkApiStatusMutation.data && !checkApiStatusMutation.data.isAvailable)) && (
            <Alert variant="destructive" className="space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-1" />
                <div>
                  <AlertTitle>API Connection Issue</AlertTitle>
                  <AlertDescription>
                    {setApiKeyMutation.error?.message || 
                     checkApiStatusMutation.data?.message || 
                     "The Realty Mole API service is currently unavailable."}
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
                <p className="mt-2 text-sm">
                  <strong>API Status Update:</strong> The Realty Mole API may be temporarily unavailable. 
                  This is likely a temporary issue with the RapidAPI service. Please try again later.
                </p>
              </div>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}