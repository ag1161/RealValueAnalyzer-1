import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Search, MapPin, Loader2 } from 'lucide-react';

interface PropertySearchMapProps {
  initialAddress?: string;
  onAddressSelect?: (address: string) => void;
}

export function PropertySearchMap({ initialAddress = '', onAddressSelect }: PropertySearchMapProps) {
  const [address, setAddress] = useState(initialAddress);
  const [searchQuery, setSearchQuery] = useState(initialAddress);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLIFrameElement>(null);
  
  // Update the map when the address changes
  useEffect(() => {
    if (address) {
      setIsLoading(true);
      setError(null);
      
      // Short delay to show loading state for better UX
      const timer = setTimeout(() => {
        if (mapRef.current) {
          const encodedAddress = encodeURIComponent(address);
          mapRef.current.src = `https://www.google.com/maps/embed/v1/place?key=AIzaSyBMH3h-VItvUZkbDHnQDF6B71UTaLCBVss&q=${encodedAddress}`;
          
          // Callback with the selected address if provided
          if (onAddressSelect) {
            onAddressSelect(address);
          }
        }
        setIsLoading(false);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [address, onAddressSelect]);
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setAddress(searchQuery);
    }
  };
  
  // Handle iframe load errors
  const handleMapError = () => {
    setError("Couldn't load the map for this address. Please try a different address.");
    setIsLoading(false);
  };

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <form onSubmit={handleSearch} className="mb-4">
          <Label htmlFor="address-search" className="mb-2 block">Search for a property address</Label>
          <div className="flex gap-2">
            <Input
              id="address-search"
              placeholder="Enter address, city, or postal code"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
            <Button type="submit" className="gap-2">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Search
            </Button>
          </div>
        </form>
        
        <div ref={mapContainerRef} className="h-[400px] relative">
          {isLoading && (
            <div className="absolute inset-0 bg-gray-100 bg-opacity-75 flex items-center justify-center z-10">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-2" />
                <p>Loading map...</p>
              </div>
            </div>
          )}
          
          {error && (
            <div className="absolute inset-0 bg-gray-100 flex items-center justify-center z-10">
              <div className="text-center p-4">
                <MapPin className="h-12 w-12 text-red-500 mx-auto mb-2" />
                <p className="text-red-500 font-medium mb-2">{error}</p>
                <p className="text-gray-600 text-sm">Try a more specific address like "123 Main St, City, State"</p>
              </div>
            </div>
          )}
          
          <iframe
            ref={mapRef}
            title="Property Location"
            src={address ? `https://www.google.com/maps/embed/v1/place?key=AIzaSyBMH3h-VItvUZkbDHnQDF6B71UTaLCBVss&q=${encodeURIComponent(address)}` : ''}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            onError={handleMapError}
          />
        </div>
        
        {address && (
          <div className="mt-3 text-sm text-gray-600">
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
              <span>{address}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function PropertySearchPlaceholder() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-4">
        <Label htmlFor="address-search-disabled" className="mb-2 block">Search for a property address</Label>
        <div className="flex gap-2 mb-4">
          <Input
            id="address-search-disabled"
            placeholder="Enter address, city, or postal code"
            disabled
            className="flex-1"
          />
          <Button disabled className="gap-2">
            <Search className="h-4 w-4" />
            Search
          </Button>
        </div>
        
        <div className="h-[400px] bg-gray-100 flex items-center justify-center">
          <div className="text-center">
            <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Enter an address to search</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}