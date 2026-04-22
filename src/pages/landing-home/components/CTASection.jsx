import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/Button';
import Icon from '../../../components/AppIcon';
import { Zap, Shield, TrendingUp } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

const CTASection = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const features = [
    {
      id: 1,
      icon: Zap,
      title: 'Instant Access',
      description: 'Start connecting with entrepreneurs immediately after signing up'
    },
    {
      id: 2,
      icon: Shield,
      title: 'Secure Platform',
      description: 'Your data is protected with enterprise-grade security'
    },
    {
      id: 3,
      icon: TrendingUp,
      title: 'Proven Results',
      description: 'Join successful entrepreneurs who grew their network 10x'
    }
  ];

  return (
    <section className="py-20 lg:py-32 bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-block mb-6">
            <span className="bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-semibold border border-white/20">
              Limited Time Offer
            </span>
          </div>
          
          <h2 className="text-4xl lg:text-6xl font-extrabold mb-6 leading-tight">
            Ready to <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">Transform</span> Your Business Journey?
          </h2>
          
          <p className="text-xl lg:text-2xl text-white/90 mb-12 max-w-3xl mx-auto leading-relaxed">
            Join thousands of entrepreneurs who are already building their success stories through meaningful connections and collaborations. Your next big opportunity is just one connection away.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            {features?.map((feature) => {
              const IconComponent = feature?.icon;
              return (
                <div key={feature?.id} className="text-center group">
                  <div className="w-20 h-20 mx-auto mb-4 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20 group-hover:bg-white/20 group-hover:scale-110 transition-all duration-300">
                    <IconComponent className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{feature?.title}</h3>
                  <p className="text-white/80 leading-relaxed">{feature?.description}</p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-10">
            <Button
              variant="default"
              size="lg"
              onClick={() => navigate('/login')}
              className="bg-white text-blue-600 hover:bg-gray-100 font-bold px-12 py-6 text-xl rounded-full shadow-2xl hover:shadow-3xl hover:scale-105 transition-all duration-300"
            >
              <Icon name="UserPlus" size={24} />
              Join Now - It's Free
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                if (!user) {
                  navigate('/login');
                } else {
                  navigate('/directory');
                }
              }}
              className="border-2 border-white text-white hover:bg-white/10 font-bold px-12 py-6 text-xl rounded-full backdrop-blur-sm shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
            >
              <Icon name="Search" size={24} />
              Explore Members
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 text-sm text-white/70">
            <div className="flex items-center gap-2">
              <Icon name="Check" size={16} color="#10B981" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <Icon name="Check" size={16} color="#10B981" />
              <span>Join in under 2 minutes</span>
            </div>
            <div className="flex items-center gap-2">
              <Icon name="Check" size={16} color="#10B981" />
              <span>Cancel anytime</span>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-white/10">
            <p className="text-white/60 text-sm">
              Trusted by 500+ students, founders, and professionals worldwide
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;