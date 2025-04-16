import {
  Calculator as CalculatorIcon,
  TrendingUp as TrendingUpIcon,
  Calendar as CalendarIcon,
  Underline,
  Folder as FolderIcon,
  LockOpen,
} from "lucide-react";

const features = [
  {
    title: "NOI Calculator",
    description: "Calculate Net Operating Income with precision using our detailed income and expense tracking system.",
    icon: CalculatorIcon,
  },
  {
    title: "Cashflow Analysis",
    description: "Visualize monthly and annual cashflows to ensure your investment meets your financial goals.",
    icon: TrendingUpIcon,
  },
  {
    title: "Investment Timeline",
    description: "Plan your investment strategy with our long-term projection tools and ROI calculators.",
    icon: CalendarIcon,
  },
  {
    title: "Professional Reports",
    description: "Generate detailed investment reports to share with partners, lenders, or keep for your records.",
    icon: Underline,
  },
  {
    title: "Portfolio Management",
    description: "Track multiple properties in one place with our intuitive portfolio dashboard and comparison tools.",
    icon: FolderIcon,
  },
  {
    title: "Secure Cloud Storage",
    description: "Your investment data is safely stored and accessible from anywhere with our secure cloud platform.",
    icon: LockOpen,
  },
];

export function Features() {
  return (
    <div id="features" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold font-poppins text-darkText sm:text-4xl">
            Powerful Analysis Tools for Investors
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            Our comprehensive suite of real estate tools helps you make informed decisions with confidence.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div key={index} className="bg-gray-100 rounded-lg p-6 hover:shadow-md transition duration-300">
              <div className="h-12 w-12 rounded-md bg-blue-100 flex items-center justify-center mb-5">
                <feature.icon className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-poppins font-semibold text-darkText">{feature.title}</h3>
              <p className="mt-2 text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
