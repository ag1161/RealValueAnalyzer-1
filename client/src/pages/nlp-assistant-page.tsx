import React from 'react';
import PropertyNLPInterface from '@/components/nlp-interface/property-nlp';
import { useTitle } from '@/hooks/use-title';
import DashboardLayout from '@/components/layouts/dashboard-layout';

export default function NLPAssistantPage() {
  useTitle('REIAnalysis - NLP Property Assistant');

  return (
    <DashboardLayout>
      <div className="py-8 space-y-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Property Analysis Assistant</h1>
          <p className="text-muted-foreground">
            Use natural language to analyze properties and get investment insights
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="col-span-1 md:col-span-8">
            <PropertyNLPInterface />
          </div>
          
          <div className="col-span-1 md:col-span-4">
            <div className="bg-muted p-6 rounded-lg space-y-4">
              <h3 className="font-semibold">Why Use NLP Analysis?</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>Quick access to complex property metrics without navigating forms</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>Analyze properties in your portfolio with natural conversation</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>Get instant insights on market trends and property performance</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary">✓</span>
                  <span>Compare metrics across multiple properties easily</span>
                </li>
              </ul>
              
              <div className="mt-6 pt-4 border-t">
                <h4 className="font-medium mb-2">Coming Soon:</h4>
                <p className="text-sm text-muted-foreground">
                  Integration with your property portfolio, predictive analytics, and
                  connectivity to external market data sources.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}