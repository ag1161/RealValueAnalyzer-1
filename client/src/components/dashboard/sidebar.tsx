import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  BarChart3Icon,
  BuildingIcon,
  ChevronDownIcon,
  CircleDollarSignIcon,
  FileTextIcon,
  HomeIcon,
  LineChartIcon,
  LucideIcon,
  MessageSquareTextIcon,
  SearchIcon,
  SettingsIcon,
  BellIcon,
  PlugIcon,
  LayoutDashboardIcon
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

interface SidebarItemProps {
  icon: LucideIcon;
  label: string;
  href: string;
  active?: boolean;
  badge?: string | number;
  submenu?: { label: string; href: string }[];
}

function SidebarItem({
  icon: Icon,
  label,
  href,
  active,
  badge,
  submenu
}: SidebarItemProps) {
  const [expanded, setExpanded] = useState(false);
  const hasSubmenu = submenu && submenu.length > 0;

  const itemClasses = cn(
    "flex items-center py-3 px-3 rounded-lg text-sm font-medium",
    "transition-colors hover:bg-primary/10",
    active ? "bg-primary/10 text-primary" : "text-gray-700"
  );

  return (
    <div>
      {hasSubmenu ? (
        <div
          onClick={() => setExpanded(!expanded)}
          className={cn(itemClasses, "cursor-pointer")}
        >
          <Icon className="mr-3 h-5 w-5" />
          <span className="flex-1">{label}</span>
          {badge && (
            <span className="ml-auto bg-primary/10 text-primary text-xs py-0.5 px-2 rounded-full">
              {badge}
            </span>
          )}
          <ChevronDownIcon
            className={cn(
              "ml-auto h-4 w-4 text-gray-500 transition-transform",
              expanded && "transform rotate-180"
            )}
          />
        </div>
      ) : (
        <Link href={href}>
          <div className={itemClasses}>
            <Icon className="mr-3 h-5 w-5" />
            <span className="flex-1">{label}</span>
            {badge && (
              <span className="ml-auto bg-primary/10 text-primary text-xs py-0.5 px-2 rounded-full">
                {badge}
              </span>
            )}
          </div>
        </Link>
      )}
      
      {hasSubmenu && expanded && (
        <div className="mt-1 ml-6 space-y-1">
          {submenu.map((item, index) => (
            <Link key={index} href={item.href}>
              <div className="block py-2 px-3 text-sm text-gray-600 hover:text-primary rounded-md hover:bg-primary/5 cursor-pointer">
                {item.label}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const [location] = useLocation();
  
  return (
    <div className="flex h-full w-full flex-col border-r bg-white">
      <div className="p-4">
        <Link href="/dashboard">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="rounded-full bg-primary/10 p-1">
              <CircleDollarSignIcon className="h-6 w-6 text-primary" />
            </div>
            <span className="text-xl font-bold">REIAnalysis</span>
          </div>
        </Link>
      </div>
      
      <div className="flex-1 overflow-auto p-4">
        <div className="space-y-1">
          <SidebarItem
            icon={LayoutDashboardIcon}
            label="Dashboard"
            href="/dashboard"
            active={location === "/dashboard" || location === "/dashboard-enhanced"}
            submenu={[
              { label: "Classic View", href: "/dashboard" },
              { label: "Enhanced View", href: "/dashboard-enhanced" }
            ]}
          />
          
          <SidebarItem
            icon={BuildingIcon}
            label="Properties"
            href="/portfolio"
            active={location === "/portfolio" || location.startsWith("/property/")}
            submenu={[
              { label: "All Properties", href: "/portfolio" },
              { label: "Add Property", href: "/property/new" }
            ]}
          />
          
          <SidebarItem
            icon={LineChartIcon}
            label="Analysis"
            href="/analysis"
            active={location === "/analysis" || location.startsWith("/analysis/")}
          />
          
          <SidebarItem
            icon={FileTextIcon}
            label="Reports"
            href="/reports"
            active={location === "/reports" || location.startsWith("/reports/")}
          />
          
          <SidebarItem
            icon={BarChart3Icon}
            label="Market Data"
            href="/market-data"
            active={location === "/market-data" || location.startsWith("/market-data/")}
          />
          
          <div className="mt-6 mb-2 px-3">
            <div className="text-xs uppercase tracking-wider text-gray-500">
              Tools
            </div>
          </div>
          
          <SidebarItem
            icon={MessageSquareTextIcon}
            label="AI Assistant"
            href="/nlp-assistant"
            active={location === "/nlp-assistant" || location.startsWith("/nlp-assistant/")}
            badge="New"
          />
          
          <SidebarItem
            icon={SearchIcon}
            label="Deal Finder"
            href="/deal-finder"
            active={location === "/deal-finder" || location.startsWith("/deal-finder/")}
            badge="New"
          />
          
          <SidebarItem
            icon={PlugIcon}
            label="Integrations"
            href="/integrations"
            active={location === "/integrations" || location.startsWith("/integrations/")}
            badge="New"
          />
          
          <SidebarItem
            icon={BellIcon}
            label="Alerts"
            href="/alerts"
            active={location === "/alerts" || location.startsWith("/alerts/")}
            badge="New"
          />
          
          <div className="mt-6 mb-2 px-3">
            <div className="text-xs uppercase tracking-wider text-gray-500">
              Settings
            </div>
          </div>
          
          <SidebarItem
            icon={SettingsIcon}
            label="Settings"
            href="/settings"
            active={location === "/settings" || location.startsWith("/settings/")}
          />
        </div>
      </div>
      
      <SubscriptionInfo />
    </div>
  );
}

// Subscription Info Component for dashboard
function SubscriptionInfo() {
  const [propertiesCount, setPropertiesCount] = useState<number>(2);
  const [planDetails, setPlanDetails] = useState<{
    name: string;
    propertyLimit: number;
  }>({ name: "Free", propertyLimit: 5 });
  const [isLoading, setIsLoading] = useState(true);
  
  // Fetch user data and properties count from API
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Get current user data
        const userResponse = await axios.get('/api/user');
        const userData = userResponse.data;
        
        if (!userData) {
          return; // Not logged in
        }
        
        // Get properties
        const propertiesResponse = await axios.get('/api/properties');
        if (propertiesResponse.data && Array.isArray(propertiesResponse.data)) {
          setPropertiesCount(propertiesResponse.data.length);
        }
        
        // Get subscription plans
        try {
          const plansResponse = await axios.get('/api/subscription-plans');
          if (plansResponse.data && Array.isArray(plansResponse.data)) {
            const currentPlan = plansResponse.data.find(plan => 
              plan.name.toLowerCase() === (userData.subscriptionPlan || "free").toLowerCase()
            );
            
            if (currentPlan) {
              setPlanDetails({
                name: currentPlan.name,
                propertyLimit: currentPlan.propertyLimit
              });
            }
          }
        } catch (planError) {
          console.error("Error fetching plans:", planError);
          // Keep default plan if there's an error
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching user data:", error);
        setIsLoading(false);
      }
    };
    
    fetchUserData();
  }, []);
  
  // Calculate usage percentage
  const usagePercentage = planDetails.propertyLimit > 0 
    ? Math.min(100, Math.round((propertiesCount / planDetails.propertyLimit) * 100)) 
    : 0;
  
  // Format plan name for display
  const displayPlanName = planDetails.name.charAt(0).toUpperCase() + planDetails.name.slice(1);
  
  if (isLoading) {
    return (
      <div className="p-4 mt-auto">
        <div className="rounded-lg border bg-card p-3 animate-pulse">
          <div className="flex items-center justify-between">
            <div>
              <div className="h-4 bg-primary/10 rounded w-20"></div>
              <div className="h-3 bg-primary/10 rounded w-24 mt-1"></div>
            </div>
            <div className="h-3 bg-primary/10 rounded w-12"></div>
          </div>
          <div className="mt-3">
            <div className="h-2 w-full rounded-full bg-primary/10"></div>
            <div className="h-3 bg-primary/10 rounded w-32 mt-1"></div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="p-4 mt-auto">
      <div className="rounded-lg border bg-card p-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">{displayPlanName} Plan</p>
            <p className="text-xs text-muted-foreground">{planDetails.propertyLimit} properties</p>
          </div>
          {displayPlanName.toLowerCase() !== "enterprise" && (
            <Link href="/settings?tab=billing">
              <div className="text-xs text-primary hover:underline cursor-pointer">
                Upgrade
              </div>
            </Link>
          )}
        </div>
        <div className="mt-3">
          <div className="h-2 w-full rounded-full bg-primary/10">
            <div 
              className="h-2 rounded-full bg-primary" 
              style={{ width: `${usagePercentage}%` }}
            ></div>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {propertiesCount} of {planDetails.propertyLimit} properties used
          </p>
        </div>
      </div>
    </div>
  );
}