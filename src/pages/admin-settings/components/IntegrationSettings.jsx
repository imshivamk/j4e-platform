import React, { useState, useEffect } from 'react';
import { Link as LinkIcon, Save, AlertCircle, CheckCircle2, ExternalLink } from 'lucide-react';
import { getSettingsByType, updateSetting } from '../../../services/settingsService';

/**
 * Integration Settings Component
 * Manage third-party service configurations
 */
export default function IntegrationSettings() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [testingConnection, setTestingConnection] = useState(null);

  const integrations = [
    {
      key: 'email_provider',
      name: 'Email Provider',
      description: 'SMTP settings for sending emails',
      fields: ['host', 'port', 'username', 'password']
    },
    {
      key: 'analytics_provider',
      name: 'Analytics Provider',
      description: 'Google Analytics or similar',
      fields: ['tracking_id', 'domain']
    },
    {
      key: 'social_auth',
      name: 'Social Authentication',
      description: 'OAuth credentials for social login',
      fields: ['google_client_id', 'google_client_secret', 'facebook_app_id', 'facebook_app_secret']
    }
  ];

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getSettingsByType('integration');
      
      const settingsMap = {};
      data?.forEach(setting => {
        settingsMap[setting.setting_key] = setting?.settingValue;
      });
      
      setSettings(settingsMap);
    } catch (err) {
      setError(err?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (integrationKey, field, value) => {
    setSettings(prev => ({
      ...prev,
      [integrationKey]: {
        ...(prev?.[integrationKey] || {}),
        [field]: value
      }
    }));
    setSuccess(false);
  };

  const handleSave = async (integrationKey) => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(false);

      const integrationData = settings?.[integrationKey];
      await updateSetting(integrationKey, integrationData);

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err?.message);
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async (integrationKey) => {
    setTestingConnection(integrationKey);
    // Simulate connection test
    await new Promise(resolve => setTimeout(resolve, 2000));
    setTestingConnection(null);
    alert('Connection test successful! (This is a simulation)');
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Integration Settings</h2>
        <p className="text-gray-600">
          Configure third-party service integrations
        </p>
      </div>
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-800">Error saving settings</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        </div>
      )}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-green-600" />
          <p className="text-sm font-medium text-green-800">Settings saved successfully</p>
        </div>
      )}
      <div className="space-y-6">
        {integrations?.map((integration) => {
          const integrationData = settings?.[integration?.key] || {};

          return (
            <div key={integration?.key} className="p-4 border border-gray-200 rounded-lg">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <LinkIcon className="w-5 h-5 text-blue-600" />
                  <div>
                    <h3 className="font-semibold text-gray-900">{integration?.name}</h3>
                    <p className="text-sm text-gray-600">{integration?.description}</p>
                  </div>
                </div>
              </div>
              <div className="space-y-3 mb-4">
                {integration?.fields?.map((field) => (
                  <div key={field}>
                    <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">
                      {field?.replace(/_/g, ' ')}
                    </label>
                    <input
                      type={field?.includes('password') || field?.includes('secret') ? 'password' : 'text'}
                      value={integrationData?.[field] || ''}
                      onChange={(e) => handleChange(integration?.key, field, e?.target?.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder={`Enter ${field?.replace(/_/g, ' ')}`}
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => handleSave(integration?.key)}
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={() => handleTestConnection(integration?.key)}
                  disabled={testingConnection === integration?.key}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
                >
                  <ExternalLink className="w-4 h-4" />
                  {testingConnection === integration?.key ? 'Testing...' : 'Test Connection'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}