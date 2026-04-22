import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Settings, Globe, Bell, Mail, ToggleLeft, Shield, Link as LinkIcon, History } from 'lucide-react';
import Header from '../../components/ui/Header';
import SiteConfiguration from './components/SiteConfiguration';
import NotificationManagement from './components/NotificationManagement';
import EmailTemplates from './components/EmailTemplates';
import FeatureToggles from './components/FeatureToggles';
import IntegrationSettings from './components/IntegrationSettings';
import SecurityPolicy from './components/SecurityPolicy';
import AuditLog from './components/AuditLog';
import Icon from '../../components/AppIcon';


/**
 * Admin Settings Page
 * Comprehensive platform configuration management
 */
export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('site');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const tabs = [
    { id: 'site', label: 'Site Configuration', icon: Globe },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'email', label: 'Email Templates', icon: Mail },
    { id: 'features', label: 'Feature Toggles', icon: ToggleLeft },
    { id: 'integrations', label: 'Integrations', icon: LinkIcon },
    { id: 'security', label: 'Security Policy', icon: Shield },
    { id: 'audit', label: 'Audit Log', icon: History }
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'site':
        return <SiteConfiguration />;
      case 'notifications':
        return <NotificationManagement />;
      case 'email':
        return <EmailTemplates />;
      case 'features':
        return <FeatureToggles />;
      case 'integrations':
        return <IntegrationSettings />;
      case 'security':
        return <SecurityPolicy />;
      case 'audit':
        return <AuditLog />;
      default:
        return <SiteConfiguration />;
    }
  };

  return (
    <>
      <Helmet>
        <title>Admin Settings - J4E Network</title>
        <meta name="description" content="Configure platform-wide settings, notifications, and security policies" />
      </Helmet>
      <div className="min-h-screen bg-gray-50">
        <Header />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              <Settings className="w-8 h-8 text-blue-600" />
              <h1 className="text-3xl font-bold text-gray-900">Admin Settings</h1>
            </div>
            <p className="text-gray-600">
              Configure platform-wide settings, notification preferences, and security policies
            </p>
          </div>

          {/* Desktop Tabs */}
          {!isMobile && (
            <div className="bg-white rounded-lg shadow-sm mb-6">
              <div className="border-b border-gray-200">
                <nav className="flex -mb-px overflow-x-auto">
                  {tabs?.map((tab) => {
                    const Icon = tab?.icon;
                    return (
                      <button
                        key={tab?.id}
                        onClick={() => setActiveTab(tab?.id)}
                        className={`flex items-center gap-2 px-6 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                          activeTab === tab?.id
                            ? 'border-blue-600 text-blue-600' :'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        {tab?.label}
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          )}

          {/* Mobile Accordion */}
          {isMobile && (
            <div className="bg-white rounded-lg shadow-sm mb-6">
              {tabs?.map((tab) => {
                const Icon = tab?.icon;
                const isActive = activeTab === tab?.id;
                return (
                  <div key={tab?.id} className="border-b border-gray-200 last:border-b-0">
                    <button
                      onClick={() => setActiveTab(isActive ? '' : tab?.id)}
                      className={`w-full flex items-center justify-between px-4 py-4 text-left ${
                        isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-700'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="w-5 h-5" />
                        <span className="font-medium">{tab?.label}</span>
                      </div>
                      <svg
                        className={`w-5 h-5 transition-transform ${isActive ? 'rotate-180' : ''}`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {isActive && (
                      <div className="px-4 pb-4">
                        {renderTabContent()}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Desktop Content */}
          {!isMobile && (
            <div className="bg-white rounded-lg shadow-sm">
              {renderTabContent()}
            </div>
          )}
        </div>
      </div>
    </>
  );
}