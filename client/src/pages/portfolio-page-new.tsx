import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Building2, PieChart, TrendingUp, DollarSign, Percent, PlusCircle } from "lucide-react";

// Simple portfolio page that doesn't rely on auth context
export default function PortfolioPageNew() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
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
            <h1 className="text-2xl font-bold font-poppins text-darkText">Portfolio Overview</h1>
            <p className="text-gray-600">Track and analyze all your real estate investments</p>
          </div>
          <div className="mt-4 sm:mt-0">
            <Link href="/analysis">
              <Button className="gap-2">
                <PlusCircle className="h-4 w-4" />
                Add Property
              </Button>
            </Link>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-4">
            <CardTitle className="text-sm text-gray-600">Total Portfolio Value</CardTitle>
            <div className="text-3xl font-mono font-semibold">$0</div>
            <div className="text-sm text-gray-500 mt-1">0 properties</div>
          </Card>
          
          <Card className="p-4">
            <CardTitle className="text-sm text-gray-600">Average Cap Rate</CardTitle>
            <div className="text-3xl font-mono font-semibold">0.0%</div>
            <div className="text-sm text-gray-500 mt-1">Target: 7.0%</div>
          </Card>
          
          <Card className="p-4">
            <CardTitle className="text-sm text-gray-600">Monthly Cash Flow</CardTitle>
            <div className="text-3xl font-mono font-semibold">$0</div>
            <div className="text-sm text-gray-500 mt-1">$0 annually</div>
          </Card>
        </div>
        
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Portfolio Allocation</CardTitle>
            <CardDescription>Breakdown of your investment properties by type</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 py-8">
              <div className="rounded-full bg-gray-100 p-8 flex items-center justify-center">
                <PieChart className="h-24 w-24 text-gray-400" />
              </div>
              <div className="space-y-4 text-center md:text-left">
                <h3 className="text-lg font-medium">No properties in portfolio</h3>
                <p className="text-gray-500 max-w-md">
                  Add properties to your portfolio to see allocation charts and performance metrics.
                </p>
                <Link href="/analysis">
                  <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Property
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
              <CardDescription>Key investment indicators across your portfolio</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-2 border-b">
                  <div className="flex items-center">
                    <TrendingUp className="h-5 w-5 text-primary mr-2" />
                    <span>Return on Investment</span>
                  </div>
                  <span className="font-mono">0.0%</span>
                </div>
                <div className="flex justify-between items-center p-2 border-b">
                  <div className="flex items-center">
                    <Percent className="h-5 w-5 text-primary mr-2" />
                    <span>Average Cash on Cash</span>
                  </div>
                  <span className="font-mono">0.0%</span>
                </div>
                <div className="flex justify-between items-center p-2 border-b">
                  <div className="flex items-center">
                    <DollarSign className="h-5 w-5 text-primary mr-2" />
                    <span>Average Price Per Unit</span>
                  </div>
                  <span className="font-mono">$0</span>
                </div>
                <div className="flex justify-between items-center p-2">
                  <div className="flex items-center">
                    <Building2 className="h-5 w-5 text-primary mr-2" />
                    <span>Total Units</span>
                  </div>
                  <span className="font-mono">0</span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Property Comparison</CardTitle>
              <CardDescription>Compare your properties against each other</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-10">
                <Building2 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No properties to compare</h3>
                <p className="mt-1 text-gray-500 max-w-md mx-auto">
                  Add at least two properties to see comparison charts and metrics.
                </p>
                <div className="mt-6">
                  <Link href="/analysis">
                    <Button>
                      <PlusCircle className="mr-2 h-4 w-4" />
                      Add Property
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}