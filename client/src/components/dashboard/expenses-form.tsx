import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { DataTable } from "@/components/ui/data-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { InfoIcon } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

// Form schemas
const expenseSchema = z.object({
  id: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  monthlyAmount: z.string().transform(v => parseFloat(v.replace(/[^\d.-]/g, ''))),
  notes: z.string().optional(),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

interface ExpensesFormProps {
  propertyId: string;
  onSuccess: () => void;
  onBack: () => void;
}

export function ExpensesForm({ propertyId, onSuccess, onBack }: ExpensesFormProps) {
  const { toast } = useToast();
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false);
  const [currentExpenseId, setCurrentExpenseId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("operating");

  // Load expense data
  const { data: expenseData, isLoading: isLoadingExpenses } = useQuery({
    queryKey: [`/api/properties/${propertyId}/expenses`],
    enabled: !!propertyId,
  });

  // Expense form setup
  const expenseForm = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      category: "",
      monthlyAmount: "",
      notes: "",
    }
  });

  // Save expense mutation
  const saveExpenseMutation = useMutation({
    mutationFn: async (data: ExpenseFormValues) => {
      const method = currentExpenseId ? "PUT" : "POST";
      const url = currentExpenseId 
        ? `/api/properties/${propertyId}/expenses/${currentExpenseId}`
        : `/api/properties/${propertyId}/expenses`;
      const response = await apiRequest(method, url, data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: currentExpenseId ? "Expense Updated" : "Expense Added",
        description: `Expense has been successfully ${currentExpenseId ? "updated" : "added"}.`,
      });
      queryClient.invalidateQueries({ queryKey: [`/api/properties/${propertyId}/expenses`] });
      expenseForm.reset();
      setIsExpenseDialogOpen(false);
      setCurrentExpenseId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleExpenseSubmit = (data: ExpenseFormValues) => {
    saveExpenseMutation.mutate(data);
  };

  const handleEditExpense = (expense: any) => {
    setCurrentExpenseId(expense.id);
    expenseForm.reset({
      category: expense.category,
      monthlyAmount: String(expense.monthlyAmount),
      notes: expense.notes || "",
    });
    setIsExpenseDialogOpen(true);
  };

  const addNewExpense = () => {
    setCurrentExpenseId(null);
    expenseForm.reset({
      category: "",
      monthlyAmount: "",
      notes: "",
    });
    setIsExpenseDialogOpen(true);
  };

  const operatingExpenses = expenseData?.operatingExpenses || [];
  const capitalExpenses = expenseData?.capitalExpenses || [];

  const expenseColumns = [
    { header: "Expense Category", accessorKey: "category" },
    { 
      header: "Monthly Amount", 
      accessorKey: "monthlyAmount",
      cell: (row: any) => <span className="font-mono">${row.monthlyAmount.toLocaleString()}</span>
    },
    { 
      header: "Annual Amount", 
      accessorKey: "annualAmount",
      cell: (row: any) => <span className="font-mono">${(row.monthlyAmount * 12).toLocaleString()}</span>
    },
    { 
      header: "Notes", 
      accessorKey: "notes",
      cell: (row: any) => row.notes ? row.notes : "-"
    },
  ];

  // Prepare totals row
  const operatingTotalRow = operatingExpenses.length > 0 ? {
    category: "Total Operating Expenses",
    monthlyAmount: operatingExpenses.reduce((acc: number, expense: any) => acc + expense.monthlyAmount, 0),
    annualAmount: operatingExpenses.reduce((acc: number, expense: any) => acc + (expense.monthlyAmount * 12), 0),
    notes: "",
  } : null;

  const capitalTotalRow = capitalExpenses.length > 0 ? {
    category: "Total Capital Expenses",
    monthlyAmount: capitalExpenses.reduce((acc: number, expense: any) => acc + expense.monthlyAmount, 0),
    annualAmount: capitalExpenses.reduce((acc: number, expense: any) => acc + (expense.monthlyAmount * 12), 0),
    notes: "",
  } : null;

  // Calculate expense summary
  const totalOperatingExpenses = operatingExpenses.reduce(
    (acc: number, expense: any) => acc + (expense.monthlyAmount * 12), 
    0
  );
  
  const totalCapitalExpenses = capitalExpenses.reduce(
    (acc: number, expense: any) => acc + (expense.monthlyAmount * 12), 
    0
  );

  const effectiveGrossIncome = expenseData?.effectiveGrossIncome || 0;
  const netOperatingIncome = effectiveGrossIncome - totalOperatingExpenses;
  const expenseRatio = effectiveGrossIncome > 0 ? (totalOperatingExpenses / effectiveGrossIncome) * 100 : 0;

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Property Expenses</CardTitle>
          <CardDescription>
            Enter all property expenses to calculate Net Operating Income (NOI)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="operating" onValueChange={setActiveTab} value={activeTab} className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="operating">Operating Expenses</TabsTrigger>
              <TabsTrigger value="capital">Capital Expenses</TabsTrigger>
            </TabsList>
            <TabsContent value="operating">
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-4 flex items-center">
                  Operating expenses directly impact your NOI and include property taxes, insurance, utilities, management, maintenance, etc.
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <InfoIcon className="h-4 w-4 ml-1 text-gray-400 cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-md">
                        <p>Operating expenses are necessary costs of running and maintaining the property. These expenses are deducted from your effective gross income to calculate Net Operating Income (NOI).</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </p>
                <DataTable
                  columns={expenseColumns}
                  data={operatingExpenses}
                  onRowClick={handleEditExpense}
                  onAddClick={addNewExpense}
                  addButtonText="Add Operating Expense"
                  totalRow={operatingTotalRow}
                />
              </div>
            </TabsContent>
            <TabsContent value="capital">
              <div className="mb-4">
                <p className="text-sm text-gray-500 mb-4 flex items-center">
                  Capital expenses are major repairs, renovations, or improvements that extend the useful life of the property.
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <InfoIcon className="h-4 w-4 ml-1 text-gray-400 cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent className="max-w-md">
                        <p>Capital expenses (CapEx) are for major replacements and improvements rather than day-to-day operations. These typically aren't included in NOI calculations but are important for cash flow projections.</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </p>
                <DataTable
                  columns={expenseColumns}
                  data={capitalExpenses}
                  onRowClick={handleEditExpense}
                  onAddClick={addNewExpense}
                  addButtonText="Add Capital Expense"
                  totalRow={capitalTotalRow}
                />
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Expense Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 p-4 rounded-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Effective Gross Income</div>
                <div className="text-xl font-mono font-medium text-darkText">
                  ${effectiveGrossIncome.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Total Operating Expenses</div>
                <div className="text-xl font-mono font-medium text-red-600">
                  ${totalOperatingExpenses.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Operating Expense Ratio</div>
                <div className="text-xl font-mono font-medium text-darkText">
                  {expenseRatio.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Net Operating Income (NOI)</div>
                <div className="text-xl font-mono font-medium text-primary">
                  ${netOperatingIncome.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6 flex justify-between">
          <Button variant="outline" onClick={onBack}>
            Back to Income
          </Button>
          <Button onClick={onSuccess}>
            Continue to Financing
          </Button>
        </CardFooter>
      </Card>

      {/* Expense Dialog */}
      <Dialog open={isExpenseDialogOpen} onOpenChange={setIsExpenseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentExpenseId ? "Edit" : "Add"} {activeTab === "operating" ? "Operating" : "Capital"} Expense</DialogTitle>
          </DialogHeader>
          <Form {...expenseForm}>
            <form onSubmit={expenseForm.handleSubmit(handleExpenseSubmit)} className="space-y-4">
              <FormField
                control={expenseForm.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expense Category</FormLabel>
                    <FormControl>
                      <Input placeholder={activeTab === "operating" ? "Property Taxes" : "Roof Replacement"} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={expenseForm.control}
                name="monthlyAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-gray-500 sm:text-sm">$</span>
                        </div>
                        <Input 
                          placeholder="1000" 
                          type="text" 
                          className="pl-7 font-mono" 
                          {...field} 
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={expenseForm.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes</FormLabel>
                    <FormControl>
                      <Input placeholder="Optional notes" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <input type="hidden" name="type" value={activeTab} />
              <div className="flex justify-end space-x-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsExpenseDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {saveExpenseMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
