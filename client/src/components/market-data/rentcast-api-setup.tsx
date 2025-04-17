import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, Lock, AlertCircle, Info, RefreshCw, ExternalLink } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";

// Helper to determine if the error is a subscription error
const isSubscriptionError = (message: string | null): boolean => {
  if (!message) return false;
  return message.toLowerCase().includes("not subscribed") || 
         message.includes("401") || 
         message.includes("403") || 
         message.toLowerCase().includes("unauthorized") ||
         message.toLowerCase().includes("forbidden");
};

export function RentcastApiSetup() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  
  const handleTestConnection = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post('/api/rentcast/test-api-key');
      
      if (response.data.success) {
        setTestStatus('success');
        toast({
          title: "API Connection Successful",
          description: "Successfully connected to the RentCast API",
          variant: "default",
        });
      } else {
        throw new Error(response.data.message || "Failed to connect to RentCast API");
      }
    } catch (error) {
      setTestStatus('error');
      const message = error instanceof Error ? error.message : "Unknown error occurred";
      setErrorMessage(message);
      toast({
        title: "API Connection Failed",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
      setLastChecked(new Date());
    }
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
  
  // We're using the global isSubscriptionError function defined at the top of the file

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            RentCast API Connection
          </CardTitle>
          <CardDescription>
            Connect to the RentCast API for real estate rental data and estimates
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {testStatus === 'success' ? (
            <Alert className="border-green-500/50 bg-green-500/5">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              <AlertTitle>API Connection Verified</AlertTitle>
              <AlertDescription>
                Successfully connected to the RentCast API. You have access to rental data and estimates.
              </AlertDescription>
            </Alert>
          ) : testStatus === 'error' ? (
            <div className="space-y-4">
              <Alert variant="destructive" className="space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 mt-1" />
                  <div className="space-y-1">
                    <AlertTitle className="text-base font-semibold">API Connection Error</AlertTitle>
                    <AlertDescription>
                      {errorMessage || "Failed to connect to the RentCast API."}
                    </AlertDescription>
                    {isSubscriptionError(errorMessage) && (
                      <p className="text-sm mt-2 font-medium text-red-100">
                        Your API key is valid, but you need a specific subscription to the US Real Estate API on RapidAPI.
                        See details below for how to fix this.
                      </p>
                    )}
                  </div>
                </div>
              </Alert>
              
              {isSubscriptionError(errorMessage) && (
                <Accordion type="single" collapsible className="w-full border rounded-lg overflow-hidden">
                  <AccordionItem value="subscription-info" className="border-0">
                    <AccordionTrigger className="px-4 py-3 text-left font-medium hover:no-underline">
                      How to fix subscription errors
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pt-0 pb-4">
                      <div className="space-y-4 text-sm">
                        <p className="text-muted-foreground">
                          The 401/403 error indicates that your RapidAPI key is valid, but you need to subscribe 
                          to the RentCast API specifically.
                        </p>
                        
                        <div className="space-y-2">
                          <h4 className="font-medium">Follow these steps to subscribe:</h4>
                          <ol className="list-decimal list-inside space-y-1 pl-2">
                            <li>Visit <a href="https://rapidapi.com/apimaker/api/us-real-estate" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center">
                              RapidAPI Marketplace <ExternalLink className="h-3 w-3 ml-1" />
                            </a></li>
                            <li>Sign in with your RapidAPI account</li>
                            <li>Subscribe to the US Real Estate API plan that fits your needs</li>
                            <li>Use the same API key for both Realty Mole and RentCast features</li>
                          </ol>
                        </div>
                        
                        <div className="bg-amber-50 dark:bg-amber-950/30 p-3 rounded-md border border-amber-200 dark:border-amber-800">
                          <p className="text-amber-800 dark:text-amber-300 text-xs">
                            Note: RapidAPI requires separate subscriptions for each API, even if you already have an API key.
                            Basic plans typically start at $10-30 per month.
                          </p>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              )}
            </div>
          ) : (
            <Alert className="border-blue-500/50 bg-blue-500/5">
              <Info className="h-4 w-4 text-blue-500" />
              <AlertTitle>API Key Configured</AlertTitle>
              <AlertDescription>
                Your application is configured with a RentCast API key. Please verify the connection to use rental market data.
              </AlertDescription>
            </Alert>
          )}
          
          <div className="space-y-4 text-center">
            <p className="text-sm text-muted-foreground">
              Click the button below to verify your RentCast API connection
            </p>
            
            <Button 
              onClick={handleTestConnection} 
              disabled={isLoading}
              className="w-full sm:w-auto"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Testing Connection...
                </>
              ) : (
                "Test RentCast API Connection"
              )}
            </Button>
            
            {lastChecked && (
              <p className="text-xs text-muted-foreground">
                Last checked: {getLastCheckedText()}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}