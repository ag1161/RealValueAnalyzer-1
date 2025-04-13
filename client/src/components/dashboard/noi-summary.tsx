import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";

interface NOISummaryProps {
  propertyId: string;
  isLoading?: boolean;
}

export function NOISummary({ propertyId, isLoading = false }: NOISummaryProps) {
  // Load NOI data
  const { data: incomeData } = useQuery({
    queryKey: [`/api/properties/${propertyId}/income`],
    enabled: !!propertyId && !isLoading,
  });

  const { data: expenseData } = useQuery({
    queryKey: [`/api/properties/${propertyId}/expenses`],
    enabled: !!propertyId && !isLoading,
  });

  const { data: propertyData } = useQuery({
    queryKey: [`/api/properties/${propertyId}`],
    enabled: !!propertyId && !isLoading,
  });

  const effectiveGrossIncome = incomeData?.effectiveGrossIncome || 0;
  const operatingExpenses = expenseData?.totalOperatingExpenses || 0;
  const netOperatingIncome = effectiveGrossIncome - operatingExpenses;
  const capRate = propertyData?.purchasePrice ? (netOperatingIncome / propertyData.purchasePrice) * 100 : 0;

  // Prepare data for the waterfall chart
  const noiWaterfallData = [
    { name: "Gross Rental Income", value: incomeData?.rentalIncome || 0 },
    { name: "Other Income", value: incomeData?.otherIncomeTotal || 0 },
    { name: "Vacancy Loss", value: -1 * (incomeData?.vacancyLoss || 0) },
    { name: "Operating Expenses", value: -1 * operatingExpenses },
    { name: "Net Operating Income", value: netOperatingIncome },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Net Operating Income (NOI) Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-80">
            {isLoading ? (
              <div className="h-full flex items-center justify-center">
                <div className="animate-pulse bg-gray-200 rounded h-60 w-full"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={noiWaterfallData}
                  margin={{
                    top: 20,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${Math.abs(value).toLocaleString()}`, '']} />
                  <Legend />
                  <Bar 
                    dataKey="value" 
                    name="Amount" 
                    fill={(data) => {
                      if (data.name === "Net Operating Income") return "#2E5BFF";
                      if (data.value < 0) return "#FF647C";
                      return "#00C48C";
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          
          <div className="space-y-4">
            <div className="p-4 border rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Effective Gross Income</span>
                <span className="font-mono font-medium text-darkText">
                  ${effectiveGrossIncome.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-secondary h-2 rounded-full" style={{ width: "100%" }}></div>
              </div>
            </div>
            
            <div className="p-4 border rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Operating Expenses</span>
                <span className="font-mono font-medium text-red-600">
                  ${operatingExpenses.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-accent h-2 rounded-full" 
                  style={{ 
                    width: effectiveGrossIncome ? `${(operatingExpenses / effectiveGrossIncome) * 100}%` : "0%" 
                  }}
                ></div>
              </div>
            </div>
            
            <div className="p-4 border rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Net Operating Income</span>
                <span className="font-mono font-medium text-primary">
                  ${netOperatingIncome.toLocaleString()}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-primary h-2 rounded-full" 
                  style={{ 
                    width: effectiveGrossIncome ? `${(netOperatingIncome / effectiveGrossIncome) * 100}%` : "0%" 
                  }}
                ></div>
              </div>
            </div>
            
            <div className="p-4 border rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Cap Rate</span>
                <span className="font-mono font-medium text-darkText">
                  {capRate.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
