import { users, properties, unitTypes, otherIncomes, expenses, financing, subscriptionPlans,
  notifications, propertyAlerts, dealCriteria, sourcedProperties, integrationProviders, userIntegrations, integrationSyncLogs,
  investmentPreferences, aiPropertyAnalysis,
  type User, type InsertUser, type Property, type InsertProperty, 
  type UnitType, type InsertUnitType, type OtherIncome, type InsertOtherIncome,
  type Expense, type InsertExpense, type Financing, type InsertFinancing,
  type SubscriptionPlan, type Notification, type InsertNotification,
  type PropertyAlert, type InsertPropertyAlert, type DealCriteria, type InsertDealCriteria,
  type SourcedProperty, type InsertSourcedProperty, type IntegrationProvider, type InsertIntegrationProvider,
  type UserIntegration, type InsertUserIntegration, type IntegrationSyncLog, type InsertIntegrationSyncLog,
  type InvestmentPreferences, type InsertInvestmentPreferences, type AiPropertyAnalysis, type InsertAiPropertyAnalysis
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";
import connectPg from "connect-pg-simple";
import { db, pool } from "./db";
import { eq, and, count, desc } from "drizzle-orm";

const MemoryStore = createMemoryStore(session);
const PostgresSessionStore = connectPg(session);

interface PropertyData {
  id: number;
  userId: number;
  name: string;
  address: string;
  propertyType: string;
  purchasePrice: number;
  closingCosts?: number;
  renovationBudget?: number;
  numUnits: number;
  squareFootage: number;
  yearBuilt: number;
  vacancyRate?: number;
  incomeComplete?: boolean;
  expensesComplete?: boolean;
  financingComplete?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface UnitTypeData {
  id: number;
  propertyId: number;
  unitType: string;
  numUnits: number;
  size: number;
  monthlyRent: number;
}

interface OtherIncomeData {
  id: number;
  propertyId: number;
  source: string;
  monthlyAmount: number;
  notes?: string;
}

interface ExpenseData {
  id: number;
  propertyId: number;
  category: string;
  monthlyAmount: number;
  type: 'operating' | 'capital';
  notes?: string;
}

interface FinancingData {
  id: number;
  propertyId: number;
  financingType: string;
  loanAmount: number;
  interestRate: number;
  loanTerm: number;
  amortizationPeriod: number;
  downPayment: number;
  loanToValue: number;
  closingCosts: number;
  monthlyPayment: number;
}

// Subscription plan interface
interface SubscriptionPlanData {
  id: number;
  name: string;
  description: string;
  monthlyPrice: number;
  annualPrice: number;
  features: string[];
  propertyLimit: number;
  stripePriceId?: string;
  stripeAnnualPriceId?: string;
  isActive: boolean;
}

// Subscription update interface
interface UserSubscriptionUpdate {
  subscriptionPlan: string;
  subscriptionStatus: string;
  subscriptionStartDate: Date;
  subscriptionEndDate: Date;
  billingCycle: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
}

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserSubscription(userId: number, subscription: UserSubscriptionUpdate): Promise<User>;
  updateVerificationCode(userId: number, code: string, expiry: Date): Promise<User>;
  updateUserVerification(userId: number, isVerified: boolean): Promise<User>;
  
  // Subscription operations
  getSubscriptionPlans(): Promise<SubscriptionPlanData[]>;
  getSubscriptionPlanById(id: number): Promise<SubscriptionPlanData | undefined>;
  
  // Notification operations
  createNotification(notification: InsertNotification): Promise<Notification>;
  getNotificationsByUserId(userId: number): Promise<Notification[]>;
  getUnreadNotificationsCount(userId: number): Promise<number>;
  markNotificationAsRead(id: number): Promise<Notification>;
  markAllNotificationsAsRead(userId: number): Promise<void>;
  deleteNotification(id: number): Promise<void>;
  
  // Alert operations
  createPropertyAlert(alert: InsertPropertyAlert): Promise<PropertyAlert>;
  getPropertyAlertsByUserId(userId: number): Promise<PropertyAlert[]>;
  getPropertyAlertById(id: number): Promise<PropertyAlert | undefined>;
  updatePropertyAlert(id: number, updates: Partial<PropertyAlert>): Promise<PropertyAlert>;
  deletePropertyAlert(id: number): Promise<void>;
  
  // Property operations
  createProperty(property: Omit<PropertyData, 'id' | 'createdAt' | 'updatedAt'>): Promise<PropertyData>;
  getPropertyById(id: number): Promise<PropertyData | undefined>;
  getPropertiesByUserId(userId: number): Promise<PropertyData[]>;
  updateProperty(id: number, updates: Partial<PropertyData>): Promise<PropertyData>;
  
  // Unit operations
  createUnit(unit: Omit<UnitTypeData, 'id'>): Promise<UnitTypeData>;
  getUnitsByPropertyId(propertyId: number): Promise<UnitTypeData[]>;
  updateUnit(id: number, updates: Partial<UnitTypeData>): Promise<UnitTypeData>;
  
  // Other income operations
  createOtherIncome(income: Omit<OtherIncomeData, 'id'>): Promise<OtherIncomeData>;
  getOtherIncomeByPropertyId(propertyId: number): Promise<OtherIncomeData[]>;
  updateOtherIncome(id: number, updates: Partial<OtherIncomeData>): Promise<OtherIncomeData>;
  
  // Expense operations
  createExpense(expense: Omit<ExpenseData, 'id'>): Promise<ExpenseData>;
  getExpensesByPropertyId(propertyId: number, type: 'operating' | 'capital'): Promise<ExpenseData[]>;
  updateExpense(id: number, updates: Partial<ExpenseData>): Promise<ExpenseData>;
  
  // Financing operations
  createFinancing(financing: Omit<FinancingData, 'id'>): Promise<FinancingData>;
  getFinancingByPropertyId(propertyId: number): Promise<FinancingData | undefined>;
  updateFinancing(id: number, updates: Partial<FinancingData>): Promise<FinancingData>;
  
  // Deal Sourcing operations
  createDealCriteria(criteria: InsertDealCriteria): Promise<DealCriteria>;
  getDealCriteriaByUserId(userId: number): Promise<DealCriteria[]>;
  getDealCriteriaById(id: number): Promise<DealCriteria | undefined>;
  updateDealCriteria(id: number, updates: Partial<DealCriteria>): Promise<DealCriteria>;
  deleteDealCriteria(id: number): Promise<void>;
  
  // Sourced Properties operations
  createSourcedProperty(property: InsertSourcedProperty): Promise<SourcedProperty>;
  getSourcedPropertiesByUserId(userId: number): Promise<SourcedProperty[]>;
  getSourcedPropertiesByCriteriaId(criteriaId: number): Promise<SourcedProperty[]>;
  getSourcedPropertyById(id: number): Promise<SourcedProperty | undefined>;
  updateSourcedProperty(id: number, updates: Partial<SourcedProperty>): Promise<SourcedProperty>;
  deleteSourcedProperty(id: number): Promise<void>;
  
  // Integration Provider operations
  createIntegrationProvider(provider: InsertIntegrationProvider): Promise<IntegrationProvider>;
  getIntegrationProviders(): Promise<IntegrationProvider[]>;
  getIntegrationProvidersByType(type: string): Promise<IntegrationProvider[]>;
  getIntegrationProviderById(id: number): Promise<IntegrationProvider | undefined>;
  
  // User Integration operations
  createUserIntegration(integration: InsertUserIntegration): Promise<UserIntegration>;
  getUserIntegrationsByUserId(userId: number): Promise<UserIntegration[]>;
  getUserIntegrationById(id: number): Promise<UserIntegration | undefined>;
  updateUserIntegration(id: number, updates: Partial<UserIntegration>): Promise<UserIntegration>;
  deleteUserIntegration(id: number): Promise<void>;
  
  // Integration Sync Log operations
  createIntegrationSyncLog(log: InsertIntegrationSyncLog): Promise<IntegrationSyncLog>;
  getIntegrationSyncLogsByUserIntegrationId(userIntegrationId: number): Promise<IntegrationSyncLog[]>;
  updateIntegrationSyncLog(id: number, updates: Partial<IntegrationSyncLog>): Promise<IntegrationSyncLog>;
  
  // AI Investment Analysis operations
  createAiPropertyAnalysis(analysis: InsertAiPropertyAnalysis): Promise<AiPropertyAnalysis>;
  getAiPropertyAnalysisByPropertyId(propertyId: number): Promise<AiPropertyAnalysis | undefined>;
  getAiPropertyAnalysesByUserId(userId: number): Promise<AiPropertyAnalysis[]>;
  getLatestAiPropertyAnalyses(userId: number, limit: number): Promise<AiPropertyAnalysis[]>;
  
  // Investment Preferences operations
  createInvestmentPreferences(preferences: InsertInvestmentPreferences): Promise<InvestmentPreferences>;
  getInvestmentPreferencesByUserId(userId: number): Promise<InvestmentPreferences | undefined>;
  updateInvestmentPreferences(userId: number, updates: Partial<InvestmentPreferences>): Promise<InvestmentPreferences>;
  
  // Aggregate data operations
  getIncomeData(propertyId: number): Promise<{
    rentalIncome: number;
    otherIncomeTotal: number;
    vacancyRate: number;
    vacancyLoss: number;
    effectiveGrossIncome: number;
  }>;
  
  getExpenseData(propertyId: number): Promise<{
    totalOperatingExpenses: number;
    totalCapitalExpenses: number;
  }>;
  
  getPropertyResults(propertyId: number): Promise<{
    netOperatingIncome: number;
    capRate: number;
    annualCashFlow: number;
    debtServiceCoverageRatio: number;
    cashOnCashReturn: number;
  } | undefined>;
  
  sessionStore: session.Store;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private properties: Map<number, PropertyData>;
  private units: Map<number, UnitTypeData>;
  private otherIncomes: Map<number, OtherIncomeData>;
  private expenses: Map<number, ExpenseData>;
  private financings: Map<number, FinancingData>;
  private notifications: Map<number, Notification>;
  private propertyAlerts: Map<number, PropertyAlert>;
  private dealCriterias: Map<number, DealCriteria>;
  private sourcedProperties: Map<number, SourcedProperty>;
  private integrationProviders: Map<number, IntegrationProvider>;
  private userIntegrations: Map<number, UserIntegration>;
  private integrationSyncLogs: Map<number, IntegrationSyncLog>;
  private aiPropertyAnalyses: Map<number, AiPropertyAnalysis>;
  private investmentPreferences: Map<number, InvestmentPreferences>;
  
  sessionStore: session.Store;
  private userId: number = 1;
  private propertyId: number = 1;
  private unitId: number = 1;
  private incomeId: number = 1;
  private expenseId: number = 1;
  private financingId: number = 1;
  private notificationId: number = 1;
  private alertId: number = 1;
  private dealCriteriaId: number = 1;
  private sourcedPropertyId: number = 1;
  private integrationProviderId: number = 1;
  private userIntegrationId: number = 1;
  private integrationSyncLogId: number = 1;
  private aiPropertyAnalysisId: number = 1;
  private investmentPreferencesId: number = 1;

  constructor() {
    this.users = new Map();
    this.properties = new Map();
    this.units = new Map();
    this.otherIncomes = new Map();
    this.expenses = new Map();
    this.financings = new Map();
    this.notifications = new Map();
    this.propertyAlerts = new Map();
    this.dealCriterias = new Map();
    this.sourcedProperties = new Map();
    this.integrationProviders = new Map();
    this.userIntegrations = new Map();
    this.integrationSyncLogs = new Map();
    this.aiPropertyAnalyses = new Map();
    this.investmentPreferences = new Map();
    
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000 // 24 hours
    });
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userId++;
    const now = new Date();
    const user: User = { 
      ...insertUser, 
      id,
      createdAt: now,
      subscriptionPlan: 'free',
      subscriptionStatus: 'active',
      subscriptionStartDate: null,
      subscriptionEndDate: null,
      billingCycle: 'monthly',
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      isVerified: false,
      verificationCode: null,
      verificationCodeExpiry: null
    };
    this.users.set(id, user);
    return user;
  }
  
  async updateUserSubscription(userId: number, subscription: UserSubscriptionUpdate): Promise<User> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error(`User with id ${userId} not found`);
    }
    
    const updatedUser: User = {
      ...user,
      subscriptionPlan: subscription.subscriptionPlan,
      subscriptionStatus: subscription.subscriptionStatus,
      subscriptionStartDate: subscription.subscriptionStartDate,
      subscriptionEndDate: subscription.subscriptionEndDate,
      billingCycle: subscription.billingCycle,
      stripeCustomerId: subscription.stripeCustomerId || null,
      stripeSubscriptionId: subscription.stripeSubscriptionId || null
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async updateVerificationCode(userId: number, code: string, expiry: Date): Promise<User> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error(`User with id ${userId} not found`);
    }
    
    const updatedUser: User = {
      ...user,
      verificationCode: code,
      verificationCodeExpiry: expiry
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  async updateUserVerification(userId: number, isVerified: boolean): Promise<User> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error(`User with id ${userId} not found`);
    }
    
    const updatedUser: User = {
      ...user,
      isVerified
    };
    
    this.users.set(userId, updatedUser);
    return updatedUser;
  }
  
  // Subscription operations
  private subscriptionPlans: Map<number, SubscriptionPlanData> = new Map([
    [1, {
      id: 1,
      name: 'Free',
      description: 'Basic features for new investors',
      monthlyPrice: 0,
      annualPrice: 0,
      features: ['1 property analysis', 'Basic calculations', 'Standard reports'],
      propertyLimit: 1,
      isActive: true
    }],
    [2, {
      id: 2,
      name: 'Professional',
      description: 'For active real estate investors',
      monthlyPrice: 29.99,
      annualPrice: 287.90,
      features: ['10 property analyses', 'Advanced calculations', 'PDF reports', 'Portfolio tracking', 'Email support'],
      propertyLimit: 10,
      isActive: true
    }],
    [3, {
      id: 3,
      name: 'Enterprise',
      description: 'For professional investors',
      monthlyPrice: 49.99,
      annualPrice: 479.90,
      features: ['Unlimited property analyses', 'Advanced calculations', 'PDF & Excel reports', 'Portfolio tracking & comparison', 'Priority support'],
      propertyLimit: 99999,
      isActive: true
    }]
  ]);
  
  async getSubscriptionPlans(): Promise<SubscriptionPlanData[]> {
    return Array.from(this.subscriptionPlans.values()).filter(plan => plan.isActive);
  }

  async getSubscriptionPlanById(id: number): Promise<SubscriptionPlanData | undefined> {
    return this.subscriptionPlans.get(id);
  }
  
  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const id = this.notificationId++;
    const newNotification: Notification = { ...notification, id, createdAt: new Date() };
    this.notifications.set(id, newNotification);
    return newNotification;
  }
  
  async getNotificationsByUserId(userId: number): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(notification => notification.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async getUnreadNotificationsCount(userId: number): Promise<number> {
    return Array.from(this.notifications.values())
      .filter(notification => notification.userId === userId && !notification.read)
      .length;
  }
  
  async markNotificationAsRead(id: number): Promise<Notification> {
    const notification = this.notifications.get(id);
    if (!notification) {
      throw new Error(`Notification with id ${id} not found`);
    }
    
    const updatedNotification: Notification = { ...notification, read: true };
    this.notifications.set(id, updatedNotification);
    return updatedNotification;
  }
  
  async markAllNotificationsAsRead(userId: number): Promise<void> {
    const userNotifications = Array.from(this.notifications.values())
      .filter(notification => notification.userId === userId);
    
    for (const notification of userNotifications) {
      if (!notification.read) {
        const updatedNotification: Notification = { ...notification, read: true };
        this.notifications.set(notification.id, updatedNotification);
      }
    }
  }
  
  async deleteNotification(id: number): Promise<void> {
    if (!this.notifications.has(id)) {
      throw new Error(`Notification with id ${id} not found`);
    }
    this.notifications.delete(id);
  }
  
  // Property Alert operations
  async createPropertyAlert(alert: InsertPropertyAlert): Promise<PropertyAlert> {
    const id = this.alertId++;
    const now = new Date();
    const newAlert: PropertyAlert = { 
      ...alert, 
      id, 
      createdAt: now,
      updatedAt: now
    };
    this.propertyAlerts.set(id, newAlert);
    return newAlert;
  }
  
  async getPropertyAlertsByUserId(userId: number): Promise<PropertyAlert[]> {
    return Array.from(this.propertyAlerts.values())
      .filter(alert => alert.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }
  
  async getPropertyAlertById(id: number): Promise<PropertyAlert | undefined> {
    return this.propertyAlerts.get(id);
  }
  
  async updatePropertyAlert(id: number, updates: Partial<PropertyAlert>): Promise<PropertyAlert> {
    const alert = this.propertyAlerts.get(id);
    if (!alert) {
      throw new Error(`Property alert with id ${id} not found`);
    }
    
    const updatedAlert: PropertyAlert = {
      ...alert,
      ...updates,
      updatedAt: new Date()
    };
    
    this.propertyAlerts.set(id, updatedAlert);
    return updatedAlert;
  }
  
  async deletePropertyAlert(id: number): Promise<void> {
    if (!this.propertyAlerts.has(id)) {
      throw new Error(`Property alert with id ${id} not found`);
    }
    this.propertyAlerts.delete(id);
  }
  
  // Property operations
  async createProperty(property: Omit<PropertyData, 'id' | 'createdAt' | 'updatedAt'>): Promise<PropertyData> {
    const id = this.propertyId++;
    const now = new Date();
    const newProperty: PropertyData = {
      ...property,
      id,
      vacancyRate: property.vacancyRate || 5,
      incomeComplete: property.incomeComplete || false,
      expensesComplete: property.expensesComplete || false,
      financingComplete: property.financingComplete || false,
      createdAt: now,
      updatedAt: now
    };
    this.properties.set(id, newProperty);
    return newProperty;
  }
  
  async getPropertyById(id: number): Promise<PropertyData | undefined> {
    return this.properties.get(id);
  }
  
  async getPropertiesByUserId(userId: number): Promise<PropertyData[]> {
    return Array.from(this.properties.values())
      .filter(property => property.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()); // Sort by updatedAt desc
  }
  
  async updateProperty(id: number, updates: Partial<PropertyData>): Promise<PropertyData> {
    const property = this.properties.get(id);
    if (!property) {
      throw new Error(`Property with id ${id} not found`);
    }
    
    const updatedProperty: PropertyData = {
      ...property,
      ...updates,
      updatedAt: new Date()
    };
    
    this.properties.set(id, updatedProperty);
    return updatedProperty;
  }
  
  // Unit operations
  async createUnit(unit: Omit<UnitTypeData, 'id'>): Promise<UnitTypeData> {
    const id = this.unitId++;
    const newUnit: UnitTypeData = { ...unit, id };
    this.units.set(id, newUnit);
    return newUnit;
  }
  
  async getUnitsByPropertyId(propertyId: number): Promise<UnitTypeData[]> {
    return Array.from(this.units.values())
      .filter(unit => unit.propertyId === propertyId);
  }
  
  async updateUnit(id: number, updates: Partial<UnitTypeData>): Promise<UnitTypeData> {
    const unit = this.units.get(id);
    if (!unit) {
      throw new Error(`Unit with id ${id} not found`);
    }
    
    const updatedUnit: UnitTypeData = { ...unit, ...updates };
    this.units.set(id, updatedUnit);
    return updatedUnit;
  }
  
  // Other income operations
  async createOtherIncome(income: Omit<OtherIncomeData, 'id'>): Promise<OtherIncomeData> {
    const id = this.incomeId++;
    const newIncome: OtherIncomeData = { ...income, id };
    this.otherIncomes.set(id, newIncome);
    return newIncome;
  }
  
  async getOtherIncomeByPropertyId(propertyId: number): Promise<OtherIncomeData[]> {
    return Array.from(this.otherIncomes.values())
      .filter(income => income.propertyId === propertyId);
  }
  
  async updateOtherIncome(id: number, updates: Partial<OtherIncomeData>): Promise<OtherIncomeData> {
    const income = this.otherIncomes.get(id);
    if (!income) {
      throw new Error(`Income with id ${id} not found`);
    }
    
    const updatedIncome: OtherIncomeData = { ...income, ...updates };
    this.otherIncomes.set(id, updatedIncome);
    return updatedIncome;
  }
  
  // Expense operations
  async createExpense(expense: Omit<ExpenseData, 'id'>): Promise<ExpenseData> {
    const id = this.expenseId++;
    const newExpense: ExpenseData = { ...expense, id };
    this.expenses.set(id, newExpense);
    return newExpense;
  }
  
  async getExpensesByPropertyId(propertyId: number, type: 'operating' | 'capital'): Promise<ExpenseData[]> {
    return Array.from(this.expenses.values())
      .filter(expense => expense.propertyId === propertyId && expense.type === type);
  }
  
  async updateExpense(id: number, updates: Partial<ExpenseData>): Promise<ExpenseData> {
    const expense = this.expenses.get(id);
    if (!expense) {
      throw new Error(`Expense with id ${id} not found`);
    }
    
    const updatedExpense: ExpenseData = { ...expense, ...updates };
    this.expenses.set(id, updatedExpense);
    return updatedExpense;
  }
  
  // Financing operations
  async createFinancing(financing: Omit<FinancingData, 'id'>): Promise<FinancingData> {
    const id = this.financingId++;
    const newFinancing: FinancingData = { ...financing, id };
    this.financings.set(id, newFinancing);
    return newFinancing;
  }
  
  async getFinancingByPropertyId(propertyId: number): Promise<FinancingData | undefined> {
    return Array.from(this.financings.values())
      .find(financing => financing.propertyId === propertyId);
  }
  
  async updateFinancing(id: number, updates: Partial<FinancingData>): Promise<FinancingData> {
    const financing = this.financings.get(id);
    if (!financing) {
      throw new Error(`Financing with id ${id} not found`);
    }
    
    const updatedFinancing: FinancingData = { ...financing, ...updates };
    this.financings.set(id, updatedFinancing);
    return updatedFinancing;
  }
  
  // Deal Sourcing operations
  async createDealCriteria(criteria: InsertDealCriteria): Promise<DealCriteria> {
    const id = this.dealCriteriaId++;
    const now = new Date();
    const newCriteria: DealCriteria = {
      ...criteria,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.dealCriterias.set(id, newCriteria);
    return newCriteria;
  }
  
  async getDealCriteriaByUserId(userId: number): Promise<DealCriteria[]> {
    return Array.from(this.dealCriterias.values())
      .filter(criteria => criteria.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }
  
  async getDealCriteriaById(id: number): Promise<DealCriteria | undefined> {
    return this.dealCriterias.get(id);
  }
  
  async updateDealCriteria(id: number, updates: Partial<DealCriteria>): Promise<DealCriteria> {
    const criteria = this.dealCriterias.get(id);
    if (!criteria) {
      throw new Error(`Deal criteria with id ${id} not found`);
    }
    
    const updatedCriteria: DealCriteria = {
      ...criteria,
      ...updates,
      updatedAt: new Date()
    };
    
    this.dealCriterias.set(id, updatedCriteria);
    return updatedCriteria;
  }
  
  async deleteDealCriteria(id: number): Promise<void> {
    if (!this.dealCriterias.has(id)) {
      throw new Error(`Deal criteria with id ${id} not found`);
    }
    this.dealCriterias.delete(id);
  }
  
  // Sourced Properties operations
  async createSourcedProperty(property: InsertSourcedProperty): Promise<SourcedProperty> {
    const id = this.sourcedPropertyId++;
    const now = new Date();
    const newProperty: SourcedProperty = {
      ...property,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.sourcedProperties.set(id, newProperty);
    return newProperty;
  }
  
  async getSourcedPropertiesByUserId(userId: number): Promise<SourcedProperty[]> {
    return Array.from(this.sourcedProperties.values())
      .filter(property => property.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }
  
  async getSourcedPropertiesByCriteriaId(criteriaId: number): Promise<SourcedProperty[]> {
    return Array.from(this.sourcedProperties.values())
      .filter(property => property.criteriaId === criteriaId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }
  
  async getSourcedPropertyById(id: number): Promise<SourcedProperty | undefined> {
    return this.sourcedProperties.get(id);
  }
  
  async updateSourcedProperty(id: number, updates: Partial<SourcedProperty>): Promise<SourcedProperty> {
    const property = this.sourcedProperties.get(id);
    if (!property) {
      throw new Error(`Sourced property with id ${id} not found`);
    }
    
    const updatedProperty: SourcedProperty = {
      ...property,
      ...updates,
      updatedAt: new Date()
    };
    
    this.sourcedProperties.set(id, updatedProperty);
    return updatedProperty;
  }
  
  async deleteSourcedProperty(id: number): Promise<void> {
    if (!this.sourcedProperties.has(id)) {
      throw new Error(`Sourced property with id ${id} not found`);
    }
    this.sourcedProperties.delete(id);
  }
  
  // Integration Provider operations
  async createIntegrationProvider(provider: InsertIntegrationProvider): Promise<IntegrationProvider> {
    const id = this.integrationProviderId++;
    const now = new Date();
    const newProvider: IntegrationProvider = {
      ...provider,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.integrationProviders.set(id, newProvider);
    return newProvider;
  }
  
  async getIntegrationProviders(): Promise<IntegrationProvider[]> {
    return Array.from(this.integrationProviders.values())
      .filter(provider => provider.isActive)
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  
  async getIntegrationProvidersByType(type: string): Promise<IntegrationProvider[]> {
    return Array.from(this.integrationProviders.values())
      .filter(provider => provider.type === type && provider.isActive)
      .sort((a, b) => a.name.localeCompare(b.name));
  }
  
  async getIntegrationProviderById(id: number): Promise<IntegrationProvider | undefined> {
    return this.integrationProviders.get(id);
  }
  
  // User Integration operations
  async createUserIntegration(integration: InsertUserIntegration): Promise<UserIntegration> {
    const id = this.userIntegrationId++;
    const now = new Date();
    const newIntegration: UserIntegration = {
      ...integration,
      id,
      createdAt: now,
      updatedAt: now
    };
    this.userIntegrations.set(id, newIntegration);
    return newIntegration;
  }
  
  async getUserIntegrationsByUserId(userId: number): Promise<UserIntegration[]> {
    return Array.from(this.userIntegrations.values())
      .filter(integration => integration.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }
  
  async getUserIntegrationById(id: number): Promise<UserIntegration | undefined> {
    return this.userIntegrations.get(id);
  }
  
  async updateUserIntegration(id: number, updates: Partial<UserIntegration>): Promise<UserIntegration> {
    const integration = this.userIntegrations.get(id);
    if (!integration) {
      throw new Error(`User integration with id ${id} not found`);
    }
    
    const updatedIntegration: UserIntegration = {
      ...integration,
      ...updates,
      updatedAt: new Date()
    };
    
    this.userIntegrations.set(id, updatedIntegration);
    return updatedIntegration;
  }
  
  async deleteUserIntegration(id: number): Promise<void> {
    if (!this.userIntegrations.has(id)) {
      throw new Error(`User integration with id ${id} not found`);
    }
    this.userIntegrations.delete(id);
  }
  
  // Integration Sync Log operations
  async createIntegrationSyncLog(log: InsertIntegrationSyncLog): Promise<IntegrationSyncLog> {
    const id = this.integrationSyncLogId++;
    const newLog: IntegrationSyncLog = {
      ...log,
      id
    };
    this.integrationSyncLogs.set(id, newLog);
    return newLog;
  }
  
  async getIntegrationSyncLogsByUserIntegrationId(userIntegrationId: number): Promise<IntegrationSyncLog[]> {
    return Array.from(this.integrationSyncLogs.values())
      .filter(log => log.userIntegrationId === userIntegrationId)
      .sort((a, b) => {
        // Sort by startedAt in descending order if available
        if (a.startedAt && b.startedAt) {
          return b.startedAt.getTime() - a.startedAt.getTime();
        }
        return 0;
      });
  }
  
  async updateIntegrationSyncLog(id: number, updates: Partial<IntegrationSyncLog>): Promise<IntegrationSyncLog> {
    const log = this.integrationSyncLogs.get(id);
    if (!log) {
      throw new Error(`Integration sync log with id ${id} not found`);
    }
    
    const updatedLog: IntegrationSyncLog = {
      ...log,
      ...updates
    };
    
    this.integrationSyncLogs.set(id, updatedLog);
    return updatedLog;
  }
  
  // AI Property Analysis operations
  async createAiPropertyAnalysis(analysis: InsertAiPropertyAnalysis): Promise<AiPropertyAnalysis> {
    const id = this.aiPropertyAnalysisId++;
    const now = new Date();
    const newAnalysis: AiPropertyAnalysis = {
      ...analysis,
      id,
      createdAt: now,
      updatedAt: now
    };
    
    this.aiPropertyAnalyses.set(id, newAnalysis);
    return newAnalysis;
  }
  
  async getAiPropertyAnalysisByPropertyId(propertyId: number): Promise<AiPropertyAnalysis | undefined> {
    return Array.from(this.aiPropertyAnalyses.values())
      .find(analysis => analysis.propertyId === propertyId);
  }
  
  async getAiPropertyAnalysesByUserId(userId: number): Promise<AiPropertyAnalysis[]> {
    return Array.from(this.aiPropertyAnalyses.values())
      .filter(analysis => analysis.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  
  async getLatestAiPropertyAnalyses(userId: number, limit: number): Promise<AiPropertyAnalysis[]> {
    return Array.from(this.aiPropertyAnalyses.values())
      .filter(analysis => analysis.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }
  
  // Investment Preferences operations
  async createInvestmentPreferences(preferences: InsertInvestmentPreferences): Promise<InvestmentPreferences> {
    const id = this.investmentPreferencesId++;
    const now = new Date();
    const newPreferences: InvestmentPreferences = {
      ...preferences,
      id,
      createdAt: now,
      updatedAt: now
    };
    
    this.investmentPreferences.set(id, newPreferences);
    return newPreferences;
  }
  
  async getInvestmentPreferencesByUserId(userId: number): Promise<InvestmentPreferences | undefined> {
    return Array.from(this.investmentPreferences.values())
      .find(preferences => preferences.userId === userId);
  }
  
  async updateInvestmentPreferences(userId: number, updates: Partial<InvestmentPreferences>): Promise<InvestmentPreferences> {
    const preferences = Array.from(this.investmentPreferences.values())
      .find(preferences => preferences.userId === userId);
      
    if (!preferences) {
      throw new Error(`Investment preferences for user with id ${userId} not found`);
    }
    
    const updatedPreferences: InvestmentPreferences = {
      ...preferences,
      ...updates,
      updatedAt: new Date()
    };
    
    this.investmentPreferences.set(preferences.id, updatedPreferences);
    return updatedPreferences;
  }
  
  // Aggregate data operations
  async getIncomeData(propertyId: number): Promise<{
    rentalIncome: number;
    otherIncomeTotal: number;
    vacancyRate: number;
    vacancyLoss: number;
    effectiveGrossIncome: number;
  }> {
    const property = await this.getPropertyById(propertyId);
    if (!property) {
      throw new Error(`Property with id ${propertyId} not found`);
    }
    
    const units = await this.getUnitsByPropertyId(propertyId);
    const otherIncome = await this.getOtherIncomeByPropertyId(propertyId);
    
    // Calculate totals
    const rentalIncome = units.reduce((total, unit) => 
      total + (unit.monthlyRent * unit.numUnits * 12), 0);
    
    const otherIncomeTotal = otherIncome.reduce((total, income) => 
      total + (income.monthlyAmount * 12), 0);
    
    const vacancyRate = property.vacancyRate || 5;
    const vacancyLoss = rentalIncome * (vacancyRate / 100);
    const effectiveGrossIncome = rentalIncome - vacancyLoss + otherIncomeTotal;
    
    return {
      rentalIncome,
      otherIncomeTotal,
      vacancyRate,
      vacancyLoss,
      effectiveGrossIncome
    };
  }
  
  async getExpenseData(propertyId: number): Promise<{
    totalOperatingExpenses: number;
    totalCapitalExpenses: number;
  }> {
    const operatingExpenses = await this.getExpensesByPropertyId(propertyId, 'operating');
    const capitalExpenses = await this.getExpensesByPropertyId(propertyId, 'capital');
    
    // Calculate totals
    const totalOperatingExpenses = operatingExpenses.reduce((total, expense) => 
      total + (expense.monthlyAmount * 12), 0);
    
    const totalCapitalExpenses = capitalExpenses.reduce((total, expense) => 
      total + (expense.monthlyAmount * 12), 0);
    
    return {
      totalOperatingExpenses,
      totalCapitalExpenses
    };
  }
  
  async getPropertyResults(propertyId: number): Promise<{
    netOperatingIncome: number;
    capRate: number;
    annualCashFlow: number;
    debtServiceCoverageRatio: number;
    cashOnCashReturn: number;
  } | undefined> {
    try {
      const property = await this.getPropertyById(propertyId);
      if (!property) {
        return undefined;
      }
      
      // Skip if property analysis is not complete
      if (!property.incomeComplete || !property.expensesComplete) {
        return undefined;
      }
      
      const incomeData = await this.getIncomeData(propertyId);
      const expenseData = await this.getExpenseData(propertyId);
      const financing = await this.getFinancingByPropertyId(propertyId);
      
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
      
      return {
        netOperatingIncome,
        capRate,
        annualCashFlow,
        debtServiceCoverageRatio,
        cashOnCashReturn
      };
    } catch (error) {
      console.error(`Error calculating results for property ${propertyId}:`, error);
      return undefined;
    }
  }
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }
  
  // AI Property Analysis operations
  async createAiPropertyAnalysis(analysis: InsertAiPropertyAnalysis): Promise<AiPropertyAnalysis> {
    const [newAnalysis] = await db.insert(aiPropertyAnalysis).values(analysis).returning();
    return newAnalysis;
  }
  
  async getAiPropertyAnalysisByPropertyId(propertyId: number): Promise<AiPropertyAnalysis | undefined> {
    const [analysis] = await db.select().from(aiPropertyAnalysis)
      .where(eq(aiPropertyAnalysis.propertyId, propertyId));
    return analysis;
  }
  
  async getAiPropertyAnalysesByUserId(userId: number): Promise<AiPropertyAnalysis[]> {
    return await db.select().from(aiPropertyAnalysis)
      .where(eq(aiPropertyAnalysis.userId, userId))
      .orderBy(desc(aiPropertyAnalysis.createdAt));
  }
  
  async getLatestAiPropertyAnalyses(userId: number, limit: number): Promise<AiPropertyAnalysis[]> {
    return await db.select().from(aiPropertyAnalysis)
      .where(eq(aiPropertyAnalysis.userId, userId))
      .orderBy(desc(aiPropertyAnalysis.createdAt))
      .limit(limit);
  }
  
  // Investment Preferences operations
  async createInvestmentPreferences(preferences: InsertInvestmentPreferences): Promise<InvestmentPreferences> {
    const [newPreferences] = await db.insert(investmentPreferences).values(preferences).returning();
    return newPreferences;
  }
  
  async getInvestmentPreferencesByUserId(userId: number): Promise<InvestmentPreferences | undefined> {
    const [preferences] = await db.select().from(investmentPreferences)
      .where(eq(investmentPreferences.userId, userId));
    return preferences;
  }
  
  async updateInvestmentPreferences(userId: number, updates: Partial<InvestmentPreferences>): Promise<InvestmentPreferences> {
    const [updatedPreferences] = await db.update(investmentPreferences)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(investmentPreferences.userId, userId))
      .returning();
    
    if (!updatedPreferences) {
      throw new Error(`Investment preferences for user with id ${userId} not found`);
    }
    
    return updatedPreferences;
  }
  
  // Deal Sourcing operations
  async createDealCriteria(criteria: InsertDealCriteria): Promise<DealCriteria> {
    const [newCriteria] = await db.insert(dealCriteria).values(criteria).returning();
    return newCriteria;
  }
  
  async getDealCriteriaByUserId(userId: number): Promise<DealCriteria[]> {
    return await db.select().from(dealCriteria)
      .where(eq(dealCriteria.userId, userId))
      .orderBy(desc(dealCriteria.updatedAt));
  }
  
  async getDealCriteriaById(id: number): Promise<DealCriteria | undefined> {
    const [criteria] = await db.select().from(dealCriteria).where(eq(dealCriteria.id, id));
    return criteria;
  }
  
  async updateDealCriteria(id: number, updates: Partial<DealCriteria>): Promise<DealCriteria> {
    const [updatedCriteria] = await db.update(dealCriteria)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(dealCriteria.id, id))
      .returning();
      
    if (!updatedCriteria) {
      throw new Error(`Deal criteria with id ${id} not found`);
    }
    
    return updatedCriteria;
  }
  
  async deleteDealCriteria(id: number): Promise<void> {
    const result = await db.delete(dealCriteria)
      .where(eq(dealCriteria.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Deal criteria with id ${id} not found`);
    }
  }
  
  // Sourced Properties operations
  async createSourcedProperty(property: InsertSourcedProperty): Promise<SourcedProperty> {
    const [newProperty] = await db.insert(sourcedProperties).values(property).returning();
    return newProperty;
  }
  
  async getSourcedPropertiesByUserId(userId: number): Promise<SourcedProperty[]> {
    return await db.select().from(sourcedProperties)
      .where(eq(sourcedProperties.userId, userId))
      .orderBy(desc(sourcedProperties.updatedAt));
  }
  
  async getSourcedPropertiesByCriteriaId(criteriaId: number): Promise<SourcedProperty[]> {
    return await db.select().from(sourcedProperties)
      .where(eq(sourcedProperties.criteriaId, criteriaId))
      .orderBy(desc(sourcedProperties.updatedAt));
  }
  
  async getSourcedPropertyById(id: number): Promise<SourcedProperty | undefined> {
    const [property] = await db.select().from(sourcedProperties).where(eq(sourcedProperties.id, id));
    return property;
  }
  
  async updateSourcedProperty(id: number, updates: Partial<SourcedProperty>): Promise<SourcedProperty> {
    const [updatedProperty] = await db.update(sourcedProperties)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(sourcedProperties.id, id))
      .returning();
      
    if (!updatedProperty) {
      throw new Error(`Sourced property with id ${id} not found`);
    }
    
    return updatedProperty;
  }
  
  async deleteSourcedProperty(id: number): Promise<void> {
    const result = await db.delete(sourcedProperties)
      .where(eq(sourcedProperties.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Sourced property with id ${id} not found`);
    }
  }
  
  // Integration Provider operations
  async createIntegrationProvider(provider: InsertIntegrationProvider): Promise<IntegrationProvider> {
    const [newProvider] = await db.insert(integrationProviders).values(provider).returning();
    return newProvider;
  }
  
  async getIntegrationProviders(): Promise<IntegrationProvider[]> {
    return await db.select().from(integrationProviders)
      .where(eq(integrationProviders.isActive, true))
      .orderBy(integrationProviders.name);
  }
  
  async getIntegrationProvidersByType(type: string): Promise<IntegrationProvider[]> {
    return await db.select().from(integrationProviders)
      .where(and(
        eq(integrationProviders.type, type),
        eq(integrationProviders.isActive, true)
      ))
      .orderBy(integrationProviders.name);
  }
  
  async getIntegrationProviderById(id: number): Promise<IntegrationProvider | undefined> {
    const [provider] = await db.select().from(integrationProviders).where(eq(integrationProviders.id, id));
    return provider;
  }
  
  // User Integration operations
  async createUserIntegration(integration: InsertUserIntegration): Promise<UserIntegration> {
    const [newIntegration] = await db.insert(userIntegrations).values(integration).returning();
    return newIntegration;
  }
  
  async getUserIntegrationsByUserId(userId: number): Promise<UserIntegration[]> {
    return await db.select().from(userIntegrations)
      .where(eq(userIntegrations.userId, userId))
      .orderBy(desc(userIntegrations.updatedAt));
  }
  
  async getUserIntegrationById(id: number): Promise<UserIntegration | undefined> {
    const [integration] = await db.select().from(userIntegrations).where(eq(userIntegrations.id, id));
    return integration;
  }
  
  async updateUserIntegration(id: number, updates: Partial<UserIntegration>): Promise<UserIntegration> {
    const [updatedIntegration] = await db.update(userIntegrations)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(userIntegrations.id, id))
      .returning();
      
    if (!updatedIntegration) {
      throw new Error(`User integration with id ${id} not found`);
    }
    
    return updatedIntegration;
  }
  
  async deleteUserIntegration(id: number): Promise<void> {
    const result = await db.delete(userIntegrations)
      .where(eq(userIntegrations.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`User integration with id ${id} not found`);
    }
  }
  
  // Integration Sync Log operations
  async createIntegrationSyncLog(log: InsertIntegrationSyncLog): Promise<IntegrationSyncLog> {
    const [newLog] = await db.insert(integrationSyncLogs).values(log).returning();
    return newLog;
  }
  
  async getIntegrationSyncLogsByUserIntegrationId(userIntegrationId: number): Promise<IntegrationSyncLog[]> {
    return await db.select().from(integrationSyncLogs)
      .where(eq(integrationSyncLogs.userIntegrationId, userIntegrationId))
      .orderBy(desc(integrationSyncLogs.startedAt));
  }
  
  async updateIntegrationSyncLog(id: number, updates: Partial<IntegrationSyncLog>): Promise<IntegrationSyncLog> {
    const [updatedLog] = await db.update(integrationSyncLogs)
      .set(updates)
      .where(eq(integrationSyncLogs.id, id))
      .returning();
      
    if (!updatedLog) {
      throw new Error(`Integration sync log with id ${id} not found`);
    }
    
    return updatedLog;
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserSubscription(userId: number, subscription: UserSubscriptionUpdate): Promise<User> {
    const [updatedUser] = await db.update(users)
      .set({
        subscriptionPlan: subscription.subscriptionPlan,
        subscriptionStatus: subscription.subscriptionStatus,
        subscriptionStartDate: subscription.subscriptionStartDate,
        subscriptionEndDate: subscription.subscriptionEndDate,
        billingCycle: subscription.billingCycle,
        stripeCustomerId: subscription.stripeCustomerId,
        stripeSubscriptionId: subscription.stripeSubscriptionId
      })
      .where(eq(users.id, userId))
      .returning();
    
    if (!updatedUser) {
      throw new Error(`User with id ${userId} not found`);
    }
    
    return updatedUser;
  }
  
  async updateVerificationCode(userId: number, code: string, expiry: Date): Promise<User> {
    const [updatedUser] = await db.update(users)
      .set({
        verificationCode: code,
        verificationCodeExpiry: expiry
      })
      .where(eq(users.id, userId))
      .returning();
    
    if (!updatedUser) {
      throw new Error(`User with id ${userId} not found`);
    }
    
    return updatedUser;
  }
  
  async updateUserVerification(userId: number, isVerified: boolean): Promise<User> {
    const [updatedUser] = await db.update(users)
      .set({
        isVerified
      })
      .where(eq(users.id, userId))
      .returning();
    
    if (!updatedUser) {
      throw new Error(`User with id ${userId} not found`);
    }
    
    return updatedUser;
  }

  // Subscription operations
  async getSubscriptionPlans(): Promise<SubscriptionPlanData[]> {
    return await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.isActive, true));
  }

  async getSubscriptionPlanById(id: number): Promise<SubscriptionPlanData | undefined> {
    const [plan] = await db.select().from(subscriptionPlans).where(eq(subscriptionPlans.id, id));
    return plan;
  }
  
  // Notification operations
  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [newNotification] = await db.insert(notifications).values(notification).returning();
    return newNotification;
  }
  
  async getNotificationsByUserId(userId: number): Promise<Notification[]> {
    return await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
  }
  
  async getUnreadNotificationsCount(userId: number): Promise<number> {
    const result = await db.select({ count: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.read, false)));
    return result[0].count;
  }
  
  async markNotificationAsRead(id: number): Promise<Notification> {
    const [updatedNotification] = await db.update(notifications)
      .set({ read: true })
      .where(eq(notifications.id, id))
      .returning();
      
    if (!updatedNotification) {
      throw new Error(`Notification with id ${id} not found`);
    }
    
    return updatedNotification;
  }
  
  async markAllNotificationsAsRead(userId: number): Promise<void> {
    await db.update(notifications)
      .set({ read: true })
      .where(and(eq(notifications.userId, userId), eq(notifications.read, false)));
  }
  
  async deleteNotification(id: number): Promise<void> {
    const result = await db.delete(notifications)
      .where(eq(notifications.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Notification with id ${id} not found`);
    }
  }
  
  // Property Alert operations
  async createPropertyAlert(alert: InsertPropertyAlert): Promise<PropertyAlert> {
    const [newAlert] = await db.insert(propertyAlerts).values(alert).returning();
    return newAlert;
  }
  
  async getPropertyAlertsByUserId(userId: number): Promise<PropertyAlert[]> {
    return await db.select().from(propertyAlerts)
      .where(eq(propertyAlerts.userId, userId))
      .orderBy(desc(propertyAlerts.updatedAt));
  }
  
  async getPropertyAlertById(id: number): Promise<PropertyAlert | undefined> {
    const [alert] = await db.select().from(propertyAlerts).where(eq(propertyAlerts.id, id));
    return alert;
  }
  
  async updatePropertyAlert(id: number, updates: Partial<PropertyAlert>): Promise<PropertyAlert> {
    const [updatedAlert] = await db.update(propertyAlerts)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(propertyAlerts.id, id))
      .returning();
      
    if (!updatedAlert) {
      throw new Error(`Property alert with id ${id} not found`);
    }
    
    return updatedAlert;
  }
  
  async deletePropertyAlert(id: number): Promise<void> {
    const result = await db.delete(propertyAlerts)
      .where(eq(propertyAlerts.id, id))
      .returning();
      
    if (result.length === 0) {
      throw new Error(`Property alert with id ${id} not found`);
    }
  }
  
  // Property operations
  async createProperty(property: Omit<PropertyData, 'id' | 'createdAt' | 'updatedAt'>): Promise<PropertyData> {
    const [newProperty] = await db.insert(properties).values({
      ...property,
      vacancyRate: property.vacancyRate || 5,
      incomeComplete: property.incomeComplete || false,
      expensesComplete: property.expensesComplete || false,
      financingComplete: property.financingComplete || false,
    }).returning();
    return newProperty;
  }

  async getPropertyById(id: number): Promise<PropertyData | undefined> {
    const [property] = await db.select().from(properties).where(eq(properties.id, id));
    return property;
  }

  async getPropertiesByUserId(userId: number): Promise<PropertyData[]> {
    return await db.select()
      .from(properties)
      .where(eq(properties.userId, userId))
      .orderBy(properties.updatedAt);
  }

  async updateProperty(id: number, updates: Partial<PropertyData>): Promise<PropertyData> {
    const [updatedProperty] = await db.update(properties)
      .set({
        ...updates,
        updatedAt: new Date()
      })
      .where(eq(properties.id, id))
      .returning();
    
    if (!updatedProperty) {
      throw new Error(`Property with id ${id} not found`);
    }
    
    return updatedProperty;
  }

  // Unit operations
  async createUnit(unit: Omit<UnitTypeData, 'id'>): Promise<UnitTypeData> {
    const [newUnit] = await db.insert(unitTypes).values(unit).returning();
    return newUnit;
  }

  async getUnitsByPropertyId(propertyId: number): Promise<UnitTypeData[]> {
    return await db.select()
      .from(unitTypes)
      .where(eq(unitTypes.propertyId, propertyId));
  }

  async updateUnit(id: number, updates: Partial<UnitTypeData>): Promise<UnitTypeData> {
    const [updatedUnit] = await db.update(unitTypes)
      .set(updates)
      .where(eq(unitTypes.id, id))
      .returning();
    
    if (!updatedUnit) {
      throw new Error(`Unit with id ${id} not found`);
    }
    
    return updatedUnit;
  }

  // Other income operations
  async createOtherIncome(income: Omit<OtherIncomeData, 'id'>): Promise<OtherIncomeData> {
    const [newIncome] = await db.insert(otherIncomes).values(income).returning();
    return newIncome;
  }

  async getOtherIncomeByPropertyId(propertyId: number): Promise<OtherIncomeData[]> {
    return await db.select()
      .from(otherIncomes)
      .where(eq(otherIncomes.propertyId, propertyId));
  }

  async updateOtherIncome(id: number, updates: Partial<OtherIncomeData>): Promise<OtherIncomeData> {
    const [updatedIncome] = await db.update(otherIncomes)
      .set(updates)
      .where(eq(otherIncomes.id, id))
      .returning();
    
    if (!updatedIncome) {
      throw new Error(`Income with id ${id} not found`);
    }
    
    return updatedIncome;
  }

  // Expense operations
  async createExpense(expense: Omit<ExpenseData, 'id'>): Promise<ExpenseData> {
    const [newExpense] = await db.insert(expenses).values(expense).returning();
    return newExpense;
  }

  async getExpensesByPropertyId(propertyId: number, type: 'operating' | 'capital'): Promise<ExpenseData[]> {
    return await db.select()
      .from(expenses)
      .where(and(
        eq(expenses.propertyId, propertyId),
        eq(expenses.type, type)
      ));
  }

  async updateExpense(id: number, updates: Partial<ExpenseData>): Promise<ExpenseData> {
    const [updatedExpense] = await db.update(expenses)
      .set(updates)
      .where(eq(expenses.id, id))
      .returning();
    
    if (!updatedExpense) {
      throw new Error(`Expense with id ${id} not found`);
    }
    
    return updatedExpense;
  }

  // Financing operations
  async createFinancing(financingData: Omit<FinancingData, 'id'>): Promise<FinancingData> {
    const [newFinancing] = await db.insert(financing).values(financingData).returning();
    return newFinancing;
  }

  async getFinancingByPropertyId(propertyId: number): Promise<FinancingData | undefined> {
    const [financingData] = await db.select()
      .from(financing)
      .where(eq(financing.propertyId, propertyId));
    
    return financingData;
  }

  async updateFinancing(id: number, updates: Partial<FinancingData>): Promise<FinancingData> {
    const [updatedFinancing] = await db.update(financing)
      .set(updates)
      .where(eq(financing.id, id))
      .returning();
    
    if (!updatedFinancing) {
      throw new Error(`Financing with id ${id} not found`);
    }
    
    return updatedFinancing;
  }

  // Aggregate data operations
  async getIncomeData(propertyId: number): Promise<{
    rentalIncome: number;
    otherIncomeTotal: number;
    vacancyRate: number;
    vacancyLoss: number;
    effectiveGrossIncome: number;
  }> {
    const property = await this.getPropertyById(propertyId);
    if (!property) {
      throw new Error(`Property with id ${propertyId} not found`);
    }
    
    const units = await this.getUnitsByPropertyId(propertyId);
    const otherIncome = await this.getOtherIncomeByPropertyId(propertyId);
    
    // Calculate totals
    const rentalIncome = units.reduce((total, unit) => 
      total + (Number(unit.monthlyRent) * unit.numUnits * 12), 0);
    
    const otherIncomeTotal = otherIncome.reduce((total, income) => 
      total + (Number(income.monthlyAmount) * 12), 0);
    
    const vacancyRate = property.vacancyRate || 5;
    const vacancyLoss = rentalIncome * (Number(vacancyRate) / 100);
    const effectiveGrossIncome = rentalIncome - vacancyLoss + otherIncomeTotal;
    
    return {
      rentalIncome,
      otherIncomeTotal,
      vacancyRate: Number(vacancyRate),
      vacancyLoss,
      effectiveGrossIncome
    };
  }
  
  async getExpenseData(propertyId: number): Promise<{
    totalOperatingExpenses: number;
    totalCapitalExpenses: number;
  }> {
    const operatingExpenses = await this.getExpensesByPropertyId(propertyId, 'operating');
    const capitalExpenses = await this.getExpensesByPropertyId(propertyId, 'capital');
    
    // Calculate totals
    const totalOperatingExpenses = operatingExpenses.reduce((total, expense) => 
      total + (Number(expense.monthlyAmount) * 12), 0);
    
    const totalCapitalExpenses = capitalExpenses.reduce((total, expense) => 
      total + (Number(expense.monthlyAmount) * 12), 0);
    
    return {
      totalOperatingExpenses,
      totalCapitalExpenses
    };
  }
  
  async getPropertyResults(propertyId: number): Promise<{
    netOperatingIncome: number;
    capRate: number;
    annualCashFlow: number;
    debtServiceCoverageRatio: number;
    cashOnCashReturn: number;
  } | undefined> {
    try {
      const property = await this.getPropertyById(propertyId);
      if (!property) {
        return undefined;
      }
      
      // Skip if property analysis is not complete
      if (!property.incomeComplete || !property.expensesComplete) {
        return undefined;
      }
      
      const incomeData = await this.getIncomeData(propertyId);
      const expenseData = await this.getExpenseData(propertyId);
      const financingData = await this.getFinancingByPropertyId(propertyId);
      
      // Calculate results
      const netOperatingIncome = incomeData.effectiveGrossIncome - expenseData.totalOperatingExpenses;
      const capRate = (netOperatingIncome / Number(property.purchasePrice)) * 100;
      
      // Calculate debt service
      let annualCashFlow = netOperatingIncome;
      let debtServiceCoverageRatio = 0;
      let cashOnCashReturn = 0;
      
      if (financingData) {
        const annualDebtService = Number(financingData.monthlyPayment) * 12;
        annualCashFlow = netOperatingIncome - annualDebtService;
        debtServiceCoverageRatio = netOperatingIncome / annualDebtService;
        cashOnCashReturn = (annualCashFlow / Number(financingData.downPayment)) * 100;
      }
      
      return {
        netOperatingIncome,
        capRate,
        annualCashFlow,
        debtServiceCoverageRatio,
        cashOnCashReturn
      };
    } catch (error) {
      console.error(`Error calculating results for property ${propertyId}:`, error);
      return undefined;
    }
  }
}

// Switch from MemStorage to DatabaseStorage
export const storage = new DatabaseStorage();
