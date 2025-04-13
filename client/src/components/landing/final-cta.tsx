import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export function FinalCTA() {
  return (
    <div className="bg-primary py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl font-bold font-poppins text-white sm:text-4xl">
          Ready to make smarter investment decisions?
        </h2>
        <p className="mt-4 text-xl text-blue-100 max-w-3xl mx-auto">
          Join thousands of investors using our platform to analyze properties and maximize returns.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
          <Link href="/auth">
            <Button 
              size="lg" 
              variant="outline" 
              className="bg-white hover:bg-gray-100 text-primary font-medium"
            >
              Start Free Trial
            </Button>
          </Link>
          <Link href="/auth">
            <Button 
              size="lg" 
              variant="outline" 
              className="bg-transparent hover:bg-blue-700 text-white border border-white font-medium"
            >
              Schedule a Demo
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
