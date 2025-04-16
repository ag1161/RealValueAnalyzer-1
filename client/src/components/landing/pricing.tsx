import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "0",
    description: "Basic tools for single property analysis",
    features: [
      { name: "Up to 3 property analyses", included: true },
      { name: "Basic NOI calculation", included: true },
      { name: "Simple PDF reports", included: true },
      { name: "Standard customer support", included: true },
      { name: "Portfolio management", included: false },
      { name: "Advanced financial metrics", included: false },
      { name: "Custom branding on reports", included: false },
      { name: "Team collaboration", included: false },
    ],
    cta: "Sign Up Free",
    popular: false,
  },
  {
    name: "Pro",
    price: "29",
    description: "Advanced tools for serious investors",
    features: [
      { name: "Unlimited property analyses", included: true },
      { name: "Advanced NOI calculation", included: true },
      { name: "Comprehensive PDF reports", included: true },
      { name: "Priority customer support", included: true },
      { name: "Portfolio management", included: true },
      { name: "Advanced financial metrics", included: true },
      { name: "Custom branding on reports", included: false },
      { name: "Team collaboration", included: false },
    ],
    cta: "Get Started",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "99",
    description: "Complete solution for teams and companies",
    features: [
      { name: "Unlimited property analyses", included: true },
      { name: "Advanced NOI calculation", included: true },
      { name: "White-label PDF reports", included: true },
      { name: "24/7 dedicated support", included: true },
      { name: "Portfolio management", included: true },
      { name: "Advanced financial metrics", included: true },
      { name: "Custom branding on reports", included: true },
      { name: "Team collaboration", included: true },
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold font-poppins text-gray-900 sm:text-4xl">
            Simple, Transparent Pricing
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            Choose the right plan for your investment strategy. No hidden fees or long-term contracts.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <div 
              key={plan.name}
              className={`bg-white rounded-xl overflow-hidden border transition-shadow hover:shadow-lg ${
                plan.popular ? 'relative shadow-md border-primary' : 'border-gray-200'
              }`}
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
                  <span className="text-4xl font-bold font-poppins">${plan.price}</span>
                  <span className="ml-1 text-xl text-gray-500">/month</span>
                </div>
                <p className="mt-2 text-gray-600">{plan.description}</p>

                <Link href="/auth">
                  <Button 
                    className={`mt-6 w-full ${plan.popular ? 'bg-primary hover:bg-primary/90 text-white' : 'bg-white text-gray-900 hover:bg-gray-50 border border-gray-300'}`}
                  >
                    {plan.cta}
                  </Button>
                </Link>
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