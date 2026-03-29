import { useState } from 'react';
import { AlertTriangle, AlertCircle, Info, X, Trash2, Bell, RefreshCw } from 'lucide-react';

const alertConfig = {
  critical: {
    icon: AlertCircle,
    color: 'border-red-500/40 bg-red-500/5',
    iconColor: 'text-red-400',
    badgeClass: 'bg-red-500/20 text-red-400 border border-red-500/30',
  },
  warning: {
    icon: AlertTriangle,
    color: 'border-yellow-500/40 bg-yellow-500/5',
    iconColor: 'text-yellow-400',
    badgeClass: 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30',
  },
  info: {
    icon: Info,
    color: 'border-blue-500/40 bg-blue-500/5',
    iconColor: 'text-blue-400',
    badgeClass: 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  },
};

export default function AlertsPanel({ alerts, dispatch }) {
  const [filter, setFilter] = useState('all');

  const filteredAlerts = alerts.filter(a => filter === 'all' || a.severity === filter);
  const counts = { critical: 0, warning: 0, info: 0 };
  alerts.forEach(a => counts[a.severity]++);

  const timeAgo = (isoStr) => {
    const diff = Math.round((Date.now() - new Date(isoStr)) / 60000);
    return diff < 60 ? `${diff}m ago` : `${Math.round(diff / 60)}h ago`;
  };

  return (
    <div className="p-6 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Alerts</h1>
          <p className="text-gray-500 text-sm mt-1 font-mono">{alerts.length} active alert{alerts.length !== 1 ? 's' : ''} — auto-updated</p>
        </div>
        <div className="flex gap-2">
          <button
            id="btn-reset-alerts"
            onClick={() => dispatch({ type: 'RESET_DISMISSED_ALERTS' })}
            className="btn-secondary"
            title="Show all alerts"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset
          </button>
          {alerts.length > 0 && (
            <button
              id="btn-clear-alerts"
              onClick={() => dispatch({ type: 'CLEAR_ALL_ALERTS' })}
              className="btn-danger"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear All
            </button>
          )}
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2">
        {[
          { key: 'all', label: `All (${alerts.length})` },
          { key: 'critical', label: `🔴 Critical (${counts.critical})` },
          { key: 'warning', label: `🟡 Warning (${counts.warning})` },
          { key: 'info', label: `🔵 Info (${counts.info})` },
        ].map(({ key, label }) => (
          <button
            key={key}
            id={`filter-${key}`}
            onClick={() => setFilter(key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all duration-200 ${
              filter === key
                ? 'bg-amber-500 text-navy-950'
                : 'bg-navy-800 text-gray-400 hover:text-white border border-navy-600/50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Alert List */}
      {filteredAlerts.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <Bell className="w-10 h-10 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-500 font-mono text-sm">No alerts to display</p>
          <p className="text-gray-600 text-xs mt-1">Stock levels are within normal thresholds</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredAlerts.map(alert => {
            const config = alertConfig[alert.severity];
            const IconComp = config.icon;
            return (
              <div
                key={alert.id}
                id={`alert-${alert.id}`}
                className={`alert-item border ${config.color} animate-fade-in`}
              >
                <div className={`p-2 rounded-lg bg-current/5 flex-shrink-0 ${config.iconColor}`}>
                  <IconComp className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold ${config.badgeClass}`}>
                      {alert.type}
                    </span>
                    <span className="text-xs text-gray-600 font-mono">{timeAgo(alert.timestamp)}</span>
                  </div>
                  <p className="text-sm text-gray-300">{alert.message}</p>
                </div>
                <button
                  id={`dismiss-${alert.id}`}
                  onClick={() => dispatch({ type: 'DISMISS_ALERT', payload: alert.id })}
                  className="text-gray-600 hover:text-gray-400 transition-colors flex-shrink-0 p-1"
                  title="Dismiss alert"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
