import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HomeIcon, UserIcon } from "lucide-react";

export default function SimpleDashboardPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <Link href="/">
            <Button variant="outline">
              <HomeIcon className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>
        
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Welcome to REIAnalysis Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg">
              This is a simplified dashboard for testing redirection. Your login was successful!
            </p>
          </CardContent>
        </Card>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Analyze Properties</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4">Create property analysis with detailed financial calculations</p>
              <Link href="/analysis">
                <Button className="w-full">Start Analysis</Button>
              </Link>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Generate Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4">Create professional investment reports for your properties</p>
              <Link href="/reports">
                <Button className="w-full">View Reports</Button>
              </Link>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Portfolio Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4">Get a high-level view of all your real estate investments</p>
              <Link href="/portfolio">
                <Button className="w-full">View Portfolio</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}