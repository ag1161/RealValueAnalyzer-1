import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { z } from "zod";
import { propertySchema, unitTypeSchema, otherIncomeSchema, expenseSchema, financingSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Set up authentication routes
  setupAuth(app);

  // Middleware to check authentication
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).send("Unauthorized");
    }
    next();
  };

  // Properties API
  app.get("/api/properties", requireAuth, async (req, res) => {
    try {
      const properties = await storage.getPropertiesByUserId(req.user!.id);
      res.json(properties);
    } catch (error) {
      res.status(500).json({ message: "Error fetching properties" });
    }
  });

  app.post("/api/properties", requireAuth, async (req, res) => {
    try {
      const validatedData = propertySchema.parse(req.body);
      const property = await storage.createProperty({
        ...validatedData,
        userId: req.user!.id
      });
      res.status(201).json(property);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid property data" });
    }
  });

  app.get("/api/properties/:id", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      res.json(property);
    } catch (error) {
      res.status(500).json({ message: "Error fetching property" });
    }
  });

  app.put("/api/properties/:id", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const validatedData = propertySchema.parse(req.body);
      const updatedProperty = await storage.updateProperty(parseInt(req.params.id), validatedData);
      res.json(updatedProperty);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid property data" });
    }
  });

  // Units API
  app.get("/api/properties/:id/income", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const units = await storage.getUnitsByPropertyId(parseInt(req.params.id));
      const otherIncome = await storage.getOtherIncomeByPropertyId(parseInt(req.params.id));
      
      // Calculate totals
      const rentalIncome = units.reduce((total, unit) => 
        total + (unit.monthlyRent * unit.numUnits * 12), 0);
      
      const otherIncomeTotal = otherIncome.reduce((total, income) => 
        total + (income.monthlyAmount * 12), 0);
      
      const vacancyRate = property.vacancyRate || 5;
      const vacancyLoss = rentalIncome * (vacancyRate / 100);
      const effectiveGrossIncome = rentalIncome - vacancyLoss + otherIncomeTotal;
      
      res.json({
        units,
        otherIncome,
        rentalIncome,
        otherIncomeTotal,
        vacancyRate,
        vacancyLoss,
        effectiveGrossIncome
      });
    } catch (error) {
      res.status(500).json({ message: "Error fetching income data" });
    }
  });

  app.post("/api/properties/:id/units", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const validatedData = unitTypeSchema.parse(req.body);
      const unit = await storage.createUnit({
        ...validatedData,
        propertyId: parseInt(req.params.id)
      });
      
      // Mark income step as complete
      await storage.updateProperty(parseInt(req.params.id), { incomeComplete: true });
      
      res.status(201).json(unit);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid unit data" });
    }
  });

  app.put("/api/properties/:id/units/:unitId", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const validatedData = unitTypeSchema.parse(req.body);
      const unit = await storage.updateUnit(parseInt(req.params.unitId), validatedData);
      res.json(unit);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid unit data" });
    }
  });

  // Other Income API
  app.post("/api/properties/:id/income-sources", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const validatedData = otherIncomeSchema.parse(req.body);
      const income = await storage.createOtherIncome({
        ...validatedData,
        propertyId: parseInt(req.params.id)
      });
      
      // Mark income step as complete
      await storage.updateProperty(parseInt(req.params.id), { incomeComplete: true });
      
      res.status(201).json(income);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid income data" });
    }
  });

  app.put("/api/properties/:id/income-sources/:incomeId", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const validatedData = otherIncomeSchema.parse(req.body);
      const income = await storage.updateOtherIncome(parseInt(req.params.incomeId), validatedData);
      res.json(income);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid income data" });
    }
  });

  // Vacancy Rate API
  app.patch("/api/properties/:id/vacancy", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const vacancySchema = z.object({
        vacancyRate: z.number().min(0).max(100)
      });
      
      const validatedData = vacancySchema.parse(req.body);
      const updatedProperty = await storage.updateProperty(parseInt(req.params.id), { 
        vacancyRate: validatedData.vacancyRate 
      });
      
      res.json(updatedProperty);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid vacancy rate" });
    }
  });

  // Expenses API
  app.get("/api/properties/:id/expenses", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const operatingExpenses = await storage.getExpensesByPropertyId(parseInt(req.params.id), 'operating');
      const capitalExpenses = await storage.getExpensesByPropertyId(parseInt(req.params.id), 'capital');
      
      // Get total operating expenses
      const totalOperatingExpenses = operatingExpenses.reduce((total, expense) => 
        total + (expense.monthlyAmount * 12), 0);
      
      // Get total capital expenses
      const totalCapitalExpenses = capitalExpenses.reduce((total, expense) => 
        total + (expense.monthlyAmount * 12), 0);
      
      // Get income data to calculate expense ratio
      const incomeData = await storage.getIncomeData(parseInt(req.params.id));
      
      res.json({
        operatingExpenses,
        capitalExpenses,
        totalOperatingExpenses,
        totalCapitalExpenses,
        effectiveGrossIncome: incomeData.effectiveGrossIncome
      });
    } catch (error) {
      res.status(500).json({ message: "Error fetching expense data" });
    }
  });

  app.post("/api/properties/:id/expenses", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const validatedData = expenseSchema.parse(req.body);
      const expense = await storage.createExpense({
        ...validatedData,
        propertyId: parseInt(req.params.id)
      });
      
      // Mark expenses step as complete
      await storage.updateProperty(parseInt(req.params.id), { expensesComplete: true });
      
      res.status(201).json(expense);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid expense data" });
    }
  });

  app.put("/api/properties/:id/expenses/:expenseId", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const validatedData = expenseSchema.parse(req.body);
      const expense = await storage.updateExpense(parseInt(req.params.expenseId), validatedData);
      res.json(expense);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid expense data" });
    }
  });

  // Financing API
  app.get("/api/properties/:id/financing", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const financing = await storage.getFinancingByPropertyId(parseInt(req.params.id));
      
      // Get NOI for calculations
      const incomeData = await storage.getIncomeData(parseInt(req.params.id));
      const expenseData = await storage.getExpenseData(parseInt(req.params.id));
      const netOperatingIncome = incomeData.effectiveGrossIncome - expenseData.totalOperatingExpenses;
      
      if (financing) {
        res.json({
          ...financing,
          netOperatingIncome
        });
      } else {
        // Return default values
        const loanAmount = property.purchasePrice * 0.8;
        const downPayment = property.purchasePrice * 0.2;
        
        res.json({
          financingType: "conventional",
          loanAmount,
          downPayment,
          interestRate: 5.5,
          loanTerm: 30,
          amortizationPeriod: 30,
          loanToValue: 80,
          closingCosts: property.closingCosts || 0,
          monthlyPayment: 0, // Will be calculated on frontend
          netOperatingIncome
        });
      }
    } catch (error) {
      res.status(500).json({ message: "Error fetching financing data" });
    }
  });

  app.post("/api/properties/:id/financing", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      const validatedData = financingSchema.parse(req.body);
      
      // Check if financing exists
      const existingFinancing = await storage.getFinancingByPropertyId(parseInt(req.params.id));
      
      let financing;
      if (existingFinancing) {
        financing = await storage.updateFinancing(existingFinancing.id, validatedData);
      } else {
        financing = await storage.createFinancing({
          ...validatedData,
          propertyId: parseInt(req.params.id)
        });
      }
      
      // Mark financing step as complete
      await storage.updateProperty(parseInt(req.params.id), { financingComplete: true });
      
      res.status(201).json(financing);
    } catch (error) {
      res.status(400).json({ message: error instanceof Error ? error.message : "Invalid financing data" });
    }
  });

  // Results API
  app.get("/api/properties/:id/results", requireAuth, async (req, res) => {
    try {
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      // Get all needed data
      const incomeData = await storage.getIncomeData(parseInt(req.params.id));
      const expenseData = await storage.getExpenseData(parseInt(req.params.id));
      const financing = await storage.getFinancingByPropertyId(parseInt(req.params.id));
      
      // Calculate results
      const netOperatingIncome = incomeData.effectiveGrossIncome - expenseData.totalOperatingExpenses;
      const capRate = (netOperatingIncome / property.purchasePrice) * 100;
      
      // Calculate debt service
      let annualCashFlow = netOperatingIncome;
      let debtServiceCoverageRatio = 0;
      let cashOnCashReturn = 0;
      
      if (financing) {
        const annualDebtService = financing.monthlyPayment * 12;
        annualCashFlow = netOperatingIncome - annualDebtService;
        debtServiceCoverageRatio = netOperatingIncome / annualDebtService;
        cashOnCashReturn = (annualCashFlow / financing.downPayment) * 100;
      }
      
      // Calculate 5-year projection (simple)
      const cashFlowProjection = [];
      const annualIncomeGrowth = 0.02; // 2% growth per year
      const annualExpenseGrowth = 0.03; // 3% growth per year
      
      let yearlyIncome = incomeData.effectiveGrossIncome;
      let yearlyExpenses = expenseData.totalOperatingExpenses;
      const annualDebtService = financing ? financing.monthlyPayment * 12 : 0;
      
      for (let year = 1; year <= 5; year++) {
        yearlyIncome = year > 1 ? yearlyIncome * (1 + annualIncomeGrowth) : yearlyIncome;
        yearlyExpenses = year > 1 ? yearlyExpenses * (1 + annualExpenseGrowth) : yearlyExpenses;
        
        const yearlyNOI = yearlyIncome - yearlyExpenses;
        const yearlyCashFlow = yearlyNOI - annualDebtService;
        
        cashFlowProjection.push({
          year,
          income: Math.round(yearlyIncome),
          expenses: Math.round(yearlyExpenses),
          noi: Math.round(yearlyNOI),
          debtService: Math.round(annualDebtService),
          cashFlow: Math.round(yearlyCashFlow)
        });
      }
      
      // Calculate total ROI over 5 years (simplified)
      // Assuming 2% property appreciation per year
      const totalCashFlow = cashFlowProjection.reduce((sum, year) => sum + year.cashFlow, 0);
      const propertyAppreciation = property.purchasePrice * Math.pow(1.02, 5) - property.purchasePrice;
      const totalReturn = totalCashFlow + propertyAppreciation;
      const totalROI = (totalReturn / (financing ? financing.downPayment : property.purchasePrice)) * 100;
      
      res.json({
        netOperatingIncome,
        capRate,
        annualCashFlow,
        debtServiceCoverageRatio,
        cashOnCashReturn,
        totalROI,
        cashFlowProjection
      });
    } catch (error) {
      res.status(500).json({ message: "Error calculating results" });
    }
  });

  // Dashboard stats API
  app.get("/api/dashboard/stats", requireAuth, async (req, res) => {
    try {
      const properties = await storage.getPropertiesByUserId(req.user!.id);
      
      // Get aggregated stats
      const propertyCount = properties.length;
      let totalValue = 0;
      let totalCapRate = 0;
      let totalCashOnCash = 0;
      
      for (const property of properties) {
        totalValue += property.purchasePrice;
        
        // Get results for each property
        try {
          const results = await storage.getPropertyResults(property.id);
          if (results) {
            totalCapRate += results.capRate;
            totalCashOnCash += results.cashOnCashReturn;
          }
        } catch (error) {
          console.error(`Error getting results for property ${property.id}:`, error);
        }
      }
      
      const avgCapRate = propertyCount > 0 ? totalCapRate / propertyCount : 0;
      const avgCashOnCash = propertyCount > 0 ? totalCashOnCash / propertyCount : 0;
      
      res.json({
        propertyCount,
        totalValue,
        avgCapRate,
        avgCashOnCash
      });
    } catch (error) {
      res.status(500).json({ message: "Error fetching dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
