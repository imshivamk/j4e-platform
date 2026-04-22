import React, { useState, useEffect } from 'react';
import { Users, Calendar, Award, Building2 } from 'lucide-react';

const SocialProofSection = () => {
  const [counters, setCounters] = useState({
    students: 0,
    events: 0,
    mentors: 0,
    companies: 0
  });

  const metrics = [
    {
      icon: Users,
      value: 500,
      suffix: '+',
      label: 'Active Students',
      gradient: 'from-blue-500 to-cyan-500',
      description: 'Learning & Growing'
    },
    {
      icon: Calendar,
      value: 100,
      suffix: '+',
      label: 'Events Hosted',
      gradient: 'from-purple-500 to-pink-500',
      description: 'Networking Opportunities'
    },
    {
      icon: Award,
      value: 50,
      suffix: '+',
      label: 'Expert Mentors',
      gradient: 'from-orange-500 to-red-500',
      description: 'Guiding Your Journey'
    },
    {
      icon: Building2,
      value: 200,
      suffix: '+',
      label: 'Partner Companies',
      gradient: 'from-green-500 to-emerald-500',
      description: 'Career Opportunities'
    }
  ];

  useEffect(() => {
    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const progress = currentStep / steps;

      setCounters({
        students: Math.floor(500 * progress),
        events: Math.floor(100 * progress),
        mentors: Math.floor(50 * progress),
        companies: Math.floor(200 * progress)
      });

      if (currentStep >= steps) {
        clearInterval(timer);
        setCounters({
          students: 500,
          events: 100,
          mentors: 50,
          companies: 200
        });
      }
    }, interval);

    return () => clearInterval(timer);
  }, []);

  const getCounterValue = (index) => {
    const values = [counters?.students, counters?.events, counters?.mentors, counters?.companies];
    return values?.[index];
  };

  return (
    <section className="py-20 lg:py-28 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-30"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-block mb-4">
            <span className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-semibold border border-white/30">
              Trusted by Thousands
            </span>
          </div>
          <h2 className="text-4xl lg:text-5xl font-extrabold text-white mb-6">
            Join a Thriving Community
          </h2>
          <p className="text-xl text-white/90 max-w-3xl mx-auto">
            Be part of a rapidly growing network of entrepreneurs, students, and industry leaders
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {metrics?.map((metric, index) => {
            const IconComponent = metric?.icon;
            const counterValue = getCounterValue(index);
            
            return (
              <div 
                key={index}
                className="group relative"
              >
                <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20 shadow-2xl hover:bg-white/15 transition-all duration-500 hover:-translate-y-2">
                  <div className="flex justify-center mb-6">
                    <div className={`w-20 h-20 bg-gradient-to-br ${metric?.gradient} rounded-2xl flex items-center justify-center shadow-xl transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                      <IconComponent className="w-10 h-10 text-white" />
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-5xl font-extrabold text-white mb-2">
                      {counterValue}{metric?.suffix}
                    </div>
                    <div className="text-xl font-bold text-white mb-2">
                      {metric?.label}
                    </div>
                    <div className="text-sm text-white/80">
                      {metric?.description}
                    </div>
                  </div>

                  <div className={`mt-6 h-1 bg-gradient-to-r ${metric?.gradient} rounded-full mx-auto w-16 transform origin-center scale-x-0 group-hover:scale-x-100 transition-transform duration-500`}></div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center mt-16">
          <p className="text-white/90 text-lg mb-6">
            Ready to be part of something bigger?
          </p>
          <a 
            href="/authentication" 
            className="inline-flex items-center gap-2 bg-white text-blue-600 px-10 py-4 rounded-full font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all duration-300"
          >
            Join the Community
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default SocialProofSection;