import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Bell,
  Plus,
  Trash2,
  Edit,
  DollarSign,
  TrendingDown,
  TrendingUp,
  CheckCircle2,
  BuildingIcon,
  LayoutDashboard,
  AlertTriangle,
  LineChart,
  Home
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";

// Define the schema for property alerts
const priceAlertSchema = z.object({
  type: z.enum(["price_drop", "cap_rate_increase", "cash_flow_threshold", "market_conditions", "roi_target"]),
  propertyId: z.string().optional(),
  zipCode: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  threshold: z.number().min(0),
  percentageChange: z.number().min(0).max(100).optional(),
  isActive: z.boolean().default(true),
  notificationMethod: z.enum(["email", "sms", "both"]),
  frequency: z.enum(["immediate", "daily", "weekly"]),
  name: z.string().min(2).max(50),
});

type PriceAlertFormValues = z.infer<typeof priceAlertSchema>;

// Sample alerts data (would come from an API in a real implementation)
const sampleAlerts = [
  {
    id: "1",
    name: "Downtown Cap Rate Alert",
    type: "cap_rate_increase",
    city: "Austin",
    state: "TX",
    threshold: 7.5,
    percentageChange: 5,
    isActive: true,
    notificationMethod: "email",
    frequency: "immediate",
  },
  {
    id: "2",
    name: "Price Drop Alert - My Portfolio",
    type: "price_drop",
    propertyIds: ["prop123", "prop456"],
    percentageChange: 10,
    isActive: true,
    notificationMethod: "both",
    frequency: "daily",
  },
  {
    id: "3",
    name: "Cash Flow Opportunity",
    type: "cash_flow_threshold",
    zipCode: "78701",
    threshold: 1000,
    isActive: false,
    notificationMethod: "email",
    frequency: "weekly",
  }
];

export default function AlertsPage() {
  const { toast } = useToast();
  const [alerts, setAlerts] = useState(sampleAlerts);
  const [editingAlertId, setEditingAlertId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("property-alerts");
  const [isCreatingAlert, setIsCreatingAlert] = useState(false);

  const form = useForm<PriceAlertFormValues>({
    resolver: zodResolver(priceAlertSchema),
    defaultValues: {
      type: "price_drop",
      threshold: 0,
      percentageChange: 5,
      isActive: true,
      notificationMethod: "email",
      frequency: "immediate",
      name: "",
    },
  });

  const onSubmit = async (data: PriceAlertFormValues) => {
    try {
      // In a real implementation, this would be an API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      if (editingAlertId) {
        // Update existing alert
        setAlerts(alerts.map(alert => 
          alert.id === editingAlertId ? { ...alert, ...data } : alert
        ));
        
        toast({
          title: "Alert updated",
          description: "Your alert has been updated successfully.",
        });
      } else {
        // Create new alert
        setAlerts([...alerts, { id: Date.now().toString(), ...data }]);
        
        toast({
          title: "Alert created",
          description: "Your new alert has been created successfully.",
        });
      }
      
      setIsCreatingAlert(false);
      setEditingAlertId(null);
      form.reset();
    } catch (error) {
      toast({
        title: "Error",
        description: "There was an error processing your request. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEditAlert = (alertId: string) => {
    const alertToEdit = alerts.find(alert => alert.id === alertId);
    if (alertToEdit) {
      form.reset({
        type: alertToEdit.type as any,
        threshold: alertToEdit.threshold,
        percentageChange: alertToEdit.percentageChange,
        isActive: alertToEdit.isActive,
        notificationMethod: alertToEdit.notificationMethod as any,
        frequency: alertToEdit.frequency as any,
        name: alertToEdit.name,
        city: alertToEdit.city,
        state: alertToEdit.state,
        zipCode: alertToEdit.zipCode,
      });
      setEditingAlertId(alertId);
      setIsCreatingAlert(true);
    }
  };

  const handleDeleteAlert = (alertId: string) => {
    setAlerts(alerts.filter(alert => alert.id !== alertId));
    toast({
      title: "Alert deleted",
      description: "The alert has been removed successfully.",
    });
  };

  const handleToggleAlertStatus = (alertId: string, isActive: boolean) => {
    setAlerts(alerts.map(alert => 
      alert.id === alertId ? { ...alert, isActive } : alert
    ));
    
    toast({
      title: isActive ? "Alert activated" : "Alert deactivated",
      description: `The alert has been ${isActive ? "activated" : "deactivated"} successfully.`,
    });
  };

  // Helper function to get the icon for alert type
  const getAlertTypeIcon = (type: string) => {
    switch (type) {
      case "price_drop":
        return <TrendingDown className="h-5 w-5 text-blue-500" />;
      case "cap_rate_increase":
        return <TrendingUp className="h-5 w-5 text-green-500" />;
      case "cash_flow_threshold":
        return <DollarSign className="h-5 w-5 text-amber-500" />;
      case "market_conditions":
        return <LineChart className="h-5 w-5 text-purple-500" />;
      case "roi_target":
        return <CheckCircle2 className="h-5 w-5 text-teal-500" />;
      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Alert Management</h1>
              <p className="text-gray-600 mt-1">Create and manage customized alerts for your investment criteria</p>
            </div>
            <Button onClick={() => {
              form.reset();
              setEditingAlertId(null);
              setIsCreatingAlert(true);
            }}>
              <Plus className="mr-2 h-4 w-4" />
              Create New Alert
            </Button>
          </div>

          <Tabs defaultValue="property-alerts" className="mb-6" value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="property-alerts">Property Alerts</TabsTrigger>
              <TabsTrigger value="market-alerts">Market Alerts</TabsTrigger>
              <TabsTrigger value="portfolio-alerts">Portfolio Alerts</TabsTrigger>
            </TabsList>

            <TabsContent value="property-alerts" className="mt-6">
              {isCreatingAlert ? (
                <Card>
                  <CardHeader>
                    <CardTitle>{editingAlertId ? "Edit Alert" : "Create Property Alert"}</CardTitle>
                    <CardDescription>
                      Set up alerts for specific property criteria to be notified when opportunities arise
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
                              <FormLabel>Alert Name</FormLabel>
                              <FormControl>
                                <Input placeholder="E.g., Downtown Austin Price Drop" {...field} />
                              </FormControl>
                              <FormDescription>
                                A descriptive name to identify this alert
                              </FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <FormField
                            control={form.control}
                            name="type"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Alert Type</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select alert type" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="price_drop">Price Drop</SelectItem>
                                    <SelectItem value="cap_rate_increase">Cap Rate Increase</SelectItem>
                                    <SelectItem value="cash_flow_threshold">Cash Flow Threshold</SelectItem>
                                    <SelectItem value="market_conditions">Market Conditions</SelectItem>
                                    <SelectItem value="roi_target">ROI Target Met</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormDescription>
                                  The type of alert you want to create
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          {form.watch("type") === "price_drop" && (
                            <FormField
                              control={form.control}
                              name="percentageChange"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Price Drop Percentage (%)</FormLabel>
                                  <FormControl>
                                    <div className="space-y-2">
                                      <Slider
                                        min={1}
                                        max={30}
                                        step={1}
                                        defaultValue={[field.value || 5]}
                                        onValueChange={(vals) => field.onChange(vals[0])}
                                      />
                                      <div className="flex justify-between">
                                        <span className="text-xs text-gray-500">1%</span>
                                        <span className="text-xs font-medium">{field.value || 5}%</span>
                                        <span className="text-xs text-gray-500">30%</span>
                                      </div>
                                    </div>
                                  </FormControl>
                                  <FormDescription>
                                    Alert when price drops by this percentage
                                  </FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          )}

                          {(form.watch("type") === "cash_flow_threshold" || form.watch("type") === "roi_target" || form.watch("type") === "cap_rate_increase") && (
                            <FormField
                              control={form.control}
                              name="threshold"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>
                                    {form.watch("type") === "cash_flow_threshold"
                                      ? "Monthly Cash Flow Threshold ($)"
                                      : form.watch("type") === "roi_target"
                                      ? "ROI Target (%)"
                                      : "Cap Rate Threshold (%)"}
                                  </FormLabel>
                                  <FormControl>
                                    <Input
                                      type="number"
                                      min={0}
                                      step={form.watch("type") === "cash_flow_threshold" ? 100 : 0.1}
                                      {...field}
                                      onChange={e => field.onChange(parseFloat(e.target.value))}
                                    />
                                  </FormControl>
                                  <FormDescription>
                                    {form.watch("type") === "cash_flow_threshold"
                                      ? "Alert when monthly cash flow reaches this amount"
                                      : form.watch("type") === "roi_target"
                                      ? "Alert when ROI reaches this percentage"
                                      : "Alert when cap rate reaches this percentage"}
                                  </FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <FormField
                            control={form.control}
                            name="city"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>City (Optional)</FormLabel>
                                <FormControl>
                                  <Input placeholder="E.g., Austin" {...field} value={field.value || ""} />
                                </FormControl>
                                <FormDescription>
                                  Limit alert to specific city
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="state"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>State (Optional)</FormLabel>
                                <FormControl>
                                  <Input placeholder="E.g., TX" {...field} value={field.value || ""} />
                                </FormControl>
                                <FormDescription>
                                  Two-letter state code
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="zipCode"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>ZIP Code (Optional)</FormLabel>
                                <FormControl>
                                  <Input placeholder="E.g., 78701" {...field} value={field.value || ""} />
                                </FormControl>
                                <FormDescription>
                                  Limit alert to specific ZIP code
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <FormField
                            control={form.control}
                            name="notificationMethod"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Notification Method</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                                <FormDescription>
                                  How you want to receive alerts
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="frequency"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Alert Frequency</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select frequency" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="immediate">Immediate</SelectItem>
                                    <SelectItem value="daily">Daily Digest</SelectItem>
                                    <SelectItem value="weekly">Weekly Summary</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormDescription>
                                  How often you receive notifications
                                </FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="isActive"
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                                <div className="space-y-0.5">
                                  <FormLabel className="text-base">
                                    Alert Status
                                  </FormLabel>
                                  <FormDescription>
                                    {field.value ? "Alert is active" : "Alert is inactive"}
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
                        </div>

                        <div className="flex justify-end space-x-4">
                          <Button variant="outline" type="button" onClick={() => setIsCreatingAlert(false)}>
                            Cancel
                          </Button>
                          <Button type="submit">
                            {editingAlertId ? "Update Alert" : "Create Alert"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              ) : (
                <>
                  <div className="mb-6">
                    <h2 className="text-xl font-semibold text-gray-900">Your Property Alerts</h2>
                    <p className="text-gray-600">
                      Get notified when properties match your investment criteria
                    </p>
                  </div>

                  {alerts.length === 0 ? (
                    <Card>
                      <CardContent className="flex flex-col items-center justify-center py-12">
                        <Bell className="h-12 w-12 text-gray-300 mb-4" />
                        <p className="text-center text-gray-500 mb-4">
                          You don't have any property alerts set up yet
                        </p>
                        <Button onClick={() => setIsCreatingAlert(true)}>
                          <Plus className="mr-2 h-4 w-4" />
                          Create Your First Alert
                        </Button>
                      </CardContent>
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {alerts.map(alert => (
                        <Card key={alert.id} className={`border-l-4 ${alert.isActive ? 'border-l-blue-500' : 'border-l-gray-300'}`}>
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex items-start space-x-4">
                                <div className={`p-2 rounded-full ${alert.isActive ? 'bg-blue-50' : 'bg-gray-100'}`}>
                                  {getAlertTypeIcon(alert.type)}
                                </div>
                                <div>
                                  <h3 className="font-semibold text-gray-900">{alert.name}</h3>
                                  <p className="text-sm text-gray-600 mt-1">
                                    {alert.type === "price_drop" && `Alert when prices drop by ${alert.percentageChange}%`}
                                    {alert.type === "cap_rate_increase" && `Alert when cap rate reaches ${alert.threshold}%`}
                                    {alert.type === "cash_flow_threshold" && `Alert when cash flow reaches $${alert.threshold}`}
                                    {alert.type === "market_conditions" && "Alert on market condition changes"}
                                    {alert.type === "roi_target" && `Alert when ROI reaches ${alert.threshold}%`}
                                  </p>
                                  <div className="flex items-center text-xs text-gray-500 mt-2 space-x-4">
                                    {alert.city && alert.state && (
                                      <span className="flex items-center">
                                        <Home className="h-3 w-3 mr-1" />
                                        {alert.city}, {alert.state}
                                      </span>
                                    )}
                                    {alert.zipCode && (
                                      <span className="flex items-center">
                                        <BuildingIcon className="h-3 w-3 mr-1" />
                                        ZIP: {alert.zipCode}
                                      </span>
                                    )}
                                    <span className="flex items-center">
                                      <Bell className="h-3 w-3 mr-1" />
                                      {alert.frequency === "immediate" ? "Immediate alerts" : 
                                       alert.frequency === "daily" ? "Daily digest" : "Weekly summary"}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Switch
                                  checked={alert.isActive}
                                  onCheckedChange={(checked) => handleToggleAlertStatus(alert.id, checked)}
                                />
                                <Button variant="ghost" size="sm" onClick={() => handleEditAlert(alert.id)}>
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => handleDeleteAlert(alert.id)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </>
              )}
            </TabsContent>

            <TabsContent value="market-alerts" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Market Alerts</CardTitle>
                  <CardDescription>
                    Get notified about changes in real estate markets you're interested in
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <LineChart className="h-12 w-12 text-gray-300 mb-4" />
                  <p className="text-center text-gray-500 mb-2">
                    Market alerts coming soon
                  </p>
                  <p className="text-center text-gray-400 text-sm max-w-md">
                    Be notified about market shifts, emerging hot spots, and changing trends in your target areas
                  </p>
                </CardContent>
                <CardFooter className="justify-center">
                  <Button variant="outline" disabled>
                    Coming Soon
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="portfolio-alerts" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Portfolio Alerts</CardTitle>
                  <CardDescription>
                    Get notified about changes in your investment portfolio performance
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <LayoutDashboard className="h-12 w-12 text-gray-300 mb-4" />
                  <p className="text-center text-gray-500 mb-2">
                    Portfolio alerts coming soon
                  </p>
                  <p className="text-center text-gray-400 text-sm max-w-md">
                    Be notified when your portfolio metrics change significantly or require attention
                  </p>
                </CardContent>
                <CardFooter className="justify-center">
                  <Button variant="outline" disabled>
                    Coming Soon
                  </Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}