import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  HomeIcon,
  Users2Icon,
  FileTextIcon,
  SettingsIcon,
  PlusCircleIcon,
  ChevronUpIcon
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  const [location] = useLocation();
  const { user } = useAuth();
  
  const isActive = (path: string) => {
    return location === path || location.startsWith(path + "/");
  };

  const menuItems = [
    {
      icon: HomeIcon,
      title: "Dashboard",
      path: "/dashboard",
    },
    {
      icon: PlusCircleIcon,
      title: "New Analysis",
      path: "/analysis",
    },
    {
      icon: Users2Icon,
      title: "Portfolio",
      path: "/portfolio",
    },
    {
      icon: FileTextIcon,
      title: "Reports",
      path: "/reports",
    },
    {
      icon: () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-line-chart"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>,
      title: "Market Data",
      path: "/market-data",
    },
    {
      icon: () => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><circle cx="12" cy="10" r="1"/><line x1="8" y1="9" x2="8" y2="11"/><line x1="16" y1="9" x2="16" y2="11"/></svg>,
      title: "NLP Assistant",
      path: "/nlp-assistant",
    },
    {
      icon: SettingsIcon,
      title: "Settings",
      path: "/settings",
    },
  ];

  return (
    <div className="bg-white w-64 shadow-md h-screen overflow-y-auto hidden lg:block">
      <div className="px-6 py-6">
        <Link href="/">
          <a className="text-primary font-poppins font-bold text-xl">
            REI<span className="text-secondary">Analysis</span>
          </a>
        </Link>
      </div>
      <div className="mt-6">
        {menuItems.map((item, index) => (
          <div 
            key={index} 
            className={`px-6 py-3 ${isActive(item.path) 
              ? "bg-primary/10 border-l-4 border-primary" 
              : ""}`}
          >
            <Link href={item.path}>
              <a className={`flex items-center ${
                isActive(item.path) 
                  ? "text-primary font-medium" 
                  : "text-gray-600 hover:text-primary font-medium"
                }`}
              >
                <item.icon className="h-5 w-5 mr-3" />
                {item.title}
              </a>
            </Link>
          </div>
        ))}
      </div>
      
      <div className="mt-auto px-6 pt-6 pb-10 absolute bottom-0 w-full">
        <div className="bg-gray-100 rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-3">Pro plan - Renews Oct 12</p>
          <Progress value={70} className="h-2.5 bg-gray-300" />
          <div className="mt-3 text-xs text-gray-500">
            17 of 25 property analyses used
          </div>
          <Link href="/#pricing">
            <Button variant="link" className="mt-4 block text-center text-primary text-sm font-medium hover:text-blue-700 p-0 w-full">
              Upgrade Plan
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
