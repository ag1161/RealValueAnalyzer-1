import { Quote } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const testimonials = [
  {
    quote: "This tool has completely changed how I evaluate potential property investments. The NOI calculator saved me from making a costly mistake on my last deal.",
    author: "Michael R.",
    role: "Commercial Real Estate Investor",
    avatar: "https://randomuser.me/api/portraits/men/32.jpg",
    initials: "MR"
  },
  {
    quote: "The professional reports feature is outstanding. I can share detailed analyses with my investment partners and they're always impressed with the quality.",
    author: "Sarah J.",
    role: "Residential Portfolio Manager",
    avatar: "https://randomuser.me/api/portraits/women/44.jpg",
    initials: "SJ"
  },
  {
    quote: "I've been using REIAnalysis for the past year and it's helped me grow my portfolio by 4 properties. The cash flow projections are impressively accurate.",
    author: "David K.",
    role: "Multi-family Property Owner",
    avatar: "https://randomuser.me/api/portraits/men/67.jpg",
    initials: "DK"
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold font-poppins text-gray-900 sm:text-4xl">
            Trusted by Real Estate Investors
          </h2>
          <p className="mt-4 text-xl text-gray-600 max-w-3xl mx-auto">
            See what our users have to say about how REIAnalysis has transformed their investment strategies.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-white rounded-xl p-8 shadow-sm hover:shadow-md transition-shadow relative">
              <div className="absolute -top-4 left-8 bg-primary h-8 w-8 rounded-full flex items-center justify-center">
                <Quote className="h-4 w-4 text-white" />
              </div>
              <p className="text-gray-700 mb-6 pt-2">"{testimonial.quote}"</p>
              <div className="flex items-center">
                <Avatar className="h-10 w-10 mr-3">
                  <AvatarImage src={testimonial.avatar} alt={testimonial.author} />
                  <AvatarFallback>{testimonial.initials}</AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-semibold text-gray-900">{testimonial.author}</h4>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <div className="inline-flex items-center py-2 px-4 bg-gray-100 rounded-full">
            <span className="text-sm font-medium text-gray-800">Join thousands of satisfied investors</span>
            <div className="flex -space-x-2 ml-3">
              <Avatar className="border-2 border-white h-7 w-7">
                <AvatarImage src="https://randomuser.me/api/portraits/women/32.jpg" alt="User" />
                <AvatarFallback>UN</AvatarFallback>
              </Avatar>
              <Avatar className="border-2 border-white h-7 w-7">
                <AvatarImage src="https://randomuser.me/api/portraits/men/54.jpg" alt="User" />
                <AvatarFallback>UN</AvatarFallback>
              </Avatar>
              <Avatar className="border-2 border-white h-7 w-7">
                <AvatarImage src="https://randomuser.me/api/portraits/women/67.jpg" alt="User" />
                <AvatarFallback>UN</AvatarFallback>
              </Avatar>
              <Avatar className="border-2 border-white h-7 w-7">
                <AvatarImage src="https://randomuser.me/api/portraits/men/13.jpg" alt="User" />
                <AvatarFallback>UN</AvatarFallback>
              </Avatar>
              <div className="flex items-center justify-center border-2 border-white bg-gray-200 h-7 w-7 rounded-full">
                <span className="text-xs font-medium">+2k</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}