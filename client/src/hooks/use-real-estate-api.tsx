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
  const [isApiKeySet, setIsApiKeySet] = useState<boolean>(false);
  
  // Check if API key is stored in localStorage
  useEffect(() => {
    const apiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
    setIsApiKeySet(!!apiKey);
  }, []);
  
  // Mutation to set API key
  const setApiKeyMutation = useMutation({
    mutationFn: async (apiKey: string) => {
      // Test the API key with a simple request
      const res = await apiRequest("POST", "/api/real-estate/test-api-key", { apiKey });
      const data = await res.json();
      
      if (data.success) {
        localStorage.setItem(API_KEY_STORAGE_KEY, apiKey);
        setIsApiKeySet(true);
        return apiKey;
      } else {
        throw new Error(data.message || "Invalid API key");
      }
    },
    onError: (error: Error) => {
      toast({
        title: "API Key Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });
  
  // Mutation to search for property details
  const getPropertyMutation = useMutation({
    mutationFn: async (address: string): Promise<PropertyDetails> => {
      const apiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
      if (!apiKey) {
        throw new Error("API key not set. Please set your API key first.");
      }
      
      const res = await apiRequest("POST", "/api/real-estate/property", { 
        apiKey,
        address
      });
      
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
      const apiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
      if (!apiKey) {
        throw new Error("API key not set. Please set your API key first.");
      }
      
      const res = await apiRequest("POST", "/api/real-estate/rental-estimate", { 
        apiKey,
        ...params
      });
      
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
      const apiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
      if (!apiKey) {
        throw new Error("API key not set. Please set your API key first.");
      }
      
      const res = await apiRequest("POST", "/api/real-estate/market-data", { 
        apiKey,
        zipCode 
      });
      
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
    }): Promise<ComparableProperty[]> => {
      const apiKey = localStorage.getItem(API_KEY_STORAGE_KEY);
      if (!apiKey) {
        throw new Error("API key not set. Please set your API key first.");
      }
      
      const res = await apiRequest("POST", "/api/real-estate/comparable-properties", { 
        apiKey,
        address: params.address,
        radius: params.radius || 1
      });
      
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

  return {
    isApiKeySet,
    setApiKeyMutation,
    getPropertyMutation,
    getRentalEstimateMutation,
    getMarketDataMutation,
    getComparablePropertiesMutation
  };
}