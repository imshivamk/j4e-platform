import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Header from '../../components/ui/Header';
import HeroBannerManagement from './components/HeroBannerManagement';
import UserManagement from './components/UserManagement';
import ContentModeration from './components/ContentModeration';
import { Image, Users, FileText, Calendar, Briefcase } from 'lucide-react';
import Icon from '../../components/AppIcon';


export default function ContentManagement() {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('banners');

  useEffect(() => {
    // Wait for auth to load
    if (loading) return;

    // Check if user is admin using profile.role (consistent with ProtectedRoute)
    if (!user || (profile && profile?.role !== 'admin')) {
      navigate('/dashboard', { replace: true });
      return;
    }
  }, [user, profile, loading, navigate]);

  // Show loading state while auth is being verified
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Additional safety check - don't render if not admin
  if (!profile || profile?.role !== 'admin') {
    return null;
  }

  const tabs = [
    { id: 'banners', label: 'Hero Banners', icon: Image },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'blogs', label: 'Blog Moderation', icon: FileText },
    { id: 'events', label: 'Event Moderation', icon: Calendar },
    { id: 'businesses', label: 'Business Moderation', icon: Briefcase }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Content Management</h1>
          <p className="text-gray-600 mt-2">Upload banners, manage users, and moderate platform content</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px overflow-x-auto">
              {tabs?.map((tab) => {
                const Icon = tab?.icon;
                return (
                  <button
                    key={tab?.id}
                    onClick={() => setActiveTab(tab?.id)}
                    className={`
                      flex items-center gap-2 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap
                      ${activeTab === tab?.id
                        ? 'border-orange-500 text-orange-600' :'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    {tab?.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow">
          {activeTab === 'banners' && <HeroBannerManagement />}
          {activeTab === 'users' && <UserManagement />}
          {(activeTab === 'blogs' || activeTab === 'events' || activeTab === 'businesses') && (
            <ContentModeration contentType={activeTab} />
          )}
        </div>
      </main>
    </div>
  );
}