import React, { useState, useEffect } from 'react';
import { History, Filter, Calendar, User, Activity } from 'lucide-react';
import { getAuditLogs } from '../../../services/settingsService';
import { format } from 'date-fns';

/**
 * Audit Log Component
 * View audit trail of all configuration changes
 */
export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    tableName: '',
    action: '',
    limit: 50
  });

  useEffect(() => {
    loadLogs();
  }, [filters]);

  const loadLogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAuditLogs(filters);
      setLogs(data);
    } catch (err) {
      setError(err?.message);
    } finally {
      setLoading(false);
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'INSERT':
        return 'bg-green-100 text-green-700';
      case 'UPDATE':
        return 'bg-blue-100 text-blue-700';
      case 'DELETE':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const formatChanges = (log) => {
    if (log?.action === 'INSERT') {
      return 'New record created';
    } else if (log?.action === 'UPDATE' && log?.oldValues && log?.newValues) {
      const changes = [];
      Object.keys(log?.newValues)?.forEach(key => {
        if (JSON.stringify(log?.oldValues?.[key]) !== JSON.stringify(log?.newValues?.[key])) {
          changes?.push(key);
        }
      });
      return changes?.length > 0 ? `Changed: ${changes?.join(', ')}` : 'No changes';
    } else if (log?.action === 'DELETE') {
      return 'Record deleted';
    }
    return 'Unknown change';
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
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Audit Log</h2>
        <p className="text-gray-600">
          View complete audit trail of all configuration changes
        </p>
      </div>
      {/* Filters */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-gray-600" />
          <h3 className="font-medium text-gray-900">Filters</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Table
            </label>
            <select
              value={filters?.tableName}
              onChange={(e) => setFilters({ ...filters, tableName: e?.target?.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value="">All Tables</option>
              <option value="platform_settings">Platform Settings</option>
              <option value="email_templates">Email Templates</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Action
            </label>
            <select
              value={filters?.action}
              onChange={(e) => setFilters({ ...filters, action: e?.target?.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value="">All Actions</option>
              <option value="INSERT">Insert</option>
              <option value="UPDATE">Update</option>
              <option value="DELETE">Delete</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Limit
            </label>
            <select
              value={filters?.limit}
              onChange={(e) => setFilters({ ...filters, limit: parseInt(e?.target?.value) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
            >
              <option value={25}>25 records</option>
              <option value={50}>50 records</option>
              <option value={100}>100 records</option>
            </select>
          </div>
        </div>
      </div>
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
      {/* Audit Log List */}
      <div className="space-y-3">
        {logs?.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
            <p>No audit logs found</p>
          </div>
        ) : (
          logs?.map((log) => (
            <div
              key={log?.id}
              className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getActionColor(log?.action)}`}>
                    {log?.action}
                  </span>
                  <span className="text-sm font-medium text-gray-900">
                    {log?.tableName}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  {format(new Date(log.createdAt), 'MMM dd, yyyy HH:mm')}
                </div>
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  <span>{log?.userEmail || 'System'}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Activity className="w-4 h-4" />
                  <span>{formatChanges(log)}</span>
                </div>
              </div>

              {log?.ipAddress && (
                <div className="mt-2 text-xs text-gray-500">
                  IP: {log?.ipAddress}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}