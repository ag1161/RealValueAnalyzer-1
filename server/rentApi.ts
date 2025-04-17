import axios from 'axios';
import { PropertyDetails, MarketData, ComparableProperty } from './realEstateApi';

/**
 * Service class to interact with the RENT API on RapidAPI
 */
class RentApi {
  private apiKey: string | null = null;
  private baseUrl: string = 'https://us-real-estate-listings.p.rapidapi.com';
  private headers: Record<string, string> = {
    'x-rapidapi-host': 'us-real-estate-listings.p.rapidapi.com',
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
      // For RENT API, we need to parse the address to extract city, state, zip
      const addressParts = this.parseAddress(address);
      
      // Search for property by address components
      const response = await axios.get(`${this.baseUrl}/properties/v3/list`, {
        headers: this.headers,
        params: {
          postal_code: addressParts.zip,
          offset: '0',
          limit: '10',
          city: addressParts.city,
          state_code: addressParts.state
        }
      });

      if (response.data && response.data.data && response.data.data.home_search && response.data.data.home_search.results && response.data.data.home_search.results.length > 0) {
        const property = response.data.data.home_search.results[0];
        
        return {
          address: property.location?.address?.line || address,
          zipCode: property.location?.address?.postal_code || addressParts.zip,
          city: property.location?.address?.city || addressParts.city,
          state: property.location?.address?.state_code || addressParts.state,
          bedrooms: property.description?.beds || 0,
          bathrooms: property.description?.baths || 0,
          propertyType: property.description?.type || 'residential',
          squareFootage: property.description?.sqft || 0,
          lot_size: property.description?.lot_sqft,
          yearBuilt: property.description?.year_built,
          lastSoldPrice: property.list_price,
          lastSoldDate: property.last_update_date,
          estimatedValue: property.list_price,
          rentalEstimate: property.list_price ? Math.round(property.list_price * 0.005) : 0, // Estimated rental value (0.5% of value)
          latitude: property.location?.address?.coordinate?.lat,
          longitude: property.location?.address?.coordinate?.lon
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching property details from RENT API:', error);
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
      // For RENT API, first get property details and then estimate rental value
      const addressParts = this.parseAddress(address);
      
      const response = await axios.get(`${this.baseUrl}/properties/v3/list`, {
        headers: this.headers,
        params: {
          postal_code: addressParts.zip,
          offset: '0',
          limit: '10',
          property_type: this.mapPropertyType(propertyType),
          city: addressParts.city,
          state_code: addressParts.state,
          beds_min: bedrooms.toString(),
          beds_max: bedrooms.toString(),
          baths_min: bathrooms.toString(),
          baths_max: bathrooms.toString()
        }
      });

      if (response.data && response.data.data && response.data.data.home_search && response.data.data.home_search.results && response.data.data.home_search.results.length > 0) {
        // Find properties with similar characteristics and calculate average rental estimate
        const similarProperties = response.data.data.home_search.results.filter((p: any) => 
          p.description?.sqft && 
          Math.abs(p.description.sqft - squareFootage) < squareFootage * 0.2 // Within 20% of the target square footage
        );
        
        if (similarProperties.length > 0) {
          // If we find rental listings, use their values
          const rentalProperties = similarProperties.filter((p: any) => p.flags?.is_for_rent);
          
          if (rentalProperties.length > 0) {
            // Calculate average rent from rental listings
            const totalRent = rentalProperties.reduce((sum: number, p: any) => sum + (p.list_price || 0), 0);
            return Math.round(totalRent / rentalProperties.length);
          } else {
            // Estimate rent as 0.5-1% of property value (common rule of thumb)
            const totalValue = similarProperties.reduce((sum: number, p: any) => sum + (p.list_price || 0), 0);
            const avgValue = totalValue / similarProperties.length;
            return Math.round(avgValue * 0.008); // 0.8% of property value
          }
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching rental estimate from RENT API:', error);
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
      // Search for properties in the zip code to analyze market trends
      const response = await axios.get(`${this.baseUrl}/properties/v3/list`, {
        headers: this.headers,
        params: {
          postal_code: zipCode,
          offset: '0',
          limit: '50'
        }
      });

      if (response.data && response.data.data && response.data.data.home_search && response.data.data.home_search.results) {
        const properties = response.data.data.home_search.results;
        
        if (properties.length === 0) {
          return null;
        }
        
        // Calculate median sold price (for sale properties)
        const forSalePrices = properties
          .filter((p: any) => p.list_price && !p.flags?.is_for_rent)
          .map((p: any) => p.list_price)
          .sort((a: number, b: number) => a - b);
        
        // Calculate median rental price
        const rentalPrices = properties
          .filter((p: any) => p.list_price && p.flags?.is_for_rent)
          .map((p: any) => p.list_price)
          .sort((a: number, b: number) => a - b);
        
        // Calculate average price per square foot
        const pricesPerSqFt = properties
          .filter((p: any) => p.list_price && p.description?.sqft && p.description.sqft > 0)
          .map((p: any) => p.list_price / p.description.sqft);
        
        // Calculate average cap rate (estimated)
        // Cap Rate = (Annual Rental Income - Operating Expenses) / Property Value
        // We'll estimate operating expenses at 40% of rental income
        const capRates = properties
          .filter((p: any) => p.list_price && !p.flags?.is_for_rent && p.description?.sqft && p.description.sqft > 0)
          .map((p: any) => {
            const estimatedMonthlyRent = p.list_price * 0.008; // 0.8% of property value
            const annualRent = estimatedMonthlyRent * 12;
            const operatingExpenses = annualRent * 0.4;
            const netOperatingIncome = annualRent - operatingExpenses;
            return (netOperatingIncome / p.list_price) * 100; // Convert to percentage
          });
        
        // Calculate days on market
        const daysOnMarket = properties
          .filter((p: any) => p.list_date)
          .map((p: any) => {
            const listDate = new Date(p.list_date);
            const now = new Date();
            return Math.round((now.getTime() - listDate.getTime()) / (1000 * 60 * 60 * 24));
          });
        
        // Determine market trend based on list date and price changes
        const recentProperties = properties.filter((p: any) => p.list_date && new Date(p.list_date).getTime() > Date.now() - 90 * 24 * 60 * 60 * 1000); // Properties in the last 90 days
        let marketTrend: 'up' | 'down' | 'stable' = 'stable';
        
        if (recentProperties.length > 5) {
          const priceChanges = recentProperties.filter((p: any) => p.price_change);
          const increasedPrices = priceChanges.filter((p: any) => p.price_change > 0);
          
          if (increasedPrices.length > priceChanges.length * 0.6) {
            marketTrend = 'up';
          } else if (increasedPrices.length < priceChanges.length * 0.4) {
            marketTrend = 'down';
          }
        }
        
        // Calculate median
        const median = (arr: number[]) => {
          const mid = Math.floor(arr.length / 2);
          return arr.length % 2 === 0 ? (arr[mid - 1] + arr[mid]) / 2 : arr[mid];
        };
        
        // Calculate average
        const average = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length;
        
        return {
          medianSoldPrice: forSalePrices.length > 0 ? median(forSalePrices) : 0,
          medianRentalPrice: rentalPrices.length > 0 ? median(rentalPrices) : 0,
          avgPricePerSqFt: pricesPerSqFt.length > 0 ? average(pricesPerSqFt) : 0,
          avgCapRate: capRates.length > 0 ? average(capRates) : 0,
          marketTrend,
          daysOnMarket: daysOnMarket.length > 0 ? average(daysOnMarket) : 0,
          inventoryCount: properties.length,
          marketHealthIndex: this.calculateMarketHealthIndex(properties)
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching market data from RENT API:', error);
      throw error;
    }
  }

  /**
   * Get comparable properties in the area
   * @param address Property address
   * @param radius Search radius in miles (not directly supported by RENT API, uses zip code)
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
      // Get the subject property first
      const subjectProperty = await this.getPropertyDetails(address);
      
      if (!subjectProperty) {
        return [];
      }
      
      // Find similar properties in the same zip code
      const response = await axios.get(`${this.baseUrl}/properties/v3/list`, {
        headers: this.headers,
        params: {
          postal_code: subjectProperty.zipCode,
          offset: '0',
          limit: (limit * 2).toString(), // Get more than needed to filter
          property_type: this.mapPropertyType(subjectProperty.propertyType),
          beds_min: Math.max(subjectProperty.bedrooms - 1, 1).toString(),
          beds_max: (subjectProperty.bedrooms + 1).toString(),
          baths_min: Math.max(subjectProperty.bathrooms - 1, 1).toString(),
          baths_max: (subjectProperty.bathrooms + 1).toString()
        }
      });

      if (response.data && response.data.data && response.data.data.home_search && response.data.data.home_search.results) {
        const properties = response.data.data.home_search.results;
        
        // Filter out the subject property and sort by similarity
        const comparables = properties
          .filter((p: any) => 
            p.location?.address?.line && 
            p.location.address.line !== subjectProperty.address && 
            p.description?.sqft && 
            p.list_price
          )
          .map((p: any) => {
            // Calculate distance (if coordinates available)
            let distance = 0;
            if (subjectProperty.latitude && subjectProperty.longitude && 
                p.location?.address?.coordinate?.lat && p.location?.address?.coordinate?.lon) {
              distance = this.calculateDistance(
                subjectProperty.latitude, subjectProperty.longitude,
                p.location.address.coordinate.lat, p.location.address.coordinate.lon
              );
            }
            
            // Calculate price per square foot
            const pricePerSqFt = p.list_price / p.description.sqft;
            
            return {
              address: p.location?.address?.line || '',
              city: p.location?.address?.city || '',
              state: p.location?.address?.state_code || '',
              zipCode: p.location?.address?.postal_code || '',
              price: p.list_price,
              bedrooms: p.description?.beds || 0,
              bathrooms: p.description?.baths || 0,
              squareFootage: p.description?.sqft || 0,
              yearBuilt: p.description?.year_built,
              daysOnMarket: p.list_date ? this.calculateDaysOnMarket(p.list_date) : undefined,
              pricePerSqFt,
              distanceFromSubject: distance,
              saleDate: p.last_update_date
            };
          })
          // Sort by distance and similarity to subject property
          .sort((a: ComparableProperty, b: ComparableProperty) => {
            return a.distanceFromSubject - b.distanceFromSubject;
          });
        
        return comparables.slice(0, limit);
      }
      
      return [];
    } catch (error) {
      console.error('Error fetching comparable properties from RENT API:', error);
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
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private calculateDaysOnMarket(listDate: string): number {
    const date = new Date(listDate);
    const now = new Date();
    return Math.round((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
  }

  /**
   * Map property types from our internal format to RENT API format
   */
  private mapPropertyType(propertyType: string): string {
    switch (propertyType.toLowerCase()) {
      case 'single-family':
      case 'single family':
      case 'house':
        return 'single_family';
      case 'condo':
      case 'condominium':
        return 'condo';
      case 'townhouse':
      case 'townhome':
        return 'townhome';
      case 'multi-family':
      case 'multifamily':
        return 'multi_family';
      case 'apartment':
        return 'apartment';
      default:
        return 'single_family';
    }
  }

  /**
   * Calculate market health index on a scale of 0-10
   * Based on inventory, days on market, and price trends
   */
  private calculateMarketHealthIndex(properties: any[]): number {
    if (properties.length === 0) return 5; // Neutral if no data
    
    // Days on market factor (lower is better, max 10 points)
    const daysOnMarket = properties
      .filter((p: any) => p.list_date)
      .map((p: any) => this.calculateDaysOnMarket(p.list_date));
    
    const avgDaysOnMarket = daysOnMarket.length > 0 ? 
      daysOnMarket.reduce((sum, days) => sum + days, 0) / daysOnMarket.length : 
      60; // Default to 60 days if no data
    
    // 30 days or less = 10 points, 90 days or more = 0 points
    const domScore = Math.max(0, Math.min(10, 10 - (avgDaysOnMarket - 30) / 6));
    
    // Inventory factor (moderate inventory is healthier, max 10 points)
    // Too little inventory = seller's market, too much = buyer's market
    // Optimal is around 20-30 properties for a zip code
    const inventoryScore = Math.max(0, Math.min(10, 
      properties.length < 20 ? properties.length / 2 : 
      properties.length > 50 ? 10 - ((properties.length - 50) / 15) : 
      10
    ));
    
    // Price trend factor (stable to slight increases is healthy, max 10 points)
    const recentProperties = properties.filter((p: any) => 
      p.list_date && this.calculateDaysOnMarket(p.list_date) <= 90
    );
    
    let priceScore = 5; // Neutral by default
    
    if (recentProperties.length >= 5) {
      const priceChanges = recentProperties
        .filter((p: any) => p.price_change)
        .map((p: any) => p.price_change);
      
      if (priceChanges.length > 0) {
        const avgPriceChange = priceChanges.reduce((sum, change) => sum + change, 0) / priceChanges.length;
        
        // Stable to slightly increasing (0-5%) is optimal
        if (avgPriceChange >= 0 && avgPriceChange <= 0.05) {
          priceScore = 10;
        } else if (avgPriceChange > 0.05 && avgPriceChange <= 0.1) {
          priceScore = 8;
        } else if (avgPriceChange > 0.1) {
          priceScore = 6; // Too rapid increase can be unsustainable
        } else if (avgPriceChange < 0 && avgPriceChange >= -0.05) {
          priceScore = 4; // Slight decrease
        } else {
          priceScore = 2; // Significant decrease
        }
      }
    }
    
    // Calculate overall health index (weighted average)
    return Math.round((domScore * 0.3 + inventoryScore * 0.3 + priceScore * 0.4) * 10) / 10;
  }
}

// Create and export a singleton instance
export const rentApi = new RentApi();