import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart2, LineChart, PieChart, Calculator, Building } from "lucide-react";

export function Hero() {
  const scrollToHowItWorks = (e: React.MouseEvent) => {
    e.preventDefault();
    const howItWorksSection = document.getElementById('how-it-works');
    if (howItWorksSection) {
      howItWorksSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative overflow-hidden bg-[#1A2B48]">
      <div className="absolute inset-0 bg-grid-white/[0.05] bg-[size:30px_30px]"></div>
      <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary/30 blur-[100px]"></div>
      <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-blue-500/30 blur-[100px]"></div>
      
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-28 md:py-32 lg:py-40">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="max-w-xl">
            <h1 className="text-4xl font-bold font-poppins sm:text-5xl sm:tracking-tight lg:text-6xl text-white leading-tight">
              Smarter <span className="text-primary">Real Estate</span> Investment Decisions
            </h1>
            <p className="mt-6 text-xl text-gray-300 leading-relaxed">
              REIAnalysis helps you evaluate properties, calculate returns, and generate professional reports for data-driven investment decisions.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Link href="/auth">
                <Button size="lg" className="bg-primary hover:bg-primary/90 text-white font-medium rounded-lg px-8 shadow-lg shadow-primary/25 transition-all hover:scale-105">
                  Get Started Free <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Button 
                variant="outline" 
                size="lg"
                onClick={scrollToHowItWorks}
                className="bg-white/10 hover:bg-white/20 text-white border-white/20 rounded-lg px-8"
              >
                See How It Works
              </Button>
            </div>
            
            <div className="mt-12 flex items-center gap-x-6 text-sm">
              <div className="flex -space-x-2">
                <img src="https://randomuser.me/api/portraits/men/1.jpg" alt="" className="h-8 w-8 rounded-full ring-2 ring-white" />
                <img src="https://randomuser.me/api/portraits/women/2.jpg" alt="" className="h-8 w-8 rounded-full ring-2 ring-white" />
                <img src="https://randomuser.me/api/portraits/men/3.jpg" alt="" className="h-8 w-8 rounded-full ring-2 ring-white" />
              </div>
              <div className="text-gray-400">Trusted by <span className="text-white font-medium">1,000+</span> real estate investors</div>
            </div>
          </div>
          
          <div className="relative lg:right-0 hidden lg:block">
            <div className="absolute top-0 right-0 -mt-16 -mr-16 w-40 h-40 bg-primary/20 rounded-full blur-[50px]"></div>
            <div className="relative bg-white/[0.07] backdrop-blur-lg border border-white/10 rounded-2xl shadow-2xl p-1 overflow-hidden">
              <div className="w-full aspect-square md:aspect-[4/3] bg-[#1E2C3C] rounded-xl overflow-hidden">
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-white font-semibold">Property Analysis Dashboard</h3>
                    <div className="flex space-x-2">
                      <div className="h-3 w-3 rounded-full bg-red-500"></div>
                      <div className="h-3 w-3 rounded-full bg-yellow-500"></div>
                      <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    </div>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-4 rounded-lg">
                      <div className="flex items-center text-primary">
                        <PieChart className="h-5 w-5 mr-2" />
                        <span className="text-sm font-medium">Cap Rate</span>
                      </div>
                      <div className="mt-2 text-2xl font-mono font-bold text-white">7.3%</div>
                      <div className="mt-1 text-xs text-green-400">+0.5% vs market avg</div>
                    </div>
                    
                    <div className="bg-white/5 p-4 rounded-lg">
                      <div className="flex items-center text-blue-400">
                        <BarChart2 className="h-5 w-5 mr-2" />
                        <span className="text-sm font-medium">Cash Flow</span>
                      </div>
                      <div className="mt-2 text-2xl font-mono font-bold text-white">$1,250</div>
                      <div className="mt-1 text-xs text-green-400">Monthly</div>
                    </div>
                    
                    <div className="bg-white/5 p-4 rounded-lg">
                      <div className="flex items-center text-teal-400">
                        <Calculator className="h-5 w-5 mr-2" />
                        <span className="text-sm font-medium">ROI</span>
                      </div>
                      <div className="mt-2 text-2xl font-mono font-bold text-white">12.8%</div>
                      <div className="mt-1 text-xs text-green-400">Annual</div>
                    </div>
                    
                    <div className="bg-white/5 p-4 rounded-lg">
                      <div className="flex items-center text-amber-400">
                        <Building className="h-5 w-5 mr-2" />
                        <span className="text-sm font-medium">Properties</span>
                      </div>
                      <div className="mt-2 text-2xl font-mono font-bold text-white">8</div>
                      <div className="mt-1 text-xs text-blue-400">In portfolio</div>
                    </div>
                  </div>
                  
                  <div className="mt-4 bg-white/5 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-white">Performance Trend</div>
                      <div className="text-xs text-gray-400">Last 6 months</div>
                    </div>
                    <div className="mt-3 h-20 flex items-end space-x-2">
                      <div className="w-1/6 bg-primary/40 rounded-t h-8"></div>
                      <div className="w-1/6 bg-primary/40 rounded-t h-10"></div>
                      <div className="w-1/6 bg-primary/40 rounded-t h-12"></div>
                      <div className="w-1/6 bg-primary/40 rounded-t h-10"></div>
                      <div className="w-1/6 bg-primary/40 rounded-t h-14"></div>
                      <div className="w-1/6 bg-primary rounded-t h-16"></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
