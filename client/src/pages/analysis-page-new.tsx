import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, HomeIcon, Building, BarChart, FileText } from "lucide-react";

// Simple analysis page that doesn't rely on auth context
export default function AnalysisPageNew() {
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
            <h1 className="text-2xl font-bold font-poppins text-darkText">New Property Analysis</h1>
            <p className="text-gray-600">Add property details to begin your analysis</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card className="col-span-1 md:col-span-4">
            <CardHeader>
              <CardTitle>Start Your Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-lg mb-6">
                Welcome to the property analysis page. Here you can create detailed investment analyses for your real estate properties.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-primary/5 border border-primary/20">
                  <CardContent className="p-6">
                    <div className="flex items-center mb-4">
                      <div className="rounded-full bg-primary/10 p-2 mr-4">
                        <Building className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="font-semibold text-lg">Property Details</h3>
                    </div>
                    <p className="mb-4">Enter basic property information including address, purchase price, square footage, and more.</p>
                  </CardContent>
                </Card>
                
                <Card className="bg-secondary/5 border border-secondary/20">
                  <CardContent className="p-6">
                    <div className="flex items-center mb-4">
                      <div className="rounded-full bg-secondary/10 p-2 mr-4">
                        <BarChart className="h-6 w-6 text-secondary" />
                      </div>
                      <h3 className="font-semibold text-lg">Financial Analysis</h3>
                    </div>
                    <p className="mb-4">Calculate key metrics including NOI, cap rate, cash-on-cash return, and debt service coverage ratio.</p>
                  </CardContent>
                </Card>
                
                <Card className="bg-accent/5 border border-accent/20">
                  <CardContent className="p-6">
                    <div className="flex items-center mb-4">
                      <div className="rounded-full bg-accent/10 p-2 mr-4">
                        <FileText className="h-6 w-6 text-accent" />
                      </div>
                      <h3 className="font-semibold text-lg">Reports</h3>
                    </div>
                    <p className="mb-4">Generate professional PDF reports for your investment analysis to share with partners or lenders.</p>
                  </CardContent>
                </Card>
              </div>
              
              <div className="mt-8 flex justify-center">
                <Link href="/dashboard">
                  <Button size="lg" className="mr-4">
                    <HomeIcon className="mr-2 h-4 w-4" />
                    Back to Dashboard
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}