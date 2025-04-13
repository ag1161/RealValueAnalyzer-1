import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckIcon, XIcon } from "lucide-react";

const pricingPlans = [
  {
    title: "Basic",
    price: "Free",
    period: "",
    description: "Perfect for beginning investors",
    features: [
      { name: "Basic NOI calculator", included: true },
      { name: "1 property analysis", included: true },
      { name: "Standard reporting", included: true },
      { name: "Advanced financial projections", included: false },
      { name: "Portfolio tracking", included: false },
    ],
    cta: "Try Free",
    ctaLink: "/auth",
    popular: false
  },
  {
    title: "Pro",
    price: "$39",
    period: "/mo",
    description: "For serious real estate investors",
    features: [
      { name: "Advanced NOI calculator", included: true },
      { name: "Up to 25 property analyses", included: true },
      { name: "Professional PDF reports", included: true },
      { name: "Advanced financial projections", included: true },
      { name: "Portfolio tracking", included: true },
    ],
    cta: "Start 14-Day Trial",
    ctaLink: "/auth",
    popular: true
  },
  {
    title: "Enterprise",
    price: "$99",
    period: "/mo",
    description: "For professional firms & teams",
    features: [
      { name: "Everything in Pro, plus:", included: true },
      { name: "Unlimited property analyses", included: true },
      { name: "Team collaboration tools", included: true },
      { name: "White-labeled reports", included: true },
      { name: "Priority support", included: true },
    ],
    cta: "Contact Sales",
    ctaLink: "/auth",
    popular: false
  }
];

export function Pricing() {
  return (
    <div id="pricing" className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold font-poppins text-darkText sm:text-4xl">
            Simple, Transparent Pricing
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            Choose the plan that works best for your investment needs.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {pricingPlans.map((plan, index) => (
            <Card 
              key={index} 
              className={`border ${plan.popular ? 'border-2 border-blue-600 relative' : 'border-gray-200'}`}
            >
              {plan.popular && (
                <div className="absolute top-0 right-0 bg-blue-600 text-white px-4 py-1 text-xs font-medium rounded-bl-lg rounded-tr-lg">
                  MOST POPULAR
                </div>
              )}
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-medium text-darkText">{plan.title}</CardTitle>
                <div className="flex items-end gap-1">
                  <span className="text-4xl font-bold font-poppins text-darkText">{plan.price}</span>
                  {plan.period && <span className="text-lg font-normal text-gray-500">{plan.period}</span>}
                </div>
                <CardDescription className="text-sm text-gray-500">
                  {plan.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center">
                      {feature.included ? (
                        <CheckIcon className="h-5 w-5 text-teal-500 mr-2" />
                      ) : (
                        <XIcon className="h-5 w-5 text-gray-400 mr-2" />
                      )}
                      <span className={feature.included ? "text-gray-600" : "text-gray-400"}>
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Link href={plan.ctaLink}>
                  {plan.popular ? (
                    <button className="w-full h-10 px-4 py-2 rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition-colors">
                      {plan.cta}
                    </button>
                  ) : plan.title === "Basic" ? (
                    <button className="w-full h-10 px-4 py-2 rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap bg-gray-200 hover:bg-gray-300 text-gray-900 font-medium text-sm transition-colors">
                      {plan.cta}
                    </button>
                  ) : (
                    <button className="w-full h-10 px-4 py-2 rounded-md inline-flex items-center justify-center gap-2 whitespace-nowrap bg-white hover:bg-gray-50 text-blue-600 border border-blue-600 font-medium text-sm transition-colors">
                      {plan.cta}
                    </button>
                  )}
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
