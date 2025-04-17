import axios from 'axios';
import { PropertyDetails, MarketData, ComparableProperty } from './realEstateApi';

/**
 * Service class to interact with the RentCast API on RapidAPI
 */
class RentcastApi {
  private apiKey: string | null = null;
  private baseUrl: string = 'https://realtymole-rental-estimate-v1.p.rapidapi.com';
  private headers: Record<string, string> = {
    'x-rapidapi-host': 'realtymole-rental-estimate-v1.p.rapidapi.com',
    'x-rapidapi-key': '',
    'content-type': 'application/json'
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
      // RentCast API doesn't have a direct property search by address
      // For property details, we use the rental estimate endpoint with minimal details
      // and infer property details from the response
      const response = await axios.post(`${this.baseUrl}/rental-estimate`, {
        address
      }, {
        headers: this.headers
      });

      if (response.data) {
        // Extract location components from the address
        const { city, state, zip } = this.parseAddress(address);
        
        return {
          address: response.data.address || address,
          zipCode: response.data.zipCode || zip,
          city: response.data.city || city,
          state: response.data.state || state,
          bedrooms: response.data.bedrooms || 0,
          bathrooms: response.data.bathrooms || 0,
          propertyType: response.data.propertyType || 'residential',
          squareFootage: response.data.squareFootage || 0,
          yearBuilt: response.data.yearBuilt,
          lastSoldPrice: response.data.lastSoldPrice,
          estimatedValue: response.data.estimatedValue,
          rentalEstimate: response.data.rent,
          latitude: response.data.latitude,
          longitude: response.data.longitude
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching property details from RentCast API:', error);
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
      const response = await axios.post(`${this.baseUrl}/rental-estimate`, {
        address,
        bedrooms,
        bathrooms,
        propertyType,
        squareFootage,
      }, {
        headers: this.headers
      });

      if (response.data && response.data.rent) {
        return response.data.rent;
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching rental estimate from RentCast API:', error);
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
      // RentCast API doesn't have a dedicated market data endpoint
      // We'll use the rental estimates for a standard property in the zip code
      // to get some market data
      const response = await axios.post(`${this.baseUrl}/rental-estimate`, {
        address: zipCode, // Using zip code as address
        bedrooms: 3,
        bathrooms: 2,
        propertyType: 'single-family',
        squareFootage: 1500,
      }, {
        headers: this.headers
      });

      if (response.data) {
        // Create estimated market data based on available information
        return {
          medianSoldPrice: response.data.estimatedValue || 0,
          medianRentalPrice: response.data.rent || 0,
          avgPricePerSqFt: response.data.estimatedValue ? response.data.estimatedValue / response.data.squareFootage : 0,
          avgCapRate: this.calculateCapRate(response.data.rent, response.data.estimatedValue),
          marketTrend: 'stable', // Default since we don't have trend data
          daysOnMarket: 30, // Default value
          inventoryCount: 0, // Not available
          marketHealthIndex: 5 // Neutral value
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching market data from RentCast API:', error);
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
      // RentCast has a dedicated rental-comps endpoint for this
      const response = await axios.post(`${this.baseUrl}/rental-comps`, {
        address,
        radius,
        limit
      }, {
        headers: this.headers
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
          pricePerSqFt: property.squareFootage ? property.price / property.squareFootage : 0,
          distanceFromSubject: property.distance || 0,
          saleDate: property.listedDate
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error fetching comparable properties from RentCast API:', error);
      throw error;
    }
  }

  /**
   * Parse an address string into components
   * @param address Full address string
   * @returns Object with city, state, zip components
   */
  private parseAddress(address: string) {
    // Basic address parsing - could be improved with a better regex or library
    let city = '';
    let state = '';
    let zip = '';
    
    // Example: "123 Main St, New York, NY 10001"
    const parts = address.split(',');
    if (parts.length >= 2) {
      // Last part might contain state and zip
      const lastPart = parts[parts.length - 1].trim();
      const stateZipMatch = lastPart.match(/([A-Z]{2})\s+(\d{5}(-\d{4})?)/);
      
      if (stateZipMatch) {
        state = stateZipMatch[1];
        zip = stateZipMatch[2];
      }
      
      // Second to last part might be the city
      if (parts.length >= 3) {
        city = parts[parts.length - 2].trim();
      }
    }
    
    return { city, state, zip };
  }

  /**
   * Calculate cap rate based on rental income and property value
   * Cap Rate = (Annual Rental Income - Operating Expenses) / Property Value
   */
  private calculateCapRate(monthlyRent: number, propertyValue: number): number {
    if (!monthlyRent || !propertyValue || propertyValue === 0) {
      return 0;
    }
    
    const annualRent = monthlyRent * 12;
    const operatingExpenses = annualRent * 0.4; // Estimated 40% for expenses
    const netOperatingIncome = annualRent - operatingExpenses;
    
    return (netOperatingIncome / propertyValue) * 100; // Convert to percentage
  }
}

// Create and export a singleton instance
export const rentcastApi = new RentcastApi();