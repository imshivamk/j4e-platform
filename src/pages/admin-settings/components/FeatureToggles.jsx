import React, { useState, useEffect } from 'react';
import { ToggleLeft, Save, AlertCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import { getSettingsByType, updateSetting } from '../../../services/settingsService';

/**
 * Feature Toggles Component
 * Enable/disable platform features with impact warnings
 */
export default function FeatureToggles() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [changedFeatures, setChangedFeatures] = useState(new Set());

  const featureInfo = {
    event_creation_enabled: {
      name: 'Event Creation',
      description: 'Allow users to create and manage events',
      impact: 'Disabling will prevent new event creation but existing events remain accessible'
    },
    blog_publishing_enabled: {
      name: 'Blog Publishing',
      description: 'Enable blog post creation and publishing',
      impact: 'Disabling will hide blog creation but published blogs remain visible'
    },
    business_directory_enabled: {
      name: 'Business Directory',
      description: 'Show business directory and profiles',
      impact: 'Disabling will hide the business directory from navigation'
    },
    messaging_enabled: {
      name: 'Messaging System',
      description: 'Enable direct messaging between users',
      impact: 'Disabling will prevent new messages but history remains accessible'
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getSettingsByType('feature_toggle');
      
      const settingsMap = {};
      data?.forEach(setting => {
        settingsMap[setting.setting_key] = setting?.settingValue?.value;
      });
      
      setSettings(settingsMap);
    } catch (err) {
      setError(err?.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev?.[key]
    }));
    setChangedFeatures(prev => new Set(prev)?.add(key));
    setSuccess(false);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(false);

      for (const key of changedFeatures) {
        await updateSetting(key, { value: settings?.[key] });
      }

      setChangedFeatures(new Set());
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err?.message);
    } finally {
      setSaving(false);
    }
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
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Feature Toggles</h2>
        <p className="text-gray-600">
          Enable or disable platform features with impact warnings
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
      <div className="space-y-4">
        {Object.entries(featureInfo)?.map(([key, info]) => {
          const isEnabled = settings?.[key];
          const hasChanged = changedFeatures?.has(key);

          return (
            <div
              key={key}
              className={`p-4 border rounded-lg transition-colors ${
                hasChanged ? 'border-blue-300 bg-blue-50' : 'border-gray-200'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <ToggleLeft className="w-5 h-5 text-blue-600" />
                    <h3 className="font-semibold text-gray-900">{info?.name}</h3>
                    {hasChanged && (
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">
                        Changed
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{info?.description}</p>
                  {!isEnabled && (
                    <div className="flex items-start gap-2 p-2 bg-amber-50 border border-amber-200 rounded">
                      <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-amber-800">{info?.impact}</p>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleToggle(key)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isEnabled ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {changedFeatures?.size > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={() => {
              loadSettings();
              setChangedFeatures(new Set());
            }}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Discard Changes
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : `Save ${changedFeatures?.size} Change${changedFeatures?.size > 1 ? 's' : ''}`}
          </button>
        </div>
      )}
    </div>
  );
}