import { useState, useEffect, useContext } from "react";
import { useLocation } from "wouter";
import { useAuth, AuthContext } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { insertUserSchema, InsertUser } from "@shared/schema";
import { PublicHeader } from "@/components/ui/public-header";
import { PublicFooter } from "@/components/ui/public-footer";
import { useQueryClient } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

// Form validation schemas
const loginSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password is too long"),
  confirmPassword: z.string(),
  phoneNumber: z.string().optional(),
  terms: z.boolean().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;
type LoginData = { username: string; password: string };

export default function AuthPage() {
  // Component state
  const [activeTab, setActiveTab] = useState<string>("login");
  const [location, navigate] = useLocation();
  const { toast } = useToast();
  const [isLoginPending, setIsLoginPending] = useState(false);
  const [isRegisterPending, setIsRegisterPending] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const localQueryClient = useQueryClient();

  // Try to use the auth context with fallback
  let authData;
  try {
    authData = useAuth();
  } catch (e) {
    console.warn("Auth context not available, using fallbacks");
  }
  
  // Get values from auth context or use safe fallbacks
  const user = authData?.user || null;
  const isLoading = authData?.isLoading || false;
  
  // Create basic mutations with fallbacks
  const loginMutation = authData?.loginMutation || {
    mutateAsync: async (data: LoginData) => {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include"
      });
      
      if (!res.ok) {
        // Try to get the actual error text from the response
        let errorMessage = "Login failed";
        throw new Error(errorMessage);
      }
      
      return res.json();
    }
  };
  
  const registerMutation = authData?.registerMutation || {
    mutateAsync: async (data: InsertUser) => {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include"
      });
      
      if (!res.ok) {
        // Try to get the actual error text from the response
        let errorMessage = "Registration failed";
        throw new Error(errorMessage);
      }
      
      return res.json();
    }
  };

  // Redirect to appropriate page if already logged in
  useEffect(() => {
    if (user) {
      // Check if the user needs verification
      const needsVerification = user.phoneNumber && !user.isVerified;
      
      // If verification is needed, redirect to verification page
      if (needsVerification) {
        console.log("User needs phone verification, redirecting to verification page");
        navigate("/verify");
      } else {
        // Regular login flow - redirect to dashboard
        navigate("/dashboard");
      }
      
      // If navigate doesn't work, force a hard redirect after a short delay
      const redirectTimer = setTimeout(() => {
        if (window.location.pathname === "/auth") {
          console.log("Forcing hard redirect");
          const redirectUrl = needsVerification ? "/verify" : "/dashboard";
          window.location.replace(redirectUrl);
        }
      }, 300);
      
      return () => clearTimeout(redirectTimer);
    }
  }, [user, navigate]);

  // Login form setup
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
      rememberMe: false,
    },
  });

  // Register form setup
  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
      phoneNumber: "",
      terms: false,
    },
  });

  // Handle login form submission
  const onLoginSubmit = async (data: LoginFormValues) => {
    try {
      setIsLoginPending(true);
      console.log("Logging in user:", data.username);
      
      // Use direct fetch API for login
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: data.username,
          password: data.password
        }),
        credentials: "include"
      });
      
      if (!res.ok) {
        throw new Error("Login failed");
      }
      
      const userData = await res.json();
      console.log("Login successful!", userData);
      
      // Update query client cache
      localQueryClient.setQueryData(["/api/user"], userData);
      
      // Determine where to redirect based on verification status
      const needsVerification = userData.phoneNumber && !userData.isVerified;
      const redirectUrl = needsVerification ? '/verify' : '/dashboard';
      
      // Show success message
      toast({
        title: "Login Successful!",
        description: needsVerification 
          ? "Please verify your phone number to continue."
          : "You are now logged in. Redirecting to dashboard...",
      });
      
      // Use window.location with full URL path to ensure no path resolution issues
      const fullRedirectUrl = new URL(redirectUrl, window.location.origin).href;
      console.log(`Redirecting to ${redirectUrl}:`, fullRedirectUrl);
      
      // Try multiple approaches to make the redirect happen
      try {
        // First attempt with href (most reliable)
        window.location.href = fullRedirectUrl;
        
        // Add a fallback with timeout
        setTimeout(() => {
          if (window.location.pathname !== redirectUrl) {
            console.log(`Fallback redirect to ${redirectUrl}`);
            window.location.href = redirectUrl;
          }
        }, 200);
      } catch (err) {
        console.error("Redirect error:", err);
        navigate(redirectUrl);
      }
    } catch (error) {
      console.error("Login error:", error);
      
      // Show a clear error message to the user
      toast({
        title: "Login failed",
        description: error instanceof Error 
          ? error.message 
          : "Invalid username or password. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoginPending(false);
    }
  };

  // Handle registration form submission
  const onRegisterSubmit = async (data: RegisterFormValues) => {
    try {
      setIsRegisterPending(true);
      console.log("Registering user:", data.username);
      console.log("Terms accepted:", data.terms);
      
      // Check if terms are accepted
      if (data.terms !== true) {
        toast({
          title: "Terms Required",
          description: "You must agree to the terms and conditions",
          variant: "destructive",
        });
        setIsRegisterPending(false);
        return;
      }
      
      // Create payload with only the necessary fields
      const payload = {
        username: data.username,
        email: data.email,
        password: data.password,
        phoneNumber: data.phoneNumber || null
      };
      
      // Use direct fetch for registration
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include"
      });
      
      if (!res.ok) {
        throw new Error("Registration failed");
      }
      
      const userData = await res.json();
      console.log("Registration successful!", userData);
      
      // Show success message
      const hasPhoneNumber = !!userData.phoneNumber;
      toast({
        title: "Registration Successful!",
        description: hasPhoneNumber 
          ? "Your account has been created. Please verify your phone number."
          : "Your account has been created. Redirecting to dashboard...",
      });
      
      // Set user data in query client cache to force update
      localQueryClient.setQueryData(["/api/user"], userData);
      
      // Determine where to redirect based on verification status
      const needsVerification = userData.phoneNumber && !userData.isVerified;
      const redirectUrl = needsVerification ? '/verify' : '/dashboard';
      
      // Use window.location with full URL path to ensure no path resolution issues
      const fullRedirectUrl = new URL(redirectUrl, window.location.origin).href;
      console.log(`Redirecting to ${redirectUrl}:`, fullRedirectUrl);
      
      // Try multiple approaches to make the redirect happen
      try {
        // First attempt with href (most reliable)
        window.location.href = fullRedirectUrl;
        
        // Add a fallback with timeout
        setTimeout(() => {
          if (window.location.pathname !== redirectUrl) {
            console.log(`Fallback redirect to ${redirectUrl}`);
            window.location.href = redirectUrl;
          }
        }, 200);
      } catch (err) {
        console.error("Redirect error:", err);
        navigate(redirectUrl);
      }
    } catch (error) {
      console.error("Registration error:", error);
      
      // Show a clear error message to the user
      toast({
        title: "Registration failed",
        description: error instanceof Error 
          ? error.message 
          : "Could not create account. The username might be taken already.",
        variant: "destructive"
      });
    } finally {
      setIsRegisterPending(false);
    }
  };

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <PublicHeader />
      
      <main className="flex-grow flex flex-col md:flex-row">
        {/* Auth Form */}
        <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md">
            <div className="text-center mb-8 lg:hidden">
              <Link href="/" className="text-explicit-primary font-poppins font-bold text-3xl">
                REI<span className="text-explicit-secondary">Analysis</span>
              </Link>
            </div>

            <Tabs defaultValue="login" value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="login">Log In</TabsTrigger>
                <TabsTrigger value="register">Sign Up</TabsTrigger>
              </TabsList>

              {/* Login Form */}
              <TabsContent value="login">
                <Card>
                  <CardHeader>
                    <CardTitle>Welcome back</CardTitle>
                    <CardDescription>
                      Sign in to your account to continue
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={loginForm.handleSubmit(onLoginSubmit)}
                      className="space-y-4"
                    >
                      <div className="space-y-2">
                        <Label htmlFor="login-username">Username</Label>
                        <Input
                          id="login-username"
                          placeholder="Enter your username"
                          {...loginForm.register("username")}
                        />
                        {loginForm.formState.errors.username && (
                          <p className="text-sm text-red-500">
                            {loginForm.formState.errors.username.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="login-password">Password</Label>
                        <div className="relative">
                          <Input
                            id="login-password"
                            type={showLoginPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            {...loginForm.register("password")}
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            onClick={() => setShowLoginPassword(!showLoginPassword)}
                          >
                            {showLoginPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                        {loginForm.formState.errors.password && (
                          <p className="text-sm text-red-500">
                            {loginForm.formState.errors.password.message}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="remember-me"
                            {...loginForm.register("rememberMe")}
                          />
                          <Label htmlFor="remember-me" className="text-sm">
                            Remember me
                          </Label>
                        </div>
                        <Link href="/forgot-password" className="text-sm text-explicit-primary hover:underline">
                          Forgot password?
                        </Link>
                      </div>

                      <Button
                        type="submit"
                        className="w-full"
                        disabled={isLoginPending}
                      >
                        {isLoginPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Signing in...
                          </>
                        ) : (
                          "Sign in"
                        )}
                      </Button>

                      <div className="text-center text-sm mt-4">
                        <span className="text-gray-500">Don't have an account? </span>
                        <button
                          type="button"
                          className="text-explicit-primary hover:underline"
                          onClick={() => setActiveTab("register")}
                        >
                          Sign up
                        </button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Register Form */}
              <TabsContent value="register">
                <Card>
                  <CardHeader>
                    <CardTitle>Create an account</CardTitle>
                    <CardDescription>
                      Sign up to get started with REIAnalysis
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form
                      onSubmit={registerForm.handleSubmit(onRegisterSubmit)}
                      className="space-y-4"
                    >
                      <div className="space-y-2">
                        <Label htmlFor="register-username">Username</Label>
                        <Input
                          id="register-username"
                          placeholder="Choose a username"
                          {...registerForm.register("username")}
                        />
                        {registerForm.formState.errors.username && (
                          <p className="text-sm text-red-500">
                            {registerForm.formState.errors.username.message}
                          </p>
                        )}
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="register-email">Email Address</Label>
                        <Input
                          id="register-email"
                          type="email"
                          placeholder="Enter your email"
                          {...registerForm.register("email")}
                        />
                        {registerForm.formState.errors.email && (
                          <p className="text-sm text-red-500">
                            {registerForm.formState.errors.email.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-password">Password</Label>
                        <div className="relative">
                          <Input
                            id="register-password"
                            type={showRegisterPassword ? "text" : "password"}
                            placeholder="Create a password"
                            {...registerForm.register("password")}
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                          >
                            {showRegisterPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                        {registerForm.formState.errors.password && (
                          <p className="text-sm text-red-500">
                            {registerForm.formState.errors.password.message}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-confirm-password">
                          Confirm Password
                        </Label>
                        <div className="relative">
                          <Input
                            id="register-confirm-password"
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="Confirm your password"
                            {...registerForm.register("confirmPassword")}
                          />
                          <button
                            type="button"
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                        {registerForm.formState.errors.confirmPassword && (
                          <p className="text-sm text-red-500">
                            {registerForm.formState.errors.confirmPassword.message}
                          </p>
                        )}
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="register-phone">
                          Phone Number <span className="text-gray-400 text-xs">(Optional)</span>
                        </Label>
                        <Input
                          id="register-phone"
                          type="tel"
                          placeholder="Enter your phone number"
                          {...registerForm.register("phoneNumber")}
                        />
                        {registerForm.formState.errors.phoneNumber && (
                          <p className="text-sm text-red-500">
                            {registerForm.formState.errors.phoneNumber.message}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="terms"
                          checked={!!registerForm.watch("terms")}
                          onCheckedChange={(checked) => {
                            registerForm.setValue("terms", checked === true);
                            console.log("Terms checkbox changed to:", checked);
                          }}
                        />
                        <Label htmlFor="terms" className="text-sm">
                          I agree to the{" "}
                          <Link href="/" className="text-explicit-primary hover:underline">
                            Terms of Service
                          </Link>{" "}
                          and{" "}
                          <Link href="/" className="text-explicit-primary hover:underline">
                            Privacy Policy
                          </Link>
                        </Label>
                      </div>
                      {registerForm.formState.errors.terms && (
                        <p className="text-sm text-red-500">
                          {registerForm.formState.errors.terms.message}
                        </p>
                      )}

                      <Button
                        type="submit"
                        className="w-full"
                        disabled={isRegisterPending}
                        onClick={() => console.log("Create Account button clicked")}
                      >
                        {isRegisterPending ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating
                            account...
                          </>
                        ) : (
                          "Create Account"
                        )}
                      </Button>

                      <div className="text-center text-sm mt-4">
                        <span className="text-gray-500">Already have an account? </span>
                        <button
                          type="button"
                          className="text-explicit-primary hover:underline"
                          onClick={() => setActiveTab("login")}
                        >
                          Sign in
                        </button>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Hero Section */}
        <div className="hidden lg:flex flex-1 bg-gradient-to-r from-primary to-darkText relative">
          {/* Dark overlay for better text contrast */}
          <div className="absolute inset-0 bg-black/40"></div>
          <div className="relative z-10 flex flex-col justify-center px-12 text-white">
            <div className="max-w-xl">
              <h1 className="text-4xl font-bold font-poppins mb-6 drop-shadow-lg text-white">
                Make Better Real Estate Investment Decisions
              </h1>
              <p className="text-xl mb-8 text-white drop-shadow-md font-medium">
                Our powerful calculator helps you analyze properties, calculate returns, 
                and generate professional reports to make data-driven investment decisions.
              </p>
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-start space-x-3">
                  <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-calculator">
                      <rect width="16" height="20" x="4" y="2" rx="2" />
                      <line x1="8" x2="16" y1="6" y2="6" />
                      <line x1="16" x2="16" y1="14" y2="18" />
                      <path d="M8 14h.01" />
                      <path d="M12 14h.01" />
                      <path d="M8 18h.01" />
                      <path d="M12 18h.01" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1 text-white drop-shadow-md">Accurate NOI Calculator</h3>
                    <p className="text-white text-sm drop-shadow-md font-medium">
                      Calculate Net Operating Income with precision to make informed investment decisions.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-pie-chart">
                      <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                      <path d="M22 12A10 10 0 0 0 12 2v10z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1 text-white drop-shadow-md">Comprehensive Analysis</h3>
                    <p className="text-white text-sm drop-shadow-md font-medium">
                      Get detailed insights on cap rate, cash-on-cash return, and other key metrics.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-file-text">
                      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" x2="8" y1="13" y2="13" />
                      <line x1="16" x2="8" y1="17" y2="17" />
                      <line x1="10" x2="8" y1="9" y2="9" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1 text-white drop-shadow-md">Professional Reports</h3>
                    <p className="text-white text-sm drop-shadow-md font-medium">
                      Generate detailed PDF reports to share with partners, lenders, or your team.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-building">
                      <rect width="16" height="20" x="4" y="2" rx="2" ry="2" />
                      <path d="M9 22v-4h6v4" />
                      <path d="M8 6h.01" />
                      <path d="M16 6h.01" />
                      <path d="M8 10h.01" />
                      <path d="M16 10h.01" />
                      <path d="M8 14h.01" />
                      <path d="M16 14h.01" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-1 text-white drop-shadow-md">Portfolio Management</h3>
                    <p className="text-white text-sm drop-shadow-md font-medium">
                      Track all your properties and investments in one place with a robust dashboard.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <PublicFooter />
    </div>
  );
}