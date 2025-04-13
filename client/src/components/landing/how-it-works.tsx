export function HowItWorks() {
  const steps = [
    {
      number: 1,
      title: "Enter Property Details",
      description: "Input basic property information including purchase price, address, property type, and acquisition details.",
      image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
      alt: "Modern apartment building"
    },
    {
      number: 2,
      title: "Add Income Sources",
      description: "Enter rental income, additional revenue streams, and occupancy projections for accurate income forecasting.",
      image: "https://images.unsplash.com/photo-1543286386-713bdd548da4?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
      alt: "Financial dashboard interface"
    },
    {
      number: 3,
      title: "Track All Expenses",
      description: "Document operating expenses, maintenance costs, property taxes, insurance, and management fees.",
      image: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
      alt: "Financial report and calculator"
    },
    {
      number: 4,
      title: "Generate Analysis Reports",
      description: "Create professional investment analysis reports with NOI calculations, cash flow projections, and ROI metrics.",
      image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80",
      alt: "Digital report with charts"
    }
  ];

  return (
    <div id="how-it-works" className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold font-poppins text-darkText sm:text-4xl">
            How It Works
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            Our streamlined process makes property analysis simple and accurate.
          </p>
        </div>

        <div className="relative">
          <div className="hidden md:block absolute top-12 left-1/2 w-0.5 h-[36rem] bg-gray-200 transform -translate-x-1/2"></div>
          
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
            {steps.map((step, index) => (
              <div 
                key={index} 
                className={`relative bg-white p-8 rounded-lg shadow-sm hover:shadow-md transition duration-300 ${index % 2 === 1 ? 'md:mt-32' : ''}`}
              >
                <div className="absolute -top-6 left-8 h-12 w-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg">
                  {step.number}
                </div>
                <h3 className="text-xl font-poppins font-semibold text-darkText mt-4">{step.title}</h3>
                <p className="mt-2 text-gray-600">
                  {step.description}
                </p>
                <img 
                  src={step.image} 
                  alt={step.alt} 
                  className="mt-6 rounded-md w-full h-48 object-cover" 
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
