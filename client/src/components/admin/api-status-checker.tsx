import React, { useState } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Loader2, CheckCircle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export function ApiStatusChecker() {
  const [isLoading, setIsLoading] = useState(false);
  const [apiStatus, setApiStatus] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const checkApiStatus = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await axios.get('/api/direct-rentcast/api-diagnostic');
      console.log('API Status Check Result:', response.data);
      setApiStatus(response.data);
    } catch (err) {
      console.error('API status check failed:', err);
      setError('Failed to check API status. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl">Rentcast API Status</CardTitle>
        <CardDescription>
          Check the connection status of the Rentcast API integration
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {apiStatus && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex-shrink-0">
                {apiStatus.apiKey && apiStatus.tests.apiKeyValid ? (
                  <CheckCircle className="h-8 w-8 text-green-500" />
                ) : (
                  <XCircle className="h-8 w-8 text-red-500" />
                )}
              </div>
              <div>
                <h3 className="text-lg font-medium">API Configuration</h3>
                <div className="text-sm text-gray-500">
                  API Key Present: {apiStatus.apiKey ? "Yes" : "No"}
                </div>
                <div className="text-sm text-gray-500">
                  API Key Valid: {apiStatus.tests.apiKeyValid ? "Yes" : "No"}
                </div>
              </div>
            </div>
            
            <Separator />
            
            <div className="space-y-2">
              <h3 className="text-md font-medium">API Endpoint Tests</h3>
              
              <div className="p-3 bg-gray-50 rounded mb-2">
                <div className="font-medium">Base API URL</div>
                <div className="text-sm text-muted-foreground mt-1 font-mono">
                  {apiStatus.baseUrl || "Not configured"}
                </div>
              </div>
              
              {apiStatus.tests.listingsSearch && (
                <div className="p-3 bg-gray-50 rounded flex items-center justify-between">
                  <div>
                    <div className="font-medium">Listings Search Endpoint</div>
                    <div className="text-sm text-gray-500">
                      Status: {apiStatus.tests.listingsSearch.status || "Unknown"}
                    </div>
                  </div>
                  <Badge variant={apiStatus.tests.listingsSearch.success ? "default" : "destructive"}>
                    {apiStatus.tests.listingsSearch.success ? "Operational" : "Failed"}
                  </Badge>
                </div>
              )}
              
              {apiStatus.tests.apiStatus && (
                <div className="p-3 bg-gray-50 rounded flex items-center justify-between">
                  <div>
                    <div className="font-medium">API Root Endpoint</div>
                    <div className="text-sm text-gray-500">
                      Status: {apiStatus.tests.apiStatus.status || "Unknown"}
                    </div>
                  </div>
                  <Badge variant={apiStatus.tests.apiStatus.success ? "default" : "destructive"}>
                    {apiStatus.tests.apiStatus.success ? "Operational" : "Failed"}
                  </Badge>
                </div>
              )}
            </div>
            
            {(!apiStatus.apiKey || !apiStatus.tests.apiKeyValid) && (
              <Alert className="mt-4">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>API Key Issue Detected</AlertTitle>
                <AlertDescription>
                  The Rentcast API key is missing or invalid. Please check your environment settings
                  and make sure a valid API key is configured.
                </AlertDescription>
              </Alert>
            )}
            
            {(apiStatus.tests.listingsSearch && !apiStatus.tests.listingsSearch.success) && (
              <Alert className="mt-4" variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Listings Search API Issue</AlertTitle>
                <AlertDescription className="space-y-2">
                  <p className="font-medium">The listings search endpoint returned an error:</p>
                  <p>{apiStatus.tests.listingsSearch.error || "Unknown error"}</p>
                  {apiStatus.tests.listingsSearch.status && (
                    <p className="text-sm bg-gray-100 p-2 rounded">
                      Status Code: {apiStatus.tests.listingsSearch.status} {apiStatus.tests.listingsSearch.statusText}
                    </p>
                  )}
                </AlertDescription>
              </Alert>
            )}
            
            {(apiStatus.tests.apiStatus && !apiStatus.tests.apiStatus.success) && (
              <Alert className="mt-4" variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>API Root Endpoint Issue</AlertTitle>
                <AlertDescription className="space-y-2">
                  <p className="font-medium">The API root endpoint is not accessible:</p>
                  <p>{apiStatus.tests.apiStatus.error || "Unknown error"}</p>
                  {apiStatus.tests.apiStatus.status && (
                    <p className="text-sm bg-gray-100 p-2 rounded">
                      Status Code: {apiStatus.tests.apiStatus.status} {apiStatus.tests.apiStatus.statusText}
                    </p>
                  )}
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={checkApiStatus} disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Checking...
            </>
          ) : (
            <>
              <AlertCircle className="mr-2 h-4 w-4" />
              Check API Status
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}