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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { DataTable } from "@/components/ui/data-table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// Form schemas
const unitTypeSchema = z.object({
  id: z.string().optional(),
  unitType: z.string().min(1, "Unit type is required"),
  numUnits: z.string().transform(v => parseInt(v, 10)),
  size: z.string().transform(v => parseInt(v, 10)),
  monthlyRent: z.string().transform(v => parseFloat(v.replace(/[^\d.-]/g, ''))),
});

const otherIncomeSchema = z.object({
  id: z.string().optional(),
  source: z.string().min(1, "Income source is required"),
  monthlyAmount: z.string().transform(v => parseFloat(v.replace(/[^\d.-]/g, ''))),
});

const vacancySchema = z.object({
  vacancyRate: z.string().transform(v => parseFloat(v.replace(/[^\d.-]/g, ''))),
});

type UnitTypeFormValues = z.infer<typeof unitTypeSchema>;
type OtherIncomeFormValues = z.infer<typeof otherIncomeSchema>;
type VacancyFormValues = z.infer<typeof vacancySchema>;

interface IncomeFormProps {
  propertyId: string;
  onSuccess: () => void;
}

export function IncomeForm({ propertyId, onSuccess }: IncomeFormProps) {
  const { toast } = useToast();
  const [isUnitDialogOpen, setIsUnitDialogOpen] = useState(false);
  const [isIncomeDialogOpen, setIsIncomeDialogOpen] = useState(false);
  const [currentUnitId, setCurrentUnitId] = useState<string | null>(null);
  const [currentIncomeId, setCurrentIncomeId] = useState<string | null>(null);

  // Load income data
  const { data: incomeData, isLoading: isLoadingIncome } = useQuery({
    queryKey: [`/api/properties/${propertyId}/income`],
    enabled: !!propertyId,
  });

  // Unit Type form setup
  const unitTypeForm = useForm<UnitTypeFormValues>({
    resolver: zodResolver(unitTypeSchema),
    defaultValues: {
      unitType: "",
      numUnits: "",
      size: "",
      monthlyRent: "",
    }
  });

  const otherIncomeForm = useForm<OtherIncomeFormValues>({
    resolver: zodResolver(otherIncomeSchema),
    defaultValues: {
      source: "",
      monthlyAmount: "",
    }
  });

  const vacancyForm = useForm<VacancyFormValues>({
    resolver: zodResolver(vacancySchema),
    defaultValues: {
      vacancyRate: incomeData?.vacancyRate || "5",
    }
  });

  // Save unit mutation
  const saveUnitMutation = useMutation({
    mutationFn: async (data: UnitTypeFormValues) => {
      const method = currentUnitId ? "PUT" : "POST";
      const url = currentUnitId 
        ? `/api/properties/${propertyId}/units/${currentUnitId}`
        : `/api/properties/${propertyId}/units`;
      const response = await apiRequest(method, url, data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: currentUnitId ? "Unit Updated" : "Unit Added",
        description: `Unit has been successfully ${currentUnitId ? "updated" : "added"}.`,
      });
      queryClient.invalidateQueries({ queryKey: [`/api/properties/${propertyId}/income`] });
      unitTypeForm.reset();
      setIsUnitDialogOpen(false);
      setCurrentUnitId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Save other income mutation
  const saveIncomeMutation = useMutation({
    mutationFn: async (data: OtherIncomeFormValues) => {
      const method = currentIncomeId ? "PUT" : "POST";
      const url = currentIncomeId 
        ? `/api/properties/${propertyId}/income-sources/${currentIncomeId}`
        : `/api/properties/${propertyId}/income-sources`;
      const response = await apiRequest(method, url, data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: currentIncomeId ? "Income Source Updated" : "Income Source Added",
        description: `Income source has been successfully ${currentIncomeId ? "updated" : "added"}.`,
      });
      queryClient.invalidateQueries({ queryKey: [`/api/properties/${propertyId}/income`] });
      otherIncomeForm.reset();
      setIsIncomeDialogOpen(false);
      setCurrentIncomeId(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  // Save vacancy rate
  const saveVacancyMutation = useMutation({
    mutationFn: async (data: VacancyFormValues) => {
      const response = await apiRequest("PATCH", `/api/properties/${propertyId}/vacancy`, data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Vacancy Rate Updated",
        description: "Vacancy rate has been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/properties/${propertyId}/income`] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleUnitSubmit = (data: UnitTypeFormValues) => {
    saveUnitMutation.mutate(data);
  };

  const handleIncomeSubmit = (data: OtherIncomeFormValues) => {
    saveIncomeMutation.mutate(data);
  };

  const handleVacancySubmit = (data: VacancyFormValues) => {
    saveVacancyMutation.mutate(data);
  };

  const handleEditUnit = (unit: any) => {
    setCurrentUnitId(unit.id);
    unitTypeForm.reset({
      unitType: unit.unitType,
      numUnits: String(unit.numUnits),
      size: String(unit.size),
      monthlyRent: String(unit.monthlyRent),
    });
    setIsUnitDialogOpen(true);
  };

  const handleEditIncome = (income: any) => {
    setCurrentIncomeId(income.id);
    otherIncomeForm.reset({
      source: income.source,
      monthlyAmount: String(income.monthlyAmount),
    });
    setIsIncomeDialogOpen(true);
  };

  const addNewUnit = () => {
    setCurrentUnitId(null);
    unitTypeForm.reset({
      unitType: "",
      numUnits: "",
      size: "",
      monthlyRent: "",
    });
    setIsUnitDialogOpen(true);
  };

  const addNewIncome = () => {
    setCurrentIncomeId(null);
    otherIncomeForm.reset({
      source: "",
      monthlyAmount: "",
    });
    setIsIncomeDialogOpen(true);
  };

  const unitColumns = [
    { header: "Unit Type", accessorKey: "unitType" },
    { 
      header: "# of Units", 
      accessorKey: "numUnits",
      cell: (row: any) => <span className="font-mono">{row.numUnits}</span>
    },
    { 
      header: "Size (SF)", 
      accessorKey: "size",
      cell: (row: any) => <span className="font-mono">{row.size}</span>
    },
    { 
      header: "Monthly Rent", 
      accessorKey: "monthlyRent",
      cell: (row: any) => <span className="font-mono">${row.monthlyRent.toLocaleString()}</span>
    },
    { 
      header: "Annual Rent", 
      accessorKey: "annualRent",
      cell: (row: any) => <span className="font-mono">${(row.monthlyRent * row.numUnits * 12).toLocaleString()}</span>
    },
  ];

  const incomeColumns = [
    { header: "Income Source", accessorKey: "source" },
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
  ];

  // Prepare totals row
  const unitTotalRow = incomeData?.units?.length > 0 ? {
    unitType: "Total",
    numUnits: incomeData.units.reduce((acc: number, unit: any) => acc + unit.numUnits, 0),
    size: Math.round(incomeData.units.reduce((acc: number, unit: any) => acc + (unit.size * unit.numUnits), 0) / 
           incomeData.units.reduce((acc: number, unit: any) => acc + unit.numUnits, 0)) + " avg",
    monthlyRent: Math.round(incomeData.units.reduce((acc: number, unit: any) => acc + (unit.monthlyRent * unit.numUnits), 0) / 
                 incomeData.units.reduce((acc: number, unit: any) => acc + unit.numUnits, 0)) + " avg",
    annualRent: incomeData.units.reduce((acc: number, unit: any) => acc + (unit.monthlyRent * unit.numUnits * 12), 0),
  } : null;

  const otherIncomeTotalRow = incomeData?.otherIncome?.length > 0 ? {
    source: "Total Other Income",
    monthlyAmount: incomeData.otherIncome.reduce((acc: number, income: any) => acc + income.monthlyAmount, 0),
    annualAmount: incomeData.otherIncome.reduce((acc: number, income: any) => acc + (income.monthlyAmount * 12), 0),
  } : null;

  // Calculate income summary
  const grossPotentialRentalIncome = incomeData?.units?.reduce(
    (acc: number, unit: any) => acc + (unit.monthlyRent * unit.numUnits * 12), 
    0
  ) || 0;
  
  const vacancyRate = parseFloat(vacancyForm.watch("vacancyRate")) || 5;
  const vacancyLoss = grossPotentialRentalIncome * (vacancyRate / 100);
  
  const otherIncomeTotal = incomeData?.otherIncome?.reduce(
    (acc: number, income: any) => acc + (income.monthlyAmount * 12), 
    0
  ) || 0;
  
  const effectiveGrossIncome = grossPotentialRentalIncome - vacancyLoss + otherIncomeTotal;

  const handleContinue = () => {
    // Save all forms and continue
    if (vacancyForm.formState.isDirty) {
      saveVacancyMutation.mutate(vacancyForm.getValues(), {
        onSuccess: () => {
          onSuccess();
        }
      });
    } else {
      onSuccess();
    }
  };

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Rental Income</CardTitle>
          <CardDescription>Enter details about your rental income sources</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={unitColumns}
            data={incomeData?.units || []}
            onRowClick={handleEditUnit}
            onAddClick={addNewUnit}
            addButtonText="Add Unit Type"
            totalRow={unitTotalRow}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Other Income</CardTitle>
          <CardDescription>Enter additional income sources</CardDescription>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={incomeColumns}
            data={incomeData?.otherIncome || []}
            onRowClick={handleEditIncome}
            onAddClick={addNewIncome}
            addButtonText="Add Income Source"
            totalRow={otherIncomeTotalRow}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Vacancy Rate</CardTitle>
          <CardDescription>Set the expected vacancy rate for this property</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...vacancyForm}>
            <form onSubmit={vacancyForm.handleSubmit(handleVacancySubmit)} className="space-y-6">
              <FormField
                control={vacancyForm.control}
                name="vacancyRate"
                render={({ field }) => (
                  <FormItem className="max-w-md">
                    <FormLabel>Vacancy & Credit Loss Rate (%)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          {...field} 
                          type="text" 
                          className="pr-8 font-mono"
                        />
                        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                          <span className="text-gray-500 sm:text-sm">%</span>
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">Update Vacancy Rate</Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Income Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 p-4 rounded-md">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-500">Gross Potential Rental Income</div>
                <div className="text-xl font-mono font-medium text-darkText">
                  ${grossPotentialRentalIncome.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Vacancy & Credit Loss ({vacancyRate}%)</div>
                <div className="text-xl font-mono font-medium text-red-600">
                  -${vacancyLoss.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Other Income</div>
                <div className="text-xl font-mono font-medium text-darkText">
                  ${otherIncomeTotal.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-500">Effective Gross Income</div>
                <div className="text-xl font-mono font-medium text-darkText">
                  ${effectiveGrossIncome.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
        <CardFooter className="border-t pt-6 flex justify-end">
          <Button onClick={handleContinue}>
            Continue to Expenses
          </Button>
        </CardFooter>
      </Card>

      {/* Unit Type Dialog */}
      <Dialog open={isUnitDialogOpen} onOpenChange={setIsUnitDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentUnitId ? "Edit" : "Add"} Unit Type</DialogTitle>
          </DialogHeader>
          <Form {...unitTypeForm}>
            <form onSubmit={unitTypeForm.handleSubmit(handleUnitSubmit)} className="space-y-4">
              <FormField
                control={unitTypeForm.control}
                name="unitType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit Type</FormLabel>
                    <FormControl>
                      <Input placeholder="1 Bedroom (25 Centre)" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={unitTypeForm.control}
                name="numUnits"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Number of Units</FormLabel>
                    <FormControl>
                      <Input placeholder="46" type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={unitTypeForm.control}
                name="size"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Size (SF)</FormLabel>
                    <FormControl>
                      <Input placeholder="582" type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={unitTypeForm.control}
                name="monthlyRent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly Rent</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-gray-500 sm:text-sm">$</span>
                        </div>
                        <Input 
                          placeholder="758" 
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
              <div className="flex justify-end space-x-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsUnitDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {saveUnitMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Other Income Dialog */}
      <Dialog open={isIncomeDialogOpen} onOpenChange={setIsIncomeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{currentIncomeId ? "Edit" : "Add"} Income Source</DialogTitle>
          </DialogHeader>
          <Form {...otherIncomeForm}>
            <form onSubmit={otherIncomeForm.handleSubmit(handleIncomeSubmit)} className="space-y-4">
              <FormField
                control={otherIncomeForm.control}
                name="source"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Income Source</FormLabel>
                    <FormControl>
                      <Input placeholder="Laundry" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={otherIncomeForm.control}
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
                          placeholder="1200" 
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
              <div className="flex justify-end space-x-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsIncomeDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {saveIncomeMutation.isPending ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
