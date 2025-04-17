import { useState, useEffect } from "react";
import { useTitle } from "@/hooks/use-title";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AlertCircleIcon, BellIcon, BellOffIcon, CheckCircleIcon, PlusCircleIcon, TrashIcon } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Mock data for property alerts
const propertyAlerts = [
  {
    id: 1,
    name: "123 Main St Price Drop",
    type: "price_drop",
    threshold: "5",
    property: {
      id: 101,
      name: "123 Main St",
      address: "123 Main St, Austin, TX 78701",
      currentValue: "$450,000"
    },
    isActive: true,
    lastTriggered: "2023-04-01T10:30:00Z"
  },
  {
    id: 2,
    name: "456 Oak Ave Cash Flow Increase",
    type: "cash_flow_threshold",
    threshold: "1000",
    property: {
      id: 102,
      name: "456 Oak Ave",
      address: "456 Oak Ave, Dallas, TX 75201",
      currentValue: "$780,000"
    },
    isActive: true,
    lastTriggered: null
  },
  {
    id: 3,
    name: "789 Pine Blvd Cap Rate Alert",
    type: "cap_rate_increase",
    threshold: "7.5",
    property: {
      id: 103,
      name: "789 Pine Blvd",
      address: "789 Pine Blvd, Houston, TX 77002",
      currentValue: "$320,000"
    },
    isActive: false,
    lastTriggered: "2023-03-15T14:22:00Z"
  }
];

// Mock data for market alerts
const marketAlerts = [
  {
    id: 4,
    name: "Austin TX Market Conditions",
    type: "market_conditions",
    location: {
      city: "Austin",
      state: "TX"
    },
    isActive: true,
    lastTriggered: "2023-04-10T09:15:00Z"
  },
  {
    id: 5,
    name: "Houston Apartment ROI Target",
    type: "roi_target",
    threshold: "9",
    location: {
      city: "Houston",
      state: "TX"
    },
    propertyType: "Multi-Family",
    isActive: true,
    lastTriggered: null
  },
  {
    id: 6,
    name: "Dallas Price Drops",
    type: "price_drop",
    threshold: "3",
    location: {
      city: "Dallas",
      state: "TX"
    },
    isActive: false,
    lastTriggered: "2023-03-20T11:45:00Z"
  }
];

// Mock data for notification history
const notificationHistory = [
  {
    id: 1,
    title: "Price Drop Alert",
    message: "123 Main St price has dropped by 5.2% to $450,000",
    type: "price_drop",
    createdAt: "2023-04-01T10:30:00Z",
    isRead: true,
    alertId: 1
  },
  {
    id: 2,
    title: "Market Conditions Alert",
    message: "Austin, TX market has shown a 2.3% increase in median prices over the last 30 days",
    type: "market_conditions",
    createdAt: "2023-04-10T09:15:00Z",
    isRead: false,
    alertId: 4
  },
  {
    id: 3,
    title: "Cap Rate Alert",
    message: "789 Pine Blvd cap rate has increased to 7.8%",
    type: "cap_rate_increase",
    createdAt: "2023-03-15T14:22:00Z",
    isRead: true,
    alertId: 3
  },
  {
    id: 4,
    title: "Price Drop Alert",
    message: "Properties in Dallas have dropped by an average of 3.5% in the last week",
    type: "price_drop",
    createdAt: "2023-03-20T11:45:00Z",
    isRead: true,
    alertId: 6
  }
];

// Validation schema for property alert form
const propertyAlertFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  type: z.enum(["price_drop", "cap_rate_increase", "cash_flow_threshold", "market_conditions", "roi_target"]),
  propertyId: z.number(),
  threshold: z.number().min(0, "Threshold must be a positive number"),
  percentageChange: z.number().optional(),
  isActive: z.boolean().default(true),
  notificationMethod: z.enum(["email", "sms", "both"]).default("email")
});

type PropertyAlertFormValues = z.infer<typeof propertyAlertFormSchema>;

// Validation schema for market alert form
const marketAlertFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  type: z.enum(["price_drop", "cap_rate_increase", "cash_flow_threshold", "market_conditions", "roi_target"]),
  city: z.string().optional(),
  state: z.string(),
  zipCode: z.string().optional(),
  propertyType: z.string().optional(),
  threshold: z.number().optional(),
  isActive: z.boolean().default(true),
  notificationMethod: z.enum(["email", "sms", "both"]).default("email")
});

type MarketAlertFormValues = z.infer<typeof marketAlertFormSchema>;

// Mock properties for select dropdown
const properties = [
  { id: 101, name: "123 Main St" },
  { id: 102, name: "456 Oak Ave" },
  { id: 103, name: "789 Pine Blvd" },
  { id: 104, name: "101 River Rd" }
];

// State list for market alerts
const states = [
  { value: "TX", label: "Texas" },
  { value: "FL", label: "Florida" },
  { value: "CA", label: "California" },
  { value: "NY", label: "New York" },
  { value: "CO", label: "Colorado" }
];

// Property types for market alerts
const propertyTypes = [
  { value: "single-family", label: "Single Family" },
  { value: "multi-family", label: "Multi-Family" },
  { value: "condo", label: "Condo" },
  { value: "townhouse", label: "Townhouse" },
  { value: "commercial", label: "Commercial" }
];

export default function AlertsPage() {
  useTitle("Alerts | REIAnalysis");
  const [activeTab, setActiveTab] = useState("property");
  const [isPropertyDialogOpen, setIsPropertyDialogOpen] = useState(false);
  const [isMarketDialogOpen, setIsMarketDialogOpen] = useState(false);

  // Initialize property alert form
  const propertyForm = useForm<PropertyAlertFormValues>({
    resolver: zodResolver(propertyAlertFormSchema),
    defaultValues: {
      name: "",
      type: "price_drop",
      propertyId: 0,
      threshold: 5,
      isActive: true,
      notificationMethod: "email"
    }
  });

  // Initialize market alert form
  const marketForm = useForm<MarketAlertFormValues>({
    resolver: zodResolver(marketAlertFormSchema),
    defaultValues: {
      name: "",
      type: "price_drop",
      state: "TX",
      threshold: 5,
      isActive: true,
      notificationMethod: "email"
    }
  });

  // When property alert type changes, update the form name
  const propertyAlertType = propertyForm.watch("type");
  const selectedPropertyId = propertyForm.watch("propertyId");
  
  // When market alert type changes, update the form name
  const marketAlertType = marketForm.watch("type");
  const selectedState = marketForm.watch("state");
  const selectedCity = marketForm.watch("city");

  // Update property alert name when property or type changes
  useEffect(() => {
    if (selectedPropertyId && propertyAlertType) {
      const selectedProperty = properties.find(p => p.id === selectedPropertyId);
      if (selectedProperty) {
        let typeName = "";
        switch (propertyAlertType) {
          case "price_drop":
            typeName = "Price Drop";
            break;
          case "cap_rate_increase":
            typeName = "Cap Rate";
            break;
          case "cash_flow_threshold":
            typeName = "Cash Flow";
            break;
          case "roi_target":
            typeName = "ROI Target";
            break;
          default:
            typeName = "Alert";
        }
        propertyForm.setValue("name", `${selectedProperty.name} ${typeName}`);
      }
    }
  }, [selectedPropertyId, propertyAlertType, propertyForm]);

  // Update market alert name when location or type changes
  useEffect(() => {
    if (selectedState && marketAlertType) {
      let typeName = "";
      switch (marketAlertType) {
        case "price_drop":
          typeName = "Price Drops";
          break;
        case "market_conditions":
          typeName = "Market Conditions";
          break;
        case "roi_target":
          typeName = "ROI Target";
          break;
        default:
          typeName = "Alert";
      }
      
      const locationName = selectedCity 
        ? `${selectedCity}, ${selectedState}`
        : selectedState;
        
      marketForm.setValue("name", `${locationName} ${typeName}`);
    }
  }, [selectedState, selectedCity, marketAlertType, marketForm]);

  // Handle property alert form submission
  function onPropertyAlertSubmit(data: PropertyAlertFormValues) {
    console.log("Property Alert Data:", data);
    setIsPropertyDialogOpen(false);
    // In a real implementation, you would send this data to your API
  }

  // Handle market alert form submission
  function onMarketAlertSubmit(data: MarketAlertFormValues) {
    console.log("Market Alert Data:", data);
    setIsMarketDialogOpen(false);
    // In a real implementation, you would send this data to your API
  }

  // Format date for display
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Never";
    return new Date(dateString).toLocaleString();
  };

  // Get alert type display name
  const getAlertTypeDisplay = (type: string) => {
    switch (type) {
      case "price_drop":
        return "Price Drop";
      case "cap_rate_increase":
        return "Cap Rate Increase";
      case "cash_flow_threshold":
        return "Cash Flow Threshold";
      case "market_conditions":
        return "Market Conditions";
      case "roi_target":
        return "ROI Target";
      default:
        return type.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Alerts & Notifications</h1>
          <div className="flex space-x-2">
            <Button onClick={() => setIsPropertyDialogOpen(true)}>
              <PlusCircleIcon className="mr-2 h-4 w-4" />
              New Property Alert
            </Button>
            <Button variant="outline" onClick={() => setIsMarketDialogOpen(true)}>
              <PlusCircleIcon className="mr-2 h-4 w-4" />
              New Market Alert
            </Button>
          </div>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="property">Property Alerts</TabsTrigger>
            <TabsTrigger value="market">Market Alerts</TabsTrigger>
            <TabsTrigger value="history">Notification History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="property">
            <Card>
              <CardHeader>
                <CardTitle>Property-Specific Alerts</CardTitle>
                <CardDescription>
                  Receive notifications when specific properties in your portfolio meet certain criteria.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Property</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Threshold</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Triggered</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {propertyAlerts.map((alert) => (
                      <TableRow key={alert.id}>
                        <TableCell className="font-medium">{alert.name}</TableCell>
                        <TableCell>{alert.property.name}</TableCell>
                        <TableCell>{getAlertTypeDisplay(alert.type)}</TableCell>
                        <TableCell>
                          {alert.type === "price_drop" && `${alert.threshold}%`}
                          {alert.type === "cap_rate_increase" && `${alert.threshold}%`}
                          {alert.type === "cash_flow_threshold" && `$${alert.threshold}`}
                        </TableCell>
                        <TableCell>
                          {alert.isActive ? (
                            <Badge className="bg-green-500">
                              <BellIcon className="mr-1 h-3 w-3" /> Active
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              <BellOffIcon className="mr-1 h-3 w-3" /> Inactive
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>{formatDate(alert.lastTriggered)}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button variant="ghost" size="sm">
                              Edit
                            </Button>
                            <Button variant="ghost" size="sm" className="text-destructive">
                              <TrashIcon className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="market">
            <Card>
              <CardHeader>
                <CardTitle>Market Condition Alerts</CardTitle>
                <CardDescription>
                  Stay informed about changes in real estate markets in specific locations.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Details</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Last Triggered</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {marketAlerts.map((alert) => (
                      <TableRow key={alert.id}>
                        <TableCell className="font-medium">{alert.name}</TableCell>
                        <TableCell>
                          {alert.location.city ? 
                            `${alert.location.city}, ${alert.location.state}` : 
                            alert.location.state}
                        </TableCell>
                        <TableCell>{getAlertTypeDisplay(alert.type)}</TableCell>
                        <TableCell>
                          {alert.type === "price_drop" && alert.threshold && `${alert.threshold}%`}
                          {alert.type === "roi_target" && alert.threshold && `${alert.threshold}%`}
                          {alert.propertyType && alert.propertyType}
                        </TableCell>
                        <TableCell>
                          {alert.isActive ? (
                            <Badge className="bg-green-500">
                              <BellIcon className="mr-1 h-3 w-3" /> Active
                            </Badge>
                          ) : (
                            <Badge variant="secondary">
                              <BellOffIcon className="mr-1 h-3 w-3" /> Inactive
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>{formatDate(alert.lastTriggered)}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button variant="ghost" size="sm">
                              Edit
                            </Button>
                            <Button variant="ghost" size="sm" className="text-destructive">
                              <TrashIcon className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Notification History</CardTitle>
                <CardDescription>
                  Recent alerts and notifications from your properties and markets.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Message</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Received</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {notificationHistory.map((notification) => (
                      <TableRow key={notification.id}>
                        <TableCell className="font-medium">{notification.title}</TableCell>
                        <TableCell className="max-w-md truncate">{notification.message}</TableCell>
                        <TableCell>{getAlertTypeDisplay(notification.type)}</TableCell>
                        <TableCell>{new Date(notification.createdAt).toLocaleString()}</TableCell>
                        <TableCell>
                          {notification.isRead ? (
                            <Badge variant="outline">
                              <CheckCircleIcon className="mr-1 h-3 w-3" /> Read
                            </Badge>
                          ) : (
                            <Badge variant="default">
                              <AlertCircleIcon className="mr-1 h-3 w-3" /> Unread
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Property Alert Dialog */}
      <Dialog open={isPropertyDialogOpen} onOpenChange={setIsPropertyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Property Alert</DialogTitle>
            <DialogDescription>
              Set up alerts for specific properties in your portfolio.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...propertyForm}>
            <form onSubmit={propertyForm.handleSubmit(onPropertyAlertSubmit)} className="space-y-6">
              <FormField
                control={propertyForm.control}
                name="propertyId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Property</FormLabel>
                    <Select
                      onValueChange={(value) => field.onChange(Number(value))}
                      defaultValue={field.value ? field.value.toString() : undefined}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a property" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {properties.map((property) => (
                          <SelectItem key={property.id} value={property.id.toString()}>
                            {property.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={propertyForm.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alert Type</FormLabel>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="grid grid-cols-1 md:grid-cols-3 gap-4"
                    >
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="price_drop" />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Price Drop
                        </FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="cap_rate_increase" />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Cap Rate Increase
                        </FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="cash_flow_threshold" />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Cash Flow Threshold
                        </FormLabel>
                      </FormItem>
                    </RadioGroup>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={propertyForm.control}
                name="threshold"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {propertyAlertType === "price_drop" && "Price Drop Percentage"}
                      {propertyAlertType === "cap_rate_increase" && "Cap Rate Percentage"}
                      {propertyAlertType === "cash_flow_threshold" && "Monthly Cash Flow ($)"}
                    </FormLabel>
                    <FormControl>
                      <div className="flex items-center space-x-4">
                        <Slider
                          value={[field.value]}
                          min={0}
                          max={propertyAlertType === "cash_flow_threshold" ? 2000 : 20}
                          step={propertyAlertType === "cash_flow_threshold" ? 50 : 0.5}
                          onValueChange={(vals) => field.onChange(vals[0])}
                          className="flex-1"
                        />
                        <span className="w-16 text-right">
                          {propertyAlertType === "cash_flow_threshold" ? `$${field.value}` : `${field.value}%`}
                        </span>
                      </div>
                    </FormControl>
                    <FormDescription>
                      {propertyAlertType === "price_drop" && "You'll be notified when the property price drops by this percentage or more."}
                      {propertyAlertType === "cap_rate_increase" && "You'll be notified when the cap rate increases to this percentage or above."}
                      {propertyAlertType === "cash_flow_threshold" && "You'll be notified when the monthly cash flow reaches this amount or higher."}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={propertyForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alert Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormDescription>
                      A descriptive name for this alert.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={propertyForm.control}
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
                        <SelectItem value="both">Both Email & SMS</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={propertyForm.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active</FormLabel>
                      <FormDescription>
                        Enable or disable this alert
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsPropertyDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Alert</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      
      {/* Market Alert Dialog */}
      <Dialog open={isMarketDialogOpen} onOpenChange={setIsMarketDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Market Alert</DialogTitle>
            <DialogDescription>
              Set up alerts for market conditions in specific locations.
            </DialogDescription>
          </DialogHeader>
          
          <Form {...marketForm}>
            <form onSubmit={marketForm.handleSubmit(onMarketAlertSubmit)} className="space-y-6">
              <FormField
                control={marketForm.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alert Type</FormLabel>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="grid grid-cols-1 md:grid-cols-3 gap-4"
                    >
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="price_drop" />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Price Drop
                        </FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="market_conditions" />
                        </FormControl>
                        <FormLabel className="font-normal">
                          Market Conditions
                        </FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="roi_target" />
                        </FormControl>
                        <FormLabel className="font-normal">
                          ROI Target
                        </FormLabel>
                      </FormItem>
                    </RadioGroup>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={marketForm.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a state" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {states.map((state) => (
                            <SelectItem key={state.value} value={state.value}>
                              {state.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={marketForm.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter city name" {...field} value={field.value || ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              {(marketAlertType === "price_drop" || marketAlertType === "roi_target") && (
                <FormField
                  control={marketForm.control}
                  name="threshold"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {marketAlertType === "price_drop" ? "Price Drop Percentage" : "Target ROI"}
                      </FormLabel>
                      <FormControl>
                        <div className="flex items-center space-x-4">
                          <Slider
                            value={[field.value || 5]}
                            min={0}
                            max={20}
                            step={0.5}
                            onValueChange={(vals) => field.onChange(vals[0])}
                            className="flex-1"
                          />
                          <span className="w-16 text-right">{field.value}%</span>
                        </div>
                      </FormControl>
                      <FormDescription>
                        {marketAlertType === "price_drop" 
                          ? "You'll be notified when properties in this area drop by this percentage or more."
                          : "You'll be notified when properties in this area reach this ROI or higher."}
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              
              <FormField
                control={marketForm.control}
                name="propertyType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Property Type (Optional)</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="All property types" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {propertyTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Limit this alert to a specific property type.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={marketForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alert Name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormDescription>
                      A descriptive name for this alert.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={marketForm.control}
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
                        <SelectItem value="both">Both Email & SMS</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={marketForm.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active</FormLabel>
                      <FormDescription>
                        Enable or disable this alert
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsMarketDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Create Alert</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}