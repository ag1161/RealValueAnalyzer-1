import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { MapPin } from 'lucide-react';

interface PropertyMapProps {
  address: string;
}

export function PropertyMap({ address }: PropertyMapProps) {
  // Encode the address for the URL
  const encodedAddress = encodeURIComponent(address);
  
  // Generate a Google Maps embed URL
  const mapSrc = `https://www.google.com/maps/embed/v1/place?key=AIzaSyBMH3h-VItvUZkbDHnQDF6B71UTaLCBVss&q=${encodedAddress}`;

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0 h-[300px] relative">
        <iframe
          title="Property Location"
          src={mapSrc}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </CardContent>
    </Card>
  );
}

export function PropertyMapPlaceholder() {
  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0 h-[300px] bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">No address provided</p>
        </div>
      </CardContent>
    </Card>
  );
}