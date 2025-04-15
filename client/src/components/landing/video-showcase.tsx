import { useState } from "react";

export function VideoShowcase() {
  const [videoLoaded, setVideoLoaded] = useState(false);
  
  return (
    <section className="py-20 bg-gray-50" id="video-showcase">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold font-poppins text-gray-900 sm:text-4xl">
            See Our Tool in Action
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            Watch how our platform helps real estate investors make smarter decisions through comprehensive analysis.
          </p>
        </div>
        
        <div className="relative mx-auto max-w-4xl rounded-lg shadow-xl overflow-hidden">
          {!videoLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}
          
          <div className="aspect-w-16 aspect-h-9">
            <iframe 
              className="w-full h-full"
              src="https://www.youtube.com/embed/NpEaa2P7qZI?rel=0" 
              title="Real Estate Investment Analysis Tool Demo"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
              allowFullScreen
              onLoad={() => setVideoLoaded(true)}
            ></iframe>
          </div>
        </div>
        
        <div className="mt-10 text-center">
          <p className="text-gray-700 mb-6">
            Our platform provides comprehensive tools for analyzing real estate investments,
            from cash flow calculations to market comparisons and investment reports.
          </p>
          <a 
            href="/auth" 
            className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Start Your Analysis Today
          </a>
        </div>
      </div>
    </section>
  );
}