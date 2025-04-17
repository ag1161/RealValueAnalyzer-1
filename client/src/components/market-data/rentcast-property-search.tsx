import { useState } from "react";
import axios from "axios";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { PropertyDetails } from "@/hooks/use-real-estate-api";
import { 
  BedDouble, 
  Bath, 
  Home, 
  Ruler, 
  Calendar, 
  DollarSign, 
  MapPin, 
  AlertCircle, 
  ExternalLink,
  AlertTriangle,
  ShieldAlert
} from "lucide-react";

export function RentcastPropertySearch() {
  const { toast } = useToast();
  const [address, setAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [propertyDetails, setPropertyDetails] = useState<PropertyDetails | null>(null);
  const [rentalEstimate, setRentalEstimate] = useState<number | null>(null);
  const [error, setError] = useState<{message: string, isSubscriptionError: boolean} | null>(null);
  
  // Helper to determine if the error is a subscription error
  const checkSubscriptionError = (message: string): boolean => {
    return message.includes("not subscribed") || 
           message.includes("401") || 
           message.includes("403") || 
           message.includes("unauthorized");
  };
  
  const handleSearch = async () => {
    if (!address) {
      toast({
        title: "Address Required",
        description: "Please enter a property address to search",
        variant: "destructive",
      });
      return;
    }
    
    // Reset previous errors and data
    setError(null);
    setIsLoading(true);
    
    try {
      // First, get property details
      const detailsResponse = await axios.get(`/api/rentcast/property?address=${encodeURIComponent(address)}`);
      setPropertyDetails(detailsResponse.data);
      
      // Then, get rental estimate using the returned details
      if (detailsResponse.data) {
        const { bedrooms, bathrooms, propertyType, squareFootage } = detailsResponse.data;
        
        if (bedrooms && bathrooms && propertyType && squareFootage) {
          const estimateResponse = await axios.get('/api/rentcast/rental-estimate', {
            params: {
              address,
              bedrooms,
              bathrooms,
              propertyType,
              squareFootage
            }
          });
          
          setRentalEstimate(estimateResponse.data);
        }
      }
    } catch (error) {
      let message = "Failed to fetch property data";
      if (axios.isAxiosError(error) && error.response) {
        message = error.response.data.message || message;
      } else if (error instanceof Error) {
        message = error.message;
      }
      
      // Check if it's a subscription error
      const isSubscriptionError = checkSubscriptionError(message);
      
      // Set the error state
      setError({ 
        message, 
        isSubscriptionError 
      });
      
      // Show toast notification
      toast({
        title: isSubscriptionError ? "API Subscription Required" : "Search Error",
        description: isSubscriptionError 
          ? "The RentCast API requires an active subscription. See details below."
          : message,
        variant: "destructive",
      });
      
      setPropertyDetails(null);
      setRentalEstimate(null);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Format currency
  const formatCurrency = (value: number | undefined | null): string => {
    if (value === undefined || value === null) return "N/A";
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(value);
  };
  
  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="address">Property Address</Label>
          <div className="flex space-x-2">
            <Input
              id="address"
              placeholder="Enter full property address (e.g. 123 Main St, New York, NY 10001)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={handleSearch} 
              disabled={isLoading || !address}
            >
              {isLoading ? "Searching..." : "Search"}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Enter a complete address including street, city, state, and zip code for best results
          </p>
        </div>
      </div>
      
      {isLoading ? (
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
            <Separator />
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </CardContent>
        </Card>
      ) : propertyDetails ? (
        <Card>
          <CardHeader>
            <CardTitle>{propertyDetails.address}</CardTitle>
            <CardDescription>
              {propertyDetails.city}, {propertyDetails.state} {propertyDetails.zipCode}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex flex-col space-y-1">
                <span className="text-sm text-muted-foreground flex items-center">
                  <BedDouble className="h-4 w-4 mr-1" /> Bedrooms
                </span>
                <span className="text-xl font-semibold">{propertyDetails.bedrooms}</span>
              </div>
              <div className="flex flex-col space-y-1">
                <span className="text-sm text-muted-foreground flex items-center">
                  <Bath className="h-4 w-4 mr-1" /> Bathrooms
                </span>
                <span className="text-xl font-semibold">{propertyDetails.bathrooms}</span>
              </div>
              <div className="flex flex-col space-y-1">
                <span className="text-sm text-muted-foreground flex items-center">
                  <Home className="h-4 w-4 mr-1" /> Type
                </span>
                <span className="text-xl font-semibold capitalize">{propertyDetails.propertyType}</span>
              </div>
              <div className="flex flex-col space-y-1">
                <span className="text-sm text-muted-foreground flex items-center">
                  <Ruler className="h-4 w-4 mr-1" /> Square Ft
                </span>
                <span className="text-xl font-semibold">
                  {propertyDetails.squareFootage.toLocaleString()}
                </span>
              </div>
            </div>
            
            <Separator />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Property Details</h3>
                
                {propertyDetails.yearBuilt && (
                  <div className="flex justify-between">
                    <span className="flex items-center text-muted-foreground">
                      <Calendar className="h-4 w-4 mr-2" /> Year Built
                    </span>
                    <span>{propertyDetails.yearBuilt}</span>
                  </div>
                )}
                
                {propertyDetails.lot_size && (
                  <div className="flex justify-between">
                    <span className="flex items-center text-muted-foreground">
                      <MapPin className="h-4 w-4 mr-2" /> Lot Size
                    </span>
                    <span>{propertyDetails.lot_size.toLocaleString()} sq ft</span>
                  </div>
                )}
                
                {propertyDetails.lastSoldPrice && (
                  <div className="flex justify-between">
                    <span className="flex items-center text-muted-foreground">
                      <DollarSign className="h-4 w-4 mr-2" /> Last Sold Price
                    </span>
                    <span>{formatCurrency(propertyDetails.lastSoldPrice)}</span>
                  </div>
                )}
                
                {propertyDetails.lastSoldDate && (
                  <div className="flex justify-between">
                    <span className="flex items-center text-muted-foreground">
                      <Calendar className="h-4 w-4 mr-2" /> Last Sold Date
                    </span>
                    <span>{new Date(propertyDetails.lastSoldDate).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
              
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Valuation & Income</h3>
                
                <div className="flex justify-between">
                  <span className="flex items-center text-muted-foreground">
                    <DollarSign className="h-4 w-4 mr-2" /> Estimated Value
                  </span>
                  <span className="font-medium">
                    {formatCurrency(propertyDetails.estimatedValue)}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="flex items-center text-muted-foreground">
                    <DollarSign className="h-4 w-4 mr-2" /> Monthly Rental Estimate
                  </span>
                  <span className="font-medium text-green-600">
                    {formatCurrency(rentalEstimate || propertyDetails.rentalEstimate)}
                  </span>
                </div>
                
                {rentalEstimate && (
                  <div className="flex justify-between">
                    <span className="flex items-center text-muted-foreground">
                      <DollarSign className="h-4 w-4 mr-2" /> Annual Rental Income
                    </span>
                    <span className="font-medium text-green-600">
                      {formatCurrency((rentalEstimate || 0) * 12)}
                    </span>
                  </div>
                )}
                
                {propertyDetails.estimatedValue && rentalEstimate && (
                  <div className="flex justify-between">
                    <span className="flex items-center text-muted-foreground">
                      <DollarSign className="h-4 w-4 mr-2" /> Gross Yield
                    </span>
                    <span className="font-medium">
                      {((rentalEstimate * 12 / propertyDetails.estimatedValue) * 100).toFixed(2)}%
                    </span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
          <CardFooter className="text-sm text-muted-foreground">
            Data provided by RentCast API
          </CardFooter>
        </Card>
      ) : error ? (
        <div className="space-y-4">
          {!error.isSubscriptionError ? (
            <Alert variant="destructive" className="space-y-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-1" />
                <div>
                  <AlertTitle>Search Error</AlertTitle>
                  <AlertDescription>
                    {error.message}
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          ) : (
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
                        <li>Return here and try your property search again</li>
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
        <div className="text-center py-8 border rounded-lg bg-muted/20">
          <p className="text-muted-foreground">
            Search for a property to see rental estimates and property details
          </p>
        </div>
      )}
    </div>
  );
}