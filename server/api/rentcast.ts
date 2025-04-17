import { Router } from 'express';
import { rentcastApi } from '../rentcastApi';

const router = Router();

// Set the API key from the environment variable at startup
if (process.env.RENTCAST_API_KEY) {
  rentcastApi.setApiKey(process.env.RENTCAST_API_KEY);
}

// Test API connection
router.post('/test-api-key', async (req, res) => {
  try {
    // Try a simple request to check if the API works
    const result = await rentcastApi.getRentalEstimate(
      '1600 Pennsylvania Ave NW, Washington, DC 20500',
      3, // bedrooms
      2, // bathrooms
      'single-family',
      2500 // square footage
    );
    
    return res.status(200).json({
      success: true,
      message: 'RentCast API connection successful',
      details: {
        status: 200,
        endpoint: 'rental-estimate',
        apiName: 'RentCast API',
        apiVersion: '1.0'
      }
    });
  } catch (error: any) {
    console.error('Error testing RentCast API key:', error);
    
    let errorMessage = 'Failed to connect to the RentCast API';
    let status = 400;
    let details: any = {};
    
    if (error.response) {
      if (error.response.status === 401 || error.response.status === 403) {
        errorMessage = 'Invalid or unauthorized API key';
        status = 401;
      } else if (error.response.status === 429) {
        errorMessage = 'API rate limit exceeded. Please try again later.';
        status = 429;
      } else if (error.response.status === 502 || error.response.status === 503) {
        errorMessage = 'API service is currently unavailable. Please try again later.';
        status = 502;
      }
      
      details = {
        status: error.response.status,
        message: error.message,
        data: error.response.data,
        headers: error.response.headers
      };
    } else if (error.request) {
      errorMessage = 'No response received from the RentCast API';
      details = { message: error.message };
    } else {
      details = { message: error.message };
    }
    
    return res.status(status).json({
      success: false,
      message: errorMessage,
      details,
      timestamp: new Date().toISOString()
    });
  }
});

// Get property details
router.get('/property', async (req, res) => {
  const { address } = req.query;
  
  if (!address || typeof address !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Address is required'
    });
  }
  
  try {
    const propertyDetails = await rentcastApi.getPropertyDetails(address);
    
    if (!propertyDetails) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }
    
    return res.json(propertyDetails);
  } catch (error: any) {
    console.error('Error fetching property details:', error);
    
    let errorMessage = 'Failed to fetch property details';
    let status = 500;
    
    if (error.response) {
      status = error.response.status;
      errorMessage = `API Error: ${error.response.status} - ${error.message}`;
    }
    
    return res.status(status).json({
      success: false,
      message: errorMessage
    });
  }
});

// Get rental estimate
router.get('/rental-estimate', async (req, res) => {
  const { address, bedrooms, bathrooms, propertyType, squareFootage } = req.query;
  
  if (!address || typeof address !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Address is required'
    });
  }
  
  try {
    const rentalEstimate = await rentcastApi.getRentalEstimate(
      address,
      parseInt(bedrooms as string) || 0,
      parseInt(bathrooms as string) || 0,
      propertyType as string || 'single-family',
      parseInt(squareFootage as string) || 0
    );
    
    if (rentalEstimate === null) {
      return res.status(404).json({
        success: false,
        message: 'Rental estimate not available for this property'
      });
    }
    
    return res.json(rentalEstimate);
  } catch (error: any) {
    console.error('Error fetching rental estimate:', error);
    
    let errorMessage = 'Failed to fetch rental estimate';
    let status = 500;
    
    if (error.response) {
      status = error.response.status;
      errorMessage = `API Error: ${error.response.status} - ${error.message}`;
    }
    
    return res.status(status).json({
      success: false,
      message: errorMessage
    });
  }
});

// Get market data
router.get('/market-data', async (req, res) => {
  const { zipCode } = req.query;
  
  if (!zipCode || typeof zipCode !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Zip code is required'
    });
  }
  
  try {
    const marketData = await rentcastApi.getMarketData(zipCode);
    
    if (!marketData) {
      return res.status(404).json({
        success: false,
        message: 'Market data not available for this zip code'
      });
    }
    
    return res.json(marketData);
  } catch (error: any) {
    console.error('Error fetching market data:', error);
    
    let errorMessage = 'Failed to fetch market data';
    let status = 500;
    
    if (error.response) {
      status = error.response.status;
      errorMessage = `API Error: ${error.response.status} - ${error.message}`;
    }
    
    return res.status(status).json({
      success: false,
      message: errorMessage
    });
  }
});

// Get comparable properties
router.get('/comparable-properties', async (req, res) => {
  const { address, radius, limit } = req.query;
  
  if (!address || typeof address !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Address is required'
    });
  }
  
  try {
    const comparableProperties = await rentcastApi.getComparableProperties(
      address,
      parseInt(radius as string) || 1,
      parseInt(limit as string) || 5
    );
    
    return res.json(comparableProperties);
  } catch (error: any) {
    console.error('Error fetching comparable properties:', error);
    
    let errorMessage = 'Failed to fetch comparable properties';
    let status = 500;
    
    if (error.response) {
      status = error.response.status;
      errorMessage = `API Error: ${error.response.status} - ${error.message}`;
    }
    
    return res.status(status).json({
      success: false,
      message: errorMessage
    });
  }
});

export default router;