import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const propertySchema = z.object({
  name: z.string().min(2, "Property name must be at least 2 characters"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  propertyType: z.string().min(1, "Please select a property type"),
  purchasePrice: z.string().transform((val) => parseFloat(val.replace(/[^\d.-]/g, ''))),
  closingCosts: z.string().transform((val) => parseFloat(val.replace(/[^\d.-]/g, ''))),
  renovationBudget: z.string().transform((val) => parseFloat(val.replace(/[^\d.-]/g, ''))),
  numUnits: z.string().transform((val) => parseInt(val, 10)),
  squareFootage: z.string().transform((val) => parseInt(val, 10)),
  yearBuilt: z.string().transform((val) => parseInt(val, 10)),
});

type PropertyFormValues = z.infer<typeof propertySchema>;

interface PropertyFormProps {
  onSuccess: (data: any) => void;
  initialValues?: PropertyFormValues;
  propertyId?: string;
}

export function PropertyForm({ onSuccess, initialValues, propertyId }: PropertyFormProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const defaultValues: PropertyFormValues = initialValues || {
    name: "",
    address: "",
    propertyType: "",
    purchasePrice: "",
    closingCosts: "",
    renovationBudget: "",
    numUnits: "",
    squareFootage: "",
    yearBuilt: "",
  };

  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(propertySchema),
    defaultValues,
  });

  const saveMutation = useMutation({
    mutationFn: async (data: PropertyFormValues) => {
      const method = propertyId ? "PUT" : "POST";
      const url = propertyId ? `/api/properties/${propertyId}` : "/api/properties";
      const response = await apiRequest(method, url, data);
      return await response.json();
    },
    onSuccess: (data) => {
      toast({
        title: propertyId ? "Property Updated" : "Property Created",
        description: `Your property was successfully ${propertyId ? "updated" : "created"}.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/properties"] });
      if (onSuccess) onSuccess(data);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsLoading(false);
    },
  });

  const onSubmit = (data: PropertyFormValues) => {
    setIsLoading(true);
    saveMutation.mutate(data);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Property Information</CardTitle>
        <CardDescription>Enter basic details about the property you're analyzing</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="sm:col-span-3">
                    <FormLabel>Property Name</FormLabel>
                    <FormControl>
                      <Input placeholder="25 & 45 Centre St" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="propertyType"
                render={({ field }) => (
                  <FormItem className="sm:col-span-3">
                    <FormLabel>Property Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select property type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="multi-family">Multi-family Residential</SelectItem>
                        <SelectItem value="single-family">Single-family Residential</SelectItem>
                        <SelectItem value="commercial-office">Commercial Office</SelectItem>
                        <SelectItem value="retail">Retail</SelectItem>
                        <SelectItem value="industrial">Industrial</SelectItem>
                        <SelectItem value="mixed-use">Mixed Use</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem className="sm:col-span-6">
                    <FormLabel>Property Address</FormLabel>
                    <FormControl>
                      <Input placeholder="25 & 45 Centre St, London, ON" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="purchasePrice"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Purchase Price</FormLabel>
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

              <FormField
                control={form.control}
                name="closingCosts"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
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

              <FormField
                control={form.control}
                name="renovationBudget"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Renovation Budget</FormLabel>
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

              <FormField
                control={form.control}
                name="numUnits"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Number of Units</FormLabel>
                    <FormControl>
                      <Input placeholder="144" type="number" className="font-mono" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="squareFootage"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Square Footage</FormLabel>
                    <FormControl>
                      <Input placeholder="90336" type="number" className="font-mono" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="yearBuilt"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Year Built</FormLabel>
                    <FormControl>
                      <Input placeholder="2019" type="number" className="font-mono" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => form.reset()}
                disabled={isLoading}
              >
                Reset
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Saving..." : propertyId ? "Update Property" : "Save & Continue"}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
