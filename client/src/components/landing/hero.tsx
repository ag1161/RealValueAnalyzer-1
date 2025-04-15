import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export function Hero() {
  const scrollToHowItWorks = (e: React.MouseEvent) => {
    e.preventDefault();
    const howItWorksSection = document.getElementById('how-it-works');
    if (howItWorksSection) {
      howItWorksSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-gradient-to-br from-blue-900 via-blue-700 to-blue-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-white">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold font-poppins sm:text-5xl sm:tracking-tight lg:text-6xl text-white">
            Make Better Real Estate Investment Decisions
          </h1>
          <p className="mt-5 text-xl text-white">
            Our powerful calculator helps you analyze properties, calculate returns, and generate professional reports to make data-driven investment decisions.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <Link href="/auth" className="inline-block">
              <button className="h-11 rounded-md px-8 inline-flex items-center justify-center gap-2 whitespace-nowrap bg-teal-500 hover:bg-teal-600 text-white font-medium text-sm transition-colors">
                Try Free Demo
              </button>
            </Link>
            <button 
              onClick={scrollToHowItWorks}
              className="h-11 rounded-md px-8 inline-flex items-center justify-center gap-2 whitespace-nowrap bg-white hover:bg-gray-50 border border-gray-200 text-gray-900 font-medium text-sm transition-colors"
            >
              See How It Works
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
