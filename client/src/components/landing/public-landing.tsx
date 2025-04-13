import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function PublicLanding() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-r from-primary to-darkText text-white">
        <div className="container mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center">
            <div className="lg:w-1/2 lg:pr-10">
              <h1 className="text-4xl sm:text-5xl font-bold font-poppins mb-6">
                Make Better Real Estate Investment Decisions
              </h1>
              <p className="text-xl mb-8">
                Professional property analysis tools that help you calculate NOI, cap rates, cash flow, 
                and generate detailed investment reports.
              </p>
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <Link href="/auth">
                  <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-white">
                    Start Free Analysis
                  </Button>
                </Link>
                <Link href="#features">
                  <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
                    Learn More
                  </Button>
                </Link>
              </div>
            </div>
            <div className="lg:w-1/2 mt-10 lg:mt-0">
              <div className="bg-white/10 p-6 rounded-lg shadow-2xl">
                <div className="bg-white/10 rounded-lg p-8 transform -rotate-1">
                  <div className="space-y-4">
                    <div className="h-6 bg-white/20 rounded-full w-3/4"></div>
                    <div className="h-6 bg-white/20 rounded-full"></div>
                    <div className="h-6 bg-white/20 rounded-full w-5/6"></div>
                    <div className="grid grid-cols-2 gap-4 pt-4">
                      <div className="h-20 bg-white/20 rounded-lg"></div>
                      <div className="h-20 bg-white/20 rounded-lg"></div>
                      <div className="h-20 bg-white/20 rounded-lg"></div>
                      <div className="h-20 bg-white/20 rounded-lg"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-background">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold font-poppins text-darkText mb-4">
              Powerful Analysis Features
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Analyze properties, calculate returns, and generate professional reports to make data-driven investment decisions.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                    <rect width="16" height="20" x="4" y="2" rx="2" />
                    <line x1="8" x2="16" y1="6" y2="6" />
                    <line x1="16" x2="16" y1="14" y2="18" />
                    <path d="M8 14h.01" />
                    <path d="M12 14h.01" />
                    <path d="M8 18h.01" />
                    <path d="M12 18h.01" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-darkText">NOI & Cap Rate Calculator</h3>
                <p className="text-gray-600">
                  Calculate Net Operating Income and Capitalization Rate with precision to evaluate property performance.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="rounded-full bg-secondary/10 w-12 h-12 flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-secondary">
                    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" x2="8" y1="13" y2="13" />
                    <line x1="16" x2="8" y1="17" y2="17" />
                    <line x1="10" x2="8" y1="9" y2="9" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-darkText">Professional Reports</h3>
                <p className="text-gray-600">
                  Generate detailed PDF reports to share with partners, lenders, or investors.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                    <line x1="12" x2="12" y1="20" y2="10" />
                    <line x1="18" x2="18" y1="20" y2="4" />
                    <line x1="6" x2="6" y1="20" y2="16" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-darkText">Cash Flow Analysis</h3>
                <p className="text-gray-600">
                  Project future cash flows and returns with financing calculations and expense tracking.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="rounded-full bg-secondary/10 w-12 h-12 flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-secondary">
                    <circle cx="12" cy="12" r="10" />
                    <circle cx="12" cy="12" r="6" />
                    <circle cx="12" cy="12" r="2" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-darkText">Visual Analytics</h3>
                <p className="text-gray-600">
                  Interactive charts and visualizations to understand your investments clearly.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="rounded-full bg-primary/10 w-12 h-12 flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
                    <path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" />
                    <path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9" />
                    <path d="M12 3v6" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-darkText">Property Portfolio</h3>
                <p className="text-gray-600">
                  Manage and compare multiple properties in one centralized dashboard.
                </p>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="pt-6">
                <div className="rounded-full bg-secondary/10 w-12 h-12 flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-secondary">
                    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                    <line x1="8" y1="21" x2="16" y2="21" />
                    <line x1="12" y1="17" x2="12" y2="21" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-2 text-darkText">Cross-Platform Access</h3>
                <p className="text-gray-600">
                  Access your analyses on Web, Android, and iOS devices anytime, anywhere.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold font-poppins text-darkText mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              No hidden fees. No long-term commitments. Start analyzing for free and upgrade as you grow.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <Card className="border-none shadow-lg">
              <CardContent className="p-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-darkText mb-2">Free</h3>
                  <div className="text-4xl font-bold font-poppins mb-2">$0</div>
                  <p className="text-gray-500 mb-6">Forever free</p>
                  
                  <ul className="space-y-3 text-left mb-8">
                    <li className="flex items-center">
                      <svg className="h-5 w-5 text-secondary mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>3 property analyses</span>
                    </li>
                    <li className="flex items-center">
                      <svg className="h-5 w-5 text-secondary mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>Basic reports</span>
                    </li>
                    <li className="flex items-center">
                      <svg className="h-5 w-5 text-secondary mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>NOI & Cap Rate calculator</span>
                    </li>
                  </ul>
                  
                  <Link href="/auth">
                    <Button variant="outline" className="w-full">Get Started</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
            
            {/* Pro Plan */}
            <Card className="border-none shadow-xl bg-primary/5 relative">
              <div className="absolute top-0 inset-x-0 transform -translate-y-1/2">
                <div className="bg-secondary text-white text-xs py-1 px-3 rounded-full inline-block font-medium">
                  MOST POPULAR
                </div>
              </div>
              <CardContent className="p-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-darkText mb-2">Pro</h3>
                  <div className="text-4xl font-bold font-poppins mb-2">$29</div>
                  <p className="text-gray-500 mb-6">per month</p>
                  
                  <ul className="space-y-3 text-left mb-8">
                    <li className="flex items-center">
                      <svg className="h-5 w-5 text-secondary mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>Unlimited property analyses</span>
                    </li>
                    <li className="flex items-center">
                      <svg className="h-5 w-5 text-secondary mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>Detailed PDF reports</span>
                    </li>
                    <li className="flex items-center">
                      <svg className="h-5 w-5 text-secondary mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>Advanced analytics</span>
                    </li>
                    <li className="flex items-center">
                      <svg className="h-5 w-5 text-secondary mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>Mobile app access</span>
                    </li>
                  </ul>
                  
                  <Link href="/auth">
                    <Button className="w-full bg-primary hover:bg-primary/90">Sign Up Now</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
            
            {/* Business Plan */}
            <Card className="border-none shadow-lg">
              <CardContent className="p-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-darkText mb-2">Business</h3>
                  <div className="text-4xl font-bold font-poppins mb-2">$79</div>
                  <p className="text-gray-500 mb-6">per month</p>
                  
                  <ul className="space-y-3 text-left mb-8">
                    <li className="flex items-center">
                      <svg className="h-5 w-5 text-secondary mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>Everything in Pro</span>
                    </li>
                    <li className="flex items-center">
                      <svg className="h-5 w-5 text-secondary mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>Team collaboration</span>
                    </li>
                    <li className="flex items-center">
                      <svg className="h-5 w-5 text-secondary mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>White-label reports</span>
                    </li>
                    <li className="flex items-center">
                      <svg className="h-5 w-5 text-secondary mr-2" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                      <span>API access</span>
                    </li>
                  </ul>
                  
                  <Link href="/auth">
                    <Button variant="outline" className="w-full">Contact Sales</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold font-poppins mb-6">
            Ready to make better investment decisions?
          </h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Sign up today and start analyzing your real estate investments with professional tools.
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link href="/auth">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90">
                Get Started for Free
              </Button>
            </Link>
            <Link href="#features">
              <Button size="lg" variant="outline" className="text-white border-white hover:bg-white/10">
                Learn More
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}