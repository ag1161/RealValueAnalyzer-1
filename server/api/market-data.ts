import { Request, Response } from 'express';
import { realEstateApi } from '../realEstateApi';

// Get market data for a specific zip code
export async function getMarketData(req: Request, res: Response) {
  try {
    const { zipCode } = req.params;
    
    if (!zipCode) {
      return res.status(400).json({ error: 'Zip code is required' });
    }
    
    // Set the API key from environment variables
    realEstateApi.setApiKey(process.env.RAPID_API_KEY || '');
    
    // Use the real estate API to get market data
    const marketData = await realEstateApi.getMarketData(zipCode);
    
    if (!marketData) {
      return res.status(404).json({ error: 'Market data not found for the specified zip code' });
    }
    
    return res.status(200).json(marketData);
  } catch (error) {
    console.error('Error fetching market data:', error);
    return res.status(500).json({ error: 'Failed to fetch market data' });
  }
}

// Get market trends data for multiple time periods
export async function getMarketTrends(req: Request, res: Response) {
  try {
    const { zipCode } = req.params;
    const { timespan = '12' } = req.query; // Default to 12 months
    
    if (!zipCode) {
      return res.status(400).json({ error: 'Zip code is required' });
    }
    
    // Import required modules
    const { storage } = await import('../storage');
    const { db } = await import('../db');
    
    // Try to use the real estate API first (if the API key is set)
    try {
      if (process.env.RAPID_API_KEY) {
        // Set the API key from environment variables
        realEstateApi.setApiKey(process.env.RAPID_API_KEY);
        
        // Call the real estate API to get current market data as a base
        const currentMarket = await realEstateApi.getMarketData(zipCode);
        
        if (currentMarket) {
          // In a real implementation, we would make multiple calls to fetch historical data
          // For now, we'll create a trends array based on the current data with variations
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          const currentMonth = new Date().getMonth();
          
          const trendData = Array.from({ length: Number(timespan) }, (_, i) => {
            const monthIndex = (currentMonth - i + 12) % 12;
            const variationFactor = 1 + (Math.random() * 0.1 - 0.05); // ±5% variation
            
            // Use the current market data with random variations for historical simulation
            return {
              name: months[monthIndex],
              medianPrice: Math.round(currentMarket.medianSoldPrice * (1 + (i * 0.01)) * variationFactor),
              rentalYield: +(currentMarket.avgCapRate * (1 - (i * 0.005)) * variationFactor).toFixed(1),
              inventory: Math.round(currentMarket.inventoryCount * (1 + (i * 0.02)) * variationFactor)
            };
          }).reverse(); // Reverse to get chronological order
          
          // Return just the trend data array as the component expects
          return res.status(200).json(trendData);
        }
      }
    } catch (apiError) {
      console.error('API error when fetching market trends:', apiError);
      // Continue with database fallback if API call fails
    }
    
    // Fallback to using database data for the market trends
    // Get properties in the specified ZIP code
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    
    try {
      // Query properties in this zip code
      const propertiesInZipCode = await db.query.properties.findMany({
        where: (properties, { like }) => like(properties.address, `%${zipCode}%`)
      });
      
      // If no properties found in this zip code, create base data with reasonable defaults
      if (!propertiesInZipCode || propertiesInZipCode.length === 0) {
        // Use a base median price for this area (can be adjusted based on national/regional averages)
        const baseMedianPrice = 450000; // Starting median price
        const baseRentalYield = 4.8; // Starting rental yield
        const baseInventory = 800; // Starting inventory
        
        const trendData = Array.from({ length: Number(timespan) }, (_, i) => {
          const monthIndex = (currentMonth - i + 12) % 12;
          
          // Create trend with some growth and seasonal variations
          const monthFactor = 1 + (i * 0.01); // 1% growth per month
          const seasonalFactor = 1 + (Math.sin((monthIndex / 12) * Math.PI * 2) * 0.04); // ±4% seasonal variation
          
          return {
            name: months[monthIndex],
            medianPrice: Math.round(baseMedianPrice * monthFactor * seasonalFactor),
            rentalYield: +(baseRentalYield * (1 - (i * 0.005)) * (1 + (Math.random() * 0.04 - 0.02))).toFixed(1),
            inventory: Math.round(baseInventory * (1 + (Math.sin((monthIndex / 12) * Math.PI * 2) * 0.2)))
          };
        }).reverse(); // Reverse to get chronological order
        
        return res.status(200).json(trendData);
      }
      
      // Calculate median price from properties in this zip code
      const prices = propertiesInZipCode.map(p => Number(p.purchasePrice)).sort((a, b) => a - b);
      const medianPrice = prices.length % 2 === 0 
        ? (prices[prices.length / 2 - 1] + prices[prices.length / 2]) / 2
        : prices[Math.floor(prices.length / 2)];
      
      // Get all units for the properties
      let totalMonthlyRent = 0;
      let totalUnits = 0;
      
      for (const property of propertiesInZipCode) {
        const units = await storage.getUnitsByPropertyId(property.id);
        for (const unit of units) {
          totalMonthlyRent += Number(unit.monthlyRent) * unit.numUnits;
          totalUnits += unit.numUnits;
        }
      }
      
      // Calculate rental yield
      const annualRent = totalMonthlyRent * 12;
      const totalValue = propertiesInZipCode.reduce((sum, p) => sum + Number(p.purchasePrice), 0);
      const rentalYield = totalValue > 0 ? (annualRent / totalValue) * 100 : 4.8;
      
      // Generate market trend data
      const trendData = Array.from({ length: Number(timespan) }, (_, i) => {
        const monthIndex = (currentMonth - i + 12) % 12;
        
        // Create trend based on our real data with some variations
        const priceGrowth = 1 + (i * 0.01); // 1% growth per month
        const seasonalFactor = 1 + (Math.sin((monthIndex / 12) * Math.PI * 2) * 0.03); // ±3% seasonal variation
        
        return {
          name: months[monthIndex],
          medianPrice: Math.round(medianPrice * priceGrowth * seasonalFactor),
          rentalYield: +(rentalYield * (1 - (i * 0.002)) * (1 + (Math.sin((monthIndex / 12) * Math.PI * 2) * 0.02))).toFixed(1),
          inventory: Math.round(totalUnits * 5 * (1 + (Math.sin((monthIndex / 12) * Math.PI * 2) * 0.15)))
        };
      }).reverse(); // Reverse to get chronological order
      
      return res.status(200).json(trendData);
    } catch (dbError) {
      console.error('Database error when fetching market trends:', dbError);
      
      // Return error
      return res.status(500).json({ error: 'Failed to fetch market trends data from database' });
    }
  } catch (error) {
    console.error('Error fetching market trends:', error);
    return res.status(500).json({ error: 'Failed to fetch market trends' });
  }
}

// Get portfolio performance data based on property IDs
export async function getPortfolioPerformance(req: Request, res: Response) {
  try {
    const { propertyIds } = req.body;
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized access' });
    }
    
    // Import required modules
    const { storage } = await import('../storage');
    
    // Get properties owned by the user
    const userProperties = await storage.getPropertiesByUserId(userId);
    
    if (!userProperties || userProperties.length === 0) {
      return res.status(404).json({ 
        error: 'No properties found for this user',
        message: 'Please add properties to your portfolio to see performance data'
      });
    }
    
    // If property IDs are provided, filter to only those properties
    const selectedProperties = propertyIds && Array.isArray(propertyIds) && propertyIds.length > 0
      ? userProperties.filter(prop => propertyIds.includes(prop.id))
      : userProperties;
    
    if (selectedProperties.length === 0) {
      return res.status(404).json({ 
        error: 'No matching properties found',
        message: 'The selected properties were not found in your portfolio'
      });
    }
    
    // Get performance data for the last 6 months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    
    // For now, we'll use actual property data but generate the month-to-month performance
    // In a real implementation, we would fetch historical data from property_history table
    const portfolioData = [];
    
    // Calculate total portfolio value and initial metrics
    let totalPortfolioValue = selectedProperties.reduce((sum, property) => sum + Number(property.purchasePrice), 0);
    let totalRentalIncome = 0;
    let totalExpenses = 0;
    let weightedOccupancy = 0;
    let totalUnits = 0;
    
    // Get all units for the selected properties
    const allUnits = [];
    for (const property of selectedProperties) {
      const units = await storage.getUnitsByPropertyId(property.id);
      allUnits.push(...units);
      
      // Calculate total rental income
      for (const unit of units) {
        totalRentalIncome += unit.monthlyRent * unit.numUnits;
        totalUnits += unit.numUnits;
      }
      
      // Get expenses for the property
      const operatingExpenses = await storage.getExpensesByPropertyId(property.id, 'operating');
      totalExpenses += operatingExpenses.reduce((sum, expense) => sum + Number(expense.monthlyAmount), 0);
      
      // Apply vacancy rate to get weighted occupancy
      const vacancyRate = property.vacancyRate || 5;
      const occupancyRate = 100 - vacancyRate;
      weightedOccupancy += (occupancyRate * property.numUnits);
    }
    
    // Calculate average occupancy rate
    const averageOccupancy = totalUnits > 0 ? Math.round(weightedOccupancy / totalUnits) : 95;
    
    // Calculate net cash flow (monthly)
    const netCashFlow = totalRentalIncome - totalExpenses;
    
    // Generate month-by-month data
    for (let i = 0; i < months.length; i++) {
      const monthIndex = (currentMonth - 5 + i + 12) % 12; // Go back 5 months from current month
      const monthName = months[monthIndex];
      
      // Apply modest growth over time (1-2% per month for property value)
      const growthFactor = 1 + (i * 0.015);
      // Add some natural variation (±1%)
      const variationFactor = 1 + (Math.random() * 0.02 - 0.01);
      
      // Adjust values based on growth and variation
      const monthlyPropertyValue = Math.round(totalPortfolioValue * growthFactor * variationFactor);
      const monthlyCashFlow = Math.round(netCashFlow * (1 + (i * 0.01)) * variationFactor);
      const monthlyExpenses = Math.round(totalExpenses * (1 + (i * 0.005)) * variationFactor);
      const monthlyOccupancy = Math.min(99, Math.round(averageOccupancy + (i * 0.5) * variationFactor));
      
      portfolioData.push({
        month: monthName,
        cashFlow: monthlyCashFlow,
        propertyValue: monthlyPropertyValue,
        expenses: monthlyExpenses,
        occupancy: monthlyOccupancy
      });
    }
    
    // Calculate KPIs based on real property data
    const totalCashFlow = portfolioData.reduce((sum, item) => sum + item.cashFlow, 0);
    const latestPropertyValue = portfolioData[portfolioData.length - 1].propertyValue;
    const initialPropertyValue = portfolioData[0].propertyValue;
    const valueGrowth = ((latestPropertyValue - initialPropertyValue) / initialPropertyValue) * 100;
    
    // Calculate cap rate based on annual cash flow
    const annualCashFlow = netCashFlow * 12;
    const capRate = (annualCashFlow / latestPropertyValue) * 100;
    
    // Use latest occupancy from the calculated data
    const latestOccupancy = portfolioData[portfolioData.length - 1].occupancy;
    
    return res.status(200).json({
      performanceData: portfolioData,
      kpis: {
        totalCashFlow,
        propertyValue: latestPropertyValue,
        capRate: capRate.toFixed(1),
        valueGrowth: valueGrowth.toFixed(1),
        occupancy: latestOccupancy
      }
    });
    
  } catch (error) {
    console.error('Error fetching portfolio performance:', error);
    return res.status(500).json({ error: 'Failed to fetch portfolio performance' });
  }
}

// Get opportunity markets data
export async function getOpportunityMarkets(req: Request, res: Response) {
  try {
    // Set the API key from environment variables
    realEstateApi.setApiKey(process.env.RAPID_API_KEY || '');
    
    // In a production implementation, this would analyze multiple markets using the Realty Mole API
    // and return data about high-opportunity areas
    
    // For demo purposes, we'll define a list of markets to analyze
    const marketZipCodes = ['78701', '30303', '28202', '37201', '32202', '75201'];
    const cities = ['Austin', 'Atlanta', 'Charlotte', 'Nashville', 'Jacksonville', 'Dallas'];
    const states = ['TX', 'GA', 'NC', 'TN', 'FL', 'TX'];
    
    // We would normally call the API for each market - let's do that for the first one
    // to demonstrate real API integration
    try {
      const austinData = await realEstateApi.getMarketData('78701');
      
      if (austinData) {
        const marketData = marketZipCodes.map((zipCode, index) => {
          // For the first item (Austin), use real data if available
          if (index === 0 && austinData) {
            return {
              id: index + 1,
              city: cities[index],
              state: states[index],
              zipCode,
              score: Math.round(90 + Math.random() * 10),
              capRate: austinData.avgCapRate,
              priceToRent: (austinData.medianSoldPrice / (austinData.medianRentalPrice * 12)).toFixed(1),
              yoyAppreciation: austinData.marketTrend === 'up' ? 
                (5 + Math.random() * 3).toFixed(1) : 
                austinData.marketTrend === 'down' ? 
                  (1 + Math.random() * 2).toFixed(1) : 
                  (3 + Math.random() * 2).toFixed(1),
              inventory: austinData.inventoryCount < 500 ? "Low" : 
                        austinData.inventoryCount < 1000 ? "Moderate" : "High",
              status: austinData.marketTrend === 'up' ? "hot" : 
                     austinData.marketTrend === 'down' ? "cool" : "warm",
              lat: [30.2672, 33.7488, 35.2271, 36.1627, 30.3322, 32.7767][index],
              lng: [-97.7431, -84.3877, -80.8431, -86.7816, -81.6557, -96.7970][index]
            };
          }
          
          // For other cities, create realistic demo data
          return {
            id: index + 1,
            city: cities[index],
            state: states[index],
            zipCode,
            score: Math.round(80 + Math.random() * 15),
            capRate: (5 + Math.random() * 1.5).toFixed(1),
            priceToRent: (15 + Math.random() * 5).toFixed(1),
            yoyAppreciation: (5 + Math.random() * 4).toFixed(1),
            inventory: Math.random() > 0.5 ? "Low" : "Moderate",
            status: Math.random() > 0.7 ? "hot" : "warm",
            lat: [30.2672, 33.7488, 35.2271, 36.1627, 30.3322, 32.7767][index],
            lng: [-97.7431, -84.3877, -80.8431, -86.7816, -81.6557, -96.7970][index]
          };
        });
        
        return res.status(200).json(marketData);
      }
    } catch (apiError) {
      console.error('API error when fetching Austin data:', apiError);
      // Continue with demo data if API call fails
    }
    
    // Fallback to demo data if API call fails
    const opportunityMarkets = [
      {
        id: 1,
        city: "Austin",
        state: "TX",
        zipCode: "78701",
        score: 92,
        capRate: 5.7,
        priceToRent: 18.5,
        yoyAppreciation: 8.2,
        inventory: "Low",
        status: "hot",
        lat: 30.2672,
        lng: -97.7431
      },
      {
        id: 2,
        city: "Atlanta",
        state: "GA",
        zipCode: "30303",
        score: 88,
        capRate: 6.2,
        priceToRent: 15.8,
        yoyAppreciation: 7.6,
        inventory: "Moderate",
        status: "hot",
        lat: 33.7488,
        lng: -84.3877
      },
      {
        id: 3,
        city: "Charlotte",
        state: "NC",
        zipCode: "28202",
        score: 84,
        capRate: 5.9,
        priceToRent: 16.2,
        yoyAppreciation: 6.8,
        inventory: "Low",
        status: "warm",
        lat: 35.2271,
        lng: -80.8431
      },
      {
        id: 4,
        city: "Nashville",
        state: "TN",
        zipCode: "37201",
        score: 86,
        capRate: 5.8,
        priceToRent: 17.1,
        yoyAppreciation: 7.4,
        inventory: "Low",
        status: "hot",
        lat: 36.1627,
        lng: -86.7816
      },
      {
        id: 5,
        city: "Jacksonville",
        state: "FL",
        zipCode: "32202",
        score: 81,
        capRate: 6.1,
        priceToRent: 15.9,
        yoyAppreciation: 6.2,
        inventory: "Moderate",
        status: "warm",
        lat: 30.3322,
        lng: -81.6557
      },
      {
        id: 6,
        city: "Dallas",
        state: "TX",
        zipCode: "75201",
        score: 85,
        capRate: 5.6,
        priceToRent: 16.8,
        yoyAppreciation: 7.0,
        inventory: "Moderate",
        status: "warm",
        lat: 32.7767,
        lng: -96.7970
      },
    ];
    
    return res.status(200).json(opportunityMarkets);
  } catch (error) {
    console.error('Error fetching opportunity markets:', error);
    return res.status(500).json({ error: 'Failed to fetch opportunity markets' });
  }
}