import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTitle } from "@/hooks/use-title";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Loader2, FileText } from "lucide-react";

export default function TestReportsPage() {
  useTitle("Test Reports Page | REIAnalysis");
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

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
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchUser();
  }, []);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[80vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Test Reports Page</h1>
          <p className="text-muted-foreground mt-1">
            Testing the sidebar visibility
          </p>
        </div>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-center py-5">
              <div className="w-[100px] h-[100px] rounded-full bg-primary/10 flex items-center justify-center">
                <FileText className="h-12 w-12 text-primary" />
              </div>
            </div>
            <p className="text-center mt-4">
              This is a test page to check if the sidebar is displaying correctly.
            </p>
            <div className="mt-6 flex justify-center">
              <Link href="/reports">
                <Button>Go to Reports Page</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}