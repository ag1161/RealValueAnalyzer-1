import express, { Request, Response } from 'express';
import { directRentcastApi } from '../directRentcastApi';

const router = express.Router();

// Test API key connection
router.post('/test-api-key', async (req: Request, res: Response) => {
  try {
    // API key is automatically loaded from environment variable in the DirectRentcastApi class
    const success = await directRentcastApi.testApiKey();
    res.json({ success, message: "Successfully connected to Rentcast API" });
  } catch (error) {
    console.error("Error testing Rentcast API key:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(401).json({ success: false, message });
  }
});

// Get property details by address
router.get('/property', async (req: Request, res: Response) => {
  try {
    const address = req.query.address as string;
    
    if (!address) {
      return res.status(400).json({ success: false, message: "Address is required" });
    }
    
    const propertyDetails = await directRentcastApi.getPropertyDetails(address);
    res.json(propertyDetails);
  } catch (error) {
    console.error("Error fetching property details:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(400).json({ success: false, message });
  }
});

// Get rental estimate
router.get('/rental-estimate', async (req: Request, res: Response) => {
  try {
    const { address, bedrooms, bathrooms, propertyType, squareFootage } = req.query;
    
    if (!address || !bedrooms || !bathrooms || !propertyType || !squareFootage) {
      return res.status(400).json({ 
        success: false, 
        message: "Address, bedrooms, bathrooms, propertyType, and squareFootage are required" 
      });
    }
    
    const rentalEstimate = await directRentcastApi.getRentalEstimate(
      address as string,
      parseInt(bedrooms as string),
      parseInt(bathrooms as string),
      propertyType as string,
      parseInt(squareFootage as string)
    );
    
    res.json(rentalEstimate);
  } catch (error) {
    console.error("Error getting rental estimate:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(400).json({ success: false, message });
  }
});

// Get market data for a zip code
router.get('/market-data', async (req: Request, res: Response) => {
  try {
    const zipCode = req.query.zipCode as string;
    
    if (!zipCode) {
      return res.status(400).json({ success: false, message: "Zip code is required" });
    }
    
    const marketData = await directRentcastApi.getMarketData(zipCode);
    res.json(marketData);
  } catch (error) {
    console.error("Error fetching market data:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(400).json({ success: false, message });
  }
});

// Get comparable properties
router.get('/comparable-properties', async (req: Request, res: Response) => {
  try {
    const { address, radius, limit } = req.query;
    
    if (!address) {
      return res.status(400).json({ success: false, message: "Address is required" });
    }
    
    const comparableProperties = await directRentcastApi.getComparableProperties(
      address as string,
      radius ? parseFloat(radius as string) : 1,
      limit ? parseInt(limit as string) : 10
    );
    
    res.json(comparableProperties);
  } catch (error) {
    console.error("Error fetching comparable properties:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(400).json({ success: false, message });
  }
});

export default router;