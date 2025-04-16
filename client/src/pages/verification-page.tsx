import React, { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, AlertCircle, CheckCircle2, ArrowLeft, MailCheck } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";

export default function VerificationPage() {
  const [location, navigate] = useLocation();
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [verificationCode, setVerificationCode] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);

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
          
          // If user is already verified, redirect to dashboard
          if (userData.isVerified) {
            navigate('/dashboard');
          }
        } else {
          // If not logged in, redirect to login
          navigate('/auth');
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        navigate('/auth');
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchUser();
  }, [navigate]);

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
      const response = await fetch('/api/verify', {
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
          description: "Your account has been verified",
          variant: "default"
        });
        
        // Update user data in cache
        const updatedUser = { ...user, isVerified: true };
        setUser(updatedUser);
        queryClient.setQueryData(['/api/user'], updatedUser);
        
        // Redirect to dashboard
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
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
  
  // Handle auto-verification (testing only)
  const handleAutoVerify = async () => {
    if (!user?.username) return;
    
    try {
      const response = await fetch('/api/auto-verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username: user.username }),
        credentials: 'include'
      });
      
      if (response.ok) {
        toast({
          title: "Auto-verification successful",
          description: "Your account has been automatically verified for testing",
          variant: "default"
        });
        
        // Update user data in cache
        const updatedUser = { ...user, isVerified: true };
        setUser(updatedUser);
        queryClient.setQueryData(['/api/user'], updatedUser);
        
        // Redirect to dashboard
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      } else {
        const error = await response.json();
        toast({
          title: "Auto-verification failed",
          description: error.message || "Please try again",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Auto-verification error:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred during auto-verification",
        variant: "destructive"
      });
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
        
        // Suggest auto-verification as fallback
        toast({
          title: "Try auto-verification",
          description: "Email sending failed. You can use auto-verification for testing purposes.",
          variant: "default",
          duration: 10000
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <Card className="w-full max-w-md shadow-lg border-none">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="h-16 w-16 bg-blue-50 rounded-full flex items-center justify-center">
              <MailCheck className="h-8 w-8 text-primary" />
            </div>
          </div>
          
          <CardTitle className="text-2xl font-bold">Verify Your Account</CardTitle>
          <CardDescription className="text-center">
            Please enter the 6-digit verification code sent to your email
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="text-center text-sm text-gray-500 mb-4">
            A verification code has been sent to:
            <div className="font-medium text-gray-900 mt-1">
              {user?.email}
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="relative">
              <Input
                type="text"
                placeholder="Enter 6-digit code"
                className="text-center text-lg py-6 tracking-widest"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                maxLength={6}
              />
              {verificationCode.length === 6 && (
                <CheckCircle2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-green-500" />
              )}
            </div>
            
            <div className="text-center">
              <Button
                variant="link"
                className="text-sm"
                disabled={resendDisabled}
                onClick={handleResendCode}
              >
                {resendDisabled ? `Resend code in ${countdown}s` : "Didn't receive a code? Resend"}
              </Button>
            </div>
          </div>
          
          <Button
            className="w-full"
            disabled={isSubmitting || verificationCode.length !== 6}
            onClick={handleVerifySubmit}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying...
              </>
            ) : (
              "Verify Account"
            )}
          </Button>
          
          <div className="text-center text-sm text-gray-500 mt-4">
            <div className="flex flex-col gap-2">
              <Button 
                variant="outline" 
                className="gap-1 w-full" 
                onClick={handleAutoVerify}
              >
                Auto-Verify (Testing Only)
              </Button>
              
              <Link href="/auth">
                <Button variant="ghost" className="gap-1">
                  <ArrowLeft className="h-4 w-4" /> Back to login
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}