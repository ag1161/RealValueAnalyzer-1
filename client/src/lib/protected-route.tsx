import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";
import { useContext } from "react";
import { AuthContext } from "@/hooks/use-auth";

export function ProtectedRoute({
  path,
  component: Component,
}: {
  path: string;
  component: () => React.JSX.Element;
}) {
  // Try to use context directly to avoid throwing an error
  const context = useContext(AuthContext);
  
  if (!context) {
    console.log("No auth context found");
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen bg-background">
          <p className="text-red-500">Authentication error. Please refresh the page.</p>
        </div>
      </Route>
    );
  }
  
  const { user, isLoading } = context;
  console.log("Auth context found:", { user, isLoading });

  if (isLoading) {
    return (
      <Route path={path}>
        <div className="flex items-center justify-center min-h-screen bg-background">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Route>
    );
  }

  if (!user) {
    console.log("No user found, redirecting to /auth");
    return (
      <Route path={path}>
        <Redirect to="/auth" />
      </Route>
    );
  }

  console.log("User authenticated, rendering component");
  return <Route path={path} component={Component} />;
}
