import { useState } from "react";
import { useTitle } from "@/hooks/use-title";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AlertCircleIcon, CheckCircleIcon, PlusCircleIcon, RefreshCwIcon, SettingsIcon, XCircleIcon } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Integration providers data
const providers = [
  {
    id: 1,
    name: "QuickBooks",
    type: "accounting",
    description: "Connect your QuickBooks account to sync financial data with REIAnalysis.",
    logoUrl: "https://cdn.iconscout.com/icon/free/png-256/free-quickbooks-2-569465.png",
    authType: "oauth",
    isPopular: true
  },
  {
    id: 2,
    name: "Zillow",
    type: "property_data",
    description: "Import property data and comparables from Zillow to enhance your analysis.",
    logoUrl: "https://cdn.iconscout.com/icon/free/png-256/free-zillow-3770858-3146492.png",
    authType: "apikey",
    isPopular: true
  },
  {
    id: 3,
    name: "Salesforce",
    type: "crm",
    description: "Sync your REI leads and deals with Salesforce for better management.",
    logoUrl: "https://cdn.iconscout.com/icon/free/png-256/free-salesforce-3-761630.png",
    authType: "oauth",
    isPopular: false
  },
  {
    id: 4,
    name: "MLS",
    type: "property_data",
    description: "Access MLS listings directly within REIAnalysis for the most accurate data.",
    logoUrl: "https://cdn-icons-png.flaticon.com/512/3094/3094849.png",
    authType: "apikey",
    isPopular: true
  },
  {
    id: 5,
    name: "HubSpot",
    type: "crm",
    description: "Connect HubSpot to manage your real estate contacts and leads.",
    logoUrl: "https://cdn.iconscout.com/icon/free/png-256/free-hubspot-3772052-3151918.png",
    authType: "oauth",
    isPopular: false
  },
  {
    id: 6,
    name: "Xero",
    type: "accounting",
    description: "Sync financial data between Xero and REIAnalysis.",
    logoUrl: "https://cdn.iconscout.com/icon/free/png-256/free-xero-3521304-2944747.png",
    authType: "oauth",
    isPopular: false
  }
];

// User integrations
const userIntegrations = [
  {
    id: 1,
    providerId: 1,
    providerName: "QuickBooks",
    providerType: "accounting",
    logoUrl: "https://cdn.iconscout.com/icon/free/png-256/free-quickbooks-2-569465.png",
    status: "connected",
    lastSync: "2023-04-15T14:30:00Z"
  },
  {
    id: 2,
    providerId: 2,
    providerName: "Zillow",
    providerType: "property_data",
    logoUrl: "https://cdn.iconscout.com/icon/free/png-256/free-zillow-3770858-3146492.png",
    status: "error",
    lastSync: "2023-04-10T09:15:00Z",
    errorMessage: "API key expired"
  }
];

// Sync logs
const syncLogs = [
  {
    id: 1,
    integrationId: 1,
    providerName: "QuickBooks",
    syncType: "properties",
    status: "completed",
    startedAt: "2023-04-15T14:30:00Z",
    completedAt: "2023-04-15T14:32:00Z",
    itemsProcessed: 23,
    itemsFailed: 0
  },
  {
    id: 2,
    integrationId: 1,
    providerName: "QuickBooks",
    syncType: "expenses",
    status: "completed",
    startedAt: "2023-04-15T14:32:00Z",
    completedAt: "2023-04-15T14:35:00Z",
    itemsProcessed: 156,
    itemsFailed: 2
  },
  {
    id: 3,
    integrationId: 2,
    providerName: "Zillow",
    syncType: "listings",
    status: "failed",
    startedAt: "2023-04-10T09:15:00Z",
    completedAt: "2023-04-10T09:15:30Z",
    itemsProcessed: 5,
    itemsFailed: 15,
    errorMessage: "API key expired"
  }
];

// Validation schema for API key form
const apiKeyFormSchema = z.object({
  apiKey: z.string().min(5, "API key must be at least 5 characters").max(100)
});

type ApiKeyFormValues = z.infer<typeof apiKeyFormSchema>;

export default function IntegrationsPage() {
  useTitle("Integrations | REIAnalysis");
  const [activeTab, setActiveTab] = useState("connected");
  const [selectedProvider, setSelectedProvider] = useState<any>(null);
  const [isConnectDialogOpen, setIsConnectDialogOpen] = useState(false);

  // Initialize form with default values
  const form = useForm<ApiKeyFormValues>({
    resolver: zodResolver(apiKeyFormSchema),
    defaultValues: {
      apiKey: ""
    }
  });

  function onSubmit(data: ApiKeyFormValues) {
    console.log("API Key submitted:", data);
    // In a real implementation, you would send this data to your API
    // and then close the dialog and refresh the list
    setIsConnectDialogOpen(false);
  }

  // Get integration status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "connected":
        return <Badge className="bg-green-500"><CheckCircleIcon className="mr-1 h-3 w-3" /> Connected</Badge>;
      case "error":
        return <Badge variant="destructive"><AlertCircleIcon className="mr-1 h-3 w-3" /> Error</Badge>;
      default:
        return <Badge variant="secondary"><XCircleIcon className="mr-1 h-3 w-3" /> Disconnected</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Integrations</h1>
          <Button onClick={() => setActiveTab("available")}>
            <PlusCircleIcon className="mr-2 h-4 w-4" />
            Connect New
          </Button>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="connected">Connected</TabsTrigger>
            <TabsTrigger value="available">Available Integrations</TabsTrigger>
            <TabsTrigger value="logs">Sync Logs</TabsTrigger>
          </TabsList>
          
          <TabsContent value="connected">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {userIntegrations.length === 0 ? (
                <Card className="col-span-2">
                  <CardHeader>
                    <CardTitle>No Connected Integrations</CardTitle>
                    <CardDescription>
                      You haven't connected any integrations yet. Go to the "Available Integrations" tab to get started.
                    </CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <Button onClick={() => setActiveTab("available")}>
                      <PlusCircleIcon className="mr-2 h-4 w-4" />
                      Connect an Integration
                    </Button>
                  </CardFooter>
                </Card>
              ) : (
                userIntegrations.map((integration) => (
                  <Card key={integration.id}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 overflow-hidden rounded-md flex items-center justify-center bg-slate-100">
                          <img 
                            src={integration.logoUrl} 
                            alt={integration.providerName} 
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{integration.providerName}</CardTitle>
                          <CardDescription>
                            {integration.providerType.charAt(0).toUpperCase() + integration.providerType.slice(1).replace('_', ' ')}
                          </CardDescription>
                        </div>
                      </div>
                      {getStatusBadge(integration.status)}
                    </CardHeader>
                    <CardContent>
                      <div className="text-sm">
                        <p className="flex justify-between py-1">
                          <span className="text-muted-foreground">Last synced:</span>
                          <span>{new Date(integration.lastSync).toLocaleString()}</span>
                        </p>
                        {integration.errorMessage && (
                          <p className="flex justify-between py-1 text-red-500">
                            <span>Error:</span>
                            <span>{integration.errorMessage}</span>
                          </p>
                        )}
                      </div>
                    </CardContent>
                    <CardFooter className="justify-end space-x-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          alert(`Opening configuration for ${integration.providerName} integration.`);
                          // In a real implementation, this would open a configuration dialog or redirect to a config page
                        }}
                      >
                        <SettingsIcon className="mr-2 h-4 w-4" />
                        Configure
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => {
                          alert(`Initiating synchronization with ${integration.providerName}. This would fetch the latest data in a real implementation.`);
                          // In a real implementation, this would trigger a sync and show a loading state
                        }}
                      >
                        <RefreshCwIcon className="mr-2 h-4 w-4" />
                        Sync Now
                      </Button>
                    </CardFooter>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="available">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {providers.map((provider) => (
                <Card key={provider.id} className={
                  provider.isPopular ? 'border-primary/20 shadow-md' : ''
                }>
                  {provider.isPopular && (
                    <div className="bg-primary text-primary-foreground text-xs px-3 py-1 absolute right-4 top-0 rounded-b-md">
                      Popular
                    </div>
                  )}
                  <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                    <div className="w-10 h-10 overflow-hidden rounded-md flex items-center justify-center bg-slate-100 mr-4">
                      <img 
                        src={provider.logoUrl} 
                        alt={provider.name} 
                        className="max-w-full max-h-full object-contain"
                      />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{provider.name}</CardTitle>
                      <CardDescription>
                        {provider.type.charAt(0).toUpperCase() + provider.type.slice(1).replace('_', ' ')}
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="mt-2">
                    <p className="text-sm text-muted-foreground">
                      {provider.description}
                    </p>
                  </CardContent>
                  <CardFooter>
                    <Button 
                      className="w-full" 
                      onClick={() => {
                        setSelectedProvider(provider);
                        setIsConnectDialogOpen(true);
                      }}
                    >
                      Connect
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </TabsContent>
          
          <TabsContent value="logs">
            <Card>
              <CardHeader>
                <CardTitle>Integration Sync History</CardTitle>
                <CardDescription>
                  View the history of data synchronization between your integrations and REIAnalysis.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Provider</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Started</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {syncLogs.map((log) => {
                      const startDate = new Date(log.startedAt);
                      const endDate = log.completedAt ? new Date(log.completedAt) : new Date();
                      const durationMs = endDate.getTime() - startDate.getTime();
                      const duration = Math.round(durationMs / 1000) + 's';
                      
                      return (
                        <TableRow key={log.id}>
                          <TableCell className="font-medium">{log.providerName}</TableCell>
                          <TableCell className="capitalize">{log.syncType}</TableCell>
                          <TableCell>
                            {log.status === 'completed' ? (
                              <Badge className="bg-green-500">Completed</Badge>
                            ) : log.status === 'failed' ? (
                              <Badge variant="destructive">Failed</Badge>
                            ) : (
                              <Badge variant="secondary">In Progress</Badge>
                            )}
                          </TableCell>
                          <TableCell>{startDate.toLocaleString()}</TableCell>
                          <TableCell>{duration}</TableCell>
                          <TableCell>
                            {log.itemsProcessed} processed
                            {log.itemsFailed > 0 && `, ${log.itemsFailed} failed`}
                          </TableCell>
                          <TableCell>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => {
                                alert(`Viewing detailed logs for ${log.providerName} sync that started at ${startDate.toLocaleString()}`);
                                // In a real implementation, this would open a modal with detailed logs
                              }}
                            >
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* Connect Integration Dialog */}
      <Dialog open={isConnectDialogOpen} onOpenChange={setIsConnectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Connect {selectedProvider?.name}</DialogTitle>
            <DialogDescription>
              {selectedProvider?.authType === 'oauth' 
                ? `You'll be redirected to ${selectedProvider?.name} to authorize this connection.`
                : `Enter your ${selectedProvider?.name} API key to connect.`
              }
            </DialogDescription>
          </DialogHeader>
          
          {selectedProvider?.authType === 'apikey' ? (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="apiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>API Key</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your API key" {...field} />
                      </FormControl>
                      <FormDescription>
                        You can find your API key in your {selectedProvider?.name} account settings.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsConnectDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Connect</Button>
                </DialogFooter>
              </form>
            </Form>
          ) : (
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsConnectDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => {
                // Mock the OAuth flow
                alert(`Initiating OAuth flow for ${selectedProvider?.name}. In a real implementation, this would redirect to the provider's authentication page.`);
                
                // In a real implementation, we would redirect to the OAuth provider
                // window.location.href = `https://${selectedProvider?.name.toLowerCase()}.com/oauth/authorize?client_id=YOUR_CLIENT_ID&redirect_uri=${encodeURIComponent(window.location.origin + '/oauth/callback')}&response_type=code`;
                
                // For this demo, just close the dialog after a delay
                setTimeout(() => {
                  setIsConnectDialogOpen(false);
                }, 1500);
              }}>
                Authorize with {selectedProvider?.name}
              </Button>
            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}