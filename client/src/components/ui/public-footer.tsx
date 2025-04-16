import { Link } from "wouter";
import { 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin, 
  Mail, 
  Phone, 
  MapPin,
  ArrowRight,
  Building,
  Calculator,
  FileText,
  LineChart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PublicFooter() {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Newsletter subscription logic would go here
  };

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-16">
          <div>
            <Link href="/">
              <div className="text-xl font-bold font-poppins cursor-pointer">
                REI<span className="text-teal-500">Analysis</span>
              </div>
            </Link>
            <p className="mt-4 text-gray-400 text-sm">
              Empowering real estate investors with professional analysis tools to make data-driven investment decisions.
            </p>
            <div className="mt-6 flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors">
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold">Features</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <a href="#" className="text-gray-400 hover:text-white flex items-center transition-colors">
                  <Calculator className="h-4 w-4 mr-2" />
                  <span>ROI Calculator</span>
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white flex items-center transition-colors">
                  <LineChart className="h-4 w-4 mr-2" />
                  <span>Cash Flow Analysis</span>
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white flex items-center transition-colors">
                  <Building className="h-4 w-4 mr-2" />
                  <span>Property Management</span>
                </a>
              </li>
              <li>
                <a href="#" className="text-gray-400 hover:text-white flex items-center transition-colors">
                  <FileText className="h-4 w-4 mr-2" />
                  <span>Investment Reports</span>
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold">Company</h3>
            <ul className="mt-4 space-y-3">
              <li>
                <Link href="/about" className="text-gray-400 hover:text-white transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/team" className="text-gray-400 hover:text-white transition-colors">
                  Our Team
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-gray-400 hover:text-white transition-colors">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/careers" className="text-gray-400 hover:text-white transition-colors">
                  Careers
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-400 hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold">Subscribe</h3>
            <p className="mt-4 text-gray-400 text-sm">
              Get the latest updates and offers directly to your inbox.
            </p>
            <form onSubmit={handleSubmit} className="mt-4">
              <div className="flex">
                <Input 
                  type="email"
                  placeholder="Enter your email"
                  className="flex-grow bg-gray-800 border-gray-700 text-white focus:ring-primary focus:border-primary"
                />
                <Button type="submit" className="ml-2 bg-primary hover:bg-primary/90">
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </form>
            <div className="mt-6 space-y-2">
              <div className="flex items-center text-gray-400 text-sm">
                <Mail className="h-4 w-4 mr-2" />
                <span>info@reianalysis.com</span>
              </div>
              <div className="flex items-center text-gray-400 text-sm">
                <Phone className="h-4 w-4 mr-2" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center text-gray-400 text-sm">
                <MapPin className="h-4 w-4 mr-2" />
                <span>123 Investment Ave, New York, NY</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-400 text-sm">
            © {new Date().getFullYear()} REIAnalysis. All rights reserved.
          </div>
          <div className="mt-4 md:mt-0 flex space-x-4 text-sm text-gray-400">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Service
            </Link>
            <Link href="/cookies" className="hover:text-white transition-colors">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}