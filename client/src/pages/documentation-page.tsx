import React from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PublicHeader } from '@/components/ui/public-header';
import { PublicFooter } from '@/components/ui/public-footer';

export default function DocumentationPage() {

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <PublicHeader />
      <main className="flex-grow py-8">
        <div className="container mx-auto px-4">
          <PageHeader
            title="REIAnalysis Documentation"
            description="Everything you need to know about using our platform"
            showBackButton={true}
          />
          
          <div className="mt-6">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="features">Key Features</TabsTrigger>
                <TabsTrigger value="pricing">Pricing</TabsTrigger>
                <TabsTrigger value="resources">Resources</TabsTrigger>
                <TabsTrigger value="compare">Comparisons</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6">
                <Card>
                  <CardContent className="pt-6">
                    <ScrollArea className="h-[600px] pr-4">
                      <div className="space-y-6">
                    <div>
                      <h2 className="text-3xl font-bold text-primary mb-4">Executive Summary</h2>
                      <p className="text-gray-700 mb-4">
                        REIAnalysis is a comprehensive web-based platform designed specifically for real estate investors to conduct thorough property evaluations, generate professional investment reports, and make data-driven investment decisions. Our tool simplifies the complex process of real estate analysis, helping you identify profitable opportunities and avoid costly investment mistakes.
                      </p>
                      <p className="text-gray-700 mb-4">
                        The platform is accessible across all devices including Web, Android, iOS, and Amazon devices, providing you with flexibility to analyze properties wherever you are.
                      </p>
                    </div>

                    <div>
                      <h2 className="text-2xl font-bold text-primary mb-4">Benefits for Real Estate Investors</h2>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="border p-4 rounded-lg bg-white shadow-sm">
                          <h3 className="text-xl font-bold text-primary mb-2">Save Time</h3>
                          <ul className="list-disc pl-5 space-y-1 text-gray-700">
                            <li>Eliminate hours spent building complex spreadsheets and gathering market data</li>
                            <li>Automate calculations and report generation</li>
                            <li>Focus your time on finding deals rather than analyzing them</li>
                          </ul>
                        </div>
                        
                        <div className="border p-4 rounded-lg bg-white shadow-sm">
                          <h3 className="text-xl font-bold text-primary mb-2">Reduce Risk</h3>
                          <ul className="list-disc pl-5 space-y-1 text-gray-700">
                            <li>Make more informed investment decisions based on accurate data</li>
                            <li>Identify potential issues before they become costly problems</li>
                            <li>Validate assumptions with real market data</li>
                          </ul>
                        </div>
                        
                        <div className="border p-4 rounded-lg bg-white shadow-sm">
                          <h3 className="text-xl font-bold text-primary mb-2">Increase Returns</h3>
                          <ul className="list-disc pl-5 space-y-1 text-gray-700">
                            <li>Identify the most profitable investment opportunities</li>
                            <li>Optimize your existing portfolio performance</li>
                            <li>Discover undervalued properties with strong potential</li>
                          </ul>
                        </div>
                        
                        <div className="border p-4 rounded-lg bg-white shadow-sm">
                          <h3 className="text-xl font-bold text-primary mb-2">Professional Presentation</h3>
                          <ul className="list-disc pl-5 space-y-1 text-gray-700">
                            <li>Impress partners and lenders with professional-quality reports</li>
                            <li>Build credibility with data-backed investment proposals</li>
                            <li>Maintain consistent documentation across your portfolio</li>
                          </ul>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h2 className="text-2xl font-bold text-primary mb-4">Client Testimonials</h2>
                      
                      <div className="grid md:grid-cols-2 gap-6">
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 shadow-sm">
                          <p className="text-gray-700 italic mb-2">
                            "REIAnalysis has completely transformed how I evaluate potential investments. What used to take me days now takes minutes, and the reports have helped me secure financing much more quickly."
                          </p>
                          <p className="text-gray-900 font-semibold">— Sarah K., Real Estate Investor</p>
                        </div>
                        
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 shadow-sm">
                          <p className="text-gray-700 italic mb-2">
                            "The market intelligence tools have helped me identify emerging neighborhoods before they became hot markets. This platform has literally paid for itself many times over."
                          </p>
                          <p className="text-gray-900 font-semibold">— Michael T., Property Developer</p>
                        </div>
                        
                        <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 shadow-sm">
                          <p className="text-gray-700 italic mb-2">
                            "As someone new to real estate investing, REIAnalysis gave me the confidence to make my first purchase. The analysis tools helped me understand exactly what I was getting into."
                          </p>
                          <p className="text-gray-900 font-semibold">— David L., New Investor</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

              <TabsContent value="features" className="mt-6">
                <Card>
                  <CardContent className="pt-6">
                    <ScrollArea className="h-[600px] pr-4">
                      <div className="space-y-6">
                    <h2 className="text-3xl font-bold text-primary mb-4">Key Features</h2>
                    
                    <div>
                      <h3 className="text-2xl font-bold text-teal-600 mb-3">1. Comprehensive Investment Analysis</h3>
                      <div className="pl-4 border-l-4 border-teal-200 mb-4">
                        <h4 className="text-lg font-semibold mb-2">Property Evaluation</h4>
                        <p className="text-gray-700 mb-2">Analyze potential and existing investments with detailed metrics including:</p>
                        <ul className="list-disc pl-5 space-y-1 text-gray-700">
                          <li>Net Operating Income (NOI)</li>
                          <li>Cap Rate calculations</li>
                          <li>Cash-on-Cash Return</li>
                          <li>Cash Flow Analysis</li>
                          <li>Debt Service Coverage Ratio (DSCR)</li>
                          <li>Return on Investment (ROI)</li>
                        </ul>
                      </div>
                      
                      <div className="pl-4 border-l-4 border-teal-200">
                        <h4 className="text-lg font-semibold mb-2">Multi-Property Scenario Analysis</h4>
                        <p className="text-gray-700">Compare different investment opportunities side-by-side to identify the most profitable options.</p>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-bold text-teal-600 mb-3">2. Market Intelligence</h3>
                      <div className="pl-4 border-l-4 border-teal-200 mb-4">
                        <h4 className="text-lg font-semibold mb-2">Real-Time Market Data</h4>
                        <p className="text-gray-700">Access current property data, rental estimates, and neighborhood trends for informed decision-making through our integration with the Realty Mole Property API.</p>
                      </div>
                      
                      <div className="pl-4 border-l-4 border-teal-200 mb-4">
                        <h4 className="text-lg font-semibold mb-2">Comparable Property Analysis</h4>
                        <p className="text-gray-700">View comparable properties in your target area to better understand market positioning and pricing.</p>
                      </div>
                      
                      <div className="pl-4 border-l-4 border-teal-200">
                        <h4 className="text-lg font-semibold mb-2">Market Trend Reports</h4>
                        <p className="text-gray-700">Track historical data and projections for emerging market opportunities.</p>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-bold text-teal-600 mb-3">3. Professional Report Generation</h3>
                      <div className="pl-4 border-l-4 border-teal-200 mb-4">
                        <h4 className="text-lg font-semibold mb-2">Investor-Ready Documentation</h4>
                        <p className="text-gray-700">Generate professional investment memorandums and property analysis reports that can be shared with partners, lenders, or other stakeholders.</p>
                      </div>
                      
                      <div className="pl-4 border-l-4 border-teal-200">
                        <h4 className="text-lg font-semibold mb-2">Customizable Reports</h4>
                        <p className="text-gray-700 mb-2">Tailor reports to highlight the metrics and information that matter most to your investment strategy, including:</p>
                        <ul className="list-disc pl-5 space-y-1 text-gray-700">
                          <li>Custom cover pages with your branding</li>
                          <li>Selectable report sections and metrics</li>
                          <li>Adjustable financial projections (1-30 year timelines)</li>
                          <li>Exportable in multiple formats (PDF, Excel, CSV)</li>
                          <li>Ability to add custom notes and annotations</li>
                        </ul>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-2xl font-bold text-teal-600 mb-3">4. Property Management Tools</h3>
                      <div className="pl-4 border-l-4 border-teal-200 mb-4">
                        <h4 className="text-lg font-semibold mb-2">Portfolio Performance Tracking</h4>
                        <p className="text-gray-700">Monitor the performance of your entire investment portfolio in one centralized dashboard.</p>
                      </div>
                      
                      <div className="pl-4 border-l-4 border-teal-200">
                        <h4 className="text-lg font-semibold mb-2">Income and Expense Tracking</h4>
                        <p className="text-gray-700">Keep detailed records of rental income, operating expenses, and capital expenditures.</p>
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

              <TabsContent value="pricing" className="mt-6">
                <Card>
                  <CardContent className="pt-6">
                    <h2 className="text-3xl font-bold text-primary mb-6">Subscription Plans</h2>
                
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="border rounded-lg overflow-hidden shadow-md">
                    <div className="bg-gray-50 p-4 border-b">
                      <h3 className="text-xl font-bold text-primary">Starter Plan</h3>
                      <div className="mt-2">
                        <span className="text-3xl font-bold">$19.99</span>
                        <span className="text-gray-600">/month</span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">or $191.90/year (20% savings)</div>
                    </div>
                    <div className="p-6">
                      <p className="text-gray-700 mb-4">Perfect for new investors or those with a small portfolio</p>
                      <ul className="space-y-2">
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Basic property analysis (up to 5 properties)</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Limited market data access</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Standard reporting</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Email support</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg overflow-hidden shadow-xl relative">
                    <div className="absolute top-0 right-0 bg-primary text-white px-3 py-1 text-sm font-semibold rounded-bl">Popular</div>
                    <div className="bg-gray-50 p-4 border-b">
                      <h3 className="text-xl font-bold text-primary">Professional Plan</h3>
                      <div className="mt-2">
                        <span className="text-3xl font-bold">$49.99</span>
                        <span className="text-gray-600">/month</span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">or $479.90/year (20% savings)</div>
                    </div>
                    <div className="p-6">
                      <p className="text-gray-700 mb-4">Ideal for active investors with growing portfolios</p>
                      <ul className="space-y-2">
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Advanced analysis tools</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Full market data access</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Custom reporting options</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Portfolio management features</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Up to 20 properties</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Priority email support</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="border rounded-lg overflow-hidden shadow-md">
                    <div className="bg-gray-50 p-4 border-b">
                      <h3 className="text-xl font-bold text-primary">Enterprise Plan</h3>
                      <div className="mt-2">
                        <span className="text-3xl font-bold">$99.99</span>
                        <span className="text-gray-600">/month</span>
                      </div>
                      <div className="text-sm text-gray-600 mt-1">or $959.90/year (20% savings)</div>
                    </div>
                    <div className="p-6">
                      <p className="text-gray-700 mb-4">Designed for investment firms and professional property managers</p>
                      <ul className="space-y-2">
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Unlimited property analysis</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Team collaboration features (up to 5 team members)</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Advanced market intelligence</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>White-labeled reports</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>API access</span>
                        </li>
                        <li className="flex items-start">
                          <svg className="h-5 w-5 text-green-500 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>Dedicated account manager</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

              <TabsContent value="resources" className="mt-6">
                <Card>
                  <CardContent className="pt-6">
                    <h2 className="text-3xl font-bold text-primary mb-6">Learning Resources and Support</h2>
                
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="bg-white p-6 rounded-lg border shadow-sm flex flex-col items-center text-center">
                    <div className="bg-primary/10 p-3 rounded-full mb-4">
                      <svg className="h-10 w-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Detailed Documentation</h3>
                    <p className="text-gray-600">Step-by-step guides for every feature to help you make the most of the platform.</p>
                  </div>
                  
                  <div className="bg-white p-6 rounded-lg border shadow-sm flex flex-col items-center text-center">
                    <div className="bg-primary/10 p-3 rounded-full mb-4">
                      <svg className="h-10 w-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Video Tutorials</h3>
                    <p className="text-gray-600">Watch quick how-to videos on using the platform's various features.</p>
                  </div>
                  
                  <div className="bg-white p-6 rounded-lg border shadow-sm flex flex-col items-center text-center">
                    <div className="bg-primary/10 p-3 rounded-full mb-4">
                      <svg className="h-10 w-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Knowledge Base</h3>
                    <p className="text-gray-600">Find answers to common questions and troubleshooting guides.</p>
                  </div>
                  
                  <div className="bg-white p-6 rounded-lg border shadow-sm flex flex-col items-center text-center">
                    <div className="bg-primary/10 p-3 rounded-full mb-4">
                      <svg className="h-10 w-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Webinars</h3>
                    <p className="text-gray-600">Join monthly live training sessions with our real estate analysis experts.</p>
                  </div>
                  
                  <div className="bg-white p-6 rounded-lg border shadow-sm flex flex-col items-center text-center">
                    <div className="bg-primary/10 p-3 rounded-full mb-4">
                      <svg className="h-10 w-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Email Support</h3>
                    <p className="text-gray-600">Get help when you need it from our dedicated support team.</p>
                  </div>
                  
                  <div className="bg-white p-6 rounded-lg border shadow-sm flex flex-col items-center text-center">
                    <div className="bg-primary/10 p-3 rounded-full mb-4">
                      <svg className="h-10 w-10 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Community Forum</h3>
                    <p className="text-gray-600">Connect with other investors to share insights and strategies.</p>
                  </div>
                </div>

                <div className="mt-12 border-t pt-10">
                  <h2 className="text-2xl font-bold text-primary mb-6">Our Advanced Technology</h2>
                  <p className="text-gray-700 mb-6">
                    REIAnalysis leverages cutting-edge technology to provide you with deeper insights, 
                    more accurate analysis, and a more intuitive user experience than traditional real estate analysis tools.
                  </p>

                  <div className="grid md:grid-cols-2 gap-8">
                    <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
                      <div className="bg-gradient-to-r from-blue-50 to-primary/5 p-4 border-b">
                        <h3 className="text-xl font-bold text-primary">AI-Powered Analysis</h3>
                      </div>
                      <div className="p-5">
                        <p className="text-gray-700 mb-4">
                          Our platform uses advanced artificial intelligence to analyze property data and market trends, providing predictive insights that help you make better investment decisions.
                        </p>
                        <ul className="space-y-2">
                          <li className="flex items-start">
                            <svg className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-gray-700">Predictive analytics for property values based on historical data and real-time market conditions</span>
                          </li>
                          <li className="flex items-start">
                            <svg className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-gray-700">Automatic identification of undervalued properties based on your criteria</span>
                          </li>
                          <li className="flex items-start">
                            <svg className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-gray-700">Natural language processing for simple, conversational property analysis</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
                      <div className="bg-gradient-to-r from-blue-50 to-primary/5 p-4 border-b">
                        <h3 className="text-xl font-bold text-primary">Real-Time Market Insights</h3>
                      </div>
                      <div className="p-5">
                        <p className="text-gray-700 mb-4">
                          Stay ahead of market trends with real-time data analysis and customizable alerts that notify you of opportunities matching your investment criteria.
                        </p>
                        <ul className="space-y-2">
                          <li className="flex items-start">
                            <svg className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-gray-700">Visual market heat maps to identify emerging investment hot spots</span>
                          </li>
                          <li className="flex items-start">
                            <svg className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-gray-700">Sentiment analysis from news and social media to identify market trends</span>
                          </li>
                          <li className="flex items-start">
                            <svg className="h-5 w-5 text-green-500 mr-2 flex-shrink-0 mt-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="text-gray-700">Customizable alerts for price changes or properties matching your criteria</span>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-gradient-to-r from-primary/5 to-blue-50 p-6 rounded-lg mt-8 border shadow-sm">
                    <h3 className="text-xl font-bold text-primary mb-3">Learn How Our Technology Makes a Difference</h3>
                    <p className="text-gray-700 mb-4">
                      Join our weekly webinar where we demonstrate how our advanced technology can help you make better investment decisions, spot opportunities others miss, and save time on analysis.
                    </p>
                    <button className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-md font-medium">
                      Register for Next Webinar
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

              <TabsContent value="compare" className="mt-6">
                <Card>
                  <CardContent className="pt-6">
                    <h2 className="text-3xl font-bold text-primary mb-6">How We Compare to Other Solutions</h2>
                
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border">
                        <thead>
                          <tr className="bg-gray-50 border-b">
                              <th className="px-6 py-3 font-semibold">Feature</th>
                              <th className="px-6 py-3 font-semibold text-primary">REIAnalysis</th>
                              <th className="px-6 py-3 font-semibold">RealData</th>
                              <th className="px-6 py-3 font-semibold">PropAnalyzer</th>
                              <th className="px-6 py-3 font-semibold">DealCheck</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b">
                              <td className="px-6 py-4 font-medium">Property Analysis</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                          </tr>
                          <tr className="border-b">
                              <td className="px-6 py-4 font-medium">Cloud-Based</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-orange-500">Limited</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                          </tr>
                          <tr className="border-b">
                              <td className="px-6 py-4 font-medium">Mobile Access</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-red-600">✗</td>
                              <td className="px-6 py-4 text-orange-500">Limited</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                          </tr>
                          <tr className="border-b">
                              <td className="px-6 py-4 font-medium">Live Market Data</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-red-600">✗</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-orange-500">Limited</td>
                          </tr>
                          <tr className="border-b">
                              <td className="px-6 py-4 font-medium">Custom Reports</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-orange-500">Limited</td>
                              <td className="px-6 py-4 text-orange-500">Limited</td>
                          </tr>
                          <tr className="border-b">
                              <td className="px-6 py-4 font-medium">Team Collaboration</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-red-600">✗</td>
                              <td className="px-6 py-4 text-red-600">✗</td>
                              <td className="px-6 py-4 text-orange-500">Limited</td>
                          </tr>
                          <tr className="border-b">
                              <td className="px-6 py-4 font-medium">API Access</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                              <td className="px-6 py-4 text-red-600">✗</td>
                              <td className="px-6 py-4 text-red-600">✗</td>
                              <td className="px-6 py-4 text-green-600">✓</td>
                          </tr>
                          <tr>
                              <td className="px-6 py-4 font-medium">Price</td>
                              <td className="px-6 py-4">From $19.99/mo</td>
                              <td className="px-6 py-4">From $159*</td>
                              <td className="px-6 py-4">From $29.95/mo</td>
                              <td className="px-6 py-4">From $15/mo</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">*One-time purchase</p>

                    <h2 className="text-2xl font-bold text-primary mt-12 mb-4">Our Competitive Advantage</h2>
                    <p className="text-gray-700 mb-6">
                      What sets REIAnalysis apart from competitors is our commitment to leveraging cutting-edge technology
                      and providing superior user experience tailored to real estate investors' needs.
                    </p>

                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="border rounded-lg p-5 bg-white shadow-sm">
                        <h3 className="text-xl font-bold text-primary mb-3">AI-Driven Insights</h3>
                        <p className="text-gray-700 mb-3">
                          While competitors offer basic calculations, REIAnalysis delivers advanced predictive analytics for property values, 
                          rental income, and market trends using AI that analyzes historical data and real-time conditions.
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-gray-700">
                          <li>Automated deal sourcing for undervalued properties</li>
                          <li>Natural language processing for plain-language property queries</li>
                          <li>Social media sentiment analysis to identify emerging trends</li>
                        </ul>
                      </div>

                      <div className="border rounded-lg p-5 bg-white shadow-sm">
                        <h3 className="text-xl font-bold text-primary mb-3">Proactive Notifications</h3>
                        <p className="text-gray-700 mb-3">
                          Unlike RealData and PropAnalyzer, REIAnalysis offers customizable real-time alerts for market shifts and investment opportunities, 
                          enabling investors to act quickly in fast-moving markets.
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-gray-700">
                          <li>Price drop alerts for target properties</li>
                          <li>Notifications when properties meet your investment criteria</li>
                          <li>Market condition alerts based on your portfolio</li>
                        </ul>
                      </div>

                      <div className="border rounded-lg p-5 bg-white shadow-sm">
                        <h3 className="text-xl font-bold text-primary mb-3">Real-Time Dashboard</h3>
                        <p className="text-gray-700 mb-3">
                          Our comprehensive dashboard provides real-time updates on portfolio performance, market trends, 
                          and investment opportunities all in one place.
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-gray-700">
                          <li>Visual heat maps for market hot spots</li>
                          <li>Centralized KPI tracking (cash flow, ROI, cap rate, DSCR)</li>
                          <li>Portfolio-wide performance metrics</li>
                        </ul>
                      </div>

                      <div className="border rounded-lg p-5 bg-white shadow-sm">
                        <h3 className="text-xl font-bold text-primary mb-3">Education & Community</h3>
                        <p className="text-gray-700 mb-3">
                          REIAnalysis goes beyond just analysis by supporting users' learning and networking needs with 
                          educational resources and community features.
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-gray-700">
                          <li>Tutorials and webinars on investment strategies</li>
                          <li>Knowledge base with regularly updated articles</li>
                          <li>Investor forum for strategy discussions and networking</li>
                        </ul>
                      </div>

                      <div className="border rounded-lg p-5 bg-white shadow-sm">
                        <h3 className="text-xl font-bold text-primary mb-3">Exclusive Data Partnerships</h3>
                        <p className="text-gray-700 mb-3">
                          Access to unique or proprietary data through partnerships with leading real estate data providers
                          gives our users insights not available on competing platforms.
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-gray-700">
                          <li>Detailed property listings and sales data</li>
                          <li>Localized market trend forecasts</li>
                          <li>Demographic and neighborhood analyses</li>
                        </ul>
                      </div>

                      <div className="border rounded-lg p-5 bg-white shadow-sm">
                        <h3 className="text-xl font-bold text-primary mb-3">Seamless Integration</h3>
                        <p className="text-gray-700 mb-3">
                          REIAnalysis integrates with popular CRMs, accounting software, and property management platforms
                          to streamline workflows for investors.
                        </p>
                        <ul className="list-disc pl-5 space-y-1 text-gray-700">
                          <li>CRM integration for lead management</li>
                          <li>Accounting software integration for financial tracking</li>
                          <li>Property management platform integration for expense tracking</li>
                        </ul>
                      </div>
                    </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}