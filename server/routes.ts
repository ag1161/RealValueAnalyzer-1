import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { z } from "zod";
import axios from "axios";
import { 
  propertySchema, 
  unitTypeSchema, 
  otherIncomeSchema, 
  expenseSchema, 
  financingSchema, 
  propertyAlertSchema,
  dealCriteriaSchema,
  insertAiPropertyAnalysisSchema,
  insertInvestmentPreferencesSchema
} from "@shared/schema";
import Stripe from "stripe";
import { generateVerificationCode, sendVerificationEmail } from "./email";
import { realEstateApi } from "./realEstateApi";
import { rentcastApi } from "./rentcastApi";
import { directRentcastApi } from "./directRentcastApi";
import { getMarketData, getMarketTrends, getPortfolioPerformance, getOpportunityMarkets } from "./api/market-data";
import rentcastRoutes from "./api/rentcast";
import directRentcastRoutes from "./api/direct-rentcast";
import { analyzeInvestmentProperty, generateInvestmentRecommendations, calculateRiskScore } from "./ai/openai";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = process.env.STRIPE_SECRET_KEY 
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-03-31.basil" }) 
  : null;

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
  
  // Account Verification Endpoints
  app.post("/api/verify", requireAuth, async (req, res) => {
    try {
      const { verificationCode } = req.body;
      
      if (!verificationCode) {
        return res.status(400).json({ message: "Verification code is required" });
      }
      
      const user = req.user;
      if (!user) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      
      // Phone number is optional, so no need to check if it exists
      
      // Check verification code (stored in database)
      if (user.verificationCode !== verificationCode) {
        return res.status(400).json({ message: "Invalid verification code" });
      }
      
      // Check if code is expired (assume 30 minutes expiry)
      const now = new Date();
      if (user.verificationCodeExpiry) {
        const codeExpiry = new Date(user.verificationCodeExpiry);
        
        if (now > codeExpiry) {
          return res.status(400).json({ message: "Verification code has expired" });
        }
      } else {
        return res.status(400).json({ message: "Verification code has expired or is invalid" });
      }
      
      // Update user as verified
      const updatedUser = await storage.updateUserVerification(user.id, true);
      
      // Update session
      req.login(updatedUser, (err: any) => {
        if (err) {
          return res.status(500).json({ message: "Failed to update session" });
        }
        return res.json({ 
          success: true, 
          message: "Account verification successful" 
        });
      });
      
    } catch (error) {
      console.error("Verification error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Verification failed" 
      });
    }
  });
  
  // Testing only route - use this to automatically verify an account
  app.post("/api/auto-verify", async (req, res) => {
    try {
      const { username } = req.body;
      
      if (!username) {
        return res.status(400).json({ message: "Username is required" });
      }
      
      // Get user by username
      const user = await storage.getUserByUsername(username);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Update user as verified
      const updatedUser = await storage.updateUserVerification(user.id, true);
      
      // Return success response
      return res.json({ 
        success: true, 
        message: "Account automatically verified for testing" 
      });
      
    } catch (error) {
      console.error("Auto verification error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Auto verification failed" 
      });
    }
  });
  
  app.post("/api/resend-verification", requireAuth, async (req, res) => {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ message: "User not authenticated" });
      }
      
      // Generate new verification code
      const newCode = generateVerificationCode();
      
      // Set expiry time (30 minutes from now)
      const expiryTime = new Date();
      expiryTime.setMinutes(expiryTime.getMinutes() + 30);
      
      // Update user with new code
      const updatedUser = await storage.updateVerificationCode(user.id, newCode, expiryTime);
      
      // Send email with new code
      const emailSent = await sendVerificationEmail(user.email, newCode);
      
      if (!emailSent) {
        return res.status(500).json({ message: "Failed to send verification email" });
      }
      
      // Update session
      req.login(updatedUser, (err: any) => {
        if (err) {
          return res.status(500).json({ message: "Failed to update session" });
        }
        return res.json({ 
          success: true, 
          message: "Verification code sent successfully" 
        });
      });
      
    } catch (error) {
      console.error("Resend verification error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to resend verification code" 
      });
    }
  });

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

  // Subscription Plans API
  app.get("/api/subscription-plans", async (req, res) => {
    try {
      const plans = await storage.getSubscriptionPlans();
      res.json(plans);
    } catch (error) {
      res.status(500).json({ message: "Error fetching subscription plans" });
    }
  });
  
  // Activate free subscription
  app.post("/api/activate-free-subscription", requireAuth, async (req, res) => {
    try {
      const { planId } = req.body;
      console.log("Activating free subscription:", { planId, userId: req.user!.id });
      
      // Get the plan to verify it's free
      const plan = await storage.getSubscriptionPlanById(planId);
      if (!plan) {
        return res.status(404).json({ message: "Plan not found" });
      }
      
      // Parse price to verify it's free (0 or less)
      const monthlyPrice = typeof plan.monthlyPrice === 'string' 
        ? parseFloat(plan.monthlyPrice) 
        : plan.monthlyPrice;
      
      if (monthlyPrice > 0) {
        return res.status(400).json({ message: "Not a free plan" });
      }
      
      // Calculate subscription end date (1 month for free tier)
      const startDate = new Date();
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + 1);
      
      // Update user subscription
      await storage.updateUserSubscription(req.user!.id, {
        subscriptionPlan: plan.name.toLowerCase(),
        subscriptionStatus: 'active',
        subscriptionStartDate: startDate,
        subscriptionEndDate: endDate,
        billingCycle: 'monthly'
      });
      
      res.json({ success: true });
    } catch (error) {
      console.error("Error activating free subscription:", error);
      res.status(500).json({ message: "Error activating free subscription" });
    }
  });
  
  // Get a specific subscription plan by ID
  app.get("/api/subscription-plans/:id", async (req, res) => {
    try {
      const plan = await storage.getSubscriptionPlanById(parseInt(req.params.id));
      if (!plan) {
        return res.status(404).json({ message: "Subscription plan not found" });
      }
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Error fetching subscription plan" });
    }
  });

  // User Subscription API
  app.get("/api/user/subscription", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      // Return subscription data
      res.json({
        plan: user.subscriptionPlan,
        status: user.subscriptionStatus,
        startDate: user.subscriptionStartDate,
        endDate: user.subscriptionEndDate,
        billingCycle: user.billingCycle
      });
    } catch (error) {
      res.status(500).json({ message: "Error fetching subscription data" });
    }
  });

  // Stripe Payment Intent API
  app.post("/api/create-payment-intent", requireAuth, async (req, res) => {
    try {
      if (!stripe) {
        return res.status(500).json({ message: "Stripe is not configured" });
      }

      const { planId, billingCycle } = req.body;
      console.log("Create payment intent request:", { planId, billingCycle });
      
      // Get the plan
      const plan = await storage.getSubscriptionPlanById(planId);
      if (!plan) {
        return res.status(404).json({ message: "Plan not found" });
      }
      console.log("Retrieved plan:", plan);
      
      // Determine the amount based on billing cycle
      const amount = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
      console.log("Amount to charge:", amount);
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(parseFloat(amount.toString()) * 100), // Convert to cents
        currency: "usd",
        metadata: {
          userId: req.user!.id.toString(),
          planId: planId.toString(),
          billingCycle
        }
      });
      
      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error.message);
      res.status(500).json({ message: `Error creating payment intent: ${error.message}` });
    }
  });

  // Webhook to handle successful payments
  app.post("/api/webhook", async (req, res) => {
    if (!stripe) {
      return res.status(500).json({ message: "Stripe is not configured" });
    }

    const sig = req.headers['stripe-signature'] as string;
    let event;

    try {
      // Verify the event came from Stripe
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET || ''
      );
    } catch (err) {
      return res.status(400).send(`Webhook Error: ${err instanceof Error ? err.message : "Unknown error"}`);
    }

    // Handle payment intent succeeded event
    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      
      const userId = parseInt(paymentIntent.metadata.userId);
      const planId = parseInt(paymentIntent.metadata.planId);
      const billingCycle = paymentIntent.metadata.billingCycle;
      
      try {
        // Get the plan
        const plan = await storage.getSubscriptionPlanById(planId);
        if (!plan) {
          return res.status(404).json({ message: "Plan not found" });
        }
        
        // Calculate subscription end date based on billing cycle
        const startDate = new Date();
        const endDate = new Date(startDate);
        
        if (billingCycle === 'annual') {
          endDate.setFullYear(endDate.getFullYear() + 1);
        } else {
          endDate.setMonth(endDate.getMonth() + 1);
        }
        
        // Update user subscription
        await storage.updateUserSubscription(userId, {
          subscriptionPlan: plan.name.toLowerCase(),
          subscriptionStatus: 'active',
          subscriptionStartDate: startDate,
          subscriptionEndDate: endDate,
          billingCycle
        });
        
        return res.json({ received: true });
      } catch (error) {
        console.error('Error updating subscription:', error);
        return res.status(500).json({ message: "Error updating subscription" });
      }
    }

    res.json({ received: true });
  });

  // Real Estate API Endpoints
  app.post("/api/real-estate/set-api-key", requireAuth, async (req, res) => {
    try {
      const { apiKey } = req.body;
      
      if (!apiKey) {
        return res.status(400).json({ message: "API key is required" });
      }
      
      // Set the API key in the singleton instance
      realEstateApi.setApiKey(apiKey);
      
      res.json({ success: true, message: "API key set successfully" });
    } catch (error) {
      console.error("Error setting API key:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to set API key" 
      });
    }
  });
  
  // Test the real estate API connection using the environment variable key
  app.post("/api/real-estate/test-api-key", async (req, res) => {
    try {
      // Use the environment variable API key
      const apiKey = process.env.RAPID_API_KEY || '';
      if (!apiKey) {
        return res.status(400).json({
          success: false,
          message: "No API key found. Please ensure the RAPID_API_KEY environment variable is set."
        });
      }
      
      console.log("Using API key (first 4 chars):", apiKey.substring(0, 4));
      realEstateApi.setApiKey(apiKey);
      
      // Try to get property details instead as a test
      // Let's use a simple test address
      console.log("Testing API connection with property address lookup");
      const testData = await realEstateApi.getPropertyDetails('1600 Pennsylvania Ave NW, Washington, DC 20500');
      
      if (testData) {
        return res.json({ 
          success: true,
          message: "API connection verified successfully."
        });
      } else {
        return res.status(400).json({ 
          success: false,
          message: "API connection failed. The API key may be invalid or the service may be unavailable."
        });
      }
    } catch (error) {
      console.error('Error testing API connection:', error);
      
      // Extract more useful error information
      let errorMessage = "Failed to verify API connection. The service may be unavailable or rate limited.";
      let errorDetails = null;
      
      // Type assertion to handle axios error properly
      const axiosError = error as any;
      if (axiosError && axiosError.isAxiosError) {
        const status = axiosError.response?.status;
        const data = axiosError.response?.data;
        
        if (status === 401 || status === 403) {
          errorMessage = "API key is invalid or unauthorized for this endpoint.";
        } else if (status === 429) {
          errorMessage = "API rate limit exceeded. Please try again later.";
        } else if (status === 404) {
          errorMessage = "API endpoint not found. The service may have changed.";
        } else if (status === 502 || status === 503 || status === 504) {
          errorMessage = "API service is currently unavailable. Please try again later.";
        }
        
        errorDetails = {
          status,
          message: data?.message || axiosError.message,
          endpoint: axiosError.config?.url
        };
      }
      
      return res.status(400).json({ 
        success: false,
        message: errorMessage,
        details: errorDetails
      });
    }
  });
  
  app.get("/api/real-estate/property", requireAuth, async (req, res) => {
    try {
      const { address } = req.query;
      
      if (!address || typeof address !== 'string') {
        return res.status(400).json({ message: "Property address is required" });
      }
      
      // Set API key from environment variable
      realEstateApi.setApiKey(process.env.RAPID_API_KEY || '');
      
      const propertyDetails = await realEstateApi.getPropertyDetails(address);
      
      if (!propertyDetails) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      res.json(propertyDetails);
    } catch (error) {
      console.error("Error fetching property details:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch property details" 
      });
    }
  });
  
  app.get("/api/real-estate/rental-estimate", requireAuth, async (req, res) => {
    try {
      const { address, bedrooms, bathrooms, propertyType, squareFootage } = req.query;
      
      if (!address || typeof address !== 'string') {
        return res.status(400).json({ message: "Property address is required" });
      }
      
      // Set API key from environment variable
      realEstateApi.setApiKey(process.env.RAPID_API_KEY || '');
      
      const bedroomsNum = bedrooms ? parseInt(bedrooms as string) : 0;
      const bathroomsNum = bathrooms ? parseInt(bathrooms as string) : 0;
      const squareFootageNum = squareFootage ? parseInt(squareFootage as string) : 0;
      const propertyTypeStr = propertyType as string || 'residential';
      
      const rentalEstimate = await realEstateApi.getRentalEstimate(
        address, 
        bedroomsNum, 
        bathroomsNum, 
        propertyTypeStr, 
        squareFootageNum
      );
      
      if (rentalEstimate === null) {
        return res.status(404).json({ message: "Rental estimate not available" });
      }
      
      res.json({ rentalEstimate });
    } catch (error) {
      console.error("Error fetching rental estimate:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch rental estimate" 
      });
    }
  });
  
  app.get("/api/real-estate/market-data", requireAuth, async (req, res) => {
    try {
      const { zipCode } = req.query;
      
      if (!zipCode || typeof zipCode !== 'string') {
        return res.status(400).json({ message: "Zip code is required" });
      }
      
      // Set API key from environment variable
      realEstateApi.setApiKey(process.env.RAPID_API_KEY || '');
      
      const marketData = await realEstateApi.getMarketData(zipCode);
      
      if (!marketData) {
        return res.status(404).json({ message: "Market data not available" });
      }
      
      res.json(marketData);
    } catch (error) {
      console.error("Error fetching market data:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch market data" 
      });
    }
  });
  
  app.get("/api/real-estate/comparable-properties", requireAuth, async (req, res) => {
    try {
      const { address, radius, limit } = req.query;
      
      if (!address || typeof address !== 'string') {
        return res.status(400).json({ message: "Property address is required" });
      }
      
      // Set API key from environment variable
      realEstateApi.setApiKey(process.env.RAPID_API_KEY || '');
      
      const radiusNum = radius ? parseFloat(radius as string) : 1;
      const limitNum = limit ? parseInt(limit as string) : 5;
      
      const comparableProperties = await realEstateApi.getComparableProperties(
        address,
        radiusNum,
        limitNum
      );
      
      res.json(comparableProperties);
    } catch (error) {
      console.error("Error fetching comparable properties:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch comparable properties" 
      });
    }
  });

  // Notification System API
  
  // Property Alert Routes
  app.get("/api/property-alerts", requireAuth, async (req, res) => {
    try {
      const alerts = await storage.getPropertyAlertsByUserId(req.user!.id);
      res.json(alerts);
    } catch (error) {
      console.error("Error fetching property alerts:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch property alerts" 
      });
    }
  });

  app.get("/api/property-alerts/:id", requireAuth, async (req, res) => {
    try {
      const alertId = parseInt(req.params.id);
      const alert = await storage.getPropertyAlertById(alertId);
      
      if (!alert || alert.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property alert not found" });
      }
      
      res.json(alert);
    } catch (error) {
      console.error("Error fetching property alert:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch property alert" 
      });
    }
  });

  app.post("/api/property-alerts", requireAuth, async (req, res) => {
    try {
      const validatedData = propertyAlertSchema.parse(req.body);
      
      const alert = await storage.createPropertyAlert({
        ...validatedData,
        userId: req.user!.id,
      });
      
      res.status(201).json(alert);
    } catch (error) {
      console.error("Error creating property alert:", error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Failed to create property alert" 
      });
    }
  });

  app.put("/api/property-alerts/:id", requireAuth, async (req, res) => {
    try {
      const alertId = parseInt(req.params.id);
      const alert = await storage.getPropertyAlertById(alertId);
      
      if (!alert || alert.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property alert not found" });
      }
      
      const validatedData = propertyAlertSchema.parse(req.body);
      
      const updatedAlert = await storage.updatePropertyAlert(alertId, validatedData);
      res.json(updatedAlert);
    } catch (error) {
      console.error("Error updating property alert:", error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Failed to update property alert" 
      });
    }
  });

  app.delete("/api/property-alerts/:id", requireAuth, async (req, res) => {
    try {
      const alertId = parseInt(req.params.id);
      const alert = await storage.getPropertyAlertById(alertId);
      
      if (!alert || alert.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property alert not found" });
      }
      
      await storage.deletePropertyAlert(alertId);
      res.status(204).end();
    } catch (error) {
      console.error("Error deleting property alert:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to delete property alert" 
      });
    }
  });

  // Notification Routes
  app.get("/api/notifications", requireAuth, async (req, res) => {
    try {
      const notifications = await storage.getNotificationsByUserId(req.user!.id);
      res.json(notifications);
    } catch (error) {
      console.error("Error fetching notifications:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch notifications" 
      });
    }
  });

  app.get("/api/notifications/unread-count", requireAuth, async (req, res) => {
    try {
      const count = await storage.getUnreadNotificationsCount(req.user!.id);
      res.json({ count });
    } catch (error) {
      console.error("Error fetching unread notification count:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch unread notification count" 
      });
    }
  });

  app.post("/api/notifications/:id/mark-read", requireAuth, async (req, res) => {
    try {
      const notificationId = parseInt(req.params.id);
      const notification = await storage.markNotificationAsRead(notificationId);
      res.json(notification);
    } catch (error) {
      console.error("Error marking notification as read:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to mark notification as read" 
      });
    }
  });

  app.post("/api/notifications/mark-all-read", requireAuth, async (req, res) => {
    try {
      await storage.markAllNotificationsAsRead(req.user!.id);
      res.status(204).end();
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to mark all notifications as read" 
      });
    }
  });

  app.delete("/api/notifications/:id", requireAuth, async (req, res) => {
    try {
      const notificationId = parseInt(req.params.id);
      await storage.deleteNotification(notificationId);
      res.status(204).end();
    } catch (error) {
      console.error("Error deleting notification:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to delete notification" 
      });
    }
  });

  // Deal Sourcing API endpoints
  
  // Get all deal criteria for the user
  app.get("/api/deal-criteria", requireAuth, async (req, res) => {
    try {
      const criteria = await storage.getDealCriteriaByUserId(req.user!.id);
      res.json(criteria);
    } catch (error) {
      console.error("Error fetching deal criteria:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch deal criteria" 
      });
    }
  });

  // Get single deal criteria by ID
  app.get("/api/deal-criteria/:id", requireAuth, async (req, res) => {
    try {
      const criteriaId = parseInt(req.params.id);
      const criteria = await storage.getDealCriteriaById(criteriaId);
      
      if (!criteria || criteria.userId !== req.user!.id) {
        return res.status(404).json({ message: "Deal criteria not found" });
      }
      
      res.json(criteria);
    } catch (error) {
      console.error("Error fetching deal criteria:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch deal criteria" 
      });
    }
  });

  // Create new deal criteria
  app.post("/api/deal-criteria", requireAuth, async (req, res) => {
    try {
      const validatedData = dealCriteriaSchema.parse(req.body);
      const criteria = await storage.createDealCriteria({
        ...validatedData,
        userId: req.user!.id
      });
      
      res.status(201).json(criteria);
    } catch (error) {
      console.error("Error creating deal criteria:", error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Invalid deal criteria data" 
      });
    }
  });

  // Update deal criteria
  app.put("/api/deal-criteria/:id", requireAuth, async (req, res) => {
    try {
      const criteriaId = parseInt(req.params.id);
      const criteria = await storage.getDealCriteriaById(criteriaId);
      
      if (!criteria || criteria.userId !== req.user!.id) {
        return res.status(404).json({ message: "Deal criteria not found" });
      }
      
      const validatedData = dealCriteriaSchema.parse(req.body);
      const updatedCriteria = await storage.updateDealCriteria(criteriaId, validatedData);
      
      res.json(updatedCriteria);
    } catch (error) {
      console.error("Error updating deal criteria:", error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Invalid deal criteria data" 
      });
    }
  });

  // Delete deal criteria
  app.delete("/api/deal-criteria/:id", requireAuth, async (req, res) => {
    try {
      const criteriaId = parseInt(req.params.id);
      const criteria = await storage.getDealCriteriaById(criteriaId);
      
      if (!criteria || criteria.userId !== req.user!.id) {
        return res.status(404).json({ message: "Deal criteria not found" });
      }
      
      await storage.deleteDealCriteria(criteriaId);
      res.status(204).end();
    } catch (error) {
      console.error("Error deleting deal criteria:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to delete deal criteria" 
      });
    }
  });

  // Get all sourced properties for user
  app.get("/api/sourced-properties", requireAuth, async (req, res) => {
    try {
      const properties = await storage.getSourcedPropertiesByUserId(req.user!.id);
      res.json(properties);
    } catch (error) {
      console.error("Error fetching sourced properties:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch sourced properties" 
      });
    }
  });

  // Get sourced properties for specific criteria
  app.get("/api/deal-criteria/:id/properties", requireAuth, async (req, res) => {
    try {
      const criteriaId = parseInt(req.params.id);
      const criteria = await storage.getDealCriteriaById(criteriaId);
      
      if (!criteria || criteria.userId !== req.user!.id) {
        return res.status(404).json({ message: "Deal criteria not found" });
      }
      
      const properties = await storage.getSourcedPropertiesByCriteriaId(criteriaId);
      res.json(properties);
    } catch (error) {
      console.error("Error fetching sourced properties for criteria:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch sourced properties" 
      });
    }
  });

  // Update sourced property (e.g., mark as favorite, add notes)
  app.patch("/api/sourced-properties/:id", requireAuth, async (req, res) => {
    try {
      const propertyId = parseInt(req.params.id);
      const property = await storage.getSourcedPropertyById(propertyId);
      
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Sourced property not found" });
      }
      
      // Only allow specific fields to be updated
      const updateSchema = z.object({
        favorite: z.boolean().optional(),
        contacted: z.boolean().optional(),
        notes: z.string().optional(),
        status: z.string().optional()
      });
      
      const validatedData = updateSchema.parse(req.body);
      const updatedProperty = await storage.updateSourcedProperty(propertyId, validatedData);
      
      res.json(updatedProperty);
    } catch (error) {
      console.error("Error updating sourced property:", error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Invalid property data" 
      });
    }
  });

  // Delete sourced property
  app.delete("/api/sourced-properties/:id", requireAuth, async (req, res) => {
    try {
      const propertyId = parseInt(req.params.id);
      const property = await storage.getSourcedPropertyById(propertyId);
      
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Sourced property not found" });
      }
      
      await storage.deleteSourcedProperty(propertyId);
      res.status(204).end();
    } catch (error) {
      console.error("Error deleting sourced property:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to delete sourced property" 
      });
    }
  });

  // Integration Providers API endpoints
  
  // Get all available integration providers
  app.get("/api/integration-providers", requireAuth, async (req, res) => {
    try {
      const providers = await storage.getIntegrationProviders();
      res.json(providers);
    } catch (error) {
      console.error("Error fetching integration providers:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch integration providers" 
      });
    }
  });

  // Get all user integrations
  app.get("/api/user-integrations", requireAuth, async (req, res) => {
    try {
      const integrations = await storage.getUserIntegrationsByUserId(req.user!.id);
      res.json(integrations);
    } catch (error) {
      console.error("Error fetching user integrations:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch user integrations" 
      });
    }
  });

  // Create new user integration
  app.post("/api/user-integrations", requireAuth, async (req, res) => {
    try {
      const schema = z.object({
        providerId: z.number(),
        accessToken: z.string().optional(),
        refreshToken: z.string().optional(),
        tokenExpiry: z.string().optional().transform(val => val ? new Date(val) : undefined),
        apiKey: z.string().optional(),
        accountId: z.string().optional(),
        metadata: z.any().optional()
      });
      
      const validatedData = schema.parse(req.body);
      
      // Check if provider exists
      const provider = await storage.getIntegrationProviderById(validatedData.providerId);
      if (!provider) {
        return res.status(404).json({ message: "Integration provider not found" });
      }
      
      const integration = await storage.createUserIntegration({
        ...validatedData,
        userId: req.user!.id,
        status: 'connected'
      });
      
      res.status(201).json(integration);
    } catch (error) {
      console.error("Error creating user integration:", error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Invalid integration data" 
      });
    }
  });

  // Update user integration
  app.put("/api/user-integrations/:id", requireAuth, async (req, res) => {
    try {
      const integrationId = parseInt(req.params.id);
      const integration = await storage.getUserIntegrationById(integrationId);
      
      if (!integration || integration.userId !== req.user!.id) {
        return res.status(404).json({ message: "User integration not found" });
      }
      
      const schema = z.object({
        accessToken: z.string().optional(),
        refreshToken: z.string().optional(),
        tokenExpiry: z.string().optional().transform(val => val ? new Date(val) : undefined),
        apiKey: z.string().optional(),
        accountId: z.string().optional(),
        status: z.string().optional(),
        metadata: z.any().optional()
      });
      
      const validatedData = schema.parse(req.body);
      const updatedIntegration = await storage.updateUserIntegration(integrationId, validatedData);
      
      res.json(updatedIntegration);
    } catch (error) {
      console.error("Error updating user integration:", error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Invalid integration data" 
      });
    }
  });

  // Delete user integration
  app.delete("/api/user-integrations/:id", requireAuth, async (req, res) => {
    try {
      const integrationId = parseInt(req.params.id);
      const integration = await storage.getUserIntegrationById(integrationId);
      
      if (!integration || integration.userId !== req.user!.id) {
        return res.status(404).json({ message: "User integration not found" });
      }
      
      await storage.deleteUserIntegration(integrationId);
      res.status(204).end();
    } catch (error) {
      console.error("Error deleting user integration:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to delete user integration" 
      });
    }
  });

  // Get integration sync logs
  app.get("/api/user-integrations/:id/sync-logs", requireAuth, async (req, res) => {
    try {
      const integrationId = parseInt(req.params.id);
      const integration = await storage.getUserIntegrationById(integrationId);
      
      if (!integration || integration.userId !== req.user!.id) {
        return res.status(404).json({ message: "User integration not found" });
      }
      
      const logs = await storage.getIntegrationSyncLogsByUserIntegrationId(integrationId);
      res.json(logs);
    } catch (error) {
      console.error("Error fetching integration sync logs:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to fetch integration sync logs" 
      });
    }
  });

  // Trigger integration sync
  app.post("/api/user-integrations/:id/sync", requireAuth, async (req, res) => {
    try {
      const integrationId = parseInt(req.params.id);
      const integration = await storage.getUserIntegrationById(integrationId);
      
      if (!integration || integration.userId !== req.user!.id) {
        return res.status(404).json({ message: "User integration not found" });
      }
      
      const schema = z.object({
        syncType: z.string()
      });
      
      const validatedData = schema.parse(req.body);
      
      // Create a new sync log entry
      const syncLog = await storage.createIntegrationSyncLog({
        userIntegrationId: integrationId,
        syncType: validatedData.syncType,
        status: 'pending',
        startedAt: new Date()
      });
      
      // In a real implementation, we would trigger an async job to perform the sync
      // For now, we'll just return the sync log
      res.status(202).json({
        message: "Sync job initiated",
        syncLog
      });
    } catch (error) {
      console.error("Error triggering integration sync:", error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Invalid sync request" 
      });
    }
  });

  // Enhanced Dashboard API Endpoints with Real Estate API Integration
  
  // Get market data for a specific zip code
  app.get("/api/market-data/:zipCode", async (req, res) => {
    getMarketData(req, res);
  });
  
  // Get market trends data for a zip code
  app.get("/api/market-trends/:zipCode", async (req, res) => {
    getMarketTrends(req, res);
  });
  
  // Get portfolio performance data
  app.post("/api/portfolio-performance", requireAuth, async (req, res) => {
    getPortfolioPerformance(req, res);
  });
  
  // Get opportunity markets data
  app.get("/api/opportunity-markets", async (req, res) => {
    getOpportunityMarkets(req, res);
  });

  // Register RentCast API routes
  app.use('/api/rentcast', rentcastRoutes);
  
  // Register Direct Rentcast API routes
  app.use('/api/direct-rentcast', directRentcastRoutes);
  
  // Subscription Plans API - Get all subscription plans
  app.get("/api/subscription-plans", async (req, res) => {
    try {
      const plans = await storage.getSubscriptionPlans();
      res.json(plans);
    } catch (error) {
      console.error("Error fetching subscription plans:", error);
      res.status(500).json({ message: "Error fetching subscription plans" });
    }
  });
  
  // Get a single subscription plan by ID
  app.get("/api/subscription-plans/:id", async (req, res) => {
    try {
      const plan = await storage.getSubscriptionPlanById(parseInt(req.params.id));
      if (!plan) {
        return res.status(404).json({ message: "Subscription plan not found" });
      }
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Error fetching subscription plan" });
    }
  });

  // AI Investment Analysis API
  
  // Get investment preferences
  app.get("/api/investment-preferences", requireAuth, async (req, res) => {
    try {
      const preferences = await storage.getInvestmentPreferencesByUserId(req.user!.id);
      
      if (!preferences) {
        return res.status(404).json({ message: "Investment preferences not found" });
      }
      
      res.json(preferences);
    } catch (error) {
      console.error("Error fetching investment preferences:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Error fetching investment preferences" 
      });
    }
  });
  
  // Create or update investment preferences
  app.post("/api/investment-preferences", requireAuth, async (req, res) => {
    try {
      const validatedData = insertInvestmentPreferencesSchema.parse({
        ...req.body,
        userId: req.user!.id
      });
      
      // Check if preferences already exist
      const existingPreferences = await storage.getInvestmentPreferencesByUserId(req.user!.id);
      
      let preferences;
      if (existingPreferences) {
        // Update existing preferences
        preferences = await storage.updateInvestmentPreferences(req.user!.id, validatedData);
      } else {
        // Create new preferences
        preferences = await storage.createInvestmentPreferences(validatedData);
      }
      
      res.status(201).json(preferences);
    } catch (error) {
      console.error("Error saving investment preferences:", error);
      res.status(400).json({ 
        message: error instanceof Error ? error.message : "Invalid investment preferences data" 
      });
    }
  });
  
  // Analyze property with AI
  app.post("/api/properties/:id/analyze", requireAuth, async (req, res) => {
    try {
      // Check if the property exists and belongs to the user
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      // Get user investment preferences
      const userPreferences = await storage.getInvestmentPreferencesByUserId(req.user!.id);
      
      // Get property location and other details for market data
      const zipCode = property.zipCode;
      const city = property.city;
      const state = property.state;
      
      // Get market data for the property's location
      let marketData = {};
      try {
        const marketDataResponse = await getMarketData(zipCode);
        marketData = marketDataResponse || {};
      } catch (error) {
        console.warn("Failed to fetch market data, continuing with analysis:", error);
      }
      
      // Prepare property analysis request object
      const propertyRequest = {
        propertyType: property.propertyType,
        purchasePrice: property.purchasePrice,
        address: property.address,
        zipCode,
        city,
        state,
        squareFootage: property.squareFootage,
        yearBuilt: property.yearBuilt,
        marketData,
        userPreferences: userPreferences || undefined
      };
      
      // Call OpenAI API to analyze the property
      const analysisResult = await analyzeInvestmentProperty(propertyRequest);
      
      // Save the analysis result to database
      const savedAnalysis = await storage.createAiPropertyAnalysis({
        userId: req.user!.id,
        propertyId: property.id,
        recommendationScore: analysisResult.recommendationScore,
        overallRiskScore: analysisResult.riskScore.overall,
        marketRisk: analysisResult.riskScore.marketRisk,
        propertyRisk: analysisResult.riskScore.propertyRisk,
        financialRisk: analysisResult.riskScore.financialRisk,
        liquidityRisk: analysisResult.riskScore.liquidityRisk,
        monthlyCashFlow: analysisResult.analyzedFactors.cashFlowAnalysis.monthlyCashFlow,
        capRate: analysisResult.analyzedFactors.cashFlowAnalysis.capRate,
        cashOnCashReturn: analysisResult.analyzedFactors.cashFlowAnalysis.cashOnCashReturn,
        appreciationScore: analysisResult.analyzedFactors.appreciationPotential.score,
        projectedAnnualGrowth: analysisResult.analyzedFactors.appreciationPotential.projectedAnnualGrowth,
        recommendationSummary: analysisResult.recommendationSummary,
        analysisJson: analysisResult
      });
      
      res.json(savedAnalysis);
    } catch (error) {
      console.error("Property analysis error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to analyze property" 
      });
    }
  });
  
  // Get AI analysis for a property
  app.get("/api/properties/:id/analysis", requireAuth, async (req, res) => {
    try {
      // Check if the property exists and belongs to the user
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      // Get the analysis from the database
      const analysis = await storage.getAiPropertyAnalysisByPropertyId(property.id);
      
      if (!analysis) {
        return res.status(404).json({ message: "No analysis found for this property" });
      }
      
      res.json(analysis);
    } catch (error) {
      console.error("Error fetching property analysis:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Error fetching property analysis" 
      });
    }
  });
  
  // Get all analyses for the user
  app.get("/api/property-analyses", requireAuth, async (req, res) => {
    try {
      const analyses = await storage.getAiPropertyAnalysesByUserId(req.user!.id);
      res.json(analyses);
    } catch (error) {
      console.error("Error fetching property analyses:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Error fetching property analyses" 
      });
    }
  });
  
  // Generate investment recommendations
  app.post("/api/investment-recommendations", requireAuth, async (req, res) => {
    try {
      // Get user properties
      const properties = await storage.getPropertiesByUserId(req.user!.id);
      
      // Get user preferences
      const preferences = await storage.getInvestmentPreferencesByUserId(req.user!.id);
      
      if (!preferences) {
        return res.status(400).json({ 
          message: "Investment preferences not found. Please set your investment preferences first." 
        });
      }
      
      // Get market data for different regions
      let marketData = {};
      try {
        if (preferences.preferredLocations && preferences.preferredLocations.length > 0) {
          // If user has preferred locations, get market data for those
          const zipCodes = preferences.preferredLocations;
          const marketDataPromises = zipCodes.map(zipCode => getMarketData(zipCode));
          const marketDataResults = await Promise.allSettled(marketDataPromises);
          
          // Combine successful market data results
          marketData = marketDataResults
            .filter(result => result.status === 'fulfilled')
            .reduce((acc, result, index) => {
              if (result.status === 'fulfilled' && result.value) {
                acc[zipCodes[index]] = result.value;
              }
              return acc;
            }, {});
        } else {
          // Get opportunity markets if no preferred locations
          const opportunityMarkets = await getOpportunityMarkets();
          if (opportunityMarkets && opportunityMarkets.markets) {
            const topMarkets = opportunityMarkets.markets.slice(0, 5);
            const marketDataPromises = topMarkets.map(market => getMarketData(market.zipCode));
            const marketDataResults = await Promise.allSettled(marketDataPromises);
            
            // Combine successful market data results
            marketData = marketDataResults
              .filter(result => result.status === 'fulfilled')
              .reduce((acc, result, index) => {
                if (result.status === 'fulfilled' && result.value) {
                  acc[topMarkets[index].zipCode] = result.value;
                }
                return acc;
              }, {});
          }
        }
      } catch (error) {
        console.warn("Failed to fetch market data, continuing with recommendations:", error);
      }
      
      // Generate recommendations
      const recommendations = await generateInvestmentRecommendations(
        req.user!.id,
        properties,
        marketData,
        preferences
      );
      
      res.json(recommendations);
    } catch (error) {
      console.error("Error generating investment recommendations:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Error generating investment recommendations" 
      });
    }
  });
  
  // Calculate risk score for a property
  app.post("/api/properties/:id/risk-score", requireAuth, async (req, res) => {
    try {
      // Check if the property exists and belongs to the user
      const property = await storage.getPropertyById(parseInt(req.params.id));
      if (!property || property.userId !== req.user!.id) {
        return res.status(404).json({ message: "Property not found" });
      }
      
      // Get user preferences
      const preferences = await storage.getInvestmentPreferencesByUserId(req.user!.id);
      
      // Get market data for the property's location
      let marketData = {};
      try {
        const marketDataResponse = await getMarketData(property.zipCode);
        marketData = marketDataResponse || {};
      } catch (error) {
        console.warn("Failed to fetch market data, continuing with risk calculation:", error);
      }
      
      // Calculate risk score
      const riskScore = await calculateRiskScore(
        property,
        preferences || undefined,
        marketData
      );
      
      res.json(riskScore);
    } catch (error) {
      console.error("Error calculating risk score:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Error calculating risk score" 
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
