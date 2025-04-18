import OpenAI from "openai";

// Initialize OpenAI with API key
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const DEFAULT_MODEL = "gpt-4o";

// Type for investment property analysis request
export interface PropertyAnalysisRequest {
  address?: string;
  zipCode?: string;
  city?: string;
  state?: string;
  propertyType: string;
  purchasePrice: number;
  monthlyRent?: number;
  bedroomCount?: number;
  bathroomCount?: number;
  squareFootage?: number;
  yearBuilt?: number;
  marketData?: {
    medianPrice?: number;
    medianRent?: number;
    appreciationRate?: number;
    capRate?: number;
    marketTrend?: string;
    inventoryCount?: number;
  };
  userPreferences?: {
    investmentStrategy?: string; // cash flow, appreciation, balanced
    riskTolerance?: string; // low, medium, high
    holdingPeriod?: number; // in years
    renovationTolerance?: string; // none, light, moderate, extensive
    preferredPropertyTypes?: string[];
    preferredLocations?: string[];
    budgetRange?: { min: number; max: number };
    desiredCashFlow?: number;
    desiredCapRate?: number;
  };
}

// Type for investment property analysis response
export interface PropertyAnalysisResponse {
  recommendationScore: number; // 0-100
  riskScore: {
    overall: number; // 0-100 (higher is riskier)
    marketRisk: number;
    propertyRisk: number;
    financialRisk: number;
    liquidityRisk: number;
  };
  analyzedFactors: {
    cashFlowAnalysis: {
      monthlyCashFlow: number;
      capRate: number;
      cashOnCashReturn: number;
      notes: string;
    };
    appreciationPotential: {
      score: number; // 0-100
      projectedAnnualGrowth: number;
      notes: string;
    };
    marketAnalysis: {
      overview: string;
      demandIndicators: string;
      supplyIndicators: string;
      competitiveLandscape: string;
    };
    investmentFit: {
      score: number; // 0-100
      matchReasons: string[];
      concerns: string[];
    };
  };
  recommendationSummary: string;
  actionItems: string[];
}

/**
 * Analyze a real estate investment property using AI
 * @param property Property details and market data
 * @returns AI analysis of the property with recommendation and risk scores
 */
export async function analyzeInvestmentProperty(
  property: PropertyAnalysisRequest
): Promise<PropertyAnalysisResponse> {
  try {
    const prompt = buildPropertyAnalysisPrompt(property);

    // Call OpenAI API with a structured response format
    const response = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        {
          role: "system",
          content: `You are an expert real estate investment analyst specializing in providing detailed property analyses and recommendations. 
          Analyze the property based on the provided details and market data. 
          Consider cash flow potential, appreciation prospects, market conditions, and risk factors.
          Format your response as structured JSON with recommendation scores, risk assessments, and detailed analysis.`
        },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.4, // Lower temperature for more consistent, analytical responses
    });

    // Parse and return the structured analysis
    const analysisText = response.choices[0].message.content;
    if (!analysisText) {
      throw new Error("Empty response from OpenAI");
    }

    return JSON.parse(analysisText) as PropertyAnalysisResponse;
  } catch (error) {
    console.error("Error analyzing investment property with AI:", error);
    throw error;
  }
}

/**
 * Generate personalized investment recommendations based on user portfolio and preferences
 * @param userId User ID to generate recommendations for
 * @param userProperties List of user's current properties
 * @param marketData Market data for different zip codes
 * @param preferences User investment preferences
 * @returns List of personalized investment recommendations
 */
export async function generateInvestmentRecommendations(
  userId: number,
  userProperties: any[],
  marketData: any[],
  preferences: any
): Promise<any> {
  try {
    // Build a comprehensive prompt with user portfolio data and preferences
    const prompt = `Generate personalized real estate investment recommendations for a user with the following profile:

User ID: ${userId}
Current Portfolio: ${JSON.stringify(userProperties)}
Investment Preferences: ${JSON.stringify(preferences)}
Available Market Data: ${JSON.stringify(marketData)}

Based on this information, provide:
1. Top 3-5 recommended investment opportunities
2. Personalized risk assessment for each recommendation
3. Explanation of why each opportunity matches their investment preferences
4. Potential strategies for portfolio diversification
5. Long-term outlook for recommended investments

Provide the response as structured JSON with recommendations, risk scores, and detailed rationales.`;

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        {
          role: "system",
          content: `You are an expert real estate investment advisor specializing in portfolio analysis and personalized recommendations.
          Analyze the user's current portfolio, investment preferences, and available market data to provide tailored investment recommendations.
          Focus on opportunities that align with their risk tolerance, investment strategy, and financial goals.
          Format your response as structured JSON with recommendations, risk scores, and detailed explanations.`
        },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    // Parse and return the structured recommendations
    const recommendationsText = response.choices[0].message.content;
    if (!recommendationsText) {
      throw new Error("Empty response from OpenAI");
    }

    return JSON.parse(recommendationsText);
  } catch (error) {
    console.error("Error generating investment recommendations with AI:", error);
    throw error;
  }
}

/**
 * Calculate a personalized risk score for an investment property
 * @param property Property details
 * @param userPreferences User's risk tolerance and preferences
 * @param marketData Market data for the property's location
 * @returns Risk score and breakdown
 */
export async function calculateRiskScore(
  property: any,
  userPreferences: any,
  marketData: any
): Promise<any> {
  try {
    const prompt = `Calculate a personalized risk score for this real estate investment:

Property: ${JSON.stringify(property)}
User Preferences: ${JSON.stringify(userPreferences)}
Market Data: ${JSON.stringify(marketData)}

Consider:
1. Market risk factors (volatility, liquidity, future prospects)
2. Property-specific risks (age, condition, tenant profile, location)
3. Financial risks (leverage, cash flow stability, expense vulnerabilities)
4. Personal risk factors based on the user's portfolio and preferences

Provide a comprehensive risk assessment with an overall score (0-100, where higher is riskier) and breakdown of specific risk categories.`;

    // Call OpenAI API
    const response = await openai.chat.completions.create({
      model: DEFAULT_MODEL,
      messages: [
        {
          role: "system",
          content: `You are a real estate risk analyst specializing in personalized risk assessment.
          Analyze the property, market data, and user preferences to calculate detailed risk scores.
          Consider multiple risk dimensions including market, property, financial, and liquidity risks.
          Format your response as structured JSON with an overall risk score and category breakdowns.`
        },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });

    // Parse and return the structured risk assessment
    const riskText = response.choices[0].message.content;
    if (!riskText) {
      throw new Error("Empty response from OpenAI");
    }

    return JSON.parse(riskText);
  } catch (error) {
    console.error("Error calculating risk score with AI:", error);
    throw error;
  }
}

/**
 * Build a detailed prompt for property analysis
 */
function buildPropertyAnalysisPrompt(property: PropertyAnalysisRequest): string {
  return `Analyze this real estate investment opportunity:

PROPERTY DETAILS:
- Address: ${property.address || 'N/A'}
- Location: ${property.city || 'N/A'}, ${property.state || 'N/A'} ${property.zipCode || 'N/A'}
- Property Type: ${property.propertyType}
- Purchase Price: $${property.purchasePrice.toLocaleString()}
- Monthly Rent: ${property.monthlyRent ? `$${property.monthlyRent.toLocaleString()}` : 'N/A'}
- Bedrooms: ${property.bedroomCount || 'N/A'}
- Bathrooms: ${property.bathroomCount || 'N/A'}
- Square Footage: ${property.squareFootage ? `${property.squareFootage.toLocaleString()} sq ft` : 'N/A'}
- Year Built: ${property.yearBuilt || 'N/A'}

MARKET DATA:
- Median Property Value: ${property.marketData?.medianPrice ? `$${property.marketData.medianPrice.toLocaleString()}` : 'N/A'}
- Median Rent: ${property.marketData?.medianRent ? `$${property.marketData.medianRent.toLocaleString()}` : 'N/A'}
- Historical Appreciation Rate: ${property.marketData?.appreciationRate ? `${property.marketData.appreciationRate}%` : 'N/A'}
- Average Cap Rate: ${property.marketData?.capRate ? `${property.marketData.capRate}%` : 'N/A'}
- Market Trend: ${property.marketData?.marketTrend || 'N/A'}
- Inventory Count: ${property.marketData?.inventoryCount || 'N/A'}

USER PREFERENCES:
- Investment Strategy: ${property.userPreferences?.investmentStrategy || 'Balanced'}
- Risk Tolerance: ${property.userPreferences?.riskTolerance || 'Medium'}
- Holding Period: ${property.userPreferences?.holdingPeriod ? `${property.userPreferences.holdingPeriod} years` : 'Long-term'}
- Renovation Tolerance: ${property.userPreferences?.renovationTolerance || 'Light'}
- Preferred Property Types: ${property.userPreferences?.preferredPropertyTypes?.join(', ') || 'All types'}
- Budget Range: ${property.userPreferences?.budgetRange ? `$${property.userPreferences.budgetRange.min.toLocaleString()} - $${property.userPreferences.budgetRange.max.toLocaleString()}` : 'Flexible'}
- Desired Cash Flow: ${property.userPreferences?.desiredCashFlow ? `$${property.userPreferences.desiredCashFlow.toLocaleString()}/month` : 'Positive'}
- Desired Cap Rate: ${property.userPreferences?.desiredCapRate ? `${property.userPreferences.desiredCapRate}%` : '5%+'}

Provide a comprehensive analysis including:
1. Overall recommendation score (0-100)
2. Detailed risk assessment with category breakdowns
3. Cash flow projections and cap rate analysis
4. Appreciation potential assessment
5. Market analysis including supply/demand indicators
6. Investment fit considering user preferences
7. Summary of recommendation with key points
8. Specific action items or next steps

Format your response as a well-structured JSON object.`;
}