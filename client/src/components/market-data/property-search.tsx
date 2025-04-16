import { useState } from "react";
import { useRealEstateApi } from "@/hooks/use-real-estate-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, X, Search } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { PropertyDetails } from "../../../server/realEstateApi";

interface PropertyDataCardProps {
  property: PropertyDetails;
}

function PropertyDataCard({ property }: PropertyDataCardProps) {
  return (
    <Card className="w-full mt-4">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{property.address}</CardTitle>
        <CardDescription>{property.city}, {property.state} {property.zipCode}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h4 className="text-sm font-medium text-muted-foreground">Property Details</h4>
            <div className="mt-2 space-y-1">
              <div className="flex justify-between">
                <span className="text-sm">Type:</span>
                <span className="text-sm font-medium capitalize">{property.propertyType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Bedrooms:</span>
                <span className="text-sm font-medium">{property.bedrooms}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Bathrooms:</span>
                <span className="text-sm font-medium">{property.bathrooms}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Size:</span>
                <span className="text-sm font-medium">{property.squareFootage.toLocaleString()} sq ft</span>
              </div>
              {property.yearBuilt && (
                <div className="flex justify-between">
                  <span className="text-sm">Year Built:</span>
                  <span className="text-sm font-medium">{property.yearBuilt}</span>
                </div>
              )}
              {property.lot_size && (
                <div className="flex justify-between">
                  <span className="text-sm">Lot Size:</span>
                  <span className="text-sm font-medium">{property.lot_size.toLocaleString()} sq ft</span>
                </div>
              )}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-muted-foreground">Valuation</h4>
            <div className="mt-2 space-y-1">
              {property.estimatedValue && (
                <div className="flex justify-between">
                  <span className="text-sm">Estimated Value:</span>
                  <span className="text-sm font-medium">${property.estimatedValue.toLocaleString()}</span>
                </div>
              )}
              {property.rentalEstimate && (
                <div className="flex justify-between">
                  <span className="text-sm">Est. Monthly Rent:</span>
                  <span className="text-sm font-medium">${property.rentalEstimate.toLocaleString()}</span>
                </div>
              )}
              {property.lastSoldPrice && (
                <div className="flex justify-between">
                  <span className="text-sm">Last Sold Price:</span>
                  <span className="text-sm font-medium">${property.lastSoldPrice.toLocaleString()}</span>
                </div>
              )}
              {property.lastSoldDate && (
                <div className="flex justify-between">
                  <span className="text-sm">Last Sold Date:</span>
                  <span className="text-sm font-medium">{new Date(property.lastSoldDate).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function PropertySearch() {
  const [address, setAddress] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const { apiKeySet, setApiKeyMutation } = useRealEstateApi();
  const { data: property, isLoading, isError, error } = useRealEstateApi().usePropertyDetails(
    searchQuery,
    !!searchQuery && (apiKeySet || setApiKeyMutation.isSuccess)
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (address.trim()) {
      setSearchQuery(address.trim());
    }
  };

  const clearSearch = () => {
    setAddress("");
    setSearchQuery("");
  };

  return (
    <div className="w-full">
      <Card>
        <CardHeader>
          <CardTitle>Property Search</CardTitle>
          <CardDescription>
            Search for a property to view its details and market value
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Input
                placeholder="Enter full property address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="pr-8"
                disabled={!apiKeySet && !setApiKeyMutation.isSuccess}
              />
              {address && (
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  onClick={clearSearch}
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button 
              type="submit" 
              disabled={!address.trim() || !apiKeySet && !setApiKeyMutation.isSuccess}
            >
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
          </form>

          {isLoading && (
            <div className="flex justify-center items-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {isError && (
            <Alert variant="destructive" className="mt-4">
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>
                {error instanceof Error 
                  ? error.message 
                  : "Failed to load property data. Please check the address and try again."}
              </AlertDescription>
            </Alert>
          )}

          {property && <PropertyDataCard property={property} />}
        </CardContent>
      </Card>
    </div>
  );
}