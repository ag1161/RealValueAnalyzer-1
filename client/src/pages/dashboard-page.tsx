import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/ui/header";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CalculatorCard } from "@/components/ui/calculator-card";
import {
  HomeIcon,
  FileTextIcon,
  PlusCircleIcon,
  SearchIcon,
  MenuIcon,
  ChevronRightIcon,
  BarChart3Icon,
  BuildingIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";

export default function DashboardPage() {
  const [, navigate] = useLocation();
  // Get user from useAuth hook
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Fetch user's property list
  const { data: properties, isLoading } = useQuery({
    queryKey: ["/api/properties"],
    enabled: !!user,
  });

  // Fetch summary stats
  const { data: stats, isLoading: isLoadingStats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
    enabled: !!user,
  });

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }).format(date);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />

        {/* Mobile sidebar toggle */}
        <div className="lg:hidden fixed bottom-4 right-4 z-20">
          <Button
            className="rounded-full h-12 w-12 shadow-lg"
            onClick={toggleSidebar}
          >
            <MenuIcon />
          </Button>
        </div>

        {/* Mobile sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-10 bg-black/50 lg:hidden" onClick={toggleSidebar}>
            <div className="absolute left-0 top-0 bottom-0 w-64 bg-white" onClick={(e) => e.stopPropagation()}>
              <Sidebar />
            </div>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
              <div>
                <h1 className="text-2xl font-bold font-poppins text-darkText">Dashboard</h1>
                <p className="text-gray-600">Welcome back, {user?.username}!</p>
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
              <CalculatorCard
                title="Properties Analyzed"
                value={stats?.propertyCount || 0}
                isLoading={isLoadingStats}
              />
              <CalculatorCard
                title="Avg. Cap Rate"
                value={stats?.avgCapRate || 0}
                isLoading={isLoadingStats}
                tooltip="Average capitalization rate across all properties"
              />
              <CalculatorCard
                title="Total Property Value"
                value={stats?.totalValue || 0}
                isLoading={isLoadingStats}
              />
              <CalculatorCard
                title="Avg. Cash on Cash"
                value={stats?.avgCashOnCash || 0}
                isLoading={isLoadingStats}
                tooltip="Average cash-on-cash return across all properties"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
              <Card className="lg:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-xl font-semibold">Recent Properties</CardTitle>
                  <Link href="/analysis">
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Add new property</span>
                      <PlusCircleIcon className="h-4 w-4" />
                    </Button>
                  </Link>
                </CardHeader>
                <CardContent>
                  <div className="rounded-md border">
                    <div className="relative w-full">
                      <SearchIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search properties..."
                        className="pl-9 rounded-b-none focus-visible:ring-0"
                      />
                    </div>
                    <div className="max-h-[400px] overflow-auto">
                      {isLoading ? (
                        <div className="p-4">
                          <div className="space-y-3">
                            {[...Array(3)].map((_, i) => (
                              <div key={i} className="flex items-center space-x-4">
                                <div className="h-10 w-10 rounded-md bg-gray-200 animate-pulse"></div>
                                <div className="space-y-2 flex-1">
                                  <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                                  <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : properties?.length > 0 ? (
                        <div className="divide-y">
                          {properties.map((property: any) => (
                            <div
                              key={property.id}
                              className="flex items-center p-4 hover:bg-gray-50 cursor-pointer"
                              onClick={() => navigate(`/analysis/${property.id}`)}
                            >
                              <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center mr-4">
                                <BuildingIcon className="h-5 w-5 text-primary" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-darkText truncate">
                                  {property.name}
                                </p>
                                <p className="text-sm text-gray-500 truncate">
                                  {property.address}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="text-sm font-mono text-darkText">
                                  ${property.purchasePrice?.toLocaleString()}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Updated {formatDate(property.updatedAt)}
                                </p>
                              </div>
                              <ChevronRightIcon className="h-4 w-4 text-gray-400 ml-4" />
                            </div>
                          ))}
                        </div>
                      ) : (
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
                      )}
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

            <div className="mb-8">
              <Card>
                <CardHeader>
                  <CardTitle className="text-xl font-semibold">Recent Activity</CardTitle>
                  <CardDescription>
                    Your recent actions and updates
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-4">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="flex items-center space-x-4">
                          <div className="h-9 w-9 rounded-full bg-gray-200 animate-pulse"></div>
                          <div className="space-y-2 flex-1">
                            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                            <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-start">
                        <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center mr-3">
                          <PlusCircleIcon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-darkText">
                            New Property Analysis Created
                          </p>
                          <p className="text-sm text-gray-500">
                            You created a new property analysis for "25 & 45 Centre St"
                          </p>
                          <p className="text-xs text-gray-400 mt-1">2 hours ago</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="h-9 w-9 rounded-full bg-secondary/10 flex items-center justify-center mr-3">
                          <FileTextIcon className="h-5 w-5 text-secondary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-darkText">
                            Report Generated
                          </p>
                          <p className="text-sm text-gray-500">
                            You exported a detailed PDF report for "Main Street Apartments"
                          </p>
                          <p className="text-xs text-gray-400 mt-1">Yesterday</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <div className="h-9 w-9 rounded-full bg-accent/10 flex items-center justify-center mr-3">
                          <BarChart3Icon className="h-5 w-5 text-accent" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-darkText">
                            Financials Updated
                          </p>
                          <p className="text-sm text-gray-500">
                            You updated the financing details for "Riverside Complex"
                          </p>
                          <p className="text-xs text-gray-400 mt-1">3 days ago</p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
