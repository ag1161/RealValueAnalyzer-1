import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useEffect, useState } from "react";

// Types from server/realEstateApi.ts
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

const API_KEY_STORAGE_KEY = 'REALTY_MOLE_API_KEY';

export function useRealEstateApi() {
  const { toast } = useToast();
  const [isApiKeySet, setIsApiKeySet] = useState<boolean>(true); // Always true since we're using environment variable
  
  // No need to check localStorage since we're now using environment variable
  
  // Mutation to verify API connection
  const setApiKeyMutation = useMutation({
    mutationFn: async () => {
      // Test the API key with a simple request
      const res = await apiRequest("POST", "/api/real-estate/test-api-key", {});
      const data = await res.json();
      
      if (data.success) {
        return true;
      } else {
        throw new Error(data.message || "API connection failed");
      }
    },
    onError: (error: Error) => {
      toast({
        title: "API Connection Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Mutation to search for property details
  const getPropertyDetailsMutation = useMutation({
    mutationFn: async (address: string): Promise<PropertyDetails> => {
      // Using environment variable on server, no need to pass apiKey
      const res = await apiRequest("GET", `/api/real-estate/property?address=${encodeURIComponent(address)}`);
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to fetch property details");
      }
      
      return res.json();
    },
    onError: (error: Error) => {
      toast({
        title: "Property Search Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Mutation to get rental estimate
  const getRentalEstimateMutation = useMutation({
    mutationFn: async (params: {
      address: string;
      bedrooms: number;
      bathrooms: number;
      propertyType: string;
      squareFootage: number;
    }) => {
      // Using environment variable on server, no need to pass apiKey
      const queryParams = new URLSearchParams({
        address: params.address,
        bedrooms: params.bedrooms.toString(),
        bathrooms: params.bathrooms.toString(),
        propertyType: params.propertyType,
        squareFootage: params.squareFootage.toString()
      });

      const res = await apiRequest("GET", `/api/real-estate/rental-estimate?${queryParams}`);
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to fetch rental estimate");
      }
      
      return res.json();
    },
    onError: (error: Error) => {
      toast({
        title: "Rental Estimate Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Mutation to get market data
  const getMarketDataMutation = useMutation({
    mutationFn: async (zipCode: string): Promise<MarketData> => {
      // Using environment variable on server, no need to pass apiKey
      const res = await apiRequest("GET", `/api/real-estate/market-data?zipCode=${encodeURIComponent(zipCode)}`);
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to fetch market data");
      }
      
      return res.json();
    },
    onError: (error: Error) => {
      toast({
        title: "Market Data Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Mutation to get comparable properties
  const getComparablePropertiesMutation = useMutation({
    mutationFn: async (params: {
      address: string;
      radius?: number;
      limit?: number;
    }): Promise<ComparableProperty[]> => {
      // Using environment variable on server, no need to pass apiKey
      const queryParams = new URLSearchParams({
        address: params.address,
        radius: (params.radius || 1).toString(),
        limit: (params.limit || 5).toString()
      });
      
      const res = await apiRequest("GET", `/api/real-estate/comparable-properties?${queryParams}`);
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to fetch comparable properties");
      }
      
      return res.json();
    },
    onError: (error: Error) => {
      toast({
        title: "Comparable Properties Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Check API status - can be used to display status information to users
  const checkApiStatusMutation = useMutation({
    mutationFn: async () => {
      try {
        // Test the API key with a simple request
        const res = await apiRequest("POST", "/api/real-estate/test-api-key", {});
        const data = await res.json();
        
        return {
          isAvailable: data.success,
          status: data.success ? 'available' : 'unavailable',
          message: data.message || "Unknown status",
          details: data.details || null
        };
      } catch (error) {
        return {
          isAvailable: false,
          status: 'error',
          message: error instanceof Error ? error.message : "Failed to check API status",
          details: null
        };
      }
    }
  });

  return {
    isApiKeySet,
    setApiKeyMutation,
    getPropertyMutation: getPropertyDetailsMutation, // For backward compatibility
    getPropertyDetailsMutation,
    getRentalEstimateMutation,
    getMarketDataMutation,
    getComparablePropertiesMutation,
    checkApiStatusMutation
  };
}