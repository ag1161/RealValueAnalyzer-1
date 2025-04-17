/**
 * Service class to interact directly with the Rentcast.io API (not through RapidAPI)
 */

import axios from 'axios';
import { PropertyDetails, MarketData, ComparableProperty } from './realEstateApi';

class DirectRentcastApi {
  private apiKey: string | null = null;
  private baseUrl: string = 'https://app.rentcast.io/app/api';
  private headers: Record<string, string> = {};

  constructor() {
    // Get API key from environment variables if available
    if (process.env.RENTCAST_API_KEY) {
      this.setApiKey(process.env.RENTCAST_API_KEY);
    }
  }

  setApiKey(key: string) {
    this.apiKey = key;
    this.headers = {
      'X-API-Key': key,
      'Content-Type': 'application/json',
    };
  }
  
  /**
   * Check if the API key is valid by making a test request
   */
  async testApiKey(): Promise<boolean> {
    if (!this.apiKey) {
      throw new Error('API key not configured');
    }
    
    try {
      // Test with a simple request to get rental property inventory
      const response = await axios.get(`${this.baseUrl}/rental-properties/search-inventory`, {
        headers: this.headers,
        params: {
          city: 'New York',
          state: 'NY'
        }
      });
      
      return response.status === 200;
    } catch (error) {
      console.error('Rentcast API key test failed:', error);
      throw new Error('Invalid API key or API connection issue');
    }
  }

  /**
   * Get property details by address
   * @param address Full property address
   * @returns Property details
   */
  async getPropertyDetails(address: string): Promise<PropertyDetails | null> {
    if (!this.apiKey) {
      throw new Error('API key not configured');
    }

    try {
      // Parse the address to extract components
      const { city, state, zip } = this.parseAddress(address);
      
      // Look up the property by address components
      const response = await axios.get(`${this.baseUrl}/property/value-by-address`, {
        headers: this.headers,
        params: {
          address,
          city,
          state,
          zip
        }
      });
      
      const data = response.data;
      
      if (!data) {
        throw new Error('No property found for this address');
      }
      
      // Map the response to our PropertyDetails interface
      return {
        address: data.address || address,
        city: data.city || city,
        state: data.state || state,
        zipCode: data.zipCode || zip,
        bedrooms: data.bedrooms || 0,
        bathrooms: data.bathrooms || 0,
        propertyType: data.propertyType || 'single_family',
        squareFootage: data.squareFootage || 0,
        lot_size: data.lotSize,
        yearBuilt: data.yearBuilt,
        lastSoldPrice: data.lastSoldPrice,
        lastSoldDate: data.lastSoldDate,
        estimatedValue: data.estimatedValue,
        rentalEstimate: data.rentalEstimate,
        latitude: data.latitude,
        longitude: data.longitude
      };
    } catch (error) {
      console.error('Error fetching property details:', error);
      throw new Error('Failed to retrieve property details');
    }
  }

  /**
   * Get rental estimate for a property
   * @param address Property address
   * @param bedrooms Number of bedrooms
   * @param bathrooms Number of bathrooms
   * @param propertyType Type of property
   * @param squareFootage Property size in sq ft
   * @returns Estimated monthly rent
   */
  async getRentalEstimate(
    address: string,
    bedrooms: number,
    bathrooms: number,
    propertyType: string,
    squareFootage: number
  ): Promise<number> {
    if (!this.apiKey) {
      throw new Error('API key not configured');
    }

    try {
      const { city, state, zip } = this.parseAddress(address);
      
      const response = await axios.get(`${this.baseUrl}/rental-estimate`, {
        headers: this.headers,
        params: {
          address,
          city,
          state,
          zip,
          bedrooms,
          bathrooms,
          propertyType: this.mapPropertyType(propertyType),
          squareFootage
        }
      });
      
      const data = response.data;
      
      if (!data || !data.rent) {
        throw new Error('Failed to calculate rental estimate');
      }
      
      return data.rent;
    } catch (error) {
      console.error('Error getting rental estimate:', error);
      throw new Error('Failed to get rental estimate');
    }
  }

  /**
   * Map property types from our internal format to Rentcast API format
   */
  private mapPropertyType(propertyType: string): string {
    const typeMap: Record<string, string> = {
      'single_family': 'SFH',
      'multi_family': 'Multi',
      'apartment': 'Apartment',
      'condo': 'Condo',
      'townhouse': 'Townhouse',
      'mobile': 'Mobile',
      'land': 'Land',
      'co_op': 'Co-op',
      'other': 'Other'
    };
    
    return typeMap[propertyType.toLowerCase()] || 'SFH';
  }

  /**
   * Get market data for a zip code
   * @param zipCode Zip code to analyze
   * @returns Market data for the area
   */
  async getMarketData(zipCode: string): Promise<MarketData | null> {
    if (!this.apiKey) {
      throw new Error('API key not configured');
    }

    try {
      // Get market insights for the zip code
      const response = await axios.get(`${this.baseUrl}/market-insights/zip/${zipCode}`, {
        headers: this.headers
      });
      
      const data = response.data;
      
      if (!data) {
        throw new Error('No market data available for this zip code');
      }
      
      // Get rental properties for cap rate calculation
      const rentalResponse = await axios.get(`${this.baseUrl}/rental-properties/search-inventory`, {
        headers: this.headers,
        params: { zip: zipCode, limit: 20 }
      });
      
      const rentalProperties = rentalResponse.data.properties || [];
      
      // Get sale properties for market trends
      const saleResponse = await axios.get(`${this.baseUrl}/sale-properties/search-inventory`, {
        headers: this.headers,
        params: { zip: zipCode, limit: 20 }
      });
      
      const saleProperties = saleResponse.data.properties || [];
      
      // Calculate market health index
      const marketHealthIndex = this.calculateMarketHealthIndex(saleProperties, rentalProperties);
      
      // Map to our MarketData interface
      return {
        medianSoldPrice: data.medianSoldPrice || 0,
        medianRentalPrice: data.medianRent || 0,
        avgPricePerSqFt: data.avgPricePerSqFt || 0,
        avgCapRate: data.avgCapRate || 0,
        marketTrend: data.priceAppreciationRate > 0 ? 'up' : data.priceAppreciationRate < 0 ? 'down' : 'stable',
        daysOnMarket: data.avgDaysOnMarket || 0,
        inventoryCount: data.inventoryCount || 0,
        marketHealthIndex
      };
    } catch (error) {
      console.error('Error fetching market data:', error);
      throw new Error('Failed to retrieve market data');
    }
  }

  /**
   * Calculate a market health index on a scale of 0-10
   * Based on days on market, inventory levels, and price trends
   */
  private calculateMarketHealthIndex(saleProperties: any[], rentalProperties: any[]): number {
    // If no properties, return a neutral score
    if (!saleProperties.length && !rentalProperties.length) {
      return 5;
    }
    
    // Calculate various factors that contribute to market health
    const avgDaysOnMarket = saleProperties.reduce((sum, prop) => 
      sum + (prop.daysOnMarket || 30), 0) / (saleProperties.length || 1);
    
    const daysOnMarketScore = Math.max(0, Math.min(10, 10 - (avgDaysOnMarket / 15)));
    
    const inventoryScore = Math.max(0, Math.min(10, 
      saleProperties.length > 0 ? 5 + (saleProperties.length / 10) : 5));
    
    const priceChangeRate = saleProperties
      .filter(p => p.priceChange && p.listPrice)
      .reduce((sum, p) => sum + (p.priceChange / p.listPrice), 0) / saleProperties.length || 0;
    
    const priceChangeScore = Math.max(0, Math.min(10, 5 + (priceChangeRate * 100)));
    
    // Combine factors with weightings
    return Math.round((daysOnMarketScore * 0.4 + inventoryScore * 0.3 + priceChangeScore * 0.3) * 10) / 10;
  }

  /**
   * Get comparable properties in the area
   * @param address Property address
   * @param radius Search radius in miles
   * @param limit Number of results to return
   * @returns List of comparable properties
   */
  async getComparableProperties(
    address: string,
    radius: number = 1,
    limit: number = 10
  ): Promise<ComparableProperty[]> {
    if (!this.apiKey) {
      throw new Error('API key not configured');
    }

    try {
      // First get the subject property details to get lat/long
      const property = await this.getPropertyDetails(address);
      
      if (!property || !property.latitude || !property.longitude) {
        throw new Error('Unable to locate the subject property');
      }
      
      // Search for comparable sales using lat/long
      const response = await axios.get(`${this.baseUrl}/sale-properties/search`, {
        headers: this.headers,
        params: {
          latitude: property.latitude,
          longitude: property.longitude,
          radius: radius,
          limit: limit,
          bedrooms: property.bedrooms,
          bathrooms: property.bathrooms,
          propertyType: this.mapPropertyType(property.propertyType)
        }
      });
      
      const data = response.data;
      
      if (!data || !data.properties || !data.properties.length) {
        throw new Error('No comparable properties found');
      }
      
      // Map to our ComparableProperty interface
      return data.properties
        .map((p: any) => ({
          address: p.address,
          city: p.city,
          state: p.state,
          zipCode: p.zipCode,
          price: p.listPrice || p.lastSoldPrice,
          bedrooms: p.bedrooms,
          bathrooms: p.bathrooms,
          squareFootage: p.squareFootage,
          yearBuilt: p.yearBuilt,
          daysOnMarket: p.daysOnMarket,
          pricePerSqFt: p.squareFootage > 0 ? (p.listPrice || p.lastSoldPrice) / p.squareFootage : 0,
          distanceFromSubject: this.calculateDistance(
            property.latitude!, 
            property.longitude!, 
            p.latitude, 
            p.longitude
          ),
          saleDate: p.lastSoldDate
        }))
        .sort((a: ComparableProperty, b: ComparableProperty) => a.distanceFromSubject - b.distanceFromSubject);
    } catch (error) {
      console.error('Error fetching comparable properties:', error);
      throw new Error('Failed to retrieve comparable properties');
    }
  }

  /**
   * Calculate distance between two points using the Haversine formula
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 3958.8; // Earth's radius in miles
    
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
      
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    
    return Math.round(distance * 100) / 100; // Round to 2 decimal places
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Parse an address string into components
   * @param address Full address string
   * @returns Object with city, state, zip components
   */
  private parseAddress(address: string) {
    // This is a simplified parser - in production, you'd use a more robust address parser
    let city = '';
    let state = '';
    let zip = '';
    
    // Try to extract ZIP code (5 digits)
    const zipMatch = address.match(/\b\d{5}\b/);
    if (zipMatch) {
      zip = zipMatch[0];
    }
    
    // Try to extract state (2 uppercase letters)
    const stateMatch = address.match(/\b[A-Z]{2}\b/);
    if (stateMatch) {
      state = stateMatch[0];
      
      // Find city by looking for the part before the state
      const cityParts = address.split(state)[0].trim().split(',');
      if (cityParts.length > 0) {
        city = cityParts[cityParts.length - 1].trim();
      }
    }
    
    return { city, state, zip };
  }
}

export const directRentcastApi = new DirectRentcastApi();