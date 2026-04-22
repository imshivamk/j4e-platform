import React from 'react';
import { UserPlus, Calendar, Network } from 'lucide-react';

const HowItWorksSection = () => {
  const steps = [
    {
      number: '01',
      icon: UserPlus,
      title: 'Create Your Profile',
      description: 'Sign up in minutes and showcase your skills, experience, and entrepreneurial journey to the community',
      color: 'blue'
    },
    {
      number: '02',
      icon: Calendar,
      title: 'Connect & Attend Events',
      description: 'Join exclusive networking events, workshops, and meetups to learn from industry experts and peers',
      color: 'purple'
    },
    {
      number: '03',
      icon: Network,
      title: 'Grow Your Skills & Network',
      description: 'Build meaningful relationships, collaborate on projects, and accelerate your entrepreneurial success',
      color: 'pink'
    }
  ];

  const colorClasses = {
    blue: {
      gradient: 'from-blue-500 to-cyan-500',
      bg: 'bg-blue-50',
      text: 'text-blue-600',
      border: 'border-blue-200'
    },
    purple: {
      gradient: 'from-purple-500 to-pink-500',
      bg: 'bg-purple-50',
      text: 'text-purple-600',
      border: 'border-purple-200'
    },
    pink: {
      gradient: 'from-pink-500 to-rose-500',
      bg: 'bg-pink-50',
      text: 'text-pink-600',
      border: 'border-pink-200'
    }
  };

  return (
    <section className="py-20 lg:py-28 bg-white relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-block mb-4">
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-semibold">
              Simple Process
            </span>
          </div>
          <h2 className="text-4xl lg:text-5xl font-extrabold text-gray-900 mb-6">
            How It <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Works</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Get started in three simple steps and unlock endless opportunities
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 relative">
          <div className="hidden md:block absolute top-1/3 left-1/4 right-1/4 h-1 bg-gradient-to-r from-blue-200 via-purple-200 to-pink-200"></div>
          
          {steps?.map((step, index) => {
            const IconComponent = step?.icon;
            const colors = colorClasses?.[step?.color];
            
            return (
              <div 
                key={index}
                className="relative group"
              >
                <div className="bg-white rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-500 border-2 border-gray-100 hover:border-transparent hover:-translate-y-3 relative z-10">
                  <div className="absolute -top-6 left-8">
                    <div className={`w-16 h-16 bg-gradient-to-br ${colors?.gradient} rounded-2xl flex items-center justify-center shadow-lg transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                  </div>

                  <div className="mt-8 mb-6">
                    <span className={`text-6xl font-extrabold bg-gradient-to-br ${colors?.gradient} bg-clip-text text-transparent opacity-20`}>
                      {step?.number}
                    </span>
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 mb-4">
                    {step?.title}
                  </h3>

                  <p className="text-gray-600 leading-relaxed">
                    {step?.description}
                  </p>

                  <div className={`mt-6 w-16 h-1 bg-gradient-to-r ${colors?.gradient} rounded-full`}></div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-16">
          <a 
            href="/authentication" 
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-10 py-4 rounded-full font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all duration-300"
          >
            Get Started Now
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;