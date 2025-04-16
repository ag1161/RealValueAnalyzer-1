import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Send } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { apiRequest, queryClient } from '@/lib/queryClient';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type Message = {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
};

type NLPResponse = {
  text: string;
  intent: string;
  entities: Record<string, any>;
  propertyData?: Record<string, any>;
};

export default function PropertyNLPInterface() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: 'Hello! I\'m your real estate analysis assistant. Ask me questions about properties, calculations, or market data.',
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  
  const [input, setInput] = useState('');
  const [activeTab, setActiveTab] = useState('chat');

  // This would connect to our future NLP processing endpoint
  const processQueryMutation = useMutation({
    mutationFn: async (query: string): Promise<NLPResponse> => {
      // For now, we'll simulate NLP responses with some basic pattern matching
      // In the future, this would connect to a real NLP backend
      const simulateNLPResponse = (query: string): NLPResponse => {
        const lowercaseQuery = query.toLowerCase();
        
        // Basic intent detection
        let intent = 'unknown';
        let entities: Record<string, any> = {};
        let responseText = '';
        
        if (lowercaseQuery.includes('cap rate') || lowercaseQuery.includes('roi')) {
          intent = 'calculate_metric';
          
          if (lowercaseQuery.includes('cap rate')) {
            entities.metric = 'cap_rate';
            responseText = 'The cap rate is calculated by dividing the net operating income (NOI) by the property value. For your selected property, the cap rate is approximately 5.8%.';
          } else if (lowercaseQuery.includes('roi')) {
            entities.metric = 'roi';
            responseText = 'Return on Investment (ROI) is calculated by dividing the annual return by the initial investment. For your selected property, the projected ROI is 12.5% annually.';
          }
        } 
        else if (lowercaseQuery.includes('cash flow') || lowercaseQuery.includes('income')) {
          intent = 'property_finances';
          
          if (lowercaseQuery.includes('cash flow')) {
            entities.aspect = 'cash_flow';
            responseText = 'Based on current rental income and expenses, the monthly cash flow for this property is estimated at $1,250.';
          } else if (lowercaseQuery.includes('income')) {
            entities.aspect = 'income';
            responseText = 'The gross rental income for this property is $3,600 per month, with a net operating income of $2,800 after expenses.';
          }
        }
        else if (lowercaseQuery.includes('market') || lowercaseQuery.includes('trends')) {
          intent = 'market_analysis';
          responseText = 'The current market shows a 3.5% annual appreciation in the selected area. Rental rates have increased by 2.8% year-over-year.';
        }
        else if (lowercaseQuery.includes('mortgage') || lowercaseQuery.includes('loan') || lowercaseQuery.includes('financing')) {
          intent = 'financing';
          responseText = 'For a $350,000 property with 20% down and a 30-year fixed-rate mortgage at 4.5%, your monthly payment would be approximately $1,520.';
        }
        else {
          responseText = 'I\'m not sure how to answer that. Try asking about cap rates, cash flow, market trends, or financing options.';
        }
        
        return {
          text: responseText,
          intent,
          entities
        };
      };
      
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      return simulateNLPResponse(query);
    },
    onSuccess: (data) => {
      // Add response to messages
      setMessages(prev => [
        ...prev,
        {
          id: Date.now().toString(),
          text: data.text,
          isUser: false,
          timestamp: new Date()
        }
      ]);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      text: input,
      isUser: true,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    
    // Process query
    processQueryMutation.mutate(input);
    
    // Clear input
    setInput('');
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>Property Analysis Assistant</CardTitle>
        <CardDescription>
          Use natural language to analyze properties and get insights
        </CardDescription>
        <Tabs defaultValue="chat" className="w-full" onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="chat">Conversation</TabsTrigger>
            <TabsTrigger value="examples">Example Questions</TabsTrigger>
          </TabsList>
          
          <TabsContent value="examples" className="space-y-4 py-2">
            <div className="space-y-2">
              <h3 className="text-sm font-medium">Try asking questions like:</h3>
              <ul className="list-disc pl-5 space-y-1">
                <li className="text-sm">What is the cap rate for this property?</li>
                <li className="text-sm">Calculate the monthly cash flow</li>
                <li className="text-sm">What's the current market trend in this area?</li>
                <li className="text-sm">What would the mortgage payment be?</li>
                <li className="text-sm">Analyze the ROI for this investment</li>
              </ul>
            </div>
          </TabsContent>
        </Tabs>
      </CardHeader>
      
      <CardContent className={activeTab === "chat" ? "block" : "hidden"}>
        <div className="h-[400px] overflow-y-auto mb-4 space-y-4 p-4 border rounded-md">
          {messages.map((message) => (
            <div 
              key={message.id}
              className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div 
                className={`max-w-[80%] p-3 rounded-lg ${
                  message.isUser 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted'
                }`}
              >
                <p>{message.text}</p>
                <p className="text-xs mt-1 opacity-70">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
          {processQueryMutation.isPending && (
            <div className="flex justify-start">
              <div className="max-w-[80%] p-3 rounded-lg bg-muted">
                <p className="animate-pulse">Thinking...</p>
              </div>
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className={activeTab === "chat" ? "block" : "hidden"}>
        <form onSubmit={handleSubmit} className="flex w-full space-x-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about property analysis..."
            className="flex-1"
            disabled={processQueryMutation.isPending}
          />
          <Button type="submit" disabled={!input.trim() || processQueryMutation.isPending}>
            <Send className="h-4 w-4" />
            <span className="sr-only">Send</span>
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}