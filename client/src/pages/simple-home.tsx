import { Link } from "wouter";

export default function SimpleHomePage() {
  return (
    <div className="min-h-screen bg-white">
      <header className="bg-blue-600 text-white p-4">
        <h1 className="text-2xl font-bold">REI Analysis Tool</h1>
      </header>
      
      <main className="p-8">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">Make Better Real Estate Investment Decisions</h2>
          <p className="text-lg mb-8">
            Our powerful calculator helps you analyze properties, calculate returns, 
            and generate professional reports to make data-driven investment decisions.
          </p>
          
          <div className="flex gap-4">
            <Link href="/auth">
              <button className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
                Sign In / Register
              </button>
            </Link>
            
            <Link href="/auth">
              <button className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700">
                Try Free Demo
              </button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}