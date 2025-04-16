import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

type CheckoutFormProps = {
  planName: string;
  price: number;
  billingCycle: string;
  clientSecret: string;
};

const CheckoutForm = ({ planName, price, billingCycle, clientSecret }: CheckoutFormProps) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/dashboard`,
        },
        redirect: 'if_required',
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        toast({
          title: "Payment Successful",
          description: "Thank you for your subscription!",
        });
        setLocation('/dashboard');
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast({
        title: "Payment Failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || isLoading} 
        className="w-full"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          `Pay $${price.toFixed(2)}`
        )}
      </Button>
    </form>
  );
};

type CheckoutPageProps = {
  planId?: string;
  billingCycle?: string;
};

export default function CheckoutPage({ planId = '1', billingCycle = 'monthly' }: CheckoutPageProps) {
  const [clientSecret, setClientSecret] = useState("");
  const [planDetails, setPlanDetails] = useState<{name: string, price: number} | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Get plan details
    apiRequest("GET", "/api/subscription-plans")
      .then((res) => res.json())
      .then((data) => {
        const plan = data.find((p: any) => p.id.toString() === planId);
        if (plan) {
          const price = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
          const parsedPrice = typeof price === 'string' ? parseFloat(price) : price;
          setPlanDetails({
            name: plan.name,
            price: parsedPrice
          });
          
          // If it's a free plan, activate it directly instead of creating a payment intent
          if (parsedPrice <= 0) {
            return apiRequest("POST", "/api/activate-free-subscription", { 
              planId: parseInt(planId)
            })
              .then(res => {
                // Redirect to dashboard and return a dummy response that the chain expects
                setIsLoading(false);
                setLocation('/dashboard');
                return { 
                  json: () => ({ clientSecret: "free_subscription" }) 
                } as Response;
              })
              .catch(error => {
                console.error("Error activating free subscription:", error);
                toast({
                  title: "Error",
                  description: "Failed to activate free plan. Please try again.",
                  variant: "destructive",
                });
                setIsLoading(false);
                throw error;
              });
          }
          
          // Create PaymentIntent after fetching plan details
          return apiRequest("POST", "/api/create-payment-intent", { 
            planId: parseInt(planId), 
            billingCycle 
          });
        } else {
          throw new Error("Plan not found");
        }
      })
      .then((res) => res.json())
      .then((data) => {
        setClientSecret(data.clientSecret);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Error:", error);
        toast({
          title: "Error",
          description: "Failed to load subscription details. Please try again.",
          variant: "destructive",
        });
        setIsLoading(false);
      });
  }, [planId, billingCycle, toast]);

  if (isLoading || !planDetails) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
      </div>
    );
  }

  // Make SURE to wrap the form in <Elements> which provides the stripe context.
  return (
    <div className="container max-w-2xl py-12">
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl">Complete Your Subscription</CardTitle>
          <CardDescription>
            You are subscribing to the {planDetails.name} plan ({billingCycle} billing)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {clientSecret ? (
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <CheckoutForm 
                planName={planDetails.name} 
                price={planDetails.price}
                billingCycle={billingCycle}
                clientSecret={clientSecret} 
              />
            </Elements>
          ) : (
            <div className="py-4 text-center">
              Unable to load payment form. Please try again.
            </div>
          )}
        </CardContent>
        <CardFooter className="border-t pt-6 flex justify-between">
          <Button 
            variant="outline" 
            onClick={() => setLocation('/')}
          >
            Cancel
          </Button>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">
              {billingCycle === 'annual' ? 'Annual' : 'Monthly'} billing
            </p>
            <p className="text-xl font-semibold">
              ${planDetails.price.toFixed(2)} {billingCycle === 'annual' ? '/year' : '/month'}
            </p>
            {billingCycle === 'annual' && planDetails.price > 0 && (
              <div className="mt-1 flex items-center justify-end">
                <span className="text-sm text-green-600 font-medium">20% savings applied</span>
                <div className="ml-2 bg-green-100 text-green-700 text-xs px-1.5 py-0.5 rounded">
                  Save ${(planDetails.price * 0.2).toFixed(2)}
                </div>
              </div>
            )}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}