import { useState } from "react";
import { useRealEstateApi, PropertyDetails } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart3, 
  Home, 
  Calendar, 
  DollarSign, 
  MapPin, 
  Square, 
  LandPlot, 
  Bed, 
  Bath,
  Building, 
  ArrowUpDown, 
  AlertCircle
} from "lucide-react";

export function PropertySearch() {
  const { 
    getPropertyDetailsMutation, 
    getRentalEstimateMutation, 
    getComparablePropertiesMutation 
  } = useRealEstateApi();
  
  const [address, setAddress] = useState("");
  const [activeTab, setActiveTab] = useState("property");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (address.trim()) {
      getPropertyDetailsMutation.mutate(address);
    }
  };

  const handleRentalEstimateClick = () => {
    if (getPropertyDetailsMutation.data) {
      getRentalEstimateMutation.mutate({
        address: getPropertyDetailsMutation.data.address,
        bedrooms: getPropertyDetailsMutation.data.bedrooms,
        bathrooms: getPropertyDetailsMutation.data.bathrooms,
        propertyType: getPropertyDetailsMutation.data.propertyType,
        squareFootage: getPropertyDetailsMutation.data.squareFootage
      });
    }
  };

  const handleComparablesClick = () => {
    if (getPropertyDetailsMutation.data) {
      getComparablePropertiesMutation.mutate({
        address: getPropertyDetailsMutation.data.address,
        radius: 1,
        limit: 5
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="md:w-2/3 lg:w-1/2">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="flex-1">
            <Input
              placeholder="Enter property address (e.g., 123 Main St, San Francisco, CA)"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full"
            />
          </div>
          <Button 
            type="submit" 
            disabled={!address.trim() || getPropertyDetailsMutation.isPending}
          >
            Search
          </Button>
        </form>
      </div>
      
      {getPropertyDetailsMutation.isPending ? (
        <PropertyDetailsSkeleton />
      ) : getPropertyDetailsMutation.data ? (
        <div className="space-y-6">
          <Tabs defaultValue="property" onValueChange={setActiveTab} value={activeTab}>
            <TabsList className="grid grid-cols-2">
              <TabsTrigger value="property">Property Details</TabsTrigger>
              <TabsTrigger value="valuation">Valuation</TabsTrigger>
            </TabsList>
            
            <TabsContent value="property" className="space-y-4 mt-4">
              <PropertyDetailCard propertyDetails={getPropertyDetailsMutation.data} />
              
              <div className="flex flex-wrap gap-2">
                <Button onClick={handleRentalEstimateClick} variant="outline" size="sm"
                  disabled={getRentalEstimateMutation.isPending}>
                  Get Rental Estimate
                </Button>
                <Button onClick={handleComparablesClick} variant="outline" size="sm"
                  disabled={getComparablePropertiesMutation.isPending}>
                  Find Comparable Properties
                </Button>
              </div>
            </TabsContent>
            
            <TabsContent value="valuation" className="space-y-4 mt-4">
              <ValuationCard propertyDetails={getPropertyDetailsMutation.data} />
              
              {/* Rental Estimate Result */}
              {getRentalEstimateMutation.isPending ? (
                <Card>
                  <CardContent className="pt-6">
                    <Skeleton className="h-6 w-24 mb-2" />
                    <Skeleton className="h-8 w-32" />
                  </CardContent>
                </Card>
              ) : getRentalEstimateMutation.data ? (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Rental Estimate</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-primary" />
                      <span className="text-2xl font-bold">
                        ${getRentalEstimateMutation.data.toLocaleString()}/month
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Based on similar properties in the area
                    </p>
                  </CardContent>
                </Card>
              ) : getRentalEstimateMutation.isError ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Failed to get rental estimate: {getRentalEstimateMutation.error?.message}
                  </AlertDescription>
                </Alert>
              ) : null}
              
              {/* Comparable Properties Results */}
              {getComparablePropertiesMutation.isPending ? (
                <Card>
                  <CardContent className="pt-6">
                    <Skeleton className="h-6 w-24 mb-4" />
                    <Skeleton className="h-16 w-full mb-3" />
                    <Skeleton className="h-16 w-full" />
                  </CardContent>
                </Card>
              ) : getComparablePropertiesMutation.data && getComparablePropertiesMutation.data.length > 0 ? (
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg">Comparable Properties</CardTitle>
                    <CardDescription>
                      Similar properties in the area (within 1 mile)
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {getComparablePropertiesMutation.data.map((comp, idx) => (
                        <div key={idx} className="border-b last:border-0 pb-3 last:pb-0">
                          <div className="flex justify-between mb-1">
                            <div className="font-medium">{comp.address}</div>
                            <div className="font-bold">${comp.price.toLocaleString()}</div>
                          </div>
                          <div className="flex text-sm text-muted-foreground gap-x-4">
                            <span className="flex items-center gap-1">
                              <Bed className="h-3 w-3" /> {comp.bedrooms}
                            </span>
                            <span className="flex items-center gap-1">
                              <Bath className="h-3 w-3" /> {comp.bathrooms}
                            </span>
                            <span className="flex items-center gap-1">
                              <Square className="h-3 w-3" /> {comp.squareFootage.toLocaleString()} sq ft
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" /> ${comp.pricePerSqFt}/sq ft
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ) : getComparablePropertiesMutation.isError ? (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Failed to find comparable properties: {getComparablePropertiesMutation.error?.message}
                  </AlertDescription>
                </Alert>
              ) : null}
            </TabsContent>
          </Tabs>
        </div>
      ) : getPropertyDetailsMutation.isError ? (
        <div className="p-6 text-center text-muted-foreground">
          <p>Error finding property details.</p>
          <p className="text-sm">{getPropertyDetailsMutation.error?.message}</p>
        </div>
      ) : (
        <div className="p-6 text-center text-muted-foreground">
          <Home className="mx-auto h-12 w-12 opacity-20" />
          <p className="mt-2">Enter a property address to see detailed information</p>
        </div>
      )}
    </div>
  );
}

function PropertyDetailsSkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <Skeleton className="h-6 w-48 mb-4" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-20" />
            <Skeleton className="h-20" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function PropertyDetailCard({ propertyDetails }: { propertyDetails: PropertyDetails }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>{propertyDetails.address}</CardTitle>
        <CardDescription>
          {propertyDetails.city}, {propertyDetails.state} {propertyDetails.zipCode}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <Bed className="h-4 w-4" /> Bedrooms
            </div>
            <div className="font-medium">{propertyDetails.bedrooms}</div>
          </div>
          
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <Bath className="h-4 w-4" /> Bathrooms
            </div>
            <div className="font-medium">{propertyDetails.bathrooms}</div>
          </div>
          
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <Building className="h-4 w-4" /> Property Type
            </div>
            <div className="font-medium capitalize">{propertyDetails.propertyType}</div>
          </div>
          
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground flex items-center gap-1">
              <Square className="h-4 w-4" /> Square Footage
            </div>
            <div className="font-medium">{propertyDetails.squareFootage.toLocaleString()} sq ft</div>
          </div>
          
          {propertyDetails.lot_size && (
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground flex items-center gap-1">
                <LandPlot className="h-4 w-4" /> Lot Size
              </div>
              <div className="font-medium">{propertyDetails.lot_size.toLocaleString()} sq ft</div>
            </div>
          )}
          
          {propertyDetails.yearBuilt && (
            <div className="space-y-1">
              <div className="text-sm text-muted-foreground flex items-center gap-1">
                <Calendar className="h-4 w-4" /> Year Built
              </div>
              <div className="font-medium">{propertyDetails.yearBuilt}</div>
            </div>
          )}
        </div>

        {propertyDetails.lastSoldPrice && propertyDetails.lastSoldDate && (
          <div className="mt-4 pt-4 border-t">
            <div className="text-sm text-muted-foreground">Last Sold</div>
            <div className="font-medium">${propertyDetails.lastSoldPrice.toLocaleString()} on {new Date(propertyDetails.lastSoldDate).toLocaleDateString()}</div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ValuationCard({ propertyDetails }: { propertyDetails: PropertyDetails }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Property Valuation</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {propertyDetails.estimatedValue ? (
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Estimated Market Value</div>
            <div className="text-2xl font-bold">${propertyDetails.estimatedValue.toLocaleString()}</div>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">Estimated value unavailable</div>
        )}
        
        {propertyDetails.rentalEstimate ? (
          <div className="space-y-1">
            <div className="text-sm text-muted-foreground">Estimated Monthly Rent</div>
            <div className="text-2xl font-bold">${propertyDetails.rentalEstimate.toLocaleString()}/month</div>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground">Rental estimate unavailable</div>
        )}
        
        {propertyDetails.estimatedValue && propertyDetails.rentalEstimate && (
          <div className="space-y-1 pt-2 border-t">
            <div className="text-sm text-muted-foreground">Gross Yield</div>
            <div className="font-medium">
              {((propertyDetails.rentalEstimate * 12 / propertyDetails.estimatedValue) * 100).toFixed(2)}%
            </div>
          </div>
        )}
        
        {propertyDetails.latitude && propertyDetails.longitude && (
          <div className="pt-3 pb-1">
            <a 
              href={`https://www.google.com/maps?q=${propertyDetails.latitude},${propertyDetails.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-sm text-primary"
            >
              <MapPin className="h-3 w-3 mr-1" /> View on map
            </a>
          </div>
        )}
      </CardContent>
    </Card>
  );
}