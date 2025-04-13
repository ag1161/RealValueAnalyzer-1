import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <div className="bg-gradient-to-r from-primary to-darkText">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-white">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold font-poppins sm:text-5xl sm:tracking-tight lg:text-6xl">
            Make Better Real Estate Investment Decisions
          </h1>
          <p className="mt-5 text-xl">
            Our powerful calculator helps you analyze properties, calculate returns, and generate professional reports to make data-driven investment decisions.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Link href="/auth" className="inline-block">
              <Button size="lg" className="bg-secondary hover:bg-secondary/90 text-white font-medium">
                Try Free Demo
              </Button>
            </Link>
            <Link href="#how-it-works" className="inline-block">
              <Button size="lg" variant="outline" className="bg-white hover:bg-gray-50 text-darkText font-medium">
                See How It Works
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
