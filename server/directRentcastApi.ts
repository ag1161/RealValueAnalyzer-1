/**
 * Service class to interact directly with the Rentcast.io API (not through RapidAPI)
 */

import axios from 'axios';
import { PropertyDetails, MarketData, ComparableProperty } from './realEstateApi';

class DirectRentcastApi {
  private apiKey: string | null = null;
  private baseUrl: string = 'https://api.rentcast.io/v1';
  private headers: Record<string, string> = {};

  constructor() {
    // We will keep API key initialization separate from constructor to allow dynamic updates
    this.initApiKey();
  }
  
  initApiKey() {
    // Force get the current value from process.env at the time of the call
    let apiKey = process.env.RENTCAST_API_KEY;
    
    console.log("Environment variables check: RENTCAST_API_KEY exists:", !!apiKey);
    
    if (apiKey) {
      console.log("First 5 chars of RENTCAST_API_KEY:", apiKey.substring(0, 5) + "...");
      this.setApiKey(apiKey);
    } else {
      console.error("RENTCAST_API_KEY environment variable is not set!");
    }
    
    return !!apiKey;
  }

  setApiKey(key: string) {
    this.apiKey = key;
    this.headers = {
      'X-Api-Key': key,
      'Content-Type': 'application/json',
    };
    console.log('Rentcast API configured with base URL:', this.baseUrl);
    console.log('Using API header keys:', Object.keys(this.headers));
  }
  
  // Getter for base URL (for diagnostic purposes)
  getBaseUrl(): string {
    return this.baseUrl;
  }
  
  // Getter for headers (for diagnostic purposes)
  getHeaders(): Record<string, string> {
    return this.headers;
  }
  
  // Getter for API key (for diagnostic purposes)
  getApiKey(): string | null {
    return this.apiKey;
  }
  
  /**
   * Check if the API key is valid by making a test request
   * Tries multiple possible endpoints to determine API structure
   */
  async testApiKey(): Promise<boolean> {
    if (!this.apiKey) {
      throw new Error('API key not configured');
    }
    
    // Define a list of possible endpoints to test
    const endpointsToTry = [
      { path: '/listings', params: { city: 'New York', state: 'NY', limit: 1 } },
      { path: '/properties', params: { city: 'New York', state: 'NY', limit: 1 } },
      { path: '/property/search', params: { city: 'New York', state: 'NY', limit: 1 } },
      { path: '/rental/listings', params: { city: 'New York', state: 'NY', limit: 1 } },
      { path: '/avm/test', params: {} },
      { path: '/status', params: {} },
      { path: '', params: {} } // Try root path
    ];
    
    console.log('Testing multiple Rentcast API endpoints to find working path...');
    
    // Track which endpoints were tried and their responses
    const results: Record<string, any> = {};
    
    // Try each endpoint
    for (const endpoint of endpointsToTry) {
      try {
        const fullUrl = `${this.baseUrl}${endpoint.path}`;
        console.log(`Testing endpoint: ${fullUrl}`);
        
        const response = await axios.get(fullUrl, {
          headers: this.headers,
          params: endpoint.params
        });
        
        // Store successful results
        results[endpoint.path] = {
          success: true,
          status: response.status,
          contentType: response.headers['content-type'],
          dataType: typeof response.data,
          dataPreview: typeof response.data === 'object' 
            ? JSON.stringify(response.data).substring(0, 100) + '...'
            : String(response.data).substring(0, 100) + '...'
        };
        
        console.log(`Success with endpoint ${endpoint.path}:`, response.status);
        
        // If we found a working endpoint, we can return true
        // This doesn't necessarily mean our main endpoints will work,
        // but at least we have API connectivity
        return true;
      } catch (error: any) {
        // Store error results
        results[endpoint.path] = {
          success: false,
          error: error.message,
          status: error.response?.status,
          data: error.response?.data
        };
        console.log(`Failed with endpoint ${endpoint.path}:`, error.message);
      }
    }
    
    // Log all results
    console.log('API endpoint test results:', JSON.stringify(results, null, 2));
    
    // If we get here, none of the endpoints worked
    throw new Error('Invalid API key or API connection issue - all endpoints failed');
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
      
      // Try using the v1 API property lookup endpoint - we know /properties works!
      try {
        console.log("Attempting to get property data through confirmed working /properties endpoint");
        const propertyResponse = await axios.get(`${this.baseUrl}/properties`, {
          headers: this.headers,
          params: {
            // Try with different parameter formats
            address,
            q: address, // Alternative query parameter name
            include: 'valueHistory,rentalEstimate,transactions'
          }
        });
        
        console.log('Rentcast v2 API response:', JSON.stringify(propertyResponse.data, null, 2));
        
        if (propertyResponse.data && propertyResponse.data.property) {
          const property = propertyResponse.data.property;
          
          // Extract current value from value history if available
          let currentValue = null;
          if (property.valueHistory && property.valueHistory.length > 0) {
            // Sort by date descending to get most recent
            const sortedHistory = [...property.valueHistory].sort((a, b) => 
              new Date(b.date).getTime() - new Date(a.date).getTime()
            );
            currentValue = sortedHistory[0].value;
          }
          
          // Extract last transaction if available
          let lastSoldPrice = null;
          let lastSoldDate = null;
          if (property.transactions && property.transactions.length > 0) {
            const sortedTransactions = [...property.transactions].sort((a, b) => 
              new Date(b.date).getTime() - new Date(a.date).getTime()
            );
            
            if (sortedTransactions[0].saleAmount) {
              lastSoldPrice = sortedTransactions[0].saleAmount;
              lastSoldDate = sortedTransactions[0].date;
            }
          }
          
          // Get estimated value from the API or calculated values
          const estimatedValue = property.value || currentValue || lastSoldPrice || null;
          
          // Create the property details object
          const details: PropertyDetails = {
            address: property.formattedAddress || address,
            city: property.city || city || '',
            state: property.state || state || '',
            zipCode: property.zip || zip || '',
            bedrooms: property.bedrooms || 0,
            bathrooms: property.bathrooms || 0,
            propertyType: property.propertyType?.toLowerCase() || 'single_family',
            squareFootage: property.squareFootage || 0,
            lot_size: property.lotSizeAcres ? property.lotSizeAcres * 43560 : 0, // Convert acres to sqft
            yearBuilt: property.yearBuilt || null,
            lastSoldPrice: lastSoldPrice,
            lastSoldDate: lastSoldDate,
            estimatedValue: estimatedValue,
            latitude: property.latitude,
            longitude: property.longitude
          };
          
          // We've got data, let's try to get a rental estimate specifically
          try {
            const rentalEstimateResponse = await axios.get(`${this.baseUrl}/rental-estimate`, {
              headers: this.headers,
              params: {
                address,
                bedrooms: details.bedrooms,
                bathrooms: details.bathrooms,
                propertyType: this.mapPropertyType(details.propertyType),
                squareFootage: details.squareFootage
              }
            });
            
            console.log('Rental estimate response:', JSON.stringify(rentalEstimateResponse.data, null, 2));
            
            if (rentalEstimateResponse.data) {
              // Extract the rental estimate based on various possible response formats
              if (rentalEstimateResponse.data.rent) {
                details.rentalEstimate = rentalEstimateResponse.data.rent;
              } else if (rentalEstimateResponse.data.rentalEstimate) {
                details.rentalEstimate = rentalEstimateResponse.data.rentalEstimate;
              } else if (rentalEstimateResponse.data.result && rentalEstimateResponse.data.result.rent) {
                details.rentalEstimate = rentalEstimateResponse.data.result.rent;
              }
            }
          } catch (rentalError) {
            console.warn('Failed to get rental estimate, calculating based on property value', rentalError);
            // Calculate rental estimate as roughly 0.7% of property value (national average)
            if (estimatedValue) {
              details.rentalEstimate = Math.round(estimatedValue * 0.007);
            }
          }
          
          console.log('Final property details:', details);
          return details;
        }
      } catch (v2Error) {
        console.warn('Rentcast v2 API lookup failed, trying alternative endpoints', v2Error);
      }
      
      // Try with deprecated endpoints as fallback
      
      // Try via rental-estimate endpoint
      try {
        console.log("Attempting to get property data through rental-estimate endpoint");
        const rentalResponse = await axios.get(`${this.baseUrl}/rental-estimate`, {
          headers: this.headers,
          params: {
            address,
            includeDetails: true
          }
        });
        
        if (typeof rentalResponse.data === 'object' && !rentalResponse.data.error) {
          console.log('Rental estimate response with property data:', JSON.stringify(rentalResponse.data, null, 2));
          
          // Extract property details and rental estimate
          const propertyData = rentalResponse.data;
          
          // Extract rental estimate from various possible response formats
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
          
          console.log('Extracted property details from rental-estimate endpoint:', details);
          
          // If we have basic details and not getting HTML (which sometimes happens with their API), proceed with this data
          if (details.address && 
             (details.bedrooms > 0 || details.bathrooms > 0 || details.squareFootage > 0) &&
             details.estimatedValue !== undefined) {
            return details;
          }
        } else {
          console.warn('Rental estimate endpoint returned invalid data format');
        }
      } catch (rentalError) {
        console.warn('Rental estimate endpoint failed, trying alternative approaches', rentalError);
      }
      
      // Other fallback methods are kept but we'll add API key checks to each request
      // Try with property-data endpoint 
      try {
        console.log("Attempting to get property data through property-data endpoint");
        const searchResponse = await axios.get(`${this.baseUrl}/property-data`, {
          headers: this.headers,
          params: {
            address,
            apiKey: this.apiKey // explicit API key
          }
        });
        
        if (typeof searchResponse.data === 'object' && !searchResponse.data.error) {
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
        } else {
          console.warn('Property-data endpoint returned invalid data format');
        }
      } catch (searchError) {
        console.warn('Property data endpoint failed, trying value-by-address', searchError);
      }
      
      // If all API endpoints fail, we need to notify the user instead of showing fake data
      console.log('All Rentcast API endpoints failed, returning error state');
      
      // Return a special error property record that indicates API failure
      return {
        address: address,
        city: city || '',
        state: state || '',
        zipCode: zip || '',
        bedrooms: 0,
        bathrooms: 0,
        propertyType: 'single_family',
        squareFootage: 0,
        estimatedValue: 0, // Zero value indicates API error
        rentalEstimate: 0,  // Zero value indicates API error
        apiFailure: true    // Flag to indicate API failure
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
      
      // First try with v1 API rental estimate endpoint
      try {
        const propertyResponse = await axios.get(`${this.baseUrl}/rental-estimate`, {
          headers: this.headers,
          params: {
            address,
            bedrooms,
            bathrooms,
            propertyType: this.mapPropertyType(propertyType),
            squareFootage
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
      console.warn('API key not configured for Rentcast');
      return null;
    }

    try {
      // Try multiple possible endpoints for market data
      let response;
      let hasData = false;
      
      try {
        // First try direct endpoint
        response = await axios.get(`${this.baseUrl}/market-insights/zip/${zipCode}`, {
          headers: this.headers
        });
        hasData = true;
      } catch (e) {
        console.log('First market data endpoint failed, trying alternative endpoint');
        try {
          // Try alternate endpoint structure
          response = await axios.get(`${this.baseUrl}/market-data`, {
            headers: this.headers,
            params: {
              zipCode
            }
          });
          hasData = true;
        } catch (e2: any) {
          console.log('Alternative market data endpoint also failed:', e2.message || 'Unknown error');
          // Both endpoints failed, return null instead of throwing
          return null;
        }
      }
      
      const data = response.data;
      
      if (!data || response.status === 404) {
        console.log('No market data available for zip code:', zipCode);
        return null;
      }
      
      let rentalProperties = [];
      let saleProperties = [];
      
      // Try to get rental properties for cap rate calculation
      try {
        const rentalResponse = await axios.get(`${this.baseUrl}/rental-properties/search-inventory`, {
          headers: this.headers,
          params: { zip: zipCode, limit: 20 }
        });
        
        rentalProperties = rentalResponse.data.properties || [];
      } catch (rentalError: any) {
        console.log('Failed to get rental properties data:', rentalError.message || 'Unknown error');
      }
      
      // Try to get sale properties for market trends
      try {
        const saleResponse = await axios.get(`${this.baseUrl}/sale-properties/search-inventory`, {
          headers: this.headers,
          params: { zip: zipCode, limit: 20 }
        });
        
        saleProperties = saleResponse.data.properties || [];
      } catch (saleError: any) {
        console.log('Failed to get sale properties data:', saleError.message || 'Unknown error');
      }
      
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
      // Return null instead of throwing error
      return null;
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