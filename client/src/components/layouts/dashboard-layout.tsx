import { ReactNode } from "react";
import { useLocation } from "wouter";
import { Sidebar } from "@/components/dashboard/sidebar";
import { Button } from "@/components/ui/button";
import { BellIcon, MenuIcon, UserCircleIcon } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Link } from "wouter";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [location] = useLocation();

  // Get page title based on current route
  const getPageTitle = () => {
    const path = location.split("/")[1];
    const subPath = location.split("/")[2];
    
    switch(path) {
      case "dashboard":
        return subPath === "new" ? "Enhanced Dashboard" : "Dashboard";
      case "analysis":
        return "Property Analysis";
      case "reports":
        return "Investment Reports";
      case "portfolio":
        return "Portfolio";
      case "property":
        return "Property Details";
      case "market-data":
        return "Market Data";
      case "nlp-assistant":
        return "AI Assistant";
      case "deal-finder":
        return "Deal Finder";
      case "integrations":
        return "Integrations";
      case "alerts":
        return "Alerts & Notifications";
      case "settings":
        return "Settings";
      default:
        return "Dashboard";
    }
  };

  return (
    <div className="flex min-h-screen bg-background">
      {/* Sidebar - hidden on mobile */}
      <div className="hidden md:flex md:w-64 md:flex-col">
        <Sidebar />
      </div>
      
      {/* Mobile sidebar */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden ml-2 mt-2">
            <MenuIcon />
            <span className="sr-only">Toggle menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0">
          <Sidebar />
        </SheetContent>
      </Sheet>

      {/* Main content area */}
      <div className="flex flex-col flex-1">
        {/* Top navigation */}
        <header className="sticky top-0 z-10 bg-background border-b h-16 flex items-center justify-between px-4 md:px-6">
          <h1 className="text-xl font-semibold">{getPageTitle()}</h1>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="relative">
              <BellIcon className="h-5 w-5" />
              <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-red-500"></span>
              <span className="sr-only">Notifications</span>
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <UserCircleIcon className="h-6 w-6" />
                  <span className="sr-only">User menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <Link href="/settings">Profile Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link href="/settings?tab=billing">Subscription</Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link href="/auth?logout=true">Logout</Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        
        {/* Main content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}