import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

// Define types locally to avoid importing from server code
export interface PropertyDetails {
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
}

export interface MarketData {
  medianSoldPrice: number;
  medianRentalPrice: number;
  avgPricePerSqFt: number;
  avgCapRate: number;
  marketTrend: 'up' | 'down' | 'stable';
  daysOnMarket: number;
  inventoryCount: number;
  marketHealthIndex: number; // 0-10 scale
}

export interface ComparableProperty {
  address: string;
  city: string;
  state: string;
  zipCode: string;
  price: number;
  bedrooms: number;
  bathrooms: number;
  squareFootage: number;
  yearBuilt?: number;
  daysOnMarket?: number;
  pricePerSqFt: number;
  distanceFromSubject: number; // in miles
  saleDate?: string;
}

export function useRealEstateApi() {
  const { toast } = useToast();
  const [apiKeySet, setApiKeySet] = useState<boolean>(false);
  
  // Mutation to set the API key
  const setApiKeyMutation = useMutation({
    mutationFn: async (apiKey: string) => {
      const response = await apiRequest("POST", "/api/real-estate/set-api-key", { apiKey });
      return response.json();
    },
    onSuccess: () => {
      setApiKeySet(true);
      toast({
        title: "API Key Set",
        description: "Your real estate API key has been set successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error Setting API Key",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Query to get property details
  const usePropertyDetails = (address: string, enabled: boolean = true) => {
    return useQuery({
      queryKey: ["/api/real-estate/property", address],
      queryFn: async () => {
        const response = await apiRequest(
          "GET", 
          `/api/real-estate/property?address=${encodeURIComponent(address)}`
        );
        return response.json() as Promise<PropertyDetails>;
      },
      enabled: enabled && (apiKeySet || setApiKeyMutation.isSuccess),
    });
  };
  
  // Query to get rental estimate
  const useRentalEstimate = (
    address: string, 
    bedrooms: number,
    bathrooms: number,
    propertyType: string,
    squareFootage: number,
    enabled: boolean = true
  ) => {
    return useQuery({
      queryKey: ["/api/real-estate/rental-estimate", address, bedrooms, bathrooms, propertyType, squareFootage],
      queryFn: async () => {
        const params = new URLSearchParams({
          address: address,
          bedrooms: bedrooms.toString(),
          bathrooms: bathrooms.toString(),
          propertyType,
          squareFootage: squareFootage.toString(),
        });
        
        const response = await apiRequest(
          "GET", 
          `/api/real-estate/rental-estimate?${params.toString()}`
        );
        
        return response.json() as Promise<{ rentalEstimate: number }>;
      },
      enabled: enabled && (apiKeySet || setApiKeyMutation.isSuccess),
    });
  };
  
  // Query to get market data
  const useMarketData = (zipCode: string, enabled: boolean = true) => {
    return useQuery({
      queryKey: ["/api/real-estate/market-data", zipCode],
      queryFn: async () => {
        const response = await apiRequest(
          "GET", 
          `/api/real-estate/market-data?zipCode=${encodeURIComponent(zipCode)}`
        );
        
        return response.json() as Promise<MarketData>;
      },
      enabled: enabled && (apiKeySet || setApiKeyMutation.isSuccess),
    });
  };
  
  // Query to get comparable properties
  const useComparableProperties = (
    address: string, 
    radius: number = 1, 
    limit: number = 5,
    enabled: boolean = true
  ) => {
    return useQuery({
      queryKey: ["/api/real-estate/comparable-properties", address, radius, limit],
      queryFn: async () => {
        const params = new URLSearchParams({
          address: address,
          radius: radius.toString(),
          limit: limit.toString(),
        });
        
        const response = await apiRequest(
          "GET", 
          `/api/real-estate/comparable-properties?${params.toString()}`
        );
        
        return response.json() as Promise<ComparableProperty[]>;
      },
      enabled: enabled && (apiKeySet || setApiKeyMutation.isSuccess),
    });
  };
  
  return {
    apiKeySet,
    setApiKeyMutation,
    usePropertyDetails,
    useRentalEstimate,
    useMarketData,
    useComparableProperties,
  };
}