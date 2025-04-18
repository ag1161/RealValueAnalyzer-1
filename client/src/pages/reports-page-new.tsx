import React, { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, FileText, Download, FileUp, Share2, Loader2 } from "lucide-react";
import DashboardLayout from "@/components/layouts/dashboard-layout";

export default function ReportsPageNew() {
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
        <div className="flex items-center mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-darkText">Investment Reports</h1>
            <p className="text-gray-600">View and download your property investment reports</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle>Generate New Report</CardTitle>
              <CardDescription>Create a new investment analysis report</CardDescription>
            </CardHeader>
            <CardContent className="mt-2">
              <p className="text-sm text-gray-600 mb-6">
                Generate professional PDF reports for your investment properties to share with partners, lenders, or keep for your records.
              </p>
              <div className="flex justify-center">
                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                  <FileText className="h-12 w-12 text-primary" />
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Link href="/analysis" className="w-full">
                <Button className="w-full">
                  <FileUp className="mr-2 h-4 w-4" />
                  Create New Analysis
                </Button>
              </Link>
            </CardFooter>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Sample Report</CardTitle>
              <CardDescription>Example property analysis report</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-md p-4 mb-4">
                <h3 className="font-medium mb-2">25 Centre St, London</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500">Purchase Price:</span> 
                    <span className="font-mono ml-1">$500,000</span>
                  </div>
                  <div>
                    <span className="text-gray-500">NOI:</span> 
                    <span className="font-mono ml-1">$40,000</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Cap Rate:</span> 
                    <span className="font-mono ml-1">8.0%</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Cash Flow:</span> 
                    <span className="font-mono ml-1">$12,000/yr</span>
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center">
                  <span className="text-xs text-gray-500">Created: April 10, 2025</span>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4 mr-1" /> PDF
                  </Button>
                </div>
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full" variant="outline">
                <Share2 className="mr-2 h-4 w-4" />
                Share Sample Report
              </Button>
            </CardFooter>
          </Card>
        </div>
        
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Your Recent Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900">No reports yet</h3>
              <p className="mt-1 text-gray-500 max-w-md mx-auto">
                Create property analyses and generate reports to see them here. Reports help you make better investment decisions.
              </p>
              <div className="mt-6">
                <Link href="/analysis">
                  <Button>
                    Start Analysis
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}