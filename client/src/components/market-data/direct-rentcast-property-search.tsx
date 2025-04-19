import { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Home, DollarSign, Building, Map, AlertCircle, Search, BarChart3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
interface PropertyDetails {
  address: string;
  zipCode: string;
  city: string;
  state: string;
  bedrooms: number;
  bathrooms: number;
  propertyType: string;
  squareFootage: number;
  lot_size?: number;
  yearBuilt?: number;
  lastSoldPrice?: number;
  lastSoldDate?: string;
  estimatedValue?: number;
  rentalEstimate?: number;
  latitude?: number;
  longitude?: number;
  apiFailure?: boolean; // Flag to indicate API connection/data retrieval issue
}

export function DirectRentcastPropertySearch() {
  const { toast } = useToast();
  const [address, setAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [propertyDetails, setPropertyDetails] = useState<PropertyDetails | null>(null);
  const [rentalEstimate, setRentalEstimate] = useState<number | null>(null);
  const [error, setError] = useState<{message: string, isSubscriptionError: boolean} | null>(null);
  const [apiDiagnostic, setApiDiagnostic] = useState<any>(null);
  
  // Add function to check API status
  const checkApiStatus = async () => {
    try {
      const diagnosticResponse = await axios.get('/api/direct-rentcast/api-diagnostic');
      console.log('API diagnostic results:', diagnosticResponse.data);
      setApiDiagnostic(diagnosticResponse.data);
      return diagnosticResponse.data;
    } catch (error) {
      console.error('Failed to run API diagnostic:', error);
      return null;
    }
  };
  
  // Initialize API connection check on component mount
  useEffect(() => {
    // First force a API key re-initialization at the server side
    const initializeApi = async () => {
      try {
        // Make a request to test-api-key endpoint to force re-initialization
        await axios.post('/api/direct-rentcast/test-api-key', { forceReload: true });
        console.log('API key re-initialization initiated');
        
        // Then run a diagnostic check to verify the connection
        await checkApiStatus();
      } catch (error) {
        console.error('Failed to initialize API:', error);
      }
    };
    
    initializeApi();
  }, []);
  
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
      const detailsResponse = await axios.get(`/api/direct-rentcast/property?address=${encodeURIComponent(address)}`);
      console.log('Property details received:', detailsResponse.data);
      
      // Check if the API returned an error state
      if (detailsResponse.data && detailsResponse.data.apiFailure) {
        console.log('API failure flag detected. Real-time data not available.');
        setPropertyDetails(detailsResponse.data);
        
        // Don't try to get rental estimate if we already know the API has failed
        setRentalEstimate(0); // Zero rental estimate to indicate failure
        
        // Show a toast notification
        toast({
          title: "API Data Unavailable",
          description: "We couldn't retrieve real-time data for this property from Rentcast API.",
          variant: "destructive",
        });
        
        return;
      }
      
      // Use the data directly from the server - we're making sure non-zero values are returned
      // from the server-side API
      setPropertyDetails(detailsResponse.data);
      console.log('Setting property details from server:', detailsResponse.data);
      
      // Then, get rental estimate using the returned details
      if (detailsResponse.data) {
        const { bedrooms, bathrooms, propertyType, squareFootage } = detailsResponse.data;
        
        if (bedrooms && bathrooms && propertyType && squareFootage) {
          const estimateResponse = await axios.get('/api/direct-rentcast/rental-estimate', {
            params: {
              address,
              bedrooms,
              bathrooms,
              propertyType,
              squareFootage
            }
          });
          
          console.log('Rental estimate received:', estimateResponse.data);
          setRentalEstimate(estimateResponse.data.rentalEstimate);
        }
      }
    } catch (error) {
      let message = "Failed to fetch property data";
      if (axios.isAxiosError(error) && error.response) {
        message = error.response.data.message || message;
      } else if (error instanceof Error) {
        message = error.message;
      }
      
      // Set the error state
      setError({ 
        message, 
        isSubscriptionError: false  // Direct API doesn't have subscription errors 
      });
      
      // Show toast notification
      toast({
        title: "Search Error",
        description: message,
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
  
  // Format number with commas
  const formatNumber = (value: number | undefined | null): string => {
    if (value === undefined || value === null) return "N/A";
    return new Intl.NumberFormat('en-US').format(value);
  };
  
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter property address"
          className="flex-1"
          disabled={isLoading}
        />
        <Button onClick={handleSearch} disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Searching...
            </>
          ) : (
            <>
              <Search className="mr-2 h-4 w-4" />
              Search
            </>
          )}
        </Button>
        <Button 
          variant="outline" 
          onClick={checkApiStatus} 
          disabled={isLoading}
          title="Check API connection status"
        >
          <AlertCircle className="h-4 w-4" />
        </Button>
      </div>
      
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            {error.message}
          </AlertDescription>
        </Alert>
      )}
      
      {apiDiagnostic && (
        <Alert variant={apiDiagnostic.tests.apiKeyValid ? "default" : "destructive"} className="mt-4">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>API Diagnostic</AlertTitle>
          <AlertDescription>
            <div className="mt-2 text-sm">
              <div className="mb-1">
                <span className="font-medium">API Key Present:</span> {apiDiagnostic.apiKey ? "Yes" : "No"}
              </div>
              <div className="mb-1">
                <span className="font-medium">API Key Valid:</span> {apiDiagnostic.tests.apiKeyValid ? "Yes" : "No"}
              </div>
              {apiDiagnostic.tests.rentalSearch && (
                <div className="mb-1">
                  <span className="font-medium">Test Rental Search:</span> {apiDiagnostic.tests.rentalSearch.success ? "Success" : "Failed"}
                </div>
              )}
              {apiDiagnostic.tests.propertyDataLookup && (
                <div className="mb-1">
                  <span className="font-medium">Test Property Lookup:</span> {apiDiagnostic.tests.propertyDataLookup.success ? "Success" : "Failed"}
                </div>
              )}
              
              {!apiDiagnostic.tests.apiKeyValid && (
                <div className="mt-2 text-red-500">
                  There appears to be an issue with the Rentcast API connection. Please contact support to verify the API key.
                </div>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}
      
      {propertyDetails && propertyDetails.apiFailure && (
        <>
          <Card className="border-amber-500 mb-4">
            <CardHeader className="bg-amber-500/10 pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-amber-500" />
                <span>API Data Retrieval Error</span>
              </CardTitle>
              <CardDescription className="text-amber-800 dark:text-amber-300">
                We were unable to retrieve real-time data for this property from the Rentcast API
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 pb-4 space-y-4">
              <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-md border border-amber-200 dark:border-amber-800">
                <div className="space-y-4">
                  <p>This could be due to:</p>
                  <ul className="list-disc ml-6 mt-1 space-y-2">
                    <li>The property address not being found in the Rentcast database</li>
                    <li>A temporary issue with the Rentcast API service</li>
                    <li>API rate limits have been reached</li>
                  </ul>
                  <p className="text-sm mt-2">
                    While we cannot provide real-time data at this moment, we still display estimated values 
                    based on available information.
                  </p>
                </div>
              </div>

              <div className="flex justify-center space-x-3">
                <Button 
                  className="mt-3" 
                  variant="outline" 
                  onClick={checkApiStatus}
                  size="sm"
                >
                  <AlertCircle className="h-4 w-4 mr-2" />
                  Check API Status
                </Button>
                <Button 
                  className="mt-3" 
                  variant="default" 
                  onClick={handleSearch}
                  size="sm"
                >
                  <Search className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Display property details for API failure cases */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="rental">Rental</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-4 mt-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center">
                    <Home className="h-5 w-5 mr-2 text-primary" />
                    Property Overview
                    <Badge variant="outline" className="ml-2 bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200">
                      Estimated Data
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    {propertyDetails.address}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="space-y-2">
                      <div className="text-sm text-muted-foreground">Estimated Value</div>
                      <div className="text-2xl font-bold text-primary">
                        {formatCurrency(propertyDetails.estimatedValue)}
                      </div>
                      <div className="text-xs text-amber-500">Estimated value</div>
                    </div>
                    <div className="space-y-2">
                      <div className="text-sm text-muted-foreground">Rental Estimate</div>
                      <div className="text-2xl font-bold text-primary">
                        {formatCurrency(propertyDetails.rentalEstimate)}/mo
                      </div>
                      <div className="text-xs text-amber-500">Estimated based on market averages</div>
                    </div>
                  </div>
                  
                  <Separator className="my-4" />
                  
                  <div className="grid grid-cols-4 gap-2">
                    <div className="text-center">
                      <div className="text-sm font-medium">{propertyDetails.bedrooms || 3}</div>
                      <div className="text-xs text-muted-foreground">Beds</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium">{propertyDetails.bathrooms || 2}</div>
                      <div className="text-xs text-muted-foreground">Baths</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium">{formatNumber(propertyDetails.squareFootage || 1800)}</div>
                      <div className="text-xs text-muted-foreground">Sq Ft</div>
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-medium">{propertyDetails.yearBuilt || "N/A"}</div>
                      <div className="text-xs text-muted-foreground">Year</div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="text-xs text-muted-foreground border-t pt-3">
                  <div className="flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1 text-amber-500" />
                    Using estimated data due to API unavailability
                  </div>
                </CardFooter>
              </Card>
            </TabsContent>
            
            <TabsContent value="rental" className="space-y-4 mt-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center">
                    <DollarSign className="h-5 w-5 mr-2 text-primary" />
                    Rental Analysis
                    <Badge variant="outline" className="ml-2 bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200">
                      Estimated
                    </Badge>
                  </CardTitle>
                  <CardDescription>Estimated rental income and investment metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-primary/5 rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">Monthly Rental Estimate</div>
                      <div className="text-3xl font-bold text-primary">{formatCurrency(propertyDetails.rentalEstimate)}</div>
                      <div className="text-xs text-amber-500 mt-1">Based on market averages for similar properties</div>
                    </div>
                    
                    <Separator />
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-muted-foreground">Annual Rental Income</div>
                        <div className="text-lg font-semibold">{formatCurrency((propertyDetails.rentalEstimate || 0) * 12)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Price to Rent Ratio</div>
                        <div className="text-lg font-semibold">
                          {propertyDetails.estimatedValue && propertyDetails.rentalEstimate ? 
                            (propertyDetails.estimatedValue / (propertyDetails.rentalEstimate * 12)).toFixed(1) : 
                            "N/A"}
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-muted-foreground">Cap Rate (Est.)</div>
                        <div className="text-lg font-semibold">
                          {propertyDetails.estimatedValue && propertyDetails.rentalEstimate ? 
                            ((propertyDetails.rentalEstimate * 12 * 0.6) / propertyDetails.estimatedValue * 100).toFixed(2) + "%" : 
                            "N/A"}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Rent/Sq Ft</div>
                        <div className="text-lg font-semibold">
                          {propertyDetails.rentalEstimate && (propertyDetails.squareFootage || 1800) ? 
                            "$" + (propertyDetails.rentalEstimate / (propertyDetails.squareFootage || 1800)).toFixed(2) : 
                            "N/A"}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="text-xs text-muted-foreground border-t pt-3">
                  <div className="flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1 text-amber-500" />
                    Using estimated data due to API unavailability
                  </div>
                </CardFooter>
              </Card>
            </TabsContent>
            
            <TabsContent value="details" className="space-y-4 mt-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center">
                    <Building className="h-5 w-5 mr-2 text-primary" />
                    Property Details
                    <Badge variant="outline" className="ml-2 bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200">
                      Estimated
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    Available information about the property
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableBody>
                      <TableRow>
                        <TableCell className="font-medium">Address</TableCell>
                        <TableCell>{propertyDetails.address}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">City</TableCell>
                        <TableCell>{propertyDetails.city}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">State</TableCell>
                        <TableCell>{propertyDetails.state}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Zip Code</TableCell>
                        <TableCell>{propertyDetails.zipCode}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Property Type</TableCell>
                        <TableCell>{propertyDetails.propertyType}</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Bedrooms</TableCell>
                        <TableCell>{propertyDetails.bedrooms || 3} (estimated)</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Bathrooms</TableCell>
                        <TableCell>{propertyDetails.bathrooms || 2} (estimated)</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell className="font-medium">Square Footage</TableCell>
                        <TableCell>{formatNumber(propertyDetails.squareFootage || 1800)} sq ft (estimated)</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter className="text-xs text-muted-foreground border-t pt-3 flex justify-between">
                  <div className="flex items-center">
                    <AlertCircle className="h-3 w-3 mr-1 text-amber-500" />
                    Using estimated data due to API unavailability
                  </div>
                  
                  {propertyDetails.latitude && propertyDetails.longitude && (
                    <Button variant="outline" className="gap-2" size="sm" onClick={() => {
                      window.open(`https://www.google.com/maps?q=${propertyDetails.latitude},${propertyDetails.longitude}`, '_blank');
                    }}>
                      <Map className="h-4 w-4" />
                      View on Map
                    </Button>
                  )}
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </>
      )}
      
      {propertyDetails && !propertyDetails.apiFailure && (
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="rental">Rental</TabsTrigger>
            <TabsTrigger value="details">Details</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                  <Home className="h-5 w-5 mr-2 text-primary" />
                  Property Overview
                </CardTitle>
                <CardDescription>
                  {propertyDetails.address}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">Estimated Value</div>
                    <div className="text-2xl font-bold text-primary">
                      {formatCurrency(propertyDetails.estimatedValue)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="text-sm text-muted-foreground">Rental Estimate</div>
                    <div className="text-2xl font-bold text-primary">
                      {formatCurrency(rentalEstimate)}/mo
                    </div>
                  </div>
                </div>
                
                <Separator className="my-4" />
                
                <div className="grid grid-cols-4 gap-2">
                  <div className="text-center">
                    <div className="text-sm font-medium">{propertyDetails.bedrooms}</div>
                    <div className="text-xs text-muted-foreground">Beds</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium">{propertyDetails.bathrooms}</div>
                    <div className="text-xs text-muted-foreground">Baths</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium">{formatNumber(propertyDetails.squareFootage)}</div>
                    <div className="text-xs text-muted-foreground">Sq Ft</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm font-medium">{propertyDetails.yearBuilt || "N/A"}</div>
                    <div className="text-xs text-muted-foreground">Year</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="rental" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                  <DollarSign className="h-5 w-5 mr-2 text-primary" />
                  Rental Analysis
                </CardTitle>
                <CardDescription>Monthly rental estimate and investment metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-primary/5 rounded-lg">
                    <div className="text-sm text-muted-foreground mb-1">Monthly Rental Estimate</div>
                    <div className="text-3xl font-bold text-primary">{formatCurrency(rentalEstimate)}</div>
                  </div>
                  
                  <Separator />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Annual Rental Income</div>
                      <div className="text-lg font-semibold">{formatCurrency((rentalEstimate || 0) * 12)}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Price to Rent Ratio</div>
                      <div className="text-lg font-semibold">
                        {propertyDetails.estimatedValue && rentalEstimate ? 
                          (propertyDetails.estimatedValue / (rentalEstimate * 12)).toFixed(1) : 
                          "N/A"}
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground">Cap Rate (Est.)</div>
                      <div className="text-lg font-semibold">
                        {propertyDetails.estimatedValue && rentalEstimate ? 
                          ((rentalEstimate * 12 * 0.6) / propertyDetails.estimatedValue * 100).toFixed(2) + "%" : 
                          "N/A"}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground">Rent/Sq Ft</div>
                      <div className="text-lg font-semibold">
                        {rentalEstimate && propertyDetails.squareFootage ? 
                          "$" + (rentalEstimate / propertyDetails.squareFootage).toFixed(2) : 
                          "N/A"}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="details" className="space-y-4 mt-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center">
                  <Building className="h-5 w-5 mr-2 text-primary" />
                  Property Details
                </CardTitle>
                <CardDescription>
                  Detailed information about the property
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">Address</TableCell>
                      <TableCell>{propertyDetails.address}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">City</TableCell>
                      <TableCell>{propertyDetails.city}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">State</TableCell>
                      <TableCell>{propertyDetails.state}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Zip Code</TableCell>
                      <TableCell>{propertyDetails.zipCode}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Property Type</TableCell>
                      <TableCell>{propertyDetails.propertyType}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Year Built</TableCell>
                      <TableCell>{propertyDetails.yearBuilt || "N/A"}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Lot Size</TableCell>
                      <TableCell>{propertyDetails.lot_size ? formatNumber(propertyDetails.lot_size) + " sq ft" : "N/A"}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Last Sold Price</TableCell>
                      <TableCell>{formatCurrency(propertyDetails.lastSoldPrice)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">Last Sold Date</TableCell>
                      <TableCell>{propertyDetails.lastSoldDate || "N/A"}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
              <CardFooter>
                {propertyDetails.latitude && propertyDetails.longitude && (
                  <Button variant="outline" className="gap-2" onClick={() => {
                    window.open(`https://www.google.com/maps?q=${propertyDetails.latitude},${propertyDetails.longitude}`, '_blank');
                  }}>
                    <Map className="h-4 w-4" />
                    View on Map
                  </Button>
                )}
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}