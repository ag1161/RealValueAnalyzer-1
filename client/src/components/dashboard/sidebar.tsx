import { useState } from "react";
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
            active={location === "/analysis"}
          />
          
          <SidebarItem
            icon={FileTextIcon}
            label="Reports"
            href="/reports"
            active={location === "/reports"}
          />
          
          <SidebarItem
            icon={BarChart3Icon}
            label="Market Data"
            href="/market-data"
            active={location === "/market-data"}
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
            active={location === "/nlp-assistant"}
            badge="New"
          />
          
          <SidebarItem
            icon={SearchIcon}
            label="Deal Finder"
            href="/deal-finder"
            active={location === "/deal-finder"}
            badge="New"
          />
          
          <SidebarItem
            icon={PlugIcon}
            label="Integrations"
            href="/integrations"
            active={location === "/integrations"}
            badge="New"
          />
          
          <SidebarItem
            icon={BellIcon}
            label="Alerts"
            href="/alerts"
            active={location === "/alerts"}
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
            active={location === "/settings"}
          />
        </div>
      </div>
      
      <div className="p-4 mt-auto">
        <div className="rounded-lg border bg-card p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Free Plan</p>
              <p className="text-xs text-muted-foreground">5 properties</p>
            </div>
            <Link href="/settings?tab=billing">
              <div className="text-xs text-primary hover:underline cursor-pointer">
                Upgrade
              </div>
            </Link>
          </div>
          <div className="mt-3">
            <div className="h-2 w-full rounded-full bg-primary/10">
              <div className="h-2 w-2/5 rounded-full bg-primary"></div>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              2 of 5 properties used
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}