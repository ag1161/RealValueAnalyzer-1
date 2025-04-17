import axios from 'axios';
import { PropertyDetails, MarketData, ComparableProperty } from './realEstateApi';

/**
 * Service class to interact with the RentCast API on RapidAPI
 */
class RentcastApi {
  private apiKey: string | null = null;
  private baseUrl: string = 'https://us-real-estate.p.rapidapi.com';
  private headers: Record<string, string> = {
    'x-rapidapi-host': 'us-real-estate.p.rapidapi.com',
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
      // Parse address components
      const { city, state, zip } = this.parseAddress(address);
      
      // Search for properties by location
      const response = await axios.get(`${this.baseUrl}/properties/v2/list-by-address`, {
        headers: this.headers,
        params: {
          city: city,
          state_code: state,
          postal_code: zip,
          limit: '1',
          offset: '0'
        }
      });

      if (response.data &&
          response.data.properties &&
          Array.isArray(response.data.properties) &&
          response.data.properties.length > 0) {
        
        const property = response.data.properties[0];
        
        return {
          address: property.address?.line || address,
          zipCode: property.address?.postal_code || zip,
          city: property.address?.city || city,
          state: property.address?.state_code || state,
          bedrooms: property.beds || 0,
          bathrooms: property.baths || 0,
          propertyType: property.prop_type || 'residential',
          squareFootage: property.building_size?.size || 0,
          lot_size: property.lot_size?.size,
          yearBuilt: property.year_built,
          lastSoldPrice: property.price,
          lastSoldDate: property.last_update,
          estimatedValue: property.price,
          rentalEstimate: property.price ? Math.round(property.price * 0.005) : 0, // Rough estimate
          latitude: property.address?.lat,
          longitude: property.address?.lon
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching property details from US Real Estate API:', error);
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
      // First, get property details to access the estimated value
      const propertyDetails = await this.getPropertyDetails(address);
      
      if (propertyDetails && propertyDetails.estimatedValue) {
        // Estimate monthly rent based on property value
        // Using the commonly used 0.7-1% rule (0.8% is a good average)
        return Math.round(propertyDetails.estimatedValue * 0.008);
      }
      
      // If we can't get property details, use the location to search for rentals
      const { city, state, zip } = this.parseAddress(address);
      
      // Get rentals in the area with similar characteristics
      const response = await axios.get(`${this.baseUrl}/properties/v2/list-for-rent`, {
        headers: this.headers,
        params: {
          city: city,
          state_code: state,
          postal_code: zip,
          beds_min: bedrooms.toString(),
          beds_max: bedrooms.toString(),
          baths_min: bathrooms.toString(),
          baths_max: bathrooms.toString(),
          prop_type: this.mapPropertyType(propertyType),
          limit: '10',
          offset: '0',
          sort: 'relevance'
        }
      });
      
      if (response.data && 
          response.data.properties && 
          Array.isArray(response.data.properties) && 
          response.data.properties.length > 0) {
        
        // Calculate average rent from similar properties
        let totalRent = 0;
        let count = 0;
        
        for (const rental of response.data.properties) {
          if (rental.price) {
            totalRent += rental.price;
            count++;
          }
        }
        
        if (count > 0) {
          return Math.round(totalRent / count);
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error fetching rental estimate from US Real Estate API:', error);
      throw error;
    }
  }
  
  /**
   * Map property types from our internal format to US Real Estate API format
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
   * Get market data for a zip code
   * @param zipCode Zip code to analyze
   * @returns Market data for the area
   */
  async getMarketData(zipCode: string): Promise<MarketData | null> {
    if (!this.apiKey) {
      throw new Error('API key not set. Call setApiKey first.');
    }

    try {
      // Get for-sale properties in the zip code
      const forSaleResponse = await axios.get(`${this.baseUrl}/properties/v2/list-for-sale`, {
        headers: this.headers,
        params: {
          postal_code: zipCode,
          limit: '50',
          offset: '0',
          sort: 'relevant'
        }
      });
      
      // Get rental properties in the zip code
      const rentalResponse = await axios.get(`${this.baseUrl}/properties/v2/list-for-rent`, {
        headers: this.headers,
        params: {
          postal_code: zipCode,
          limit: '50',
          offset: '0',
          sort: 'relevant'
        }
      });
      
      // Extract sale properties
      const saleProperties = forSaleResponse.data && 
                           forSaleResponse.data.properties && 
                           Array.isArray(forSaleResponse.data.properties) ? 
                           forSaleResponse.data.properties : [];
                           
      // Extract rental properties
      const rentalProperties = rentalResponse.data && 
                             rentalResponse.data.properties && 
                             Array.isArray(rentalResponse.data.properties) ? 
                             rentalResponse.data.properties : [];
      
      // Calculate median sale price
      const salePrices = saleProperties
        .filter((p: any) => p.price && p.price > 0)
        .map((p: any) => p.price)
        .sort((a: number, b: number) => a - b);
      
      // Calculate median rental price
      const rentalPrices = rentalProperties
        .filter((p: any) => p.price && p.price > 0)
        .map((p: any) => p.price)
        .sort((a: number, b: number) => a - b);
      
      // Calculate average price per square foot
      const pricePerSqFtValues = saleProperties
        .filter((p: any) => p.price && p.price > 0 && p.building_size?.size && p.building_size.size > 0)
        .map((p: any) => p.price / p.building_size.size);
      
      // Calculate days on market
      const daysOnMarketValues = saleProperties
        .filter((p: any) => p.list_date)
        .map((p: any) => {
          const listDate = new Date(p.list_date);
          const today = new Date();
          const diff = today.getTime() - listDate.getTime();
          return Math.round(diff / (1000 * 60 * 60 * 24));
        });
      
      // Calculate market trend
      // Looking at price changes over time (if available)
      let marketTrend: 'up' | 'down' | 'stable' = 'stable';
      const recentListings = saleProperties.filter((p: any) => p.list_date && new Date(p.list_date) > new Date(Date.now() - 90 * 24 * 60 * 60 * 1000));
      if (recentListings.length > 5 && recentListings.some((p: any) => p.price_reduced !== undefined)) {
        const reducedCount = recentListings.filter((p: any) => p.price_reduced === true).length;
        const reducedRatio = reducedCount / recentListings.length;
        
        if (reducedRatio > 0.4) {
          marketTrend = 'down';
        } else if (reducedRatio < 0.15) {
          marketTrend = 'up';
        }
      }
      
      // Calculate median
      const median = (arr: number[]): number => {
        if (arr.length === 0) return 0;
        const mid = Math.floor(arr.length / 2);
        return arr.length % 2 === 0 ? (arr[mid - 1] + arr[mid]) / 2 : arr[mid];
      };
      
      // Calculate average
      const average = (arr: number[]): number => {
        if (arr.length === 0) return 0;
        return arr.reduce((sum, val) => sum + val, 0) / arr.length;
      };
      
      // Calculate cap rate for the area
      const medianSalePrice = median(salePrices);
      const medianRentPrice = median(rentalPrices);
      const avgCapRate = this.calculateCapRate(medianRentPrice, medianSalePrice);
      
      return {
        medianSoldPrice: medianSalePrice,
        medianRentalPrice: medianRentPrice,
        avgPricePerSqFt: average(pricePerSqFtValues),
        avgCapRate: avgCapRate,
        marketTrend: marketTrend,
        daysOnMarket: average(daysOnMarketValues) || 30, // Default to 30 if no data
        inventoryCount: saleProperties.length,
        marketHealthIndex: this.calculateMarketHealthIndex(saleProperties, rentalProperties)
      };
      
    } catch (error) {
      console.error('Error fetching market data from US Real Estate API:', error);
      throw error;
    }
  }
  
  /**
   * Calculate a market health index on a scale of 0-10
   * Based on days on market, inventory levels, and price trends
   */
  private calculateMarketHealthIndex(saleProperties: any[], rentalProperties: any[]): number {
    if (saleProperties.length === 0) return 5; // Neutral if no data
    
    // Calculate days on market factor (lower is better)
    const daysOnMarket = saleProperties
      .filter((p: any) => p.list_date)
      .map((p: any) => {
        const listDate = new Date(p.list_date);
        const today = new Date();
        const diff = today.getTime() - listDate.getTime();
        return Math.round(diff / (1000 * 60 * 60 * 24));
      });
    
    const avgDaysOnMarket = daysOnMarket.length > 0 ? 
      daysOnMarket.reduce((sum, days) => sum + days, 0) / daysOnMarket.length : 
      60; // Default to 60 days if no data
    
    // 30 days or less = 10 points, 90 days or more = 0 points
    const domScore = Math.max(0, Math.min(10, 10 - (avgDaysOnMarket - 30) / 6));
    
    // Inventory factor (moderate inventory is healthier)
    // Optimal is around 20-30 properties for a zip code
    const inventoryScore = Math.max(0, Math.min(10, 
      saleProperties.length < 20 ? saleProperties.length / 2 : 
      saleProperties.length > 50 ? 10 - ((saleProperties.length - 50) / 15) : 
      10
    ));
    
    // Price reduced factor (fewer price reductions is healthier)
    const priceReducedCount = saleProperties.filter((p: any) => p.price_reduced === true).length;
    const priceReducedRatio = priceReducedCount / saleProperties.length;
    
    // Fewer than 10% price reductions = 10 points, more than 50% = 0 points
    const priceReducedScore = Math.max(0, Math.min(10, 10 - (priceReducedRatio * 20)));
    
    // Rental demand factor (median rent to price ratio - higher is better for investors)
    let rentalDemandScore = 5; // Neutral default
    
    if (rentalProperties.length > 0 && saleProperties.length > 0) {
      const rentalPrices = rentalProperties
        .filter((p: any) => p.price && p.price > 0)
        .map((p: any) => p.price);
        
      const salePrices = saleProperties
        .filter((p: any) => p.price && p.price > 0)
        .map((p: any) => p.price);
      
      if (rentalPrices.length > 0 && salePrices.length > 0) {
        const medianRent = this.median(rentalPrices);
        const medianPrice = this.median(salePrices);
        
        if (medianPrice > 0) {
          const rentToValueRatio = (medianRent * 12) / medianPrice;
          // Rent to value ratio: 0.06-0.08 is average, >0.1 is excellent
          rentalDemandScore = Math.max(0, Math.min(10, rentToValueRatio * 100));
        }
      }
    }
    
    // Calculate the overall health index (weighted average)
    return Math.round((domScore * 0.25 + inventoryScore * 0.25 + priceReducedScore * 0.25 + rentalDemandScore * 0.25) * 10) / 10;
  }
  
  /**
   * Calculate median value from array
   */
  private median(arr: number[]): number {
    if (arr.length === 0) return 0;
    const sortedArr = [...arr].sort((a, b) => a - b);
    const mid = Math.floor(sortedArr.length / 2);
    return sortedArr.length % 2 === 0 ? (sortedArr[mid - 1] + sortedArr[mid]) / 2 : sortedArr[mid];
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
      // First get the subject property details to find comparable properties
      const subjectProperty = await this.getPropertyDetails(address);
      
      if (!subjectProperty) {
        throw new Error('Subject property details not found');
      }
      
      // Search for properties in the same area with similar characteristics
      const response = await axios.get(`${this.baseUrl}/properties/v2/list-for-sale`, {
        headers: this.headers,
        params: {
          city: subjectProperty.city,
          state_code: subjectProperty.state,
          postal_code: subjectProperty.zipCode,
          offset: '0',
          limit: (limit * 2).toString(), // Get more than needed to filter for best matches
          beds_min: Math.max(1, subjectProperty.bedrooms - 1).toString(),
          beds_max: (subjectProperty.bedrooms + 1).toString(),
          baths_min: Math.max(1, subjectProperty.bathrooms - 1).toString(),
          baths_max: (subjectProperty.bathrooms + 1).toString(),
          prop_type: this.mapPropertyType(subjectProperty.propertyType)
        }
      });
      
      if (response.data && 
          response.data.properties && 
          Array.isArray(response.data.properties)) {
        
        // Filter out the subject property and create ComparableProperty objects
        const comparables = response.data.properties
          .filter((p: any) => 
            p.address?.line !== subjectProperty.address && // Exclude the subject property
            p.price && 
            p.building_size?.size
          )
          .map((p: any) => {
            // Calculate distance if coordinates are available
            let distance = 0;
            if (subjectProperty.latitude && subjectProperty.longitude && 
                p.address?.lat && p.address?.lon) {
              distance = this.calculateDistance(
                subjectProperty.latitude, 
                subjectProperty.longitude, 
                p.address.lat, 
                p.address.lon
              );
            }
            
            // Calculate days on market
            let daysOnMarket;
            if (p.list_date) {
              const listDate = new Date(p.list_date);
              const today = new Date();
              daysOnMarket = Math.round((today.getTime() - listDate.getTime()) / (1000 * 60 * 60 * 24));
            }
            
            // Calculate price per square foot
            const pricePerSqFt = p.price / p.building_size.size;
            
            return {
              address: p.address?.line || '',
              city: p.address?.city || '',
              state: p.address?.state_code || '',
              zipCode: p.address?.postal_code || '',
              price: p.price,
              bedrooms: p.beds || 0,
              bathrooms: p.baths || 0,
              squareFootage: p.building_size?.size || 0,
              yearBuilt: p.year_built,
              daysOnMarket,
              pricePerSqFt,
              distanceFromSubject: distance,
              saleDate: p.last_update
            };
          })
          // Sort by distance from subject property
          .sort((a: ComparableProperty, b: ComparableProperty) => a.distanceFromSubject - b.distanceFromSubject);
        
        // Return only the requested number of results
        return comparables.slice(0, limit);
      }
      
      return [];
    } catch (error) {
      console.error('Error fetching comparable properties from US Real Estate API:', error);
      throw error;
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
    return R * c;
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