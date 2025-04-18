import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { PlusCircle, X } from "lucide-react";

// Unit type sub-schema for multi-family properties
const unitTypeSchema = z.object({
  unitType: z.string().min(1, "Unit type name is required"),
  numUnits: z.string().transform(v => parseInt(v, 10)),
  size: z.string().transform(v => parseInt(v, 10)),
  monthlyRent: z.string().transform(v => parseFloat(v.replace(/[^\d.-]/g, ''))),
});

// Commercial space schema
const commercialSpaceSchema = z.object({
  name: z.string().min(1, "Space name is required"),
  size: z.string().transform(v => parseInt(v, 10)),
  leaseType: z.string().default("triple-net"),
  monthlyRent: z.string().transform(v => parseFloat(v.replace(/[^\d.-]/g, ''))),
  camFees: z.string().optional().transform(v => v ? parseFloat(v.replace(/[^\d.-]/g, '')) : 0),
  leaseLength: z.string().optional().transform(v => v ? parseInt(v, 10) : 12),
});

// Mixed use space schema
const mixedUseComponentSchema = z.object({
  componentType: z.string().min(1, "Component type is required"),
  percentageOfProperty: z.string().transform(v => parseInt(v, 10)),
  squareFootage: z.string().transform(v => parseInt(v, 10)),
  numUnits: z.string().transform(v => parseInt(v, 10)),
});

// Main property schema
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
  unitTypes: z.array(unitTypeSchema).optional(),
  commercialSpaces: z.array(commercialSpaceSchema).optional(),
  mixedUseComponents: z.array(mixedUseComponentSchema).optional(),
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
  const [activeTab, setActiveTab] = useState("basic");
  const [showUnitTypes, setShowUnitTypes] = useState(false);
  const [showCommercialSpaces, setShowCommercialSpaces] = useState(false);
  const [showMixedUseComponents, setShowMixedUseComponents] = useState(false);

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
    unitTypes: [],
    commercialSpaces: [],
    mixedUseComponents: [],
  };

  const form = useForm<PropertyFormValues>({
    resolver: zodResolver(propertySchema),
    defaultValues,
  });

  // Setup field array for unit types
  const { fields: unitTypeFields, append: appendUnitType, remove: removeUnitType } = useFieldArray({
    control: form.control,
    name: "unitTypes",
  });

  // Setup field array for commercial spaces
  const { fields: commercialSpaceFields, append: appendCommercialSpace, remove: removeCommercialSpace } = useFieldArray({
    control: form.control,
    name: "commercialSpaces",
  });

  // Setup field array for mixed use components
  const { fields: mixedUseFields, append: appendMixedUseComponent, remove: removeMixedUseComponent } = useFieldArray({
    control: form.control,
    name: "mixedUseComponents",
  });

  // Watch for property type changes to show/hide specialized fields
  const propertyType = form.watch("propertyType");
  useEffect(() => {
    setShowUnitTypes(propertyType === "multi-family");
    setShowCommercialSpaces(propertyType === "commercial-office" || propertyType === "retail");
    setShowMixedUseComponents(propertyType === "mixed-use");
    
    if (propertyType) {
      setActiveTab("basic");
    }
  }, [propertyType]);

  const saveMutation = useMutation({
    mutationFn: async (data: PropertyFormValues) => {
      const method = propertyId ? "PUT" : "POST";
      const url = propertyId ? `/api/properties/${propertyId}` : "/api/properties";
      const response = await apiRequest(method, url, data);
      const propertyData = await response.json();

      // If we have unit types and this is a new property, save them
      if (data.unitTypes && data.unitTypes.length > 0 && !propertyId) {
        for (const unitType of data.unitTypes) {
          await apiRequest("POST", `/api/properties/${propertyData.id}/units`, unitType);
        }
      }

      // For commercial spaces, we'll need to create a route to handle these
      if (data.commercialSpaces && data.commercialSpaces.length > 0 && !propertyId) {
        for (const space of data.commercialSpaces) {
          await apiRequest("POST", `/api/properties/${propertyData.id}/commercial-spaces`, space);
        }
      }

      // For mixed use components, we'll need to create a route to handle these
      if (data.mixedUseComponents && data.mixedUseComponents.length > 0 && !propertyId) {
        for (const component of data.mixedUseComponents) {
          await apiRequest("POST", `/api/properties/${propertyData.id}/mixed-use-components`, component);
        }
      }

      return propertyData;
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
  
  const addUnitType = () => {
    appendUnitType({ unitType: "", numUnits: "1", size: "", monthlyRent: "" });
  };

  const addCommercialSpace = () => {
    appendCommercialSpace({ 
      name: "", 
      size: "", 
      leaseType: "triple-net", 
      monthlyRent: "",
      camFees: "",
      leaseLength: "12"
    });
  };

  const addMixedUseComponent = () => {
    appendMixedUseComponent({ 
      componentType: "", 
      percentageOfProperty: "", 
      squareFootage: "", 
      numUnits: ""
    });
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
            {showUnitTypes ? (
              <Tabs defaultValue="basic" value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6">
                  <TabsTrigger value="basic">Basic Information</TabsTrigger>
                  <TabsTrigger value="units">Unit Details</TabsTrigger>
                </TabsList>
                
                <TabsContent value="basic">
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
                          <FormLabel>Total Number of Units</FormLabel>
                          <FormControl>
                            <Input placeholder="144" type="number" className="font-mono" {...field} />
                          </FormControl>
                          <FormDescription>
                            Total units across all unit types
                          </FormDescription>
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

                  <div className="mt-6 flex justify-between">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => form.reset()}
                      disabled={isLoading}
                    >
                      Reset
                    </Button>
                    <div className="space-x-3">
                      <Button 
                        type="button" 
                        onClick={() => setActiveTab("units")} 
                        variant="secondary"
                      >
                        Next: Unit Details
                      </Button>
                      <Button type="submit" disabled={isLoading}>
                        {isLoading ? "Saving..." : propertyId ? "Update Property" : "Save & Continue"}
                      </Button>
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="units">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-medium">Unit Types</h3>
                      <Button 
                        type="button" 
                        onClick={addUnitType} 
                        variant="secondary"
                        size="sm"
                        className="flex items-center gap-1"
                      >
                        <PlusCircle className="h-4 w-4" />
                        <span>Add Unit Type</span>
                      </Button>
                    </div>
                    
                    {fields.length === 0 && (
                      <div className="rounded-md bg-muted p-4 text-center text-sm text-muted-foreground">
                        <p>No unit types added yet. Click "Add Unit Type" to add your first unit type.</p>
                      </div>
                    )}
                    
                    {fields.map((field, index) => (
                      <div key={field.id} className="rounded-md border p-4 space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="font-medium">Unit Type {index + 1}</h4>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => remove(index)}
                            className="h-7 w-7 p-0"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name={`unitTypes.${index}.unitType`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Unit Type Name</FormLabel>
                                <FormControl>
                                  <Input placeholder="1 Bedroom" {...field} />
                                </FormControl>
                                <FormDescription>
                                  E.g., "Studio", "1 Bedroom", "2 Bedroom", etc.
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`unitTypes.${index}.numUnits`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Number of Units</FormLabel>
                                <FormControl>
                                  <Input placeholder="46" type="number" {...field} />
                                </FormControl>
                                <FormDescription>
                                  How many of this unit type in the property
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`unitTypes.${index}.size`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Unit Size (sqft)</FormLabel>
                                <FormControl>
                                  <Input placeholder="582" type="number" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`unitTypes.${index}.monthlyRent`}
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
                        </div>
                      </div>
                    ))}
                    
                    <div className="mt-6 flex justify-between">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setActiveTab("basic")}
                      >
                        Back
                      </Button>
                      <Button type="submit" disabled={isLoading}>
                        {isLoading ? "Saving..." : propertyId ? "Update Property" : "Save & Continue"}
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            ) : (
              // Regular form for non-multifamily properties
              <div>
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

                <div className="flex justify-end space-x-3 mt-6">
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
              </div>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
