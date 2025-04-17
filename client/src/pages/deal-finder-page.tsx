import { useState } from "react";
import { useTitle } from "@/hooks/use-title";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { FilterIcon, PlusCircleIcon, SearchIcon } from "lucide-react";

// Define form schema
const dealCriteriaFormSchema = z.object({
  name: z.string().min(2, "Criteria name must be at least 2 characters"),
  propertyTypes: z.array(z.string()).min(1, "Select at least one property type"),
  locationTypes: z.array(z.string()).optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  minROI: z.number().optional(),
  minCapRate: z.number().optional(),
  minCashFlow: z.number().optional(),
  minBeds: z.number().optional(),
  minBaths: z.number().optional(),
  minSqft: z.number().optional(),
  maxYearBuilt: z.number().optional(),
  states: z.array(z.string()).optional(),
  cities: z.array(z.string()).optional(),
  zipCodes: z.array(z.string()).optional(),
  isActive: z.boolean().default(true),
  searchFrequency: z.enum(["daily", "weekly"]).default("daily"),
  notificationMethod: z.enum(["email", "sms", "both"]).default("email"),
});

type DealCriteriaFormValues = z.infer<typeof dealCriteriaFormSchema>;

// Placeholder properties for the demo
const sourcedProperties = [
  {
    id: 1,
    address: "123 Main St, Austin, TX 78701",
    propertyType: "Single Family",
    price: "$450,000",
    beds: 3,
    baths: 2,
    sqft: 1850,
    yearBuilt: 2005,
    roi: "8.2%",
    capRate: "6.5%",
    cashFlow: "$650/mo",
    source: "Zillow",
    matchScore: 92,
    listingDate: "2023-04-10",
  },
  {
    id: 2,
    address: "456 Oak Ave, Dallas, TX 75201",
    propertyType: "Multi-Family",
    price: "$780,000",
    beds: 6,
    baths: 4,
    sqft: 3200,
    yearBuilt: 1998,
    roi: "9.1%",
    capRate: "7.2%",
    cashFlow: "$1,250/mo",
    source: "MLS",
    matchScore: 87,
    listingDate: "2023-04-12",
  },
  {
    id: 3,
    address: "789 Pine Blvd, Houston, TX 77002",
    propertyType: "Condo",
    price: "$320,000",
    beds: 2,
    baths: 2,
    sqft: 1200,
    yearBuilt: 2015,
    roi: "7.6%",
    capRate: "5.8%",
    cashFlow: "$450/mo",
    source: "Redfin",
    matchScore: 84,
    listingDate: "2023-04-14",
  }
];

// Placeholder saved criteria
const savedCriteria = [
  {
    id: 1,
    name: "Texas Multi-Family",
    propertyTypes: ["Multi-Family"],
    states: ["TX"],
    minROI: 7,
    minCapRate: 5,
    minCashFlow: 500,
    isActive: true,
    lastRun: "2023-04-15",
    matchCount: 5
  },
  {
    id: 2,
    name: "Florida Vacation Rentals",
    propertyTypes: ["Single Family", "Condo"],
    states: ["FL"],
    cities: ["Miami", "Orlando", "Tampa"],
    minROI: 8,
    isActive: true,
    lastRun: "2023-04-14",
    matchCount: 8
  },
  {
    id: 3,
    name: "Colorado Mountain Properties",
    propertyTypes: ["Single Family", "Cabin"],
    states: ["CO"],
    minPrice: 300000,
    maxPrice: 800000,
    isActive: false,
    lastRun: "2023-04-12",
    matchCount: 3
  }
];

// Property types for checkbox selection
const propertyTypes = [
  { value: "single-family", label: "Single Family" },
  { value: "multi-family", label: "Multi-Family" },
  { value: "condo", label: "Condo" },
  { value: "townhouse", label: "Townhouse" },
  { value: "commercial", label: "Commercial" },
  { value: "land", label: "Land" }
];

export default function DealFinderPage() {
  useTitle("Deal Finder | REIAnalysis");
  const [activeTab, setActiveTab] = useState("found");

  // Initialize form with default values
  const form = useForm<DealCriteriaFormValues>({
    resolver: zodResolver(dealCriteriaFormSchema),
    defaultValues: {
      name: "",
      propertyTypes: ["single-family"],
      locationTypes: [],
      minPrice: 0,
      maxPrice: 1000000,
      minROI: 6,
      minCapRate: 5,
      minCashFlow: 200,
      minBeds: 2,
      minBaths: 1,
      minSqft: 1000,
      isActive: true,
      searchFrequency: "daily",
      notificationMethod: "email"
    }
  });

  // Handle form submission
  function onSubmit(data: DealCriteriaFormValues) {
    console.log("Form submitted:", data);
    // In a real implementation, you would send this data to your API
    // And then switch to the "found" tab to show matching properties
    setActiveTab("found");
  }

  return (
    <DashboardLayout>
      <div className="flex flex-col space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Deal Finder</h1>
          <Button onClick={() => setActiveTab("criteria")}>
            <PlusCircleIcon className="mr-2 h-4 w-4" />
            New Search Criteria
          </Button>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="found">Found Properties</TabsTrigger>
            <TabsTrigger value="criteria">Search Criteria</TabsTrigger>
          </TabsList>
          
          <TabsContent value="found">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Properties Matching Your Criteria</CardTitle>
                  <Button variant="outline" size="sm">
                    <FilterIcon className="mr-2 h-4 w-4" />
                    Filter
                  </Button>
                </div>
                <CardDescription>
                  We found {sourcedProperties.length} properties that match your investment criteria.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Address</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Beds/Baths</TableHead>
                      <TableHead>ROI</TableHead>
                      <TableHead>Cap Rate</TableHead>
                      <TableHead>Cash Flow</TableHead>
                      <TableHead>Match</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sourcedProperties.map((property) => (
                      <TableRow key={property.id}>
                        <TableCell className="font-medium">{property.address}</TableCell>
                        <TableCell>{property.propertyType}</TableCell>
                        <TableCell>{property.price}</TableCell>
                        <TableCell>{property.beds}/{property.baths}</TableCell>
                        <TableCell>{property.roi}</TableCell>
                        <TableCell>{property.capRate}</TableCell>
                        <TableCell>{property.cashFlow}</TableCell>
                        <TableCell>
                          <Badge variant={property.matchScore > 90 ? "default" : "secondary"}>
                            {property.matchScore}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                          <Button variant="ghost" size="sm">
                            Analyze
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="criteria">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Create Deal Search Criteria</CardTitle>
                    <CardDescription>
                      Define what you're looking for and we'll notify you when matching properties are found.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Criteria Name</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., Texas Multi-Family" {...field} />
                              </FormControl>
                              <FormDescription>
                                Give your search criteria a descriptive name.
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="propertyTypes"
                            render={() => (
                              <FormItem>
                                <div className="mb-4">
                                  <FormLabel>Property Types</FormLabel>
                                  <FormDescription>
                                    Select the types of properties you're interested in.
                                  </FormDescription>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  {propertyTypes.map((type) => (
                                    <FormField
                                      key={type.value}
                                      control={form.control}
                                      name="propertyTypes"
                                      render={({ field }) => {
                                        return (
                                          <FormItem
                                            key={type.value}
                                            className="flex flex-row items-start space-x-3 space-y-0"
                                          >
                                            <FormControl>
                                              <Checkbox
                                                checked={field.value?.includes(type.value)}
                                                onCheckedChange={(checked) => {
                                                  return checked
                                                    ? field.onChange([...field.value, type.value])
                                                    : field.onChange(
                                                        field.value?.filter(
                                                          (value) => value !== type.value
                                                        )
                                                      )
                                                }}
                                              />
                                            </FormControl>
                                            <FormLabel className="font-normal">
                                              {type.label}
                                            </FormLabel>
                                          </FormItem>
                                        )
                                      }}
                                    />
                                  ))}
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          
                          <div className="space-y-4">
                            <FormField
                              control={form.control}
                              name="minROI"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Minimum ROI (%)</FormLabel>
                                  <FormControl>
                                    <div className="flex items-center space-x-4">
                                      <Slider
                                        value={[field.value || 0]}
                                        min={0}
                                        max={20}
                                        step={0.5}
                                        onValueChange={(vals) => field.onChange(vals[0])}
                                        className="flex-1"
                                      />
                                      <span className="w-12 text-right">{field.value}%</span>
                                    </div>
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={form.control}
                              name="minCapRate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Minimum Cap Rate (%)</FormLabel>
                                  <FormControl>
                                    <div className="flex items-center space-x-4">
                                      <Slider
                                        value={[field.value || 0]}
                                        min={0}
                                        max={15}
                                        step={0.5}
                                        onValueChange={(vals) => field.onChange(vals[0])}
                                        className="flex-1"
                                      />
                                      <span className="w-12 text-right">{field.value}%</span>
                                    </div>
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={form.control}
                              name="minCashFlow"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Minimum Monthly Cash Flow ($)</FormLabel>
                                  <FormControl>
                                    <div className="flex items-center space-x-4">
                                      <Slider
                                        value={[field.value || 0]}
                                        min={0}
                                        max={2000}
                                        step={50}
                                        onValueChange={(vals) => field.onChange(vals[0])}
                                        className="flex-1"
                                      />
                                      <span className="w-16 text-right">${field.value}</span>
                                    </div>
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-4">
                            <FormField
                              control={form.control}
                              name="minPrice"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Price Range</FormLabel>
                                  <FormControl>
                                    <div className="flex space-x-4 items-center">
                                      <Input
                                        type="number"
                                        placeholder="Min"
                                        {...field}
                                        onChange={(e) => field.onChange(Number(e.target.value))}
                                      />
                                      <span>to</span>
                                      <Input
                                        type="number"
                                        placeholder="Max"
                                        value={form.watch("maxPrice") || ""}
                                        onChange={(e) => form.setValue("maxPrice", Number(e.target.value))}
                                      />
                                    </div>
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                            
                            <div className="grid grid-cols-2 gap-4">
                              <FormField
                                control={form.control}
                                name="minBeds"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Min Beds</FormLabel>
                                    <Select
                                      onValueChange={(val) => field.onChange(Number(val))}
                                      defaultValue={field.value?.toString()}
                                    >
                                      <FormControl>
                                        <SelectTrigger>
                                          <SelectValue placeholder="Any" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="1">1+</SelectItem>
                                        <SelectItem value="2">2+</SelectItem>
                                        <SelectItem value="3">3+</SelectItem>
                                        <SelectItem value="4">4+</SelectItem>
                                        <SelectItem value="5">5+</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </FormItem>
                                )}
                              />
                              
                              <FormField
                                control={form.control}
                                name="minBaths"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Min Baths</FormLabel>
                                    <Select
                                      onValueChange={(val) => field.onChange(Number(val))}
                                      defaultValue={field.value?.toString()}
                                    >
                                      <FormControl>
                                        <SelectTrigger>
                                          <SelectValue placeholder="Any" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        <SelectItem value="1">1+</SelectItem>
                                        <SelectItem value="1.5">1.5+</SelectItem>
                                        <SelectItem value="2">2+</SelectItem>
                                        <SelectItem value="2.5">2.5+</SelectItem>
                                        <SelectItem value="3">3+</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </FormItem>
                                )}
                              />
                            </div>
                          </div>
                          
                          <div className="space-y-4">
                            <FormField
                              control={form.control}
                              name="searchFrequency"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Search Frequency</FormLabel>
                                  <Select
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                  >
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select frequency" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="daily">Daily</SelectItem>
                                      <SelectItem value="weekly">Weekly</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={form.control}
                              name="notificationMethod"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Notification Method</FormLabel>
                                  <Select
                                    onValueChange={field.onChange}
                                    defaultValue={field.value}
                                  >
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select method" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="email">Email</SelectItem>
                                      <SelectItem value="sms">SMS</SelectItem>
                                      <SelectItem value="both">Both</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormItem>
                              )}
                            />
                            
                            <FormField
                              control={form.control}
                              name="isActive"
                              render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-3 space-y-0 mt-4">
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value}
                                      onCheckedChange={field.onChange}
                                    />
                                  </FormControl>
                                  <div className="space-y-1 leading-none">
                                    <FormLabel>Active Search</FormLabel>
                                    <FormDescription>
                                      Enable automated searches based on this criteria
                                    </FormDescription>
                                  </div>
                                </FormItem>
                              )}
                            />
                          </div>
                        </div>
                        
                        <div className="flex justify-end space-x-4">
                          <Button type="button" variant="outline" onClick={() => form.reset()}>
                            Reset
                          </Button>
                          <Button type="submit">
                            <SearchIcon className="mr-2 h-4 w-4" />
                            Save & Search
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </div>
              
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Saved Search Criteria</CardTitle>
                    <CardDescription>
                      Your active property search criteria
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {savedCriteria.map((criteria) => (
                        <div key={criteria.id} className="border rounded-md p-4 hover:bg-muted/50 transition-colors">
                          <div className="flex justify-between items-start">
                            <div>
                              <h3 className="font-medium">{criteria.name}</h3>
                              <p className="text-sm text-muted-foreground">
                                {criteria.propertyTypes.join(", ")} in {criteria.states.join(", ")}
                              </p>
                              <div className="flex items-center mt-1 space-x-2">
                                {criteria.minROI && (
                                  <Badge variant="outline">ROI {criteria.minROI}%+</Badge>
                                )}
                                {criteria.minCapRate && (
                                  <Badge variant="outline">Cap Rate {criteria.minCapRate}%+</Badge>
                                )}
                                {criteria.minCashFlow && (
                                  <Badge variant="outline">CF ${criteria.minCashFlow}+</Badge>
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground mt-2">
                                Last run: {criteria.lastRun} • {criteria.matchCount} matches
                              </p>
                            </div>
                            <Badge variant={criteria.isActive ? "default" : "secondary"}>
                              {criteria.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                          <div className="flex justify-end space-x-2 mt-3">
                            <Button variant="ghost" size="sm">Edit</Button>
                            <Button variant="ghost" size="sm">Run Now</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}