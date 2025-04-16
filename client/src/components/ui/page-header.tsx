import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { useLocation } from "wouter";

export interface PageHeaderProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  showBackButton?: boolean;
}

export function PageHeader({ title, description, icon, showBackButton }: PageHeaderProps) {
  const [, navigate] = useLocation();
  
  return (
    <div className="mb-6">
      {showBackButton && (
        <Button 
          variant="ghost" 
          size="sm" 
          className="mb-2 pl-0 hover:bg-transparent"
          onClick={() => navigate(-1)}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back
        </Button>
      )}
      <div className="flex items-center gap-2">
        {icon && <div className="text-primary">{icon}</div>}
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      </div>
      {description && (
        <p className="text-muted-foreground mt-1">{description}</p>
      )}
    </div>
  );
}