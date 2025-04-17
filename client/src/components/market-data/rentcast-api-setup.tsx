import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  CheckCircle2, 
  Lock, 
  AlertCircle, 
  Info, 
  RefreshCw, 
  ExternalLink,
  AlertTriangle,
  ShieldAlert
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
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
                <Card className="border-amber-500">
                  <CardHeader className="bg-amber-500/10 pb-3">
                    <CardTitle className="text-base flex items-center gap-2">
                      <ShieldAlert className="h-5 w-5 text-amber-500" />
                      <span>API Subscription Required</span>
                      <Badge variant="outline" className="ml-2 bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800">
                        Action Needed
                      </Badge>
                    </CardTitle>
                    <CardDescription className="text-amber-800 dark:text-amber-300">
                      The RentCast API requires a separate subscription on RapidAPI
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4 pb-4 space-y-4">
                    <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-md border border-amber-200 dark:border-amber-800">
                      <div className="space-y-4">
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="h-4 w-4 text-amber-500 mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-amber-800 dark:text-amber-300">
                            <strong>Important:</strong> Your RapidAPI key is valid, but you need a separate subscription 
                            to access the US Real Estate API. Each API on RapidAPI requires its own subscription.
                          </p>
                        </div>
                        
                        <Separator className="bg-amber-200 dark:bg-amber-800" />
                        
                        <div className="space-y-3">
                          <h4 className="font-medium text-amber-800 dark:text-amber-300">Follow these steps to fix this error:</h4>
                          <ol className="list-decimal list-inside space-y-2 pl-2 text-sm text-amber-800 dark:text-amber-300">
                            <li>Visit <a href="https://rapidapi.com/apimaker/api/us-real-estate" target="_blank" rel="noopener noreferrer" className="text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center font-medium">
                              RapidAPI Marketplace <ExternalLink className="h-3 w-3 ml-1" />
                            </a></li>
                            <li>Sign in with your RapidAPI account</li>
                            <li>Subscribe to the US Real Estate API plan that fits your needs</li>
                            <li>Use the same API key that you're already using</li>
                            <li>Return here and click "Test RentCast API Connection" again</li>
                          </ol>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-3 items-center mt-2">
                      <p className="text-xs text-muted-foreground">
                        Basic plans typically start at $10-30 per month
                      </p>
                      <Button asChild size="sm" variant="outline" className="gap-1.5">
                        <a href="https://rapidapi.com/apimaker/api/us-real-estate" target="_blank" rel="noopener noreferrer">
                          Visit RapidAPI <ExternalLink className="h-3 w-3" />
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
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