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
              <h3 className="text-md font-medium">Endpoint Tests</h3>
              
              {apiStatus.tests.rentalSearch && (
                <div className="p-3 bg-gray-50 rounded flex items-center justify-between">
                  <div>
                    <div className="font-medium">Rental Search Endpoint</div>
                    <div className="text-sm text-gray-500">
                      Status: {apiStatus.tests.rentalSearch.status || "Unknown"}
                    </div>
                  </div>
                  <Badge variant={apiStatus.tests.rentalSearch.success ? "default" : "destructive"}>
                    {apiStatus.tests.rentalSearch.success ? "Operational" : "Failed"}
                  </Badge>
                </div>
              )}
              
              {apiStatus.tests.propertyDataLookup && (
                <div className="p-3 bg-gray-50 rounded flex items-center justify-between">
                  <div>
                    <div className="font-medium">Property Data Endpoint</div>
                    <div className="text-sm text-gray-500">
                      Status: {apiStatus.tests.propertyDataLookup.status || "Unknown"}
                    </div>
                  </div>
                  <Badge variant={apiStatus.tests.propertyDataLookup.success ? "default" : "destructive"}>
                    {apiStatus.tests.propertyDataLookup.success ? "Operational" : "Failed"}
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
            
            {(apiStatus.tests.rentalSearch && !apiStatus.tests.rentalSearch.success) && (
              <Alert className="mt-4" variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Rental Search API Issue</AlertTitle>
                <AlertDescription>
                  The rental search endpoint is not responding correctly: 
                  {apiStatus.tests.rentalSearch.error || "Unknown error"}
                </AlertDescription>
              </Alert>
            )}
            
            {(apiStatus.tests.propertyDataLookup && !apiStatus.tests.propertyDataLookup.success) && (
              <Alert className="mt-4" variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Property Data API Issue</AlertTitle>
                <AlertDescription>
                  The property data endpoint is not responding correctly: 
                  {apiStatus.tests.propertyDataLookup.error || "Unknown error"}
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