import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export function FinalCTA() {
  return (
    <section className="py-24 bg-gradient-to-br from-primary/90 to-blue-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold font-poppins text-white sm:text-4xl">
            Ready to transform your real estate investment strategy?
          </h2>
          <p className="mt-4 text-xl text-white/90">
            Join thousands of investors making data-driven decisions with REIAnalysis.
          </p>
          
          <div className="mt-8 flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link href="/auth">
              <Button className="bg-white text-primary hover:bg-gray-100 text-lg font-medium px-8 py-6 rounded-xl shadow-lg hover:shadow-xl transition-all">
                Get Started Free
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
          
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-white">
            <div>
              <div className="text-4xl font-bold">1000+</div>
              <div className="text-white/80 text-sm">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold">10k+</div>
              <div className="text-white/80 text-sm">Properties Analyzed</div>
            </div>
            <div>
              <div className="text-4xl font-bold">99%</div>
              <div className="text-white/80 text-sm">Customer Satisfaction</div>
            </div>
            <div>
              <div className="text-4xl font-bold">$2B+</div>
              <div className="text-white/80 text-sm">In Property Value</div>
            </div>
          </div>
          
          <div className="mt-12 text-center">
            <div className="inline-flex flex-col items-center">
              <div className="grid grid-cols-5 gap-2">
                {[...Array(5)].map((_, i) => (
                  <svg 
                    key={i} 
                    className="h-6 w-6 text-yellow-300 fill-current"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                  </svg>
                ))}
              </div>
              <p className="mt-2 text-white/90 text-sm">
                4.9 out of 5 stars from over 500 reviews
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}