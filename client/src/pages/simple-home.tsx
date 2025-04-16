import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function SimpleHomePage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold text-primary">REI<span className="text-green-500">Analysis</span></div>
            <div className="flex space-x-4">
              <Link href="/auth">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>
      
      <main>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900">Welcome to REI Analysis</h1>
            <p className="mt-4 text-xl text-gray-600">
              Your tool for professional real estate investment analysis
            </p>
            <div className="mt-8">
              <Link href="/auth">
                <Button size="lg" className="mx-auto">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}