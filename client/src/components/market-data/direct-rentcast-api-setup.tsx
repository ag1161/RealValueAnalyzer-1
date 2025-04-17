import { useState } from "react";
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
import { CheckCircle, AlertCircle, Clock, RefreshCw } from "lucide-react";

export function DirectRentcastApiSetup() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastChecked, setLastChecked] = useState<Date | null>(null);
  
  const handleTestConnection = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post('/api/direct-rentcast/test-api-key');
      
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
            The Rentcast.io API key is automatically loaded from your environment variables. 
            No manual setup is needed. If you encounter issues, please ensure the RENTCAST_API_KEY 
            is correctly set in your environment.
          </p>
        </div>
      </CardContent>
      <CardFooter>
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
      </CardFooter>
    </Card>
  );
}