import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  HomeIcon,
  FileTextIcon,
  PlusCircleIcon,
  BarChart3Icon,
  BuildingIcon,
} from "lucide-react";

// Simple dashboard that doesn't rely on auth context
export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold font-poppins text-darkText">Dashboard</h1>
            <p className="text-gray-600">Welcome back!</p>
          </div>
          <div className="mt-4 sm:mt-0 flex gap-2">
            <Link href="/analysis">
              <Button>
                <PlusCircleIcon className="mr-2 h-4 w-4" />
                New Analysis
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="p-4">
            <CardTitle className="text-xl font-semibold mb-2">Properties Analyzed</CardTitle>
            <div className="text-3xl font-mono font-bold">8</div>
          </Card>
          <Card className="p-4">
            <CardTitle className="text-xl font-semibold mb-2">Avg. Cap Rate</CardTitle>
            <div className="text-3xl font-mono font-bold">6.2%</div>
          </Card>
          <Card className="p-4">
            <CardTitle className="text-xl font-semibold mb-2">Total Property Value</CardTitle>
            <div className="text-3xl font-mono font-bold">$4.2M</div>
          </Card>
          <Card className="p-4">
            <CardTitle className="text-xl font-semibold mb-2">Avg. Cash on Cash</CardTitle>
            <div className="text-3xl font-mono font-bold">8.7%</div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-xl font-semibold">Recent Properties</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center p-8">
                <BuildingIcon className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-sm font-medium text-gray-900">No properties yet</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Get started by creating a new property analysis.
                </p>
                <div className="mt-6">
                  <Link href="/analysis">
                    <Button>
                      <PlusCircleIcon className="mr-2 h-4 w-4" />
                      New Analysis
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-semibold">Quick Actions</CardTitle>
              <CardDescription>
                Shortcuts to common tasks
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Link href="/analysis">
                <Button className="w-full justify-start" variant="outline">
                  <PlusCircleIcon className="mr-2 h-4 w-4" />
                  New Property Analysis
                </Button>
              </Link>
              <Link href="/reports">
                <Button className="w-full justify-start" variant="outline">
                  <FileTextIcon className="mr-2 h-4 w-4" />
                  View Reports
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button className="w-full justify-start" variant="outline">
                  <BarChart3Icon className="mr-2 h-4 w-4" />
                  Portfolio Overview
                </Button>
              </Link>
              <Link href="/">
                <Button className="w-full justify-start" variant="outline">
                  <HomeIcon className="mr-2 h-4 w-4" />
                  Back to Home
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}