import axios from 'axios';

// Define interface for property data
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
  apiFailure?: boolean; // Flag to indicate API connection/data retrieval issue
}

// Define interface for market data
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

// Define interface for comparable properties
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

class RealEstateApi {
  private apiKey: string | null = null;
  private baseUrl: string = 'https://realty-mole-property-api.p.rapidapi.com';
  private headers: Record<string, string> = {
    'x-rapidapi-host': 'realty-mole-property-api.p.rapidapi.com',
    'x-rapidapi-key': '',
  };

  setApiKey(key: string) {
    this.apiKey = key;
    this.headers['x-rapidapi-key'] = key;
  }

  /**
   * Get property details by address
   * @param address Full property address
   * @returns Property details
   */
  async getPropertyDetails(address: string): Promise<PropertyDetails | null> {
    if (!this.apiKey) {
      throw new Error('API key not set. Call setApiKey first.');
    }

    try {
      // Updated to use /properties endpoint (plural)
      const response = await axios.get(`${this.baseUrl}/properties`, {
        headers: this.headers,
        params: { address }
      });

      if (response.data && response.data.length > 0) {
        const property = response.data[0];
        
        return {
          address: property.formattedAddress || address,
          zipCode: property.zipCode || '',
          city: property.city || '',
          state: property.state || '',
          bedrooms: property.bedrooms || 0,
          bathrooms: property.bathrooms || 0,
          propertyType: property.propertyType || 'residential',
          squareFootage: property.squareFootage || 0,
          lot_size: property.lotSize,
          yearBuilt: property.yearBuilt,
          lastSoldPrice: property.lastSoldPrice,
          lastSoldDate: property.lastSoldDate,
          estimatedValue: property.value,
          rentalEstimate: property.rentalValue,
          latitude: property.latitude,
          longitude: property.longitude
        };
      }
      
      return null;
    } catch (error) {
      // Enhanced error logging
      if (axios.isAxiosError(error)) {
        console.error('Axios error fetching property details:', {
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          url: error.config?.url,
          headers: error.config?.headers
        });
      } else {
        console.error('Error fetching property details:', error);
      }
      throw error;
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
  ): Promise<number | null> {
    if (!this.apiKey) {
      throw new Error('API key not set. Call setApiKey first.');
    }

    try {
      // Using the correct rental-prices endpoint (plural)
      const response = await axios.get(`${this.baseUrl}/rental-prices`, {
        headers: this.headers,
        params: {
          address,
          bedrooms,
          bathrooms,
          propertyType,
          squareFootage
        }
      });

      if (response.data && response.data.rent) {
        return response.data.rent;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching rental estimate:', error);
      throw error;
    }
  }

  /**
   * Get market data for a zip code
   * @param zipCode Zip code to analyze
   * @returns Market data for the area
   */
  async getMarketData(zipCode: string): Promise<MarketData | null> {
    if (!this.apiKey) {
      throw new Error('API key not set. Call setApiKey first.');
    }

    try {
      // Updated to use correct endpoint for zip code data
      const response = await axios.get(`${this.baseUrl}/trends/zipcode/${zipCode}`, {
        headers: this.headers,
        params: {}
      });

      if (response.data) {
        return {
          medianSoldPrice: response.data.medianSoldPrice || 0,
          medianRentalPrice: response.data.medianRentalPrice || 0,
          avgPricePerSqFt: response.data.avgPricePerSqFt || 0,
          avgCapRate: response.data.avgCapRate || 0,
          marketTrend: response.data.marketTrend || 'stable',
          daysOnMarket: response.data.daysOnMarket || 0,
          inventoryCount: response.data.inventoryCount || 0,
          marketHealthIndex: response.data.marketHealthIndex || 5
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching market data:', error);
      throw error;
    }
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
    limit: number = 5
  ): Promise<ComparableProperty[]> {
    if (!this.apiKey) {
      throw new Error('API key not set. Call setApiKey first.');
    }

    try {
      // Update to use the correct endpoint for property comps
      const response = await axios.get(`${this.baseUrl}/properties`, {
        headers: this.headers,
        params: { 
          address,
          radius,
          limit
        }
      });

      if (response.data && Array.isArray(response.data)) {
        return response.data.map((property: any) => ({
          address: property.address || '',
          city: property.city || '',
          state: property.state || '',
          zipCode: property.zipCode || '',
          price: property.price || 0,
          bedrooms: property.bedrooms || 0,
          bathrooms: property.bathrooms || 0,
          squareFootage: property.squareFootage || 0,
          yearBuilt: property.yearBuilt,
          daysOnMarket: property.daysOnMarket,
          pricePerSqFt: property.pricePerSqFt || 0,
          distanceFromSubject: property.distanceFromSubject || 0,
          saleDate: property.saleDate
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error fetching comparable properties:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
export const realEstateApi = new RealEstateApi();