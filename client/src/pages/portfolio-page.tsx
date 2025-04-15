import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/ui/header";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CalculatorCard } from "@/components/ui/calculator-card";
import {
  BarChart3Icon,
  BuildingIcon,
  MenuIcon,
  ChevronRightIcon,
  SearchIcon,
  ArrowUpDownIcon,
  PieChartIcon
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function PortfolioPage() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("properties");
  const [sortConfig, setSortConfig] = useState({
    key: "purchasePrice",
    direction: "desc" as "asc" | "desc"
  });

  // Fetch user's property list
  const { data: properties = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/properties"],
    enabled: !!user,
  });

  // Fetch portfolio stats
  const { data: portfolioStats = {
    totalValue: 0,
    propertyCount: 0,
    avgCapRate: 0,
    totalCashFlow: 0
  }, isLoading: isLoadingStats } = useQuery<{
    totalValue: number;
    propertyCount: number;
    avgCapRate: number;
    totalCashFlow: number;
  }>({
    queryKey: ["/api/portfolio/stats"],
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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'percent',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value / 100);
  };

  const requestSort = (key: string) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedProperties = properties ? [...properties].sort((a: any, b: any) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  }) : [];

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
                <h1 className="text-2xl font-bold font-poppins text-darkText">Portfolio</h1>
                <p className="text-gray-600">Manage and analyze your entire property portfolio</p>
              </div>
              <div className="mt-4 sm:mt-0 flex gap-2">
                <Link href="/analysis">
                  <Button>
                    <BuildingIcon className="mr-2 h-4 w-4" />
                    Add Property
                  </Button>
                </Link>
              </div>
            </div>

            {/* Portfolio Summary Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <CalculatorCard
                title="Total Portfolio Value"
                value={portfolioStats?.totalValue || 0}
                isLoading={isLoadingStats}
              />
              <CalculatorCard
                title="Properties"
                value={portfolioStats?.propertyCount || 0}
                isLoading={isLoadingStats}
              />
              <CalculatorCard
                title="Avg. Cap Rate"
                value={portfolioStats?.avgCapRate || 0}
                isLoading={isLoadingStats}
                tooltip="Average capitalization rate across all properties"
              />
              <CalculatorCard
                title="Annual Cash Flow"
                value={portfolioStats?.totalCashFlow || 0}
                isLoading={isLoadingStats}
              />
            </div>

            <Card className="mb-8">
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                  <div>
                    <CardTitle>Portfolio Analysis</CardTitle>
                    <CardDescription>
                      Analyze and manage your real estate investments
                    </CardDescription>
                  </div>
                  <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4 sm:mt-0">
                    <TabsList>
                      <TabsTrigger value="properties">Properties</TabsTrigger>
                      <TabsTrigger value="performance">Performance</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              </CardHeader>
              <CardContent>
                <TabsContent value="properties" className="space-y-4">
                  <div className="flex justify-between items-center mb-4">
                    <div className="relative w-full max-w-sm">
                      <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search properties..."
                        className="pl-10"
                      />
                    </div>
                  </div>

                  {isLoading ? (
                    <div className="space-y-4">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="w-full h-16 bg-gray-100 animate-pulse rounded-md"></div>
                      ))}
                    </div>
                  ) : properties?.length > 0 ? (
                    <div className="border rounded-md overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead className="w-[250px]">Property</TableHead>
                            <TableHead className="cursor-pointer" onClick={() => requestSort('purchasePrice')}>
                              <div className="flex items-center">
                                Purchase Price
                                <ArrowUpDownIcon className="ml-2 h-4 w-4" />
                              </div>
                            </TableHead>
                            <TableHead className="cursor-pointer" onClick={() => requestSort('capRate')}>
                              <div className="flex items-center">
                                Cap Rate
                                <ArrowUpDownIcon className="ml-2 h-4 w-4" />
                              </div>
                            </TableHead>
                            <TableHead className="cursor-pointer" onClick={() => requestSort('cashOnCash')}>
                              <div className="flex items-center">
                                Cash on Cash
                                <ArrowUpDownIcon className="ml-2 h-4 w-4" />
                              </div>
                            </TableHead>
                            <TableHead className="cursor-pointer" onClick={() => requestSort('noi')}>
                              <div className="flex items-center">
                                NOI
                                <ArrowUpDownIcon className="ml-2 h-4 w-4" />
                              </div>
                            </TableHead>
                            <TableHead className="cursor-pointer" onClick={() => requestSort('updatedAt')}>
                              <div className="flex items-center">
                                Last Updated
                                <ArrowUpDownIcon className="ml-2 h-4 w-4" />
                              </div>
                            </TableHead>
                            <TableHead></TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {sortedProperties.map((property: any) => (
                            <TableRow 
                              key={property.id}
                              className="cursor-pointer hover:bg-gray-50"
                              onClick={() => navigate(`/analysis/${property.id}`)}
                            >
                              <TableCell className="font-medium">
                                <div className="flex items-center">
                                  <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center mr-3">
                                    <BuildingIcon className="h-5 w-5 text-primary" />
                                  </div>
                                  <div>
                                    <div className="font-medium">{property.name}</div>
                                    <div className="text-sm text-gray-500">{property.address}</div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell className="font-mono">
                                {formatCurrency(property.purchasePrice)}
                              </TableCell>
                              <TableCell className="font-mono">
                                {property.capRate ? formatPercent(property.capRate) : 'N/A'}
                              </TableCell>
                              <TableCell className="font-mono">
                                {property.cashOnCash ? formatPercent(property.cashOnCash) : 'N/A'}
                              </TableCell>
                              <TableCell className="font-mono">
                                {property.noi ? formatCurrency(property.noi) : 'N/A'}
                              </TableCell>
                              <TableCell>
                                {formatDate(property.updatedAt)}
                              </TableCell>
                              <TableCell>
                                <ChevronRightIcon className="h-5 w-5 text-gray-400" />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-10 border rounded-md">
                      <BuildingIcon className="mx-auto h-12 w-12 text-gray-300" />
                      <h3 className="mt-4 text-lg font-medium text-gray-900">No properties yet</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        Get started by adding a new property to your portfolio.
                      </p>
                      <div className="mt-6">
                        <Link href="/analysis">
                          <Button>
                            <BuildingIcon className="mr-2 h-4 w-4" />
                            Add Property
                          </Button>
                        </Link>
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="performance">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Cash Flow Distribution</CardTitle>
                      </CardHeader>
                      <CardContent className="flex items-center justify-center py-8">
                        <div className="h-48 w-48 rounded-full border-8 border-primary/20 flex items-center justify-center">
                          <PieChartIcon className="h-20 w-20 text-gray-300" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Cap Rate Comparison</CardTitle>
                      </CardHeader>
                      <CardContent className="flex items-center justify-center py-8">
                        <div className="h-48 w-full flex items-end justify-around space-x-2">
                          <BarChart3Icon className="h-32 w-32 text-gray-300" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="mt-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Portfolio Trends</CardTitle>
                      </CardHeader>
                      <CardContent className="py-6">
                        <div className="text-center text-sm text-gray-500">
                          Portfolio performance visualization and charts will appear here once you have analyzed multiple properties.
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}