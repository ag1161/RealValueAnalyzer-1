import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, AlertCircle, Clock, RefreshCw, HardDrive, Wrench, CircleAlert } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";

export function DirectRentcastApiSetup() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [isForceReloading, setIsForceReloading] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  const [apiInfo, setApiInfo] = useState<any>(null);
  const [diagnosticResults, setDiagnosticResults] = useState<any>(null);
  
  // Run a diagnostic test automatically on component mount
  useEffect(() => {
    runDiagnostic();
  }, []);
  
  const runDiagnostic = async () => {
    setIsDiagnosing(true);
    try {
      const response = await axios.get('/api/direct-rentcast/api-diagnostic');
      setDiagnosticResults(response.data);
    } catch (error) {
      console.error('Failed to run API diagnostic:', error);
    } finally {
      setIsDiagnosing(false);
    }
  };
  
  const handleTestConnection = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post('/api/direct-rentcast/test-api-key');
      
      setApiInfo(response.data.apiKeyInfo || null);
      
      if (response.data.success) {
        setTestStatus('success');
        toast({
          title: "API Connection Successful",
          description: "Successfully connected to the Rentcast.io API",
          variant: "default",
        });
      } else {
        throw new Error(response.data.message || "Failed to connect to Rentcast.io API");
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
      
      // Try to extract API info if it exists in the error response
      if (error instanceof Error && 'response' in error) {
        const response = (error as any).response;
        if (response?.data?.apiKeyInfo) {
          setApiInfo(response.data.apiKeyInfo);
        }
      }
    } finally {
      setIsLoading(false);
      setLastChecked(new Date());
      
      // Run a diagnostic automatically after testing
      runDiagnostic();
    }
  };
  
  const handleForceReload = async () => {
    setIsForceReloading(true);
    try {
      // First make a request to test-api-key which will force load the API key
      await axios.post('/api/direct-rentcast/test-api-key', { forceReload: true });
      
      // Reload the page to fully reinitialize the API client
      window.location.reload();
      
      toast({
        title: "API Connection Reset",
        description: "Reloading application to apply new API key settings",
        variant: "default",
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error occurred";
      toast({
        title: "Reset Failed",
        description: message,
        variant: "destructive",
      });
      setIsForceReloading(false);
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
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return "1 day ago";
    return `${diffDays} days ago`;
  };
  
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-xl">Direct Rentcast.io API Connection</CardTitle>
        <CardDescription>
          This tool uses the Rentcast.io API directly, avoiding the need for RapidAPI subscriptions
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="font-medium">Status:</span>
            {testStatus === 'idle' && (
              <Badge variant="outline" className="gap-1 text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                Not Tested
              </Badge>
            )}
            {testStatus === 'success' && (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1">
                <CheckCircle className="h-3.5 w-3.5" />
                Connected
              </Badge>
            )}
            {testStatus === 'error' && (
              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 gap-1">
                <AlertCircle className="h-3.5 w-3.5" />
                Connection Failed
              </Badge>
            )}
          </div>
          
          <div className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            <span>Last checked: {getLastCheckedText()}</span>
          </div>
        </div>
        
        {apiInfo && (
          <div className="bg-slate-50 border border-slate-200 rounded-md p-3 text-slate-700 text-sm">
            <h4 className="font-medium flex items-center gap-1 mb-2">
              <HardDrive className="h-4 w-4" />
              API Key Information
            </h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1">
              <div>API Key Status:</div>
              <div>{apiInfo.exists ? 'Available' : 'Not Found'}</div>
              
              {apiInfo.exists && (
                <>
                  <div>API Key Prefix:</div>
                  <div className="font-mono">{apiInfo.prefix}</div>
                </>
              )}
              
              <div>Request Headers:</div>
              <div className="font-mono text-xs overflow-x-auto">
                {apiInfo.headers ? JSON.stringify(apiInfo.headers).substring(0, 40) + '...' : 'None'}
              </div>
            </div>
          </div>
        )}
        
        {testStatus === 'error' && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>API Connection Error</AlertTitle>
            <AlertDescription>
              {errorMessage}
            </AlertDescription>
          </Alert>
        )}
        
        {testStatus === 'success' && (
          <Alert className="bg-green-50 text-green-700 border-green-200">
            <CheckCircle className="h-4 w-4" />
            <AlertTitle>API Connection Successful</AlertTitle>
            <AlertDescription>
              Your Rentcast.io API key is valid and you can now use the service.
            </AlertDescription>
          </Alert>
        )}
        
        <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-amber-800">
          <h4 className="font-medium flex items-center gap-1 mb-1">
            <AlertCircle className="h-4 w-4" />
            Important Note
          </h4>
          <p className="text-sm">
            The Rentcast.io API key is automatically loaded from your environment variables when the server starts.
            If you've updated the API key recently, try the "Force Reload Connection" button below.
          </p>
        </div>
        
        {diagnosticResults && (
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="diagnostics">
              <AccordionTrigger className="text-sm font-medium">
                <div className="flex items-center gap-2">
                  <Wrench className="h-4 w-4" />
                  API Diagnostic Details
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <div className="space-y-3 text-sm bg-slate-50 p-3 rounded-md border border-slate-200">
                  <div>
                    <div className="font-semibold">Environment API Key:</div>
                    <div className="font-mono">{diagnosticResults.apiKeyValue}</div>
                  </div>
                  
                  <div>
                    <div className="font-semibold">Base URL:</div> 
                    <div className="font-mono">{diagnosticResults.baseUrl}</div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <div className="font-semibold">Test Results:</div>
                    <div className="mt-1 space-y-2">
                      {diagnosticResults.tests && Object.entries(diagnosticResults.tests).map(([test, result]: [string, any]) => (
                        <div key={test} className="bg-white p-2 rounded border border-slate-200">
                          <div className="flex items-center gap-1">
                            {result.success ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <CircleAlert className="h-4 w-4 text-red-500" />
                            )}
                            <span className="font-medium">{test}:</span>
                            <span>{result.success ? 'Success' : 'Failed'}</span>
                          </div>
                          
                          {!result.success && result.error && (
                            <div className="mt-1 text-xs text-red-600 font-mono">
                              {result.error}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}
      </CardContent>
      <CardFooter className="flex gap-3 flex-wrap">
        <Button 
          onClick={handleTestConnection} 
          disabled={isLoading}
          className="gap-2"
        >
          {isLoading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Testing Connection...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4" />
              Test API Connection
            </>
          )}
        </Button>
        
        <Button 
          onClick={handleForceReload} 
          disabled={isForceReloading}
          variant="outline"
          className="gap-2"
        >
          {isForceReloading ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin" />
              Reloading...
            </>
          ) : (
            <>
              <Wrench className="h-4 w-4" />
              Force Reload Connection
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}