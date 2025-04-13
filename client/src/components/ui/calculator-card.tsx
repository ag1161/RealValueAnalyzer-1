import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { InfoIcon } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface CalculatorCardProps {
  title: string;
  value: string | number;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
  };
  description?: string;
  tooltip?: string;
  isLoading?: boolean;
}

export function CalculatorCard({
  title,
  value,
  trend,
  description,
  tooltip,
  isLoading = false,
}: CalculatorCardProps) {
  return (
    <Card className="bg-gray-50 border border-gray-200 shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm text-gray-500 flex items-center">
            {title}
            {tooltip && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <InfoIcon className="h-4 w-4 ml-1 text-gray-400" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">{tooltip}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="h-8 w-1/2 animate-pulse bg-gray-200 rounded"></div>
        ) : (
          <div className="text-2xl font-mono font-medium text-darkText">
            {typeof value === "number" ? 
              value % 1 === 0 ? 
                `$${value.toLocaleString()}` : 
                `${value.toLocaleString()}%` 
              : value}
          </div>
        )}
        {description && <CardDescription className="mt-1">{description}</CardDescription>}
      </CardContent>
      {trend && (
        <CardFooter className="pt-0">
          <div className="flex items-center text-sm">
            <span className={
              trend.direction === "up" ? "text-secondary" : 
              trend.direction === "down" ? "text-accent" : 
              "text-gray-500"
            }>
              {trend.value}
            </span>
            <span className="mx-1 text-gray-500">from market average</span>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
