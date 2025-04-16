import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Check, X, Briefcase, CheckCircle, Star, BuildingIcon, Users, Crown, Clock, FileCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

// Pricing plan data with feature icons
const plans = [
  {
    name: "Free",
    price: "0",
    description: "Basic tools for single property analysis",
    features: [
      { name: "Up to 3 property analyses", included: true, icon: BuildingIcon },
      { name: "Basic NOI calculation", included: true, icon: CheckCircle },
      { name: "Simple PDF reports", included: true, icon: FileCheck },
      { name: "Standard customer support", included: true, icon: Clock },
      { name: "Portfolio management", included: false, icon: Briefcase },
      { name: "Advanced financial metrics", included: false, icon: Crown },
      { name: "Custom branding on reports", included: false, icon: Star },
      { name: "Team collaboration", included: false, icon: Users },
    ],
    cta: "Sign Up Free",
    popular: false,
  },
  {
    name: "Pro",
    price: "29",
    description: "Advanced tools for serious investors",
    features: [
      { name: "Unlimited property analyses", included: true, icon: BuildingIcon },
      { name: "Advanced NOI calculation", included: true, icon: CheckCircle },
      { name: "Comprehensive PDF reports", included: true, icon: FileCheck },
      { name: "Priority customer support", included: true, icon: Clock },
      { name: "Portfolio management", included: true, icon: Briefcase },
      { name: "Advanced financial metrics", included: true, icon: Crown },
      { name: "Custom branding on reports", included: false, icon: Star },
      { name: "Team collaboration", included: false, icon: Users },
    ],
    cta: "Get Started",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "99",
    description: "Complete solution for teams and companies",
    features: [
      { name: "Unlimited property analyses", included: true, icon: BuildingIcon },
      { name: "Advanced NOI calculation", included: true, icon: CheckCircle },
      { name: "White-label PDF reports", included: true, icon: FileCheck },
      { name: "24/7 dedicated support", included: true, icon: Clock },
      { name: "Portfolio management", included: true, icon: Briefcase },
      { name: "Advanced financial metrics", included: true, icon: Crown },
      { name: "Custom branding on reports", included: true, icon: Star },
      { name: "Team collaboration", included: true, icon: Users },
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

export function PricingNew() {
  const { toast } = useToast();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  
  // Use optional chaining with the auth hook to make it work even if AuthProvider isn't available
  const auth = (() => {
    try {
      return useAuth();
    } catch (error) {
      // Return a default object if AuthProvider is not available
      return { user: null };
    }
  })();
  
  const { user } = auth;
  const [, setLocation] = useLocation();
  
  // Calculate annual price with 20% discount
  const getPrice = (basePrice: string, cycle: 'monthly' | 'annual') => {
    const price = parseInt(basePrice);
    if (cycle === 'annual') {
      return (price * 12 * 0.8).toFixed(0); // 20% discount
    }
    return basePrice;
  };
  
  // Helper to get plan ID from name
  const getPlanId = (planName: string): string => {
    switch (planName.toLowerCase()) {
      case 'free': return '1';
      case 'pro': return '2';
      case 'enterprise': return '3';
      default: return '1';
    }
  };
  
  // Handle user validation for subscription (for any plan including free)
  const handleSubscribe = (planName: string, event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation(); // Prevent triggering the parent div's onClick
    setSelectedPlan(planName);
    
    // Add ripple effect
    const button = event.currentTarget;
    const circle = document.createElement('span');
    const diameter = Math.max(button.clientWidth, button.clientHeight);
    
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.position = 'absolute';
    circle.style.borderRadius = '50%';
    circle.style.transform = 'translate(-50%, -50%)';
    circle.style.backgroundColor = 'rgba(255, 255, 255, 0.3)';
    circle.style.left = `${event.clientX - button.getBoundingClientRect().left}px`;
    circle.style.top = `${event.clientY - button.getBoundingClientRect().top}px`;
    circle.style.animation = 'ripple 600ms linear';
    
    button.appendChild(circle);
    
    // Choose the correct action based on user authentication status and plan type
    if (user) {
      // User is logged in - direct to checkout for paid plans
      if (planName.toLowerCase() !== 'free') {
        // For paid plans, redirect to checkout
        const planId = getPlanId(planName);
        setTimeout(() => {
          circle.remove();
          setLocation(`/checkout/${planId}/${billingCycle}`);
        }, 600);
      } else {
        // For free plan, update subscription directly
        toast({
          title: "Free Plan Activated",
          description: "You've successfully subscribed to the Free plan.",
          variant: "default",
        });
        
        setTimeout(() => {
          circle.remove();
          setLocation('/dashboard');
        }, 600);
      }
    } else {
      // User is not logged in - redirect to auth page
      // Customize message based on plan type
      const toastTitle = planName === "Free" 
        ? "Registration Required" 
        : "Sign Up Required";
        
      const toastMessage = planName === "Free"
        ? "Please create an account to get started with the Free plan. All plans require registration."
        : `Please create an account or log in to subscribe to the ${planName} plan.`;
      
      // Show signup required toast
      toast({
        title: toastTitle,
        description: toastMessage,
        variant: "default",
      });
      
      // Remove the ripple and redirect to auth
      setTimeout(() => {
        circle.remove();
        setLocation(`/auth?plan=${planName}&cycle=${billingCycle}`);
      }, 600);
    }
  };
  
  return (
    <section id="pricing" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold font-poppins text-gray-900 sm:text-4xl">
            Simple, Transparent Pricing
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            Choose the right plan for your investment strategy. No hidden fees or long-term contracts.
          </p>
          <div className="mt-6 bg-blue-50 text-blue-800 px-4 py-3 rounded-lg inline-flex items-center shadow-sm border border-blue-100">
            <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-medium">All plans require registration to ensure a personalized experience.</span>
          </div>
        </div>
        
        {/* Billing cycle toggle with savings highlight */}
        <div className="flex flex-col items-center mb-12">
          <div className="mb-3 text-center">
            <p className="text-base text-gray-600 mb-2">Choose your billing cycle:</p>
            <div className="inline-flex items-center">
              <span className="text-sm font-medium mr-3">Pay Monthly</span>
              <div className="bg-white p-1 rounded-full border border-gray-200 inline-flex shadow-sm">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`py-2 px-6 rounded-full text-sm font-medium transition-colors ${
                    billingCycle === 'monthly' 
                      ? 'bg-primary text-white shadow-sm' 
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('annual')}
                  className={`py-2 px-6 rounded-full text-sm font-medium transition-colors ${
                    billingCycle === 'annual' 
                      ? 'bg-primary text-white shadow-sm' 
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Annual
                </button>
              </div>
              <span className="text-sm font-medium ml-3">Pay Yearly</span>
            </div>
          </div>
          
          {billingCycle === 'annual' ? (
            <div className="bg-green-50 text-green-700 border border-green-200 rounded-lg px-4 py-2 flex items-center shadow-sm">
              <svg className="h-5 w-5 mr-2 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span className="font-medium">Save 20% with annual billing</span>
            </div>
          ) : (
            <div className="bg-blue-50 text-blue-700 border border-blue-200 rounded-lg px-4 py-2 flex items-center shadow-sm opacity-80 hover:opacity-100 transition-opacity cursor-pointer" onClick={() => setBillingCycle('annual')}>
              <svg className="h-5 w-5 mr-2 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <span className="font-medium">Switch to annual billing and save 20%</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div 
              key={plan.name}
              className={`bg-white rounded-xl overflow-hidden border transition-all duration-300 hover:shadow-lg cursor-pointer ${
                plan.popular ? 'relative shadow-md border-primary transform hover:-translate-y-1' : 'border-gray-200 hover:-translate-y-1'
              } ${selectedPlan === plan.name ? 'ring-2 ring-primary ring-offset-2' : ''}`}
              onClick={() => setSelectedPlan(plan.name)}
            >
              {plan.popular && (
                <div className="absolute top-0 right-0">
                  <div className="bg-primary text-white text-xs font-bold uppercase py-1 px-3 rounded-bl-lg">
                    Most Popular
                  </div>
                </div>
              )}
              
              <div className="p-8">
                <h3 className="text-xl font-bold font-poppins text-gray-900">{plan.name}</h3>
                <div className="mt-4 flex items-baseline">
                  <span className="text-4xl font-bold font-poppins">
                    ${getPrice(plan.price, billingCycle)}
                  </span>
                  <span className="ml-1 text-xl text-gray-500">
                    {billingCycle === 'monthly' ? '/month' : '/year'}
                  </span>
                </div>
                {billingCycle === 'annual' && plan.price !== '0' && (
                  <div className="mt-1 flex items-center">
                    <span className="text-sm text-green-600 font-medium">Save ${(parseInt(plan.price) * 12 * 0.2).toFixed(0)} per year</span>
                    <div className="ml-2 bg-green-100 text-green-700 text-xs px-1.5 py-0.5 rounded">20% off</div>
                  </div>
                )}
                {billingCycle === 'monthly' && plan.price !== '0' && (
                  <div className="mt-1 text-sm text-gray-500">
                    <span>Annual billing available</span>
                  </div>
                )}
                <p className="mt-2 text-gray-600">{plan.description}</p>

                <Button 
                  className={`mt-6 w-full relative overflow-hidden transition-all duration-300 ${
                    plan.popular 
                      ? 'bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-primary/30' 
                      : 'bg-white text-gray-900 hover:bg-gray-50 border border-gray-300 hover:border-primary hover:text-primary'
                  }`}
                  onClick={(e) => handleSubscribe(plan.name, e)}
                >
                  {selectedPlan === plan.name ? `Continue with ${plan.name}` : plan.cta}
                </Button>
              </div>
              
              <div className="px-8 pb-8">
                <h4 className="text-sm font-medium text-gray-900 mb-4">What's included:</h4>
                <ul className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      {feature.included ? (
                        <Check className="h-5 w-5 text-green-500 flex-shrink-0 mr-3" />
                      ) : (
                        <X className="h-5 w-5 text-gray-400 flex-shrink-0 mr-3" />
                      )}
                      <span className={`text-sm ${feature.included ? 'text-gray-700' : 'text-gray-500'}`}>
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <div className="inline-flex items-center p-4 bg-white rounded-lg shadow-sm border border-gray-100">
            <div className="flex-shrink-0 mr-4 bg-blue-50 h-12 w-12 rounded-full flex items-center justify-center">
              <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="text-left">
              <h5 className="text-sm font-medium text-gray-900">Need a custom solution?</h5>
              <p className="text-sm text-gray-600">
                Contact our sales team at <a href="mailto:sales@reianalysis.com" className="text-primary font-medium">sales@reianalysis.com</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}