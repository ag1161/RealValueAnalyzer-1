import { pgTable, text, serial, integer, boolean, numeric, timestamp, uuid, date, doublePrecision, varchar, uniqueIndex, foreignKey, real, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Users schema
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  phoneNumber: text("phone_number"),
  isVerified: boolean("is_verified").default(false),
  verificationCode: text("verification_code"),
  verificationCodeExpiry: timestamp("verification_code_expiry"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  // Subscription fields
  subscriptionPlan: text("subscription_plan").default('free'),
  subscriptionStatus: text("subscription_status").default('active'),
  subscriptionStartDate: timestamp("subscription_start_date"),
  subscriptionEndDate: timestamp("subscription_end_date"),
  billingCycle: text("billing_cycle").default('monthly'),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  email: true,
  password: true,
  phoneNumber: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const usersRelations = relations(users, ({ many }) => ({
  properties: many(properties),
}));

// Properties table
export const properties = pgTable("properties", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  address: text("address").notNull(),
  propertyType: text("property_type").notNull(),
  purchasePrice: numeric("purchase_price", { precision: 10, scale: 2 }).notNull(),
  closingCosts: numeric("closing_costs", { precision: 10, scale: 2 }),
  renovationBudget: numeric("renovation_budget", { precision: 10, scale: 2 }),
  numUnits: integer("num_units").notNull(),
  squareFootage: integer("square_footage").notNull(),
  yearBuilt: integer("year_built").notNull(),
  vacancyRate: real("vacancy_rate"),
  incomeComplete: boolean("income_complete").default(false),
  expensesComplete: boolean("expenses_complete").default(false),
  financingComplete: boolean("financing_complete").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const propertiesRelations = relations(properties, ({ one, many }) => ({
  user: one(users, {
    fields: [properties.userId],
    references: [users.id],
  }),
  unitTypes: many(unitTypes),
  otherIncomes: many(otherIncomes),
  expenses: many(expenses),
  financing: one(financing),
}));

export const insertPropertySchema = createInsertSchema(properties).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof properties.$inferSelect;

// Unit Types table
export const unitTypes = pgTable("unit_types", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
  unitType: text("unit_type").notNull(),
  numUnits: integer("num_units").notNull(),
  size: integer("size").notNull(),
  monthlyRent: numeric("monthly_rent", { precision: 10, scale: 2 }).notNull(),
});

export const unitTypesRelations = relations(unitTypes, ({ one }) => ({
  property: one(properties, {
    fields: [unitTypes.propertyId],
    references: [properties.id],
  }),
}));

export const insertUnitTypeSchema = createInsertSchema(unitTypes).omit({
  id: true,
});

export type InsertUnitType = z.infer<typeof insertUnitTypeSchema>;
export type UnitType = typeof unitTypes.$inferSelect;

// Other Incomes table
export const otherIncomes = pgTable("other_incomes", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
  source: text("source").notNull(),
  monthlyAmount: numeric("monthly_amount", { precision: 10, scale: 2 }).notNull(),
  notes: text("notes"),
});

export const otherIncomesRelations = relations(otherIncomes, ({ one }) => ({
  property: one(properties, {
    fields: [otherIncomes.propertyId],
    references: [properties.id],
  }),
}));

export const insertOtherIncomeSchema = createInsertSchema(otherIncomes).omit({
  id: true,
});

export type InsertOtherIncome = z.infer<typeof insertOtherIncomeSchema>;
export type OtherIncome = typeof otherIncomes.$inferSelect;

// Expenses table
export const expenses = pgTable("expenses", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  monthlyAmount: numeric("monthly_amount", { precision: 10, scale: 2 }).notNull(),
  type: text("type").notNull(), // 'operating' or 'capital'
  notes: text("notes"),
});

export const expensesRelations = relations(expenses, ({ one }) => ({
  property: one(properties, {
    fields: [expenses.propertyId],
    references: [properties.id],
  }),
}));

export const insertExpenseSchema = createInsertSchema(expenses).omit({
  id: true,
});

export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Expense = typeof expenses.$inferSelect;

// Financing table
export const financing = pgTable("financing", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").notNull().references(() => properties.id, { onDelete: "cascade" }),
  financingType: text("financing_type").notNull(),
  loanAmount: numeric("loan_amount", { precision: 10, scale: 2 }).notNull(),
  interestRate: real("interest_rate").notNull(),
  loanTerm: integer("loan_term").notNull(),
  amortizationPeriod: integer("amortization_period").notNull(),
  downPayment: numeric("down_payment", { precision: 10, scale: 2 }).notNull(),
  loanToValue: real("loan_to_value").notNull(),
  closingCosts: numeric("closing_costs", { precision: 10, scale: 2 }).notNull(),
  monthlyPayment: numeric("monthly_payment", { precision: 10, scale: 2 }).notNull(),
});

export const financingRelations = relations(financing, ({ one }) => ({
  property: one(properties, {
    fields: [financing.propertyId],
    references: [properties.id],
  }),
}));

export const insertFinancingSchema = createInsertSchema(financing).omit({
  id: true,
});

export type InsertFinancing = z.infer<typeof insertFinancingSchema>;
export type Financing = typeof financing.$inferSelect;

// Zod validation schemas for forms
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
});

export const unitTypeSchema = z.object({
  unitType: z.string().min(1, "Unit type is required"),
  numUnits: z.number().int().positive("Number of units must be positive"),
  size: z.number().int().positive("Size must be positive"),
  monthlyRent: z.number().positive("Monthly rent must be positive"),
});

export const otherIncomeSchema = z.object({
  source: z.string().min(1, "Income source is required"),
  monthlyAmount: z.number().positive("Monthly amount must be positive"),
  notes: z.string().optional(),
});

// Subscription plans table
export const subscriptionPlans = pgTable("subscription_plans", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  monthlyPrice: numeric("monthly_price", { precision: 10, scale: 2 }).notNull(),
  annualPrice: numeric("annual_price", { precision: 10, scale: 2 }).notNull(),
  features: text("features").array().notNull(),
  propertyLimit: integer("property_limit").notNull(),
  stripePriceId: text("stripe_price_id"),
  stripeAnnualPriceId: text("stripe_annual_price_id"),
  isActive: boolean("is_active").default(true),
});

export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({
  id: true,
});

export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;

export const expenseSchema = z.object({
  category: z.string().min(1, "Category is required"),
  monthlyAmount: z.number().positive("Monthly amount must be positive"),
  type: z.enum(['operating', 'capital']),
  notes: z.string().optional(),
});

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

// Notifications and alerts tables

// Property Alerts table
export const propertyAlerts = pgTable("property_alerts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type").notNull(), // price_drop, cap_rate_increase, cash_flow_threshold, market_conditions, roi_target
  propertyId: integer("property_id").references(() => properties.id),
  zipCode: text("zip_code"),
  city: text("city"),
  state: text("state"),
  threshold: numeric("threshold", { precision: 10, scale: 2 }).notNull(),
  percentageChange: real("percentage_change"),
  isActive: boolean("is_active").default(true).notNull(),
  notificationMethod: text("notification_method").notNull().default('email'), // email, sms, both
  frequency: text("frequency").notNull().default('immediate'), // immediate, daily, weekly
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const propertyAlertsRelations = relations(propertyAlerts, ({ one }) => ({
  user: one(users, {
    fields: [propertyAlerts.userId],
    references: [users.id],
  }),
  property: one(properties, {
    fields: [propertyAlerts.propertyId],
    references: [properties.id],
  }),
}));

export const insertPropertyAlertSchema = createInsertSchema(propertyAlerts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertPropertyAlert = z.infer<typeof insertPropertyAlertSchema>;
export type PropertyAlert = typeof propertyAlerts.$inferSelect;

// Notifications table
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull(), // price_drop, cap_rate_increase, cash_flow_threshold, market_conditions, roi_target, system
  read: boolean("read").default(false).notNull(),
  alertId: integer("alert_id").references(() => propertyAlerts.id, { onDelete: "set null" }),
  propertyId: integer("property_id").references(() => properties.id, { onDelete: "set null" }),
  actionUrl: text("action_url"),
  actionText: text("action_text"),
  metadata: json("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
  alert: one(propertyAlerts, {
    fields: [notifications.alertId],
    references: [propertyAlerts.id],
  }),
  property: one(properties, {
    fields: [notifications.propertyId],
    references: [properties.id],
  }),
}));

export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});

export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Notification = typeof notifications.$inferSelect;

// Zod validation schemas for alerts and notifications
export const propertyAlertSchema = z.object({
  name: z.string().min(2, "Alert name must be at least 2 characters"),
  type: z.enum(["price_drop", "cap_rate_increase", "cash_flow_threshold", "market_conditions", "roi_target"]),
  propertyId: z.number().optional(),
  zipCode: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  threshold: z.number().min(0),
  percentageChange: z.number().min(0).max(100).optional(),
  isActive: z.boolean().default(true),
  notificationMethod: z.enum(["email", "sms", "both"]),
  frequency: z.enum(["immediate", "daily", "weekly"]),
});

// Investment preferences table
export const investmentPreferences = pgTable("investment_preferences", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  investmentStrategy: text("investment_strategy").default('balanced'), // cash_flow, appreciation, balanced
  riskTolerance: text("risk_tolerance").default('medium'), // low, medium, high
  holdingPeriod: integer("holding_period"), // in years
  renovationTolerance: text("renovation_tolerance").default('light'), // none, light, moderate, extensive
  preferredPropertyTypes: text("preferred_property_types").array(),
  preferredLocations: text("preferred_locations").array(),
  budgetMin: numeric("budget_min", { precision: 10, scale: 2 }),
  budgetMax: numeric("budget_max", { precision: 10, scale: 2 }),
  desiredCashFlow: numeric("desired_cash_flow", { precision: 10, scale: 2 }),
  desiredCapRate: real("desired_cap_rate"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const investmentPreferencesRelations = relations(investmentPreferences, ({ one }) => ({
  user: one(users, {
    fields: [investmentPreferences.userId],
    references: [users.id],
  }),
}));

export const insertInvestmentPreferencesSchema = createInsertSchema(investmentPreferences).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertInvestmentPreferences = z.infer<typeof insertInvestmentPreferencesSchema>;
export type InvestmentPreferences = typeof investmentPreferences.$inferSelect;

// Integration providers table
export const integrationProviders = pgTable("integration_providers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // accounting, property_data, crm, etc.
  description: text("description").notNull(),
  logoUrl: text("logo_url").notNull(),
  authType: text("auth_type").notNull(), // oauth, apikey
  isActive: boolean("is_active").default(true),
  isPopular: boolean("is_popular").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertIntegrationProviderSchema = createInsertSchema(integrationProviders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertIntegrationProvider = z.infer<typeof insertIntegrationProviderSchema>;
export type IntegrationProvider = typeof integrationProviders.$inferSelect;

// User integrations table
export const userIntegrations = pgTable("user_integrations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  providerId: integer("provider_id").notNull().references(() => integrationProviders.id, { onDelete: "cascade" }),
  apiKey: text("api_key"),
  oauthToken: text("oauth_token"),
  oauthRefreshToken: text("oauth_refresh_token"),
  oauthTokenExpiry: timestamp("oauth_token_expiry"),
  status: text("status").notNull().default('connected'), // connected, error, revoked
  lastSync: timestamp("last_sync"),
  errorMessage: text("error_message"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const userIntegrationsRelations = relations(userIntegrations, ({ one }) => ({
  user: one(users, {
    fields: [userIntegrations.userId],
    references: [users.id],
  }),
  provider: one(integrationProviders, {
    fields: [userIntegrations.providerId],
    references: [integrationProviders.id],
  }),
}));

export const insertUserIntegrationSchema = createInsertSchema(userIntegrations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUserIntegration = z.infer<typeof insertUserIntegrationSchema>;
export type UserIntegration = typeof userIntegrations.$inferSelect;

// Integration sync logs table
export const integrationSyncLogs = pgTable("integration_sync_logs", {
  id: serial("id").primaryKey(),
  integrationId: integer("integration_id").notNull().references(() => userIntegrations.id, { onDelete: "cascade" }),
  syncType: text("sync_type").notNull(), // properties, expenses, tenants, etc.
  status: text("status").notNull(), // completed, failed, in_progress
  startedAt: timestamp("started_at").defaultNow(),
  completedAt: timestamp("completed_at"),
  itemsProcessed: integer("items_processed").default(0),
  itemsFailed: integer("items_failed").default(0),
  errorMessage: text("error_message"),
  metadata: json("metadata"),
});

export const integrationSyncLogsRelations = relations(integrationSyncLogs, ({ one }) => ({
  integration: one(userIntegrations, {
    fields: [integrationSyncLogs.integrationId],
    references: [userIntegrations.id],
  }),
}));

export const insertIntegrationSyncLogSchema = createInsertSchema(integrationSyncLogs).omit({
  id: true,
});

export type InsertIntegrationSyncLog = z.infer<typeof insertIntegrationSyncLogSchema>;
export type IntegrationSyncLog = typeof integrationSyncLogs.$inferSelect;

// AI analysis table for property recommendations
export const aiPropertyAnalysis = pgTable("ai_property_analysis", {
  id: serial("id").primaryKey(),
  propertyId: integer("property_id").references(() => properties.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  recommendationScore: real("recommendation_score").notNull(), // 0-100
  overallRiskScore: real("overall_risk_score").notNull(), // 0-100
  marketRisk: real("market_risk").notNull(),
  propertyRisk: real("property_risk").notNull(),
  financialRisk: real("financial_risk").notNull(),
  liquidityRisk: real("liquidity_risk").notNull(),
  cashFlow: numeric("cash_flow", { precision: 10, scale: 2 }),
  capRate: real("cap_rate"),
  cashOnCashReturn: real("cash_on_cash_return"),
  appreciationPotential: real("appreciation_potential"),
  projectedAnnualGrowth: real("projected_annual_growth"),
  recommendationSummary: text("recommendation_summary").notNull(),
  analysisJson: json("analysis_json").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const aiPropertyAnalysisRelations = relations(aiPropertyAnalysis, ({ one }) => ({
  user: one(users, {
    fields: [aiPropertyAnalysis.userId],
    references: [users.id],
  }),
  property: one(properties, {
    fields: [aiPropertyAnalysis.propertyId],
    references: [properties.id],
  }),
}));

export const insertAiPropertyAnalysisSchema = createInsertSchema(aiPropertyAnalysis).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertAiPropertyAnalysis = z.infer<typeof insertAiPropertyAnalysisSchema>;
export type AiPropertyAnalysis = typeof aiPropertyAnalysis.$inferSelect;

// Deal Sourcing Tables

// DealCriteria table - stores user criteria for automated deal sourcing
export const dealCriteria = pgTable("deal_criteria", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  locationTypes: text("location_types").array(), // urban, suburban, rural
  propertyTypes: text("property_types").array(), // single-family, multi-family, condo, etc.
  minPrice: numeric("min_price", { precision: 10, scale: 2 }),
  maxPrice: numeric("max_price", { precision: 10, scale: 2 }),
  minROI: real("min_roi"),
  minCapRate: real("min_cap_rate"),
  minCashFlow: numeric("min_cash_flow", { precision: 10, scale: 2 }),
  minBeds: integer("min_beds"),
  minBaths: real("min_baths"),
  minSqft: integer("min_sqft"),
  maxYearBuilt: integer("max_year_built"),
  states: text("states").array(),
  cities: text("cities").array(),
  zipCodes: text("zip_codes").array(),
  isActive: boolean("is_active").default(true),
  searchFrequency: text("search_frequency").default('daily'), // daily, weekly
  notificationMethod: text("notification_method").default('email'), // email, sms, both
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const dealCriteriaRelations = relations(dealCriteria, ({ one }) => ({
  user: one(users, {
    fields: [dealCriteria.userId],
    references: [users.id],
  }),
}));

export const insertDealCriteriaSchema = createInsertSchema(dealCriteria).omit({
  id: true, 
  createdAt: true,
  updatedAt: true,
});

export type InsertDealCriteria = z.infer<typeof insertDealCriteriaSchema>;
export type DealCriteria = typeof dealCriteria.$inferSelect;

// Sourced properties table - Potential investment properties found by the system
export const sourcedProperties = pgTable("sourced_properties", {
  id: serial("id").primaryKey(),
  criteriaId: integer("criteria_id").references(() => dealCriteria.id, { onDelete: "set null" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zipCode: text("zip_code").notNull(),
  propertyType: text("property_type").notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  beds: integer("beds"),
  baths: real("baths"),
  squareFootage: integer("square_footage"),
  yearBuilt: integer("year_built"),
  lotSize: numeric("lot_size", { precision: 10, scale: 2 }),
  estimatedValue: numeric("estimated_value", { precision: 10, scale: 2 }),
  estimatedRent: numeric("estimated_rent", { precision: 10, scale: 2 }),
  estimatedCapRate: real("estimated_cap_rate"),
  estimatedCashFlow: numeric("estimated_cash_flow", { precision: 10, scale: 2 }),
  estimatedROI: real("estimated_roi"),
  source: text("source").notNull(), // zillow, redfin, mls, wholesaler, etc.
  sourceUrl: text("source_url"),
  status: text("status").default('new').notNull(), // new, viewed, saved, rejected
  notes: text("notes"),
  aiAnalysisScore: real("ai_analysis_score"), // AI scoring of property
  aiAnalysis: json("ai_analysis"), // Detailed AI analysis as JSON
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  // Images and media can be added as arrays or in a separate table
});

export const sourcedPropertiesRelations = relations(sourcedProperties, ({ one }) => ({
  user: one(users, {
    fields: [sourcedProperties.userId],
    references: [users.id],
  }),
  criteria: one(dealCriteria, {
    fields: [sourcedProperties.criteriaId],
    references: [dealCriteria.id],
  }),
}));

export const insertSourcedPropertySchema = createInsertSchema(sourcedProperties).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertSourcedProperty = z.infer<typeof insertSourcedPropertySchema>;
export type SourcedProperty = typeof sourcedProperties.$inferSelect;

// DealCriteria validation schema
export const dealCriteriaSchema = z.object({
  name: z.string().min(2, "Criteria name must be at least 2 characters"),
  locationTypes: z.array(z.string()).optional(),
  propertyTypes: z.array(z.string()).optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  minROI: z.number().optional(),
  minCapRate: z.number().optional(),
  minCashFlow: z.number().optional(),
  minBeds: z.number().optional(),
  minBaths: z.number().optional(),
  minSqft: z.number().optional(),
  maxYearBuilt: z.number().optional(),
  states: z.array(z.string()).optional(),
  cities: z.array(z.string()).optional(),
  zipCodes: z.array(z.string()).optional(),
  isActive: z.boolean().default(true),
  searchFrequency: z.enum(["daily", "weekly"]).default("daily"),
  notificationMethod: z.enum(["email", "sms", "both"]).default("email"),
});

// Integration Tables

// IntegrationProvider table - Available integration providers 
export const integrationProviders = pgTable("integration_providers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // crm, accounting, property_management, etc.
  description: text("description").notNull(),
  logoUrl: text("logo_url"),
  authType: text("auth_type").notNull(), // oauth, api_key, credentials
  authUrl: text("auth_url"),
  tokenUrl: text("token_url"),
  apiBaseUrl: text("api_base_url"),
  clientId: text("client_id"),
  scopes: text("scopes").array(),
  redirectUri: text("redirect_uri"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertIntegrationProviderSchema = createInsertSchema(integrationProviders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertIntegrationProvider = z.infer<typeof insertIntegrationProviderSchema>;
export type IntegrationProvider = typeof integrationProviders.$inferSelect;

// UserIntegrations table - User's connected integrations
export const userIntegrations = pgTable("user_integrations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  providerId: integer("provider_id").notNull().references(() => integrationProviders.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  tokenExpiry: timestamp("token_expiry"),
  apiKey: text("api_key"),
  accountId: text("account_id"),
  status: text("status").default("active").notNull(), // active, expired, revoked
  metadata: json("metadata"),
  lastSyncAt: timestamp("last_sync_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const userIntegrationsRelations = relations(userIntegrations, ({ one }) => ({
  user: one(users, {
    fields: [userIntegrations.userId],
    references: [users.id],
  }),
  provider: one(integrationProviders, {
    fields: [userIntegrations.providerId],
    references: [integrationProviders.id],
  }),
}));

export const insertUserIntegrationSchema = createInsertSchema(userIntegrations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertUserIntegration = z.infer<typeof insertUserIntegrationSchema>;
export type UserIntegration = typeof userIntegrations.$inferSelect;

// IntegrationSyncLog table - Logs for integration syncs
export const integrationSyncLogs = pgTable("integration_sync_logs", {
  id: serial("id").primaryKey(),
  userIntegrationId: integer("user_integration_id").notNull().references(() => userIntegrations.id, { onDelete: "cascade" }),
  syncType: text("sync_type").notNull(), // properties, contacts, transactions
  status: text("status").notNull(), // success, error, partial
  startedAt: timestamp("started_at").notNull(),
  completedAt: timestamp("completed_at"),
  itemsProcessed: integer("items_processed").default(0),
  itemsFailed: integer("items_failed").default(0),
  errorMessage: text("error_message"),
  details: json("details"),
});

export const integrationSyncLogsRelations = relations(integrationSyncLogs, ({ one }) => ({
  userIntegration: one(userIntegrations, {
    fields: [integrationSyncLogs.userIntegrationId],
    references: [userIntegrations.id],
  }),
}));

export const insertIntegrationSyncLogSchema = createInsertSchema(integrationSyncLogs).omit({
  id: true,
});

export type InsertIntegrationSyncLog = z.infer<typeof insertIntegrationSyncLogSchema>;
export type IntegrationSyncLog = typeof integrationSyncLogs.$inferSelect;
