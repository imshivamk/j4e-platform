import React from 'react';
import { GraduationCap, Users, Rocket, TrendingUp } from 'lucide-react';

const AboutSection = () => {
  const benefits = [
    {
      icon: GraduationCap,
      title: 'Learn',
      description: 'Access exclusive workshops, mentorship programs, and educational resources to accelerate your growth',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Users,
      title: 'Network',
      description: 'Connect with like-minded entrepreneurs, industry leaders, and potential collaborators worldwide',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      icon: Rocket,
      title: 'Build',
      description: 'Turn your ideas into reality with tools, resources, and support from our thriving community',
      gradient: 'from-orange-500 to-red-500'
    },
    {
      icon: TrendingUp,
      title: 'Grow',
      description: 'Scale your business with strategic partnerships, funding opportunities, and expert guidance',
      gradient: 'from-green-500 to-emerald-500'
    }
  ];

  return (
    <section className="py-20 lg:py-28 bg-gradient-to-b from-gray-50 to-white relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-block mb-4">
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-semibold">
              Why Choose J4E
            </span>
          </div>
          <h2 className="text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6">
            Empowering Your <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Entrepreneurial Journey</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Join a dynamic ecosystem where students, founders, and professionals come together to learn, collaborate, and succeed. Your success story starts here.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {benefits?.map((benefit, index) => {
            const IconComponent = benefit?.icon;
            return (
              <div 
                key={index} 
                className="group relative bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 hover:border-transparent hover:-translate-y-2"
              >
                <div className="absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity duration-500" 
                     style={{ backgroundImage: `linear-gradient(to bottom right, var(--tw-gradient-stops))` }}></div>
                
                <div className={`w-16 h-16 bg-gradient-to-br ${benefit?.gradient} rounded-xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  <IconComponent className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors duration-300">
                  {benefit?.title}
                </h3>
                
                <p className="text-gray-600 leading-relaxed">
                  {benefit?.description}
                </p>
                
                <div className={`mt-6 w-12 h-1 bg-gradient-to-r ${benefit?.gradient} rounded-full transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500`}></div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-16">
          <a 
            href="/directory" 
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-10 py-4 rounded-full font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all duration-300"
          >
            Explore Platform
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;