import React, { useState } from "react";
import { Bell, X, Check, AlertCircle, Info, ChevronRight, Home, DollarSign, LineChart, TrendingDown, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

// Sample notifications data (would be fetched from API in real implementation)
const sampleNotifications = [
  {
    id: "1",
    type: "price_drop",
    title: "Price Drop Alert",
    message: "Property at 123 Main St has dropped in price by 7%",
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    read: false,
    actionUrl: "/property/123",
    actionText: "View Property"
  },
  {
    id: "2",
    type: "cap_rate_increase",
    title: "Cap Rate Opportunity",
    message: "Properties in Austin, TX now have an average cap rate of 7.2%",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
    read: false,
    actionUrl: "/market-data?location=Austin,TX",
    actionText: "View Market Data"
  },
  {
    id: "3",
    type: "system",
    title: "Report Generated",
    message: "Your investment analysis report for 456 Oak Avenue is ready",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    read: true,
    actionUrl: "/reports/789",
    actionText: "View Report"
  },
  {
    id: "4", 
    type: "cash_flow_threshold",
    title: "Cash Flow Opportunity",
    message: "New property listing with projected monthly cash flow of $1,250",
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48), // 2 days ago
    read: true,
    actionUrl: "/property/456",
    actionText: "View Property"
  }
];

interface NotificationCenterProps {
  className?: string;
}

export function NotificationCenter({ className }: NotificationCenterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(sampleNotifications);
  
  const unreadCount = notifications.filter(n => !n.read).length;
  
  const handleMarkAsRead = (notificationId: string) => {
    setNotifications(notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    ));
  };
  
  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };
  
  const handleDismissNotification = (notificationId: string) => {
    setNotifications(notifications.filter(n => n.id !== notificationId));
  };
  
  // Helper function to format timestamp
  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - timestamp.getTime();
    const diffMins = Math.round(diffMs / (1000 * 60));
    const diffHours = Math.round(diffMs / (1000 * 60 * 60));
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffMins < 60) {
      return `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    }
  };
  
  // Helper function to get icon for notification type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "price_drop":
        return <TrendingDown className="h-5 w-5 text-blue-500" />;
      case "cap_rate_increase":
        return <TrendingUp className="h-5 w-5 text-green-500" />;
      case "cash_flow_threshold":
        return <DollarSign className="h-5 w-5 text-amber-500" />;
      case "market_conditions":
        return <LineChart className="h-5 w-5 text-purple-500" />;
      case "system":
        return <Info className="h-5 w-5 text-gray-500" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-500" />;
    }
  };
  
  return (
    <div className={cn("relative", className)}>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-red-500 text-[10px] font-medium text-white flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </Button>

      {isOpen && (
        <Card className="absolute right-0 mt-1 w-80 sm:w-96 max-h-[calc(100vh-100px)] overflow-hidden flex flex-col z-50">
          <div className="p-4 border-b flex items-center justify-between bg-gray-50">
            <h3 className="font-semibold">Notifications</h3>
            <div className="flex items-center space-x-2">
              {unreadCount > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleMarkAllAsRead}
                  className="text-xs h-8"
                >
                  Mark all as read
                </Button>
              )}
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={() => setIsOpen(false)}
                className="h-6 w-6"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="overflow-y-auto max-h-[400px]">
            {notifications.length === 0 ? (
              <div className="p-6 text-center">
                <Bell className="h-10 w-10 text-gray-300 mx-auto mb-2" />
                <p className="text-gray-500">No notifications</p>
              </div>
            ) : (
              <div className="divide-y">
                {notifications.map(notification => (
                  <div 
                    key={notification.id} 
                    className={cn(
                      "p-4 hover:bg-gray-50 transition-colors relative", 
                      !notification.read && "bg-blue-50/50"
                    )}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-0.5">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <p className={cn(
                            "text-sm font-medium",
                            !notification.read && "text-blue-600"
                          )}>
                            {notification.title}
                          </p>
                          <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
                            {formatTimestamp(notification.timestamp)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-0.5 line-clamp-2">
                          {notification.message}
                        </p>
                        <div className="mt-2 flex justify-between items-center">
                          <Link href={notification.actionUrl}>
                            <Button 
                              variant="link" 
                              size="sm" 
                              className="h-auto p-0 font-medium"
                              onClick={() => {
                                handleMarkAsRead(notification.id);
                                setIsOpen(false);
                              }}
                            >
                              {notification.actionText}
                              <ChevronRight className="h-3 w-3 ml-1" />
                            </Button>
                          </Link>
                          <div className="flex space-x-1">
                            {!notification.read && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6"
                                onClick={() => handleMarkAsRead(notification.id)}
                                title="Mark as read"
                              >
                                <Check className="h-3 w-3" />
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6"
                              onClick={() => handleDismissNotification(notification.id)}
                              title="Dismiss"
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="p-3 border-t bg-gray-50 text-center">
            <Link href="/alerts">
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-xs w-full"
                onClick={() => setIsOpen(false)}
              >
                Manage Notification Settings
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}