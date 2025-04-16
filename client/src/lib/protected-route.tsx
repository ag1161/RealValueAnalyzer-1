import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/hooks/use-auth";

interface ProtectedRouteProps {
  path: string;
  component: () => React.JSX.Element;
  requireVerification?: boolean;
}

export function ProtectedRoute({
  path,
  component: Component,
  requireVerification = false,
}: ProtectedRouteProps) {
  const [isFetching, setIsFetching] = useState(true);
  const [userData, setUserData] = useState<any>(null);
  
  // Use context directly to avoid the error in useAuth
  const context = useContext(AuthContext);
  
  // Fallback mechanism to fetch user directly if context is not available
  useEffect(() => {
    // If context is available, use that data
    if (context) {
      return;
    }
    
    // If no context, fetch user directly
    async function fetchUser() {
      try {
        const response = await fetch('/api/user', {
          credentials: 'include'
        });
        
        if (response.ok) {
          const userData = await response.json();
          setUserData(userData);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setIsFetching(false);
      }
    }
    
    fetchUser();
  }, [context]);
  
  // Get user either from context or direct fetch
  const user = context?.user || userData;
  const isLoading = (context ? context.isLoading : isFetching);
  
  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen bg-background">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Route>
    );
  }

  // Step 1: Check if user is authenticated
  if (!user) {
    console.warn("User not authenticated, redirecting to auth page");
    return (
      <Route path={path}>
        <Redirect to="/auth" />
      </Route>
    );
  }

  // Step 2: Check if verification is required and user is not verified
  if (requireVerification && user.phoneNumber && !user.isVerified) {
    console.warn("User not verified, redirecting to verification page");
    return (
      <Route path={path}>
        <Redirect to="/verify" />
      </Route>
    );
  }

  // If user is authenticated and (verification not required or user is verified)
  return <Route path={path} component={Component} />;
}
