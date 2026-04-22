import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Calendar, Briefcase, TrendingUp } from 'lucide-react';
import { getPlatformStats } from '../../../services/dashboardService';
import Icon from '../../../components/AppIcon';


const StatsSection = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeEvents: 0,
    publishedBlogs: 0,
    businessProfiles: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getPlatformStats();
        setStats(data);
      } catch (err) {
        console.error('Error loading stats:', err);
        setError('Failed to load statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const formatNumber = (num) => {
    if (num >= 1000) {
      return `${(num / 1000)?.toFixed(1)}k`;
    }
    return num?.toString();
  };

  const statsData = [
    {
      icon: Users,
      value: loading ? '...' : formatNumber(stats?.totalUsers),
      label: 'Active Members',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      path: '/directory'
    },
    {
      icon: Briefcase,
      value: loading ? '...' : formatNumber(stats?.businessProfiles),
      label: 'Business Profiles',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      path: '/directory'
    },
    {
      icon: Calendar,
      value: loading ? '...' : formatNumber(stats?.activeEvents),
      label: 'Active Events',
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      path: '/events'
    },
    {
      icon: TrendingUp,
      value: loading ? '...' : formatNumber(stats?.publishedBlogs),
      label: 'Published Articles',
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      path: '/blogs'
    }
  ];

  if (error) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center text-red-600">
            <p>{error}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Growing Together
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Join thousands of professionals connecting and collaborating on J4E Platform
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {statsData?.map((stat, index) => {
            const Icon = stat?.icon;
            return (
              <button
                key={index}
                onClick={() => navigate(stat?.path)}
                className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 text-left cursor-pointer hover:scale-105 transform"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`${stat?.bgColor} p-3 rounded-lg`}>
                    <Icon className={`w-6 h-6 ${stat?.color}`} />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stat?.value}+
                </div>
                <div className="text-gray-600 font-medium">{stat?.label}</div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default StatsSection;