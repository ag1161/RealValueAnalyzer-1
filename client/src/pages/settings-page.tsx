import { useState, useEffect, useContext } from "react";
import { AuthContext } from "@/hooks/use-auth";
import DashboardLayout from "@/components/layouts/dashboard-layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Shield, Bell, User, CreditCard, Key, Save, Mail } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";

// Form schemas
const profileFormSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Please enter a valid email address"),
  name: z.string().optional(),
  company: z.string().optional(),
});

const passwordFormSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string()
}).refine(data => data.newPassword === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

const notificationFormSchema = z.object({
  emailNotifications: z.boolean(),
  marketingEmails: z.boolean(),
  propertyAlerts: z.boolean(),
  reportGeneration: z.boolean(),
  securityAlerts: z.boolean(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;
type PasswordFormValues = z.infer<typeof passwordFormSchema>;
type NotificationFormValues = z.infer<typeof notificationFormSchema>;

export default function SettingsPage() {
  // Use context directly to avoid the error in useAuth
  const context = useContext(AuthContext);
  const [userData, setUserData] = useState<any>(null);
  const [isFetching, setIsFetching] = useState(true);
  
  // Fallback mechanism to fetch user directly if context is not available
  useEffect(() => {
    // If context is available, use that data
    if (context) {
      setIsFetching(false);
      return;
    }
    
    // If no context, fetch user directly
    async function fetchUser() {
      try {
        const response = await fetch('/api/user', {
          credentials: 'include'
        });
        
        if (response.ok) {
          const userData = await response.json();
          setUserData(userData);
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setIsFetching(false);
      }
    }
    
    fetchUser();
  }, [context]);
  
  // Get user either from context or direct fetch
  const user = context?.user || userData;
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("account");
  
  // Profile form
  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      username: user?.username || "",
      email: "",
      name: "",
      company: "",
    },
  });
  
  // Password form
  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });
  
  // Notification form
  const notificationForm = useForm<NotificationFormValues>({
    resolver: zodResolver(notificationFormSchema),
    defaultValues: {
      emailNotifications: true,
      marketingEmails: false,
      propertyAlerts: true,
      reportGeneration: true,
      securityAlerts: true,
    },
  });

  const onProfileSubmit = async (data: ProfileFormValues) => {
    try {
      // Mock API call to update profile
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Profile updated",
        description: "Your profile information has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "There was an error updating your profile. Please try again.",
        variant: "destructive",
      });
    }
  };

  const onPasswordSubmit = async (data: PasswordFormValues) => {
    try {
      // Mock API call to update password
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      passwordForm.reset({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      
      toast({
        title: "Password updated",
        description: "Your password has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "There was an error updating your password. Please try again.",
        variant: "destructive",
      });
    }
  };

  const onNotificationSubmit = async (data: NotificationFormValues) => {
    try {
      // Mock API call to update notifications
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Notification preferences updated",
        description: "Your notification preferences have been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "There was an error updating your notification preferences. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Check for tab parameter in URL
  const [location] = useLocation();
  
  // Set active tab based on URL params when component mounts
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [location]);

  // Show loading state
  if (isFetching) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[500px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }
  
  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold font-poppins text-darkText">Settings</h1>
          <p className="text-gray-600">Manage your account preferences and settings</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/4">
            <Card>
              <CardContent className="p-6">
                <div className="space-y-1">
                  <Button 
                    variant={activeTab === "account" ? "default" : "ghost"} 
                    className="w-full justify-start"
                    onClick={() => setActiveTab("account")}
                  >
                    <User className="mr-2 h-4 w-4" />
                    Account
                  </Button>
                  <Button 
                    variant={activeTab === "security" ? "default" : "ghost"} 
                    className="w-full justify-start"
                    onClick={() => setActiveTab("security")}
                  >
                    <Shield className="mr-2 h-4 w-4" />
                    Security
                  </Button>
                  <Button 
                    variant={activeTab === "notifications" ? "default" : "ghost"} 
                    className="w-full justify-start"
                    onClick={() => setActiveTab("notifications")}
                  >
                    <Bell className="mr-2 h-4 w-4" />
                    Notifications
                  </Button>
                  <Button 
                    variant={activeTab === "billing" ? "default" : "ghost"} 
                    className="w-full justify-start"
                    onClick={() => setActiveTab("billing")}
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    Billing
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:w-3/4">
            {activeTab === "account" && (
              <Card>
                <CardHeader>
                  <CardTitle>Account Information</CardTitle>
                  <CardDescription>
                    Update your account information and profile details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <form onSubmit={profileForm.handleSubmit(onProfileSubmit)}>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="username">Username</Label>
                          <Input
                            id="username"
                            {...profileForm.register("username")}
                          />
                          {profileForm.formState.errors.username && (
                            <p className="text-sm text-red-500">
                              {profileForm.formState.errors.username.message}
                            </p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email Address</Label>
                          <Input
                            id="email"
                            type="email"
                            {...profileForm.register("email")}
                          />
                          {profileForm.formState.errors.email && (
                            <p className="text-sm text-red-500">
                              {profileForm.formState.errors.email.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="name">Full Name</Label>
                          <Input
                            id="name"
                            {...profileForm.register("name")}
                          />
                          {profileForm.formState.errors.name && (
                            <p className="text-sm text-red-500">
                              {profileForm.formState.errors.name.message}
                            </p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="company">Company Name</Label>
                          <Input
                            id="company"
                            {...profileForm.register("company")}
                          />
                          {profileForm.formState.errors.company && (
                            <p className="text-sm text-red-500">
                              {profileForm.formState.errors.company.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button type="submit">
                          <Save className="mr-2 h-4 w-4" />
                          Save Changes
                        </Button>
                      </div>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {activeTab === "security" && (
              <Card>
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>
                    Manage your password and security preferences
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="current-password">Current Password</Label>
                        <Input
                          id="current-password"
                          type="password"
                          {...passwordForm.register("currentPassword")}
                        />
                        {passwordForm.formState.errors.currentPassword && (
                          <p className="text-sm text-red-500">
                            {passwordForm.formState.errors.currentPassword.message}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="new-password">New Password</Label>
                          <Input
                            id="new-password"
                            type="password"
                            {...passwordForm.register("newPassword")}
                          />
                          {passwordForm.formState.errors.newPassword && (
                            <p className="text-sm text-red-500">
                              {passwordForm.formState.errors.newPassword.message}
                            </p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="confirm-password">Confirm Password</Label>
                          <Input
                            id="confirm-password"
                            type="password"
                            {...passwordForm.register("confirmPassword")}
                          />
                          {passwordForm.formState.errors.confirmPassword && (
                            <p className="text-sm text-red-500">
                              {passwordForm.formState.errors.confirmPassword.message}
                            </p>
                          )}
                        </div>
                      </div>

                      <Separator className="my-4" />

                      <div>
                        <h3 className="text-lg font-medium mb-4">Two-Factor Authentication</h3>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Two-factor authentication</p>
                            <p className="text-sm text-gray-500">Add an extra layer of security to your account</p>
                          </div>
                          <Switch id="two-factor" checked={false} />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button type="submit">
                          <Key className="mr-2 h-4 w-4" />
                          Update Password
                        </Button>
                      </div>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {activeTab === "notifications" && (
              <Card>
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                  <CardDescription>
                    Manage how and when you receive notifications
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={notificationForm.handleSubmit(onNotificationSubmit)}>
                    <div className="space-y-4">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Email Notifications</p>
                            <p className="text-sm text-gray-500">Receive notifications via email</p>
                          </div>
                          <Switch 
                            id="email-notifications" 
                            checked={notificationForm.watch("emailNotifications")}
                            onCheckedChange={(checked) => 
                              notificationForm.setValue("emailNotifications", checked)
                            }
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Property Alerts</p>
                            <p className="text-sm text-gray-500">Receive alerts about your property metrics</p>
                          </div>
                          <Switch 
                            id="property-alerts" 
                            checked={notificationForm.watch("propertyAlerts")}
                            onCheckedChange={(checked) => 
                              notificationForm.setValue("propertyAlerts", checked)
                            }
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Report Generation</p>
                            <p className="text-sm text-gray-500">Notifications when reports are generated</p>
                          </div>
                          <Switch 
                            id="report-generation" 
                            checked={notificationForm.watch("reportGeneration")}
                            onCheckedChange={(checked) => 
                              notificationForm.setValue("reportGeneration", checked)
                            }
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Security Alerts</p>
                            <p className="text-sm text-gray-500">Get alerts about security events</p>
                          </div>
                          <Switch 
                            id="security-alerts" 
                            checked={notificationForm.watch("securityAlerts")}
                            onCheckedChange={(checked) => 
                              notificationForm.setValue("securityAlerts", checked)
                            }
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Marketing Emails</p>
                            <p className="text-sm text-gray-500">Receive marketing communications from us</p>
                          </div>
                          <Switch 
                            id="marketing-emails" 
                            checked={notificationForm.watch("marketingEmails")}
                            onCheckedChange={(checked) => 
                              notificationForm.setValue("marketingEmails", checked)
                            }
                          />
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <Button type="submit">
                          <Bell className="mr-2 h-4 w-4" />
                          Save Preferences
                        </Button>
                      </div>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {activeTab === "billing" && (
              <Card>
                <CardHeader>
                  <CardTitle>Billing Information</CardTitle>
                  <CardDescription>
                    Manage your subscription and payment information
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium mb-4">Current Plan</h3>
                    <div className="bg-gray-50 p-4 rounded-md border">
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="font-medium">Professional Plan</p>
                          <p className="text-sm text-gray-500">Billed monthly</p>
                        </div>
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                          Active
                        </Badge>
                      </div>
                      <div className="mt-4 flex justify-between items-end">
                        <div>
                          <p className="text-sm text-gray-500">Next billing date</p>
                          <p className="font-medium">May 15, 2025</p>
                        </div>
                        <p className="text-xl font-bold">$49<span className="text-sm font-normal text-gray-500">/month</span></p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-4">Payment Method</h3>
                    <div className="bg-gray-50 p-4 rounded-md border">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <div className="h-10 w-14 bg-gray-200 rounded mr-3 flex items-center justify-center">
                            <CreditCard className="h-6 w-6 text-gray-700" />
                          </div>
                          <div>
                            <p className="font-medium">Visa ending in 4242</p>
                            <p className="text-sm text-gray-500">Expires 05/2026</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">Change</Button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-4">Billing History</h3>
                    <div className="bg-gray-50 rounded-md border overflow-hidden">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-100">
                          <tr>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Date
                            </th>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Amount
                            </th>
                            <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Status
                            </th>
                            <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Invoice
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          <tr>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              Apr 15, 2025
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              $49.00
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-50 text-green-700">
                                Paid
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-right">
                              <Button variant="ghost" size="sm" className="text-primary">
                                Download
                              </Button>
                            </td>
                          </tr>
                          <tr>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              Mar 15, 2025
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              $49.00
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-50 text-green-700">
                                Paid
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-right">
                              <Button variant="ghost" size="sm" className="text-primary">
                                Download
                              </Button>
                            </td>
                          </tr>
                          <tr>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              Feb 15, 2025
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              $49.00
                            </td>
                            <td className="px-4 py-3 text-sm">
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-50 text-green-700">
                                Paid
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-right">
                              <Button variant="ghost" size="sm" className="text-primary">
                                Download
                              </Button>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4">
                    <Button variant="outline" className="text-red-600 border-red-200 hover:bg-red-50">
                      Cancel Subscription
                    </Button>
                    <Button>
                      Upgrade Plan
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}