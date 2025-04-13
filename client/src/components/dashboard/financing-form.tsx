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
import { InfoIcon } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const financingSchema = z.object({
  financingType: z.string().min(1, "Please select a financing type"),
  loanAmount: z.string().transform(v => parseFloat(v.replace(/[^\d.-]/g, ''))),
  interestRate: z.string().transform(v => parseFloat(v.replace(/[^\d.-]/g, ''))),
  loanTerm: z.string().transform(v => parseInt(v, 10)),
  amortizationPeriod: z.string().transform(v => parseInt(v, 10)),
  downPayment: z.string().transform(v => parseFloat(v.replace(/[^\d.-]/g, ''))),
  loanToValue: z.string().transform(v => parseFloat(v.replace(/[^\d.-]/g, ''))),
  closingCosts: z.string().transform(v => parseFloat(v.replace(/[^\d.-]/g, ''))),
});

type FinancingFormValues = z.infer<typeof financingSchema>;

interface FinancingFormProps {
  propertyId: string;
  onSuccess: () => void;
  onBack: () => void;
}

export function FinancingForm({ propertyId, onSuccess, onBack }: FinancingFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  // Load property and financing data
  const { data: propertyData } = useQuery({
    queryKey: [`/api/properties/${propertyId}`],
    enabled: !!propertyId,
  });

  const { data: financingData } = useQuery({
    queryKey: [`/api/properties/${propertyId}/financing`],
    enabled: !!propertyId,
  });

  const defaultValues: FinancingFormValues = {
    financingType: financingData?.financingType || "conventional",
    loanAmount: financingData?.loanAmount || (propertyData?.purchasePrice ? propertyData.purchasePrice * 0.8 : ""),
    interestRate: financingData?.interestRate || "5.5",
    loanTerm: financingData?.loanTerm || 30,
    amortizationPeriod: financingData?.amortizationPeriod || 30,
    downPayment: financingData?.downPayment || (propertyData?.purchasePrice ? propertyData.purchasePrice * 0.2 : ""),
    loanToValue: financingData?.loanToValue || "80",
    closingCosts: financingData?.closingCosts || (propertyData?.closingCosts || ""),
  };

  const form = useForm<FinancingFormValues>({
    resolver: zodResolver(financingSchema),
    defaultValues,
  });

  // Watch form values for calculations
  const purchasePrice = propertyData?.purchasePrice || 0;
  const loanAmount = parseFloat(form.watch("loanAmount") as unknown as string) || 0;
  const interestRate = parseFloat(form.watch("interestRate") as unknown as string) / 100 || 0;
  const amortizationPeriod = parseInt(form.watch("amortizationPeriod") as unknown as string) || 30;
  const downPayment = parseFloat(form.watch("downPayment") as unknown as string) || 0;
  const loanToValue = parseFloat(form.watch("loanToValue") as unknown as string) || 0;

  // Calculate monthly payment using the standard mortgage formula
  const calculateMonthlyPayment = () => {
    if (loanAmount <= 0 || interestRate <= 0) return 0;
    const monthlyRate = interestRate / 12;
    const totalPayments = amortizationPeriod * 12;
    return (loanAmount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -totalPayments));
  };

  const monthlyPayment = calculateMonthlyPayment();
  const annualDebtService = monthlyPayment * 12;
  const noi = financingData?.netOperatingIncome || 0;
  const dscr = noi > 0 ? noi / annualDebtService : 0;
  const cashFlow = noi - annualDebtService;
  const cashOnCash = downPayment > 0 ? (cashFlow / downPayment) * 100 : 0;

  // Update loan amount when down payment changes and vice versa
  const updateLoanValues = (type: 'downPayment' | 'loanAmount' | 'loanToValue', value: number) => {
    if (type === 'downPayment') {
      const newLoanAmount = purchasePrice - value;
      const newLTV = (newLoanAmount / purchasePrice) * 100;
      form.setValue("loanAmount", newLoanAmount.toString());
      form.setValue("loanToValue", newLTV.toFixed(1));
    } else if (type === 'loanAmount') {
      const newDownPayment = purchasePrice - value;
      const newLTV = (value / purchasePrice) * 100;
      form.setValue("downPayment", newDownPayment.toString());
      form.setValue("loanToValue", newLTV.toFixed(1));
    } else if (type === 'loanToValue') {
      const newLoanAmount = purchasePrice * (value / 100);
      const newDownPayment = purchasePrice - newLoanAmount;
      form.setValue("loanAmount", newLoanAmount.toFixed(2));
      form.setValue("downPayment", newDownPayment.toFixed(2));
    }
  };

  // Handle form field changes that affect other fields
  const handleDownPaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value.replace(/[^\d.-]/g, ''));
    if (!isNaN(value)) {
      updateLoanValues('downPayment', value);
    }
  };

  const handleLoanAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value.replace(/[^\d.-]/g, ''));
    if (!isNaN(value)) {
      updateLoanValues('loanAmount', value);
    }
  };

  const handleLTVChange = (value: number[]) => {
    updateLoanValues('loanToValue', value[0]);
  };

  // Save financing mutation
  const saveFinancingMutation = useMutation({
    mutationFn: async (data: FinancingFormValues & { monthlyPayment: number }) => {
      const response = await apiRequest("POST", `/api/properties/${propertyId}/financing`, data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Financing Updated",
        description: "Your financing information has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/properties/${propertyId}/financing`] });
      onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
      setIsLoading(false);
    },
  });

  const onSubmit = (data: FinancingFormValues) => {
    setIsLoading(true);
    saveFinancingMutation.mutate({
      ...data,
      monthlyPayment,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Financing Information</CardTitle>
        <CardDescription>Enter the loan details for this property</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="financingType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Financing Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select financing type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="conventional">Conventional Loan</SelectItem>
                        <SelectItem value="fha">FHA Loan</SelectItem>
                        <SelectItem value="va">VA Loan</SelectItem>
                        <SelectItem value="cmhc">CMHC Insured Loan</SelectItem>
                        <SelectItem value="cash">All Cash</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="loanToValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center">
                      Loan to Value (LTV)
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <InfoIcon className="h-4 w-4 ml-1 text-gray-400 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Loan to Value ratio represents the loan amount as a percentage of the property value.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <FormControl>
                      <div className="pt-5 px-2">
                        <Slider
                          defaultValue={[parseFloat(field.value as unknown as string)]}
                          max={100}
                          step={1}
                          value={[parseFloat(field.value as unknown as string)]}
                          onValueChange={handleLTVChange}
                        />
                        <div className="flex justify-between text-sm text-gray-500 mt-2">
                          <span>0%</span>
                          <span className="font-medium text-primary">{field.value}%</span>
                          <span>100%</span>
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="loanAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-gray-500 sm:text-sm">$</span>
                        </div>
                        <Input
                          placeholder="0.00"
                          type="text"
                          className="pl-7 font-mono"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            handleLoanAmountChange(e);
                          }}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="downPayment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Down Payment</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-gray-500 sm:text-sm">$</span>
                        </div>
                        <Input
                          placeholder="0.00"
                          type="text"
                          className="pl-7 font-mono"
                          {...field}
                          onChange={(e) => {
                            field.onChange(e);
                            handleDownPaymentChange(e);
                          }}
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="interestRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Interest Rate (%)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          placeholder="5.5"
                          type="text"
                          className="pr-8 font-mono"
                          {...field}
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

              <FormField
                control={form.control}
                name="loanTerm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center">
                      Loan Term (Years)
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <InfoIcon className="h-4 w-4 ml-1 text-gray-400 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>The number of years until the loan matures and needs to be refinanced or paid off.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value.toString()}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select loan term" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="1">1 Year</SelectItem>
                        <SelectItem value="3">3 Years</SelectItem>
                        <SelectItem value="5">5 Years</SelectItem>
                        <SelectItem value="7">7 Years</SelectItem>
                        <SelectItem value="10">10 Years</SelectItem>
                        <SelectItem value="15">15 Years</SelectItem>
                        <SelectItem value="20">20 Years</SelectItem>
                        <SelectItem value="25">25 Years</SelectItem>
                        <SelectItem value="30">30 Years</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="amortizationPeriod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center">
                      Amortization Period (Years)
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <InfoIcon className="h-4 w-4 ml-1 text-gray-400 cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>The total length of time it would take to pay off the loan in full (may be longer than the loan term).</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value.toString()}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select amortization period" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="15">15 Years</SelectItem>
                        <SelectItem value="20">20 Years</SelectItem>
                        <SelectItem value="25">25 Years</SelectItem>
                        <SelectItem value="30">30 Years</SelectItem>
                        <SelectItem value="40">40 Years</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="closingCosts"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Closing Costs</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-gray-500 sm:text-sm">$</span>
                        </div>
                        <Input
                          placeholder="0.00"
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
            </div>

            {/* Financing Summary */}
            <div className="mt-8">
              <h3 className="text-lg font-medium text-darkText mb-4">Financing Summary</h3>
              <div className="bg-gray-50 p-4 rounded-md">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <div className="text-sm text-gray-500">Monthly Payment</div>
                    <div className="text-xl font-mono font-medium text-darkText">
                      ${monthlyPayment.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Annual Debt Service</div>
                    <div className="text-xl font-mono font-medium text-darkText">
                      ${annualDebtService.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Debt Service Coverage Ratio</div>
                    <div className="text-xl font-mono font-medium text-darkText">
                      {dscr.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-500">Cash on Cash Return</div>
                    <div className="text-xl font-mono font-medium text-primary">
                      {cashOnCash.toLocaleString(undefined, { maximumFractionDigits: 2 })}%
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-6">
              <Button type="button" variant="outline" onClick={onBack} disabled={isLoading}>
                Back to Expenses
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Saving..." : "Continue to Results"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
