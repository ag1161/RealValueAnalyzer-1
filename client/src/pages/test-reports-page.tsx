import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTitle } from "@/hooks/use-title";
import { useAuth } from "@/hooks/use-auth";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Loader2, FileTextIcon } from "lucide-react";

export default function TestReportsPage() {
  useTitle("Test Reports Page | REIAnalysis");
  const { user, isLoading: authLoading } = useAuth();

  if (authLoading) {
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
                <FileTextIcon className="h-12 w-12 text-primary" />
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