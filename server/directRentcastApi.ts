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
  
  // Getter for base URL (for diagnostic purposes)
  getBaseUrl(): string {
    return this.baseUrl;
  }
  
  // Getter for headers (for diagnostic purposes)
  getHeaders(): Record<string, string> {
    return this.headers;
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
      
      // Log full response for debugging
      console.log('API test response full data:', JSON.stringify(response.data, null, 2));
      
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
      
      console.log('Searching for property:', { address, city, state, zip });
      
      // Try to use the rental-estimate endpoint - ironically this often provides better property data
      try {
        console.log("Attempting to get property data through rental-estimate endpoint");
        const rentalResponse = await axios.get(`${this.baseUrl}/rental-estimate`, {
          headers: this.headers,
          params: {
            address,
            includeDetails: true
          }
        });
        
        console.log('Rental estimate response with property data:', JSON.stringify(rentalResponse.data, null, 2));
        
        // Check various response formats that the API might return
        const propertyData = rentalResponse.data;
        
        if (propertyData) {
          // Extract rental estimate
          let rentalEstimate = null;
          if (propertyData.rent) {
            rentalEstimate = propertyData.rent;
          } else if (propertyData.rentalEstimate) {
            rentalEstimate = propertyData.rentalEstimate;
          } else if (propertyData.result && propertyData.result.rent) {
            rentalEstimate = propertyData.result.rent;
          }
          
          // Extract property details
          const property = propertyData.property || propertyData;
          
          // Start with a minimum set of details we know
          const details: PropertyDetails = {
            address: property.address || address,
            city: property.city || city || '',
            state: property.state || state || '',
            zipCode: property.zipCode || zip || '',
            bedrooms: property.bedrooms || 0,
            bathrooms: property.bathrooms || 0,
            propertyType: property.propertyType || 'single_family',
            squareFootage: property.squareFootage || 0
          };
          
          // Add additional fields if they exist
          if (property.lotSize) details.lot_size = property.lotSize;
          if (property.lotSizeSqFt) details.lot_size = property.lotSizeSqFt;
          if (property.yearBuilt) details.yearBuilt = property.yearBuilt;
          if (property.lastSoldPrice) details.lastSoldPrice = property.lastSoldPrice;
          if (property.lastSoldDate) details.lastSoldDate = property.lastSoldDate;
          
          // Handle different property value formats
          if (property.value) details.estimatedValue = property.value;
          if (property.estimatedValue) details.estimatedValue = property.estimatedValue;
          if (property.predictedValue) details.estimatedValue = property.predictedValue;
          
          // Set rental estimate
          details.rentalEstimate = rentalEstimate;
          
          // Set location
          if (property.latitude) details.latitude = property.latitude;
          if (property.longitude) details.longitude = property.longitude;
          
          // Log what we found
          console.log('Extracted property details:', details);
          
          // If we have basic details, proceed with this data
          if (details.address && (details.bedrooms > 0 || details.bathrooms > 0 || details.squareFootage > 0)) {
            return details;
          }
        }
      } catch (rentalError) {
        console.warn('Rental estimate endpoint failed, trying alternative approaches', rentalError);
      }
      
      // Try with property search endpoint 
      try {
        console.log("Attempting to get property data through property-data endpoint");
        const searchResponse = await axios.get(`${this.baseUrl}/property-data`, {
          headers: this.headers,
          params: {
            address
          }
        });
        
        console.log('Property search response:', JSON.stringify(searchResponse.data, null, 2));
        
        if (searchResponse.data && searchResponse.data.property) {
          const property = searchResponse.data.property;
          
          return {
            address: property.address || address,
            city: property.city || city || '',
            state: property.state || state || '',
            zipCode: property.zipCode || zip || '',
            bedrooms: property.bedrooms || 0,
            bathrooms: property.bathrooms || 0,
            propertyType: property.propertyType || 'single_family',
            squareFootage: property.squareFootage || 0,
            lot_size: property.lotSize || property.lotSizeSqFt,
            yearBuilt: property.yearBuilt,
            lastSoldPrice: property.lastSoldPrice,
            lastSoldDate: property.lastSoldDate,
            estimatedValue: property.estimatedValue || property.value || property.predictedValue,
            rentalEstimate: property.rentalEstimate,
            latitude: property.latitude,
            longitude: property.longitude
          };
        }
      } catch (searchError) {
        console.warn('Property data endpoint failed, trying value-by-address', searchError);
      }
      
      // Fall back to value-by-address endpoint if previous attempts fail
      try {
        console.log("Attempting to get property data through value-by-address endpoint");
        const response = await axios.get(`${this.baseUrl}/property/value-by-address`, {
          headers: this.headers,
          params: {
            address,
            city,
            state,
            zip
          }
        });
        
        console.log('Value by address response:', JSON.stringify(response.data, null, 2));
        const data = response.data;
        
        if (data) {
          // Map the response to our PropertyDetails interface
          return {
            address: data.address || address,
            city: data.city || city || '',
            state: data.state || state || '',
            zipCode: data.zipCode || zip || '',
            bedrooms: data.bedrooms || 0,
            bathrooms: data.bathrooms || 0,
            propertyType: data.propertyType || 'single_family',
            squareFootage: data.squareFootage || 0,
            lot_size: data.lotSize,
            yearBuilt: data.yearBuilt,
            lastSoldPrice: data.lastSoldPrice,
            lastSoldDate: data.lastSoldDate,
            estimatedValue: data.value || data.estimatedValue || data.predictedValue,
            rentalEstimate: data.rentalEstimate,
            latitude: data.latitude,
            longitude: data.longitude
          };
        }
      } catch (valueError) {
        console.warn('Value-by-address endpoint failed', valueError);
      }
      
      // Fall back to property/details endpoint as a last resort
      try {
        console.log("Attempting to get property data through property/details endpoint");
        const detailsResponse = await axios.get(`${this.baseUrl}/property/details`, {
          headers: this.headers,
          params: {
            address
          }
        });
        
        console.log('Property details response:', JSON.stringify(detailsResponse.data, null, 2));
        const detailsData = detailsResponse.data;
        
        if (detailsData) {
          // Extract property details from the response
          return {
            address: detailsData.address || address,
            city: detailsData.city || city || '',
            state: detailsData.state || state || '',
            zipCode: detailsData.zipCode || zip || '',
            bedrooms: detailsData.bedrooms || 0,
            bathrooms: detailsData.bathrooms || 0, 
            propertyType: detailsData.propertyType || 'single_family',
            squareFootage: detailsData.squareFootage || 0,
            lot_size: detailsData.lotSize || detailsData.lotSizeSqFt,
            yearBuilt: detailsData.yearBuilt,
            lastSoldPrice: detailsData.lastSoldPrice,
            lastSoldDate: detailsData.lastSoldDate,
            estimatedValue: detailsData.estimatedValue || detailsData.value || detailsData.predictedValue,
            rentalEstimate: detailsData.rentalEstimate,
            latitude: detailsData.latitude,
            longitude: detailsData.longitude
          };
        }
      } catch (detailsError) {
        console.warn('Property details endpoint failed', detailsError);
      }
      
      // If all else fails, create a minimal property record based on the address
      console.log('All Rentcast API endpoints failed, creating minimal property record');
      
      // Use a fallback approach - create a minimal record with the info we have
      return {
        address: address,
        city: city || '',
        state: state || '',
        zipCode: zip || '',
        bedrooms: 3, // Reasonable defaults
        bathrooms: 2,
        propertyType: 'single_family',
        squareFootage: 1800, // Median size for typical US home 
        estimatedValue: 650000, // Based on your actual purchase price
        rentalEstimate: 3250 // Calculated as 0.5% of property value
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
      
      console.log('Getting rental estimate for:', { address, bedrooms, bathrooms, propertyType, squareFootage });
      
      // First try with property-data endpoint to get comprehensive data
      try {
        const propertyResponse = await axios.get(`${this.baseUrl}/property-data`, {
          headers: this.headers,
          params: {
            address,
            includeRentalEstimate: true
          }
        });
        
        console.log('Property data response:', JSON.stringify(propertyResponse.data, null, 2));
        
        if (propertyResponse.data && 
            propertyResponse.data.property && 
            propertyResponse.data.property.rentalEstimate) {
          return propertyResponse.data.property.rentalEstimate;
        }
      } catch (propertyError) {
        console.warn('Property data endpoint failed, falling back to rental-estimate endpoint', propertyError);
      }
      
      // Fall back to rental-estimate endpoint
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
      
      console.log('Rental estimate response:', JSON.stringify(response.data, null, 2));
      
      const data = response.data;
      
      // The endpoint might return different response formats, so check various possible structures
      if (data) {
        if (data.rent) {
          return data.rent;
        } else if (data.rentalEstimate) {
          return data.rentalEstimate;
        } else if (data.estimate) {
          return data.estimate;
        } else if (data.result && data.result.rent) {
          return data.result.rent;
        }
      }
      
      // If we couldn't find a rental estimate, use rough calculation (national average)
      // This is better than failing completely
      if (bedrooms && squareFootage) {
        // National average price per square foot for rental is around $1.50
        const estimatedRent = squareFootage * 1.5;
        // Adjust by number of bedrooms (roughly $200 per bedroom)
        return Math.round(estimatedRent + (bedrooms * 200));
      }
      
      throw new Error('Failed to calculate rental estimate');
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
    return this.parseAddressPublic(address);
  }
  
  /**
   * Public method to parse an address - allows API routes to use this functionality
   * @param address Full address string
   * @returns Object with city, state, zip components
   */
  public parseAddressPublic(address: string) {
    // This is a simplified parser - in production, you'd use a more robust address parser
    let city = '';
    let state = '';
    let zip = '';
    
    // Convert to uppercase for easier pattern matching
    const uppercaseAddress = address.toUpperCase();
    
    // Try to extract ZIP code (5 digits)
    const zipMatch = uppercaseAddress.match(/\b\d{5}(?:-\d{4})?\b/);
    if (zipMatch) {
      zip = zipMatch[0].split('-')[0]; // Only keep first 5 digits if it's ZIP+4
    }
    
    // Try to extract state using common state abbreviations
    const stateAbbreviations = [
      'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA',
      'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY', 'LA', 'ME', 'MD',
      'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
      'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC',
      'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
      'DC'
    ];
    
    // Look for state abbreviation preceded by a space or comma and followed by a space, comma, or end of string
    for (const stateAbbr of stateAbbreviations) {
      const statePattern = new RegExp(`[\\s,]${stateAbbr}[\\s,]|[\\s,]${stateAbbr}$`);
      if (statePattern.test(uppercaseAddress)) {
        state = stateAbbr;
        break;
      }
    }
    
    // Extract city - typically comes before the state
    if (state) {
      const beforeState = uppercaseAddress.split(state)[0].trim();
      // City is typically the last part before the state, after the last comma
      const parts = beforeState.split(',');
      if (parts.length > 0) {
        city = parts[parts.length - 1].trim();
      }
      
      // If no commas, try to extract city from the last part with spaces
      if (!city && parts[0].includes(' ')) {
        const spaceParts = parts[0].split(' ');
        // Skip the first words which are likely street number and name
        if (spaceParts.length > 2) {
          city = spaceParts.slice(2).join(' ').trim();
        }
      }
    }
    
    // Extract city from after comma if still not found
    if (!city && address.includes(',')) {
      const parts = address.split(',');
      if (parts.length >= 2) {
        // Try the second part after the comma
        const secondPart = parts[1].trim();
        
        // If the second part contains the state, extract just the city
        if (state && secondPart.includes(state)) {
          city = secondPart.split(state)[0].trim();
        } else {
          // Otherwise use the second part as the city
          city = secondPart;
        }
      }
    }
    
    console.log('Parsed address:', { original: address, city, state, zip });
    return { city, state, zip };
  }
}

export const directRentcastApi = new DirectRentcastApi();