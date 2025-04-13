import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/ui/header";
import { Sidebar } from "@/components/dashboard/sidebar";
import { PropertyForm } from "@/components/dashboard/property-form";
import { IncomeForm } from "@/components/dashboard/income-form";
import { ExpensesForm } from "@/components/dashboard/expenses-form";
import { FinancingForm } from "@/components/dashboard/financing-form";
import { ResultsDisplay } from "@/components/dashboard/results-display";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AnalysisPage() {
  const params = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const propertyId = params.id;
  const [activeTab, setActiveTab] = useState("property");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // If propertyId is provided, fetch property details
  const { data: propertyData, isLoading: isLoadingProperty } = useQuery({
    queryKey: [`/api/properties/${propertyId}`],
    enabled: !!propertyId,
  });

  // Set the active tab based on property completion status
  useEffect(() => {
    if (propertyData) {
      if (!propertyData.incomeComplete) {
        setActiveTab("income");
      } else if (!propertyData.expensesComplete) {
        setActiveTab("expenses");
      } else if (!propertyData.financingComplete) {
        setActiveTab("financing");
      } else {
        setActiveTab("results");
      }
    }
  }, [propertyData]);

  const handlePropertySaved = (data: any) => {
    if (!propertyId) {
      navigate(`/analysis/${data.id}`);
      toast({
        title: "Property Created",
        description: "Your property has been created. Now let's add income details.",
      });
    }
    setActiveTab("income");
  };

  const handleIncomeComplete = () => {
    setActiveTab("expenses");
  };

  const handleExpensesComplete = () => {
    setActiveTab("financing");
  };

  const handleFinancingComplete = () => {
    setActiveTab("results");
  };

  const handleBack = (tab: string) => {
    setActiveTab(tab);
  };

  const handleCreateNew = () => {
    navigate("/analysis");
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  if (isLoadingProperty && propertyId) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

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
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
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
            <div className="pb-6 border-b border-gray-300 mb-6">
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
                <div>
                  <h1 className="text-2xl font-bold font-poppins text-darkText">
                    {propertyId ? `Analyzing: ${propertyData?.name || "Property"}` : "New Property Analysis"}
                  </h1>
                  <p className="mt-1 text-gray-600">
                    {propertyId 
                      ? "Update your property analysis details and view results" 
                      : "Create a new property analysis to calculate NOI and generate reports"}
                  </p>
                </div>
              </div>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="w-full grid grid-cols-2 md:grid-cols-4 mb-8">
                <TabsTrigger value="property" disabled={activeTab === "results"}>Property</TabsTrigger>
                <TabsTrigger value="income" disabled={!propertyId || activeTab === "results"}>Income</TabsTrigger>
                <TabsTrigger value="expenses" disabled={!propertyId || !propertyData?.incomeComplete || activeTab === "results"}>Expenses</TabsTrigger>
                <TabsTrigger value="financing" disabled={!propertyId || !propertyData?.expensesComplete || activeTab === "results"}>Financing</TabsTrigger>
                {propertyData?.financingComplete && (
                  <TabsTrigger value="results" className="col-span-2 md:col-span-4">Results</TabsTrigger>
                )}
              </TabsList>

              <TabsContent value="property" className="space-y-4">
                <PropertyForm 
                  onSuccess={handlePropertySaved} 
                  initialValues={propertyData}
                  propertyId={propertyId}
                />
              </TabsContent>

              <TabsContent value="income" className="space-y-4">
                {propertyId && (
                  <IncomeForm 
                    propertyId={propertyId} 
                    onSuccess={handleIncomeComplete} 
                  />
                )}
              </TabsContent>

              <TabsContent value="expenses" className="space-y-4">
                {propertyId && propertyData?.incomeComplete && (
                  <ExpensesForm 
                    propertyId={propertyId} 
                    onSuccess={handleExpensesComplete} 
                    onBack={() => handleBack("income")}
                  />
                )}
              </TabsContent>

              <TabsContent value="financing" className="space-y-4">
                {propertyId && propertyData?.expensesComplete && (
                  <FinancingForm 
                    propertyId={propertyId} 
                    onSuccess={handleFinancingComplete} 
                    onBack={() => handleBack("expenses")}
                  />
                )}
              </TabsContent>

              <TabsContent value="results" className="space-y-4">
                {propertyId && propertyData?.financingComplete && (
                  <ResultsDisplay 
                    propertyId={propertyId} 
                    onBack={() => handleBack("financing")}
                    onSaveNew={handleCreateNew}
                  />
                )}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
