import { ArrowUp, ArrowDown, Minus, Clock, Package } from 'lucide-react';

const actionConfig = {
  Restock: { icon: ArrowUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10', badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  Sold: { icon: ArrowDown, color: 'text-red-400', bg: 'bg-red-500/10', badge: 'bg-red-500/20 text-red-400 border-red-500/30' },
  Adjusted: { icon: Minus, color: 'text-yellow-400', bg: 'bg-yellow-500/10', badge: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  Added: { icon: Package, color: 'text-blue-400', bg: 'bg-blue-500/10', badge: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
};

export default function MovementLog({ logs }) {
  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' ' +
      d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="p-6 space-y-4 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Movement Log</h1>
        <p className="text-gray-500 text-sm mt-1 font-mono">{logs.length} transaction{logs.length !== 1 ? 's' : ''} recorded</p>
      </div>

      <div className="glass-card overflow-hidden">
        {logs.length === 0 ? (
          <div className="p-12 text-center">
            <Clock className="w-10 h-10 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 font-mono text-sm">No stock movements yet</p>
            <p className="text-gray-600 text-xs mt-1">Activity will appear here as stock changes</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-navy-700/50">
                <tr>
                  {['Date & Time', 'Product', 'Action', 'Qty Change', 'Reason', 'Updated By'].map(h => (
                    <th key={h} className="table-header text-left">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-700/30">
                {logs.map((log) => {
                  const config = actionConfig[log.action] || actionConfig.Adjusted;
                  const IconComp = config.icon;
                  return (
                    <tr key={log.id} className="hover:bg-navy-800/40 transition-colors">
                      <td className="table-cell text-gray-400 font-mono text-xs whitespace-nowrap">
                        {formatDate(log.date)}
                      </td>
                      <td className="table-cell">
                        <div className="text-sm font-semibold text-white truncate max-w-[160px]">{log.product}</div>
                      </td>
                      <td className="table-cell">
                        <span className={`px-2 py-0.5 rounded text-xs font-mono font-semibold border inline-flex items-center gap-1 ${config.badge}`}>
                          <IconComp className="w-3 h-3" />
                          {log.action}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className={`font-mono font-bold ${log.quantityChange > 0 ? 'text-emerald-400' : log.quantityChange < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                          {log.quantityChange > 0 ? '+' : ''}{log.quantityChange}
                        </span>
                      </td>
                      <td className="table-cell text-gray-500 text-xs">
                        {log.reason || '—'}
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1.5">
                          <div className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-xs font-bold">
                            {(log.updatedBy || 'A')[0]}
                          </div>
                          <span className="text-xs text-gray-400">{log.updatedBy || 'Admin'}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
