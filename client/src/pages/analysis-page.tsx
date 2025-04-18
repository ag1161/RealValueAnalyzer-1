import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { PropertyForm } from "@/components/dashboard/property-form";
import { IncomeForm } from "@/components/dashboard/income-form";
import { ExpensesForm } from "@/components/dashboard/expenses-form";
import { FinancingForm } from "@/components/dashboard/financing-form";
import { ResultsDisplay } from "@/components/dashboard/results-display";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AnalysisPage() {
  const params = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const propertyId = params.id;
  const [activeTab, setActiveTab] = useState("property");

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

  if (isLoadingProperty && propertyId) {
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
    </DashboardLayout>
  );
}
