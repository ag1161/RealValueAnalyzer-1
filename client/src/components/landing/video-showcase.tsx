import { useState } from "react";
import { Play, CheckCircle2 } from "lucide-react";

export function VideoShowcase() {
  const [isPlaying, setIsPlaying] = useState(false);

  const features = [
    "Accurate NOI Calculations",
    "Cash Flow Projections",
    "Cap Rate Analysis",
    "Debt Service Coverage Ratios",
    "Custom PDF Reports",
    "Portfolio Management",
  ];

  const toggleVideo = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <section className="py-24 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold font-poppins text-gray-900 sm:text-4xl">
              See how REIAnalysis works
            </h2>
            <p className="mt-4 text-xl text-gray-600">
              Our intuitive platform simplifies complex real estate analysis, helping you make data-driven investment decisions in minutes.
            </p>
            
            <div className="mt-8">
              <ul className="space-y-4">
                {features.map((feature, index) => (
                  <li key={index} className="flex">
                    <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mr-3" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-900 shadow-xl">
            {/* Video placeholder */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-gray-900/40"></div>
            
            {/* Static image (replaced by video when playing) */}
            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center">
                <button 
                  onClick={toggleVideo}
                  className="h-20 w-20 rounded-full bg-primary/90 hover:bg-primary flex items-center justify-center transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                >
                  <Play className="h-8 w-8 text-white ml-1" />
                </button>
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-gray-900/40 flex flex-col items-center justify-center pointer-events-none">
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-24 h-24 bg-white/20 rounded-full blur-xl"></div>
                </div>
              </div>
            )}
            
            {/* Video element */}
            {isPlaying ? (
              <iframe 
                className="absolute inset-0 w-full h-full"
                src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"
                title="REI Analysis Demo"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            ) : (
              <div className="absolute inset-0">
                <div className="bg-gray-800 w-full h-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-full aspect-video flex items-center justify-center">
                      <svg className="h-24 w-24 text-primary/40" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm0-2a8 8 0 100-16 8 8 0 000 16zm-1.95-9H8v2h2.05A3.5 3.5 0 1113.5 16H12v2h1.5a5.5 5.5 0 10-3.45-9z" />
                      </svg>
                    </div>
                    <p className="mt-4 text-gray-400 text-sm">Click to play demo video</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}