import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Menu, X, LineChart, Building, Calculator, User, FileText } from "lucide-react";

export function PublicHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [location] = useLocation();

  const scrollToSection = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    
    // If not on homepage, navigate to homepage first
    if (location !== '/') {
      window.location.href = '/#' + id;
      return;
    }
    
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="bg-white/90 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <a 
                href="#" 
                onClick={(e) => {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-primary font-poppins font-bold text-xl cursor-pointer"
              >
                REI<span className="text-teal-500">Analysis</span>
              </a>
            </div>
            <div className="hidden sm:ml-8 sm:flex sm:space-x-8">
              <Link href="/" className="text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 border-primary text-sm font-medium transition-colors">
                Home
              </Link>
              <a 
                href="#features" 
                onClick={(e) => scrollToSection('features', e)}
                className="text-gray-600 hover:text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-gray-300 text-sm font-medium cursor-pointer transition-colors"
              >
                <LineChart className="mr-1.5 h-4 w-4" />
                Features
              </a>
              <a 
                href="#howItWorks" 
                onClick={(e) => scrollToSection('how-it-works', e)}
                className="text-gray-600 hover:text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-gray-300 text-sm font-medium cursor-pointer transition-colors"
              >
                <Calculator className="mr-1.5 h-4 w-4" />
                How It Works
              </a>
              <a 
                href="#pricing" 
                onClick={(e) => scrollToSection('pricing', e)}
                className="text-gray-600 hover:text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-gray-300 text-sm font-medium cursor-pointer transition-colors"
              >
                <Building className="mr-1.5 h-4 w-4" />
                Pricing
              </a>
              <Link
                href="/documentation"
                className="text-gray-600 hover:text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 border-transparent hover:border-gray-300 text-sm font-medium transition-colors"
              >
                <FileText className="mr-1.5 h-4 w-4" />
                Documentation
              </Link>
            </div>
          </div>
          
          <div className="hidden sm:ml-6 sm:flex sm:items-center sm:space-x-4">
            <Link href="/auth" className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium transition-colors">
              Log in
            </Link>
            <Link href="/auth">
              <Button className="bg-primary hover:bg-primary/90 text-white px-5 py-2 rounded-lg text-sm font-medium transition-all hover:shadow-md">
                <User className="mr-1.5 h-4 w-4" />
                Sign up Free
              </Button>
            </Link>
          </div>
          
          <div className="flex items-center sm:hidden">
            <Button
              variant="ghost"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 focus:outline-none"
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? (
                <X className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Menu className="h-6 w-6" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="sm:hidden bg-white border-b border-gray-100 shadow-lg rounded-b-xl">
          <div className="pt-2 pb-3 space-y-1">
            <Link 
              href="/" 
              className="flex items-center pl-4 pr-4 py-2 text-base font-medium text-primary border-l-4 border-primary bg-primary/5" 
              onClick={() => setIsMenuOpen(false)}
            >
              Home
            </Link>
            <a 
              href="#features" 
              className="flex items-center pl-4 pr-4 py-2 text-base font-medium text-gray-600 hover:text-gray-900 border-l-4 border-transparent hover:border-gray-300 hover:bg-gray-50"
              onClick={(e) => {
                setIsMenuOpen(false);
                scrollToSection('features', e);
              }}
            >
              <LineChart className="mr-2 h-5 w-5" />
              Features
            </a>
            <a 
              href="#howItWorks" 
              className="flex items-center pl-4 pr-4 py-2 text-base font-medium text-gray-600 hover:text-gray-900 border-l-4 border-transparent hover:border-gray-300 hover:bg-gray-50"
              onClick={(e) => {
                setIsMenuOpen(false);
                scrollToSection('how-it-works', e);
              }}
            >
              <Calculator className="mr-2 h-5 w-5" />
              How It Works
            </a>
            <a 
              href="#pricing" 
              className="flex items-center pl-4 pr-4 py-2 text-base font-medium text-gray-600 hover:text-gray-900 border-l-4 border-transparent hover:border-gray-300 hover:bg-gray-50"
              onClick={(e) => {
                setIsMenuOpen(false);
                scrollToSection('pricing', e);
              }}
            >
              <Building className="mr-2 h-5 w-5" />
              Pricing
            </a>
            <Link
              href="/documentation"
              className="flex items-center pl-4 pr-4 py-2 text-base font-medium text-gray-600 hover:text-gray-900 border-l-4 border-transparent hover:border-gray-300 hover:bg-gray-50"
              onClick={() => setIsMenuOpen(false)}
            >
              <FileText className="mr-2 h-5 w-5" />
              Documentation
            </Link>
          </div>
          <div className="pt-4 pb-5 border-t border-gray-200">
            <div className="flex flex-col space-y-3 px-5">
              <Link 
                href="/auth" 
                className="block px-4 py-2 text-base font-medium text-center text-gray-600 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-lg" 
                onClick={() => setIsMenuOpen(false)}
              >
                Log in
              </Link>
              <Link 
                href="/auth" 
                className="block px-4 py-2 text-base font-medium text-center text-white bg-primary hover:bg-primary/90 rounded-lg shadow-sm" 
                onClick={() => setIsMenuOpen(false)}
              >
                Sign up Free
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}