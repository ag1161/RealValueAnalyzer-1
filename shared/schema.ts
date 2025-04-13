import { pgTable, text, serial, integer, boolean, numeric, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users schema
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Properties schema - not real DB table, just for validation
export const propertySchema = z.object({
  name: z.string().min(2, "Property name must be at least 2 characters"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  propertyType: z.string().min(1, "Please select a property type"),
  purchasePrice: z.number().positive("Purchase price must be positive"),
  closingCosts: z.number().optional(),
  renovationBudget: z.number().optional(),
  numUnits: z.number().int().positive("Number of units must be positive"),
  squareFootage: z.number().int().positive("Square footage must be positive"),
  yearBuilt: z.number().int().positive("Year built must be positive"),
  vacancyRate: z.number().min(0).max(100).optional(),
  incomeComplete: z.boolean().optional(),
  expensesComplete: z.boolean().optional(),
  financingComplete: z.boolean().optional(),
});

// Unit Type schema
export const unitTypeSchema = z.object({
  unitType: z.string().min(1, "Unit type is required"),
  numUnits: z.number().int().positive("Number of units must be positive"),
  size: z.number().int().positive("Size must be positive"),
  monthlyRent: z.number().positive("Monthly rent must be positive"),
});

// Other Income schema
export const otherIncomeSchema = z.object({
  source: z.string().min(1, "Income source is required"),
  monthlyAmount: z.number().positive("Monthly amount must be positive"),
  notes: z.string().optional(),
});

// Expense schema
export const expenseSchema = z.object({
  category: z.string().min(1, "Category is required"),
  monthlyAmount: z.number().positive("Monthly amount must be positive"),
  type: z.enum(['operating', 'capital']),
  notes: z.string().optional(),
});

// Financing schema
export const financingSchema = z.object({
  financingType: z.string().min(1, "Please select a financing type"),
  loanAmount: z.number().positive("Loan amount must be positive"),
  interestRate: z.number().positive("Interest rate must be positive"),
  loanTerm: z.number().int().positive("Loan term must be positive"),
  amortizationPeriod: z.number().int().positive("Amortization period must be positive"),
  downPayment: z.number().positive("Down payment must be positive"),
  loanToValue: z.number().min(0).max(100),
  closingCosts: z.number().min(0),
  monthlyPayment: z.number().positive("Monthly payment must be positive"),
});
