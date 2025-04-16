import { useState } from "react";
import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Home, DollarSign, Pencil, Building } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PropertyDetails, ComparableProperty } from "@/hooks/use-real-estate-api";

export function PropertySearch() {
  const {
    getPropertyMutation,
    getRentalEstimateMutation,
    getComparablePropertiesMutation
  } = useRealEstateApi();

  const [address, setAddress] = useState("");
  const [bedrooms, setBedrooms] = useState<number>(3);
  const [bathrooms, setBathrooms] = useState<number>(2);
  const [propertyType, setPropertyType] = useState<string>("single_family");
  const [squareFootage, setSquareFootage] = useState<number>(1500);
  const [radius, setRadius] = useState<number>(1);

  const [activeTab, setActiveTab] = useState("property-details");

  const handlePropertySearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (address.trim()) {
      getPropertyMutation.mutate(address);
    }
  };

  const handleRentalEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    if (address.trim()) {
      getRentalEstimateMutation.mutate({
        address,
        bedrooms,
        bathrooms,
        propertyType,
        squareFootage
      });
    }
  };

  const handleComparableSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (address.trim()) {
      getComparablePropertiesMutation.mutate({
        address,
        radius
      });
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const propertyDetails = getPropertyMutation.data;
  const rentalEstimate = getRentalEstimateMutation.data?.rentalEstimate;
  const comparableProperties = getComparablePropertiesMutation.data;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="md:col-span-2">
          <form onSubmit={handlePropertySearch} className="flex gap-2">
            <div className="flex-1">
              <Input
                placeholder="Enter property address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full"
              />
            </div>
            <Button 
              type="submit" 
              disabled={!address.trim() || getPropertyMutation.isPending}
            >
              Search
            </Button>
          </form>
        </div>
        
        <div className="flex justify-start md:justify-end">
          <Select value={activeTab} onValueChange={setActiveTab}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select view" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="property-details">Property Details</SelectItem>
              <SelectItem value="rental-estimate">Rental Estimate</SelectItem>
              <SelectItem value="comparable-properties">Comparable Properties</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="property-details">
            <Home className="mr-2 h-4 w-4" />
            Details
          </TabsTrigger>
          <TabsTrigger value="rental-estimate">
            <DollarSign className="mr-2 h-4 w-4" />
            Rental
          </TabsTrigger>
          <TabsTrigger value="comparable-properties">
            <Building className="mr-2 h-4 w-4" />
            Comps
          </TabsTrigger>
        </TabsList>

        <TabsContent value="property-details" className="space-y-4">
          {getPropertyMutation.isPending ? (
            <PropertyDetailsSkeleton />
          ) : propertyDetails ? (
            <div className="grid gap-4 md:grid-cols-2">
              <PropertyDetailCard propertyDetails={propertyDetails} />
              <ValuationCard propertyDetails={propertyDetails} />
            </div>
          ) : getPropertyMutation.isError ? (
            <div className="p-6 text-center text-muted-foreground">
              <p>Error loading property details.</p>
              <p className="text-sm">{getPropertyMutation.error?.message}</p>
            </div>
          ) : (
            <div className="p-6 text-center text-muted-foreground">
              <Home className="mx-auto h-12 w-12 opacity-20" />
              <p className="mt-2">Enter an address to view property details</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="rental-estimate" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="md:col-span-2">
              <CardContent className="pt-6">
                <form onSubmit={handleRentalEstimate} className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="bedrooms">Bedrooms</Label>
                      <Select 
                        value={bedrooms.toString()} 
                        onValueChange={(value) => setBedrooms(parseInt(value))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Bedrooms" />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5, 6].map((num) => (
                            <SelectItem key={num} value={num.toString()}>
                              {num} {num === 1 ? 'Bedroom' : 'Bedrooms'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="bathrooms">Bathrooms</Label>
                      <Select 
                        value={bathrooms.toString()} 
                        onValueChange={(value) => setBathrooms(parseInt(value))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Bathrooms" />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 1.5, 2, 2.5, 3, 3.5, 4].map((num) => (
                            <SelectItem key={num} value={num.toString()}>
                              {num} {num === 1 ? 'Bathroom' : 'Bathrooms'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="propertyType">Property Type</Label>
                      <Select 
                        value={propertyType} 
                        onValueChange={setPropertyType}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Property Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="single_family">Single Family</SelectItem>
                          <SelectItem value="multi_family">Multi Family</SelectItem>
                          <SelectItem value="condo">Condo</SelectItem>
                          <SelectItem value="apartment">Apartment</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="squareFootage">Square Footage</Label>
                      <Input
                        id="squareFootage"
                        type="number"
                        value={squareFootage}
                        onChange={(e) => setSquareFootage(parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                  
                  <Button 
                    type="submit" 
                    disabled={!address.trim() || getRentalEstimateMutation.isPending}
                    className="w-full md:w-auto"
                  >
                    Get Rental Estimate
                  </Button>
                </form>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                {getRentalEstimateMutation.isPending ? (
                  <Skeleton className="h-40 w-full" />
                ) : rentalEstimate ? (
                  <div className="space-y-4 text-center">
                    <DollarSign className="mx-auto h-12 w-12 text-primary" />
                    <div>
                      <div className="text-3xl font-bold">{formatCurrency(rentalEstimate)}</div>
                      <p className="text-sm text-muted-foreground">Estimated Monthly Rent</p>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Based on comparable properties in the area
                    </div>
                  </div>
                ) : getRentalEstimateMutation.isError ? (
                  <div className="text-center">
                    <p className="text-sm text-destructive">Error loading rental estimate</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {getRentalEstimateMutation.error?.message}
                    </p>
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground">
                    <DollarSign className="mx-auto h-12 w-12 opacity-20" />
                    <p className="mt-2">Enter details to get rental estimate</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="comparable-properties" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="md:col-span-3">
              <CardContent className="pt-6">
                <form onSubmit={handleComparableSearch} className="space-y-4">
                  <div className="flex gap-4 items-end">
                    <div className="flex-1 space-y-2">
                      <Label htmlFor="radius">Search Radius (miles)</Label>
                      <Select 
                        value={radius.toString()} 
                        onValueChange={(value) => setRadius(parseInt(value))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Radius" />
                        </SelectTrigger>
                        <SelectContent>
                          {[0.5, 1, 2, 3, 5].map((num) => (
                            <SelectItem key={num} value={num.toString()}>
                              {num} {num === 1 ? 'mile' : 'miles'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <Button 
                      type="submit" 
                      disabled={!address.trim() || getComparablePropertiesMutation.isPending}
                    >
                      Find Comparables
                    </Button>
                  </div>
                </form>
                
                {getComparablePropertiesMutation.isPending ? (
                  <div className="space-y-4 mt-6">
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                ) : comparableProperties?.length ? (
                  <div className="mt-6 space-y-4">
                    <h3 className="text-lg font-medium">Comparable Properties</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b">
                            <th className="text-left py-2 px-3 font-medium">Address</th>
                            <th className="text-right py-2 px-3 font-medium">Price</th>
                            <th className="text-right py-2 px-3 font-medium">Beds</th>
                            <th className="text-right py-2 px-3 font-medium">Baths</th>
                            <th className="text-right py-2 px-3 font-medium">Sq Ft</th>
                            <th className="text-right py-2 px-3 font-medium">$/Sq Ft</th>
                            <th className="text-right py-2 px-3 font-medium">Distance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {comparableProperties.map((comp, index) => (
                            <tr key={index} className="border-b hover:bg-muted/50">
                              <td className="py-2 px-3">{comp.address}</td>
                              <td className="text-right py-2 px-3">{formatCurrency(comp.price)}</td>
                              <td className="text-right py-2 px-3">{comp.bedrooms}</td>
                              <td className="text-right py-2 px-3">{comp.bathrooms}</td>
                              <td className="text-right py-2 px-3">{comp.squareFootage.toLocaleString()}</td>
                              <td className="text-right py-2 px-3">${Math.round(comp.pricePerSqFt)}</td>
                              <td className="text-right py-2 px-3">{comp.distanceFromSubject.toFixed(1)} mi</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : getComparablePropertiesMutation.isError ? (
                  <div className="mt-6 text-center text-muted-foreground">
                    <p>Error loading comparable properties.</p>
                    <p className="text-sm">{getComparablePropertiesMutation.error?.message}</p>
                  </div>
                ) : (
                  <div className="mt-6 text-center text-muted-foreground">
                    <Building className="mx-auto h-12 w-12 opacity-20" />
                    <p className="mt-2">Search for comparable properties in the area</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Skeleton component for loading state
function PropertyDetailsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <Skeleton className="h-6 w-3/4" />
            <div className="space-y-4">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Property detail card component
function PropertyDetailCard({ propertyDetails }: { propertyDetails: PropertyDetails }) {
  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <div className="space-y-1">
          <h3 className="text-lg font-medium">Property Details</h3>
          <p className="text-sm text-muted-foreground">{propertyDetails.address}</p>
          <p className="text-sm text-muted-foreground">
            {propertyDetails.city}, {propertyDetails.state} {propertyDetails.zipCode}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Property Type</p>
            <p className="font-medium">{propertyDetails.propertyType}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Year Built</p>
            <p className="font-medium">{propertyDetails.yearBuilt || "N/A"}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Bedrooms</p>
            <p className="font-medium">{propertyDetails.bedrooms}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Bathrooms</p>
            <p className="font-medium">{propertyDetails.bathrooms}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Square Footage</p>
            <p className="font-medium">{propertyDetails.squareFootage.toLocaleString()}</p>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Lot Size</p>
            <p className="font-medium">{propertyDetails.lot_size ? `${propertyDetails.lot_size.toLocaleString()} sq ft` : "N/A"}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Valuation card component
function ValuationCard({ propertyDetails }: { propertyDetails: PropertyDetails }) {
  const formatCurrency = (value: number | undefined) => {
    if (value === undefined) return "N/A";
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      year: 'numeric'
    }).format(date);
  };

  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <h3 className="text-lg font-medium">Valuation</h3>

        <div className="space-y-4">
          <div className="p-4 bg-primary-foreground/50 rounded-lg space-y-1">
            <p className="text-sm text-muted-foreground">Estimated Value</p>
            <div className="flex items-end justify-between">
              <p className="text-2xl font-bold">{formatCurrency(propertyDetails.estimatedValue)}</p>
              <div className="flex items-center gap-1 text-sm">
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="text-muted-foreground">{propertyDetails.estimatedValue ? 
                  `$${Math.round((propertyDetails.estimatedValue || 0) / propertyDetails.squareFootage)}/sq ft` : "N/A"}</span>
              </div>
            </div>
          </div>

          <div className="p-4 bg-primary-foreground/50 rounded-lg space-y-1">
            <p className="text-sm text-muted-foreground">Rental Estimate</p>
            <div className="flex items-end justify-between">
              <p className="text-2xl font-bold">{formatCurrency(propertyDetails.rentalEstimate)}</p>
              <div className="flex items-center gap-1 text-sm">
                <span className="text-muted-foreground">per month</span>
              </div>
            </div>
          </div>

          {propertyDetails.lastSoldPrice && (
            <div className="mt-4 space-y-1">
              <p className="text-sm text-muted-foreground">Last Sold Price</p>
              <div className="flex justify-between">
                <p className="font-medium">{formatCurrency(propertyDetails.lastSoldPrice)}</p>
                <p className="text-sm text-muted-foreground">{formatDate(propertyDetails.lastSoldDate)}</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}