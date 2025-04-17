import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import {
  Home,
  FileText,
  PlusCircle,
  BarChart3,
  Building,
  Briefcase,
  PieChart,
  DollarSign,
  Gauge,
  TrendingUp,
  Calendar,
  ChevronRight,
  Activity,
  ArrowRightCircle,
  Clock,
  Bookmark,
  Star,
  CreditCard,
  Settings,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  X,
  MessageSquareText,
  Search,
  Bell
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { queryClient } from "@/lib/queryClient";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import MarketTrendsChart from "@/components/dashboard/market-trends-chart";
import PortfolioPerformance from "@/components/dashboard/portfolio-performance";
import OpportunityMap from "@/components/dashboard/opportunity-map";

export default function DashboardPageEnhanced() {
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showVerification, setShowVerification] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);

  // Get the search parameters
  const searchParams = new URLSearchParams(window.location.search);
  const needsVerification = searchParams.get('verify') === 'true';

  // Fetch the user information
  useEffect(() => {
    async function fetchUser() {
      try {
        const response = await fetch('/api/user', {
          credentials: 'include'
        });
        
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
          
          // Check if user needs verification
          if (userData.phoneNumber && !userData.isVerified) {
            setShowVerification(true);
          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchUser();
  }, []);

  // Handle verification code submission
  const handleVerifySubmit = async () => {
    if (!verificationCode || verificationCode.length < 6) {
      toast({
        title: "Invalid code",
        description: "Please enter the 6-digit verification code",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const response = await fetch('/api/verify-phone', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ verificationCode }),
        credentials: 'include'
      });
      
      if (response.ok) {
        toast({
          title: "Verification successful",
          description: "Your phone number has been verified",
          variant: "default"
        });
        
        setShowVerification(false);
        
        // Update user data in cache
        const updatedUser = { ...user, isVerified: true };
        setUser(updatedUser);
        queryClient.setQueryData(['/api/user'], updatedUser);
      } else {
        const error = await response.json();
        toast({
          title: "Verification failed",
          description: error.message || "Please try again with the correct code",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Verification error",
        description: "An unexpected error occurred",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Handle resend verification code
  const handleResendCode = async () => {
    setResendDisabled(true);
    setCountdown(60);
    
    try {
      const response = await fetch('/api/resend-verification', {
        method: 'POST',
        credentials: 'include'
      });
      
      if (response.ok) {
        toast({
          title: "Verification code sent",
          description: "A new verification code has been sent to your email",
          variant: "default"
        });
      } else {
        const error = await response.json();
        toast({
          title: "Sending failed",
          description: error.message || "Failed to send verification code",
          variant: "destructive"
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive"
      });
    }
    
    // Start countdown timer
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setResendDisabled(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };
  
  // Mock data
  const portfolioProgress = 65;
  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });
  
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Verification Alert */}
        {showVerification && (
          <div className="mb-6">
            <Alert className="bg-amber-50 border-amber-200">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                  <div>
                    <AlertTitle className="text-amber-800 mb-1">Verification Required</AlertTitle>
                    <AlertDescription className="text-amber-700">
                      Please verify your phone number by entering the 6-digit code sent to your email.
                    </AlertDescription>
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-3 md:min-w-[300px]">
                  <div className="relative flex-1">
                    <Input
                      type="text"
                      placeholder="Enter 6-digit code"
                      className="pr-10 bg-white"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                      maxLength={6}
                    />
                    {verificationCode.length === 6 && (
                      <CheckCircle2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-green-500" />
                    )}
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      variant="default" 
                      className="flex-1 sm:flex-none bg-amber-600 hover:bg-amber-700"
                      onClick={handleVerifySubmit}
                      disabled={isSubmitting || verificationCode.length !== 6}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...
                        </>
                      ) : (
                        "Verify"
                      )}
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="flex-1 sm:flex-none border-amber-600 text-amber-700 hover:bg-amber-50"
                      onClick={handleResendCode}
                      disabled={resendDisabled}
                    >
                      {resendDisabled ? `Resend (${countdown}s)` : "Resend Code"}
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-amber-700 hover:bg-amber-100 hover:text-amber-800"
                      onClick={() => setShowVerification(false)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </Alert>
          </div>
        )}
        
        {/* Welcome section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Welcome to your dashboard</h1>
            <p className="text-gray-600 mt-1">{currentDate}</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Link href="/deal-finder">
              <Button variant="outline" className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                Find Deals
              </Button>
            </Link>
            
            <Link href="/analysis">
              <Button className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white">
                <PlusCircle className="h-4 w-4" />
                New Analysis
              </Button>
            </Link>
          </div>
        </div>
        
        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Properties</p>
                  <p className="text-3xl font-bold font-mono mt-2 text-gray-900">8</p>
                </div>
                <div className="h-12 w-12 bg-blue-50 rounded-full flex items-center justify-center">
                  <Building className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-4">
                <Badge variant="outline" className="text-blue-600 bg-blue-50 hover:bg-blue-50">
                  <TrendingUp className="h-3 w-3 mr-1" /> +2 this month
                </Badge>
              </div>
            </CardContent>
          </Card>
          
          <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Avg. Cap Rate</p>
                  <p className="text-3xl font-bold font-mono mt-2 text-gray-900">6.2%</p>
                </div>
                <div className="h-12 w-12 bg-green-50 rounded-full flex items-center justify-center">
                  <Gauge className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="mt-4">
                <Badge variant="outline" className="text-green-600 bg-green-50 hover:bg-green-50">
                  <TrendingUp className="h-3 w-3 mr-1" /> 0.3% increase
                </Badge>
              </div>
            </CardContent>
          </Card>
          
          <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Value</p>
                  <p className="text-3xl font-bold font-mono mt-2 text-gray-900">$4.2M</p>
                </div>
                <div className="h-12 w-12 bg-purple-50 rounded-full flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-4">
                <Badge variant="outline" className="text-purple-600 bg-purple-50 hover:bg-purple-50">
                  <TrendingUp className="h-3 w-3 mr-1" /> +$420K
                </Badge>
              </div>
            </CardContent>
          </Card>
          
          <Card className="overflow-hidden border-none shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">Cash on Cash</p>
                  <p className="text-3xl font-bold font-mono mt-2 text-gray-900">8.7%</p>
                </div>
                <div className="h-12 w-12 bg-amber-50 rounded-full flex items-center justify-center">
                  <PieChart className="h-6 w-6 text-amber-600" />
                </div>
              </div>
              <div className="mt-4">
                <Badge variant="outline" className="text-amber-600 bg-amber-50 hover:bg-amber-50">
                  <TrendingUp className="h-3 w-3 mr-1" /> Strong
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>
        
        {/* Portfolio Performance */}
        <PortfolioPerformance />
        
        {/* Market Trends and Opportunity Map */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MarketTrendsChart />
          <OpportunityMap />
        </div>
        
        {/* Recent Properties and Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Recent Properties */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader className="pb-2 pt-6">
                <div className="flex justify-between items-center">
                  <CardTitle className="text-lg font-semibold text-gray-900">Recent Properties</CardTitle>
                  <Link href="/portfolio">
                    <Button variant="ghost" className="h-8 text-sm text-primary">
                      View all
                      <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              
              <CardContent>
                {/* Empty state */}
                <div className="text-center p-12 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50">
                  <Building className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                  <h3 className="text-base font-medium text-gray-900">No properties yet</h3>
                  <p className="mt-1 text-sm text-gray-500 max-w-sm mx-auto">
                    Create your first property analysis to start building your real estate portfolio.
                  </p>
                  <div className="mt-6">
                    <Link href="/analysis">
                      <Button className="shadow-sm">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        New Analysis
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Right column - Quick actions and upcoming */}
          <div className="space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader className="pt-6 pb-3">
                <CardTitle className="text-lg font-semibold text-gray-900">Quick Actions</CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-3 pt-1">
                <Link href="/analysis">
                  <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                    <div className="h-9 w-9 bg-primary/10 rounded-lg flex items-center justify-center">
                      <PlusCircle className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">New Analysis</p>
                      <p className="text-sm text-gray-500">Analyze a new property</p>
                    </div>
                    <ArrowRightCircle className="h-5 w-5 text-gray-400" />
                  </div>
                </Link>
                
                <Link href="/reports">
                  <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                    <div className="h-9 w-9 bg-blue-50 rounded-lg flex items-center justify-center">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">Generate Report</p>
                      <p className="text-sm text-gray-500">Create a professional report</p>
                    </div>
                    <ArrowRightCircle className="h-5 w-5 text-gray-400" />
                  </div>
                </Link>
                
                <Link href="/nlp-assistant">
                  <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                    <div className="h-9 w-9 bg-green-50 rounded-lg flex items-center justify-center">
                      <MessageSquareText className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">AI Assistant</p>
                      <p className="text-sm text-gray-500">Get investment advice</p>
                    </div>
                    <ArrowRightCircle className="h-5 w-5 text-gray-400" />
                  </div>
                </Link>
                
                <Link href="/alerts">
                  <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                    <div className="h-9 w-9 bg-amber-50 rounded-lg flex items-center justify-center">
                      <Bell className="h-5 w-5 text-amber-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">Set Alerts</p>
                      <p className="text-sm text-gray-500">Stay updated on opportunities</p>
                    </div>
                    <ArrowRightCircle className="h-5 w-5 text-gray-400" />
                  </div>
                </Link>
              </CardContent>
            </Card>
            
            <Card className="border-none shadow-sm overflow-hidden">
              <CardHeader className="pt-6 pb-3">
                <CardTitle className="text-lg font-semibold text-gray-900">Learning Resources</CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-4 pt-1">
                <div className="flex items-center gap-3 group">
                  <div className="flex-shrink-0 w-16 h-12 bg-gray-100 rounded-md overflow-hidden flex items-center justify-center text-gray-500 group-hover:text-gray-700">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <a href="#" className="text-sm font-medium text-gray-900 hover:text-primary">
                      Cap Rate vs. Cash-on-Cash Return
                    </a>
                    <p className="text-xs text-gray-500 mt-0.5">Investment metrics explained</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 group">
                  <div className="flex-shrink-0 w-16 h-12 bg-gray-100 rounded-md overflow-hidden flex items-center justify-center text-gray-500 group-hover:text-gray-700">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <a href="#" className="text-sm font-medium text-gray-900 hover:text-primary">
                      Advanced ROI Calculator Tutorial
                    </a>
                    <p className="text-xs text-gray-500 mt-0.5">Master investment analysis</p>
                  </div>
                </div>
              </CardContent>
              
              <CardFooter className="pt-0">
                <Link href="#">
                  <Button variant="link" className="text-sm h-8 px-0">
                    View all resources
                    <ChevronRight className="ml-1 h-4 w-4" />
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}