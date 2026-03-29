import { LayoutDashboard, Package, Bell, BarChart3, History, Zap } from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'inventory', label: 'Inventory', icon: Package },
  { id: 'alerts', label: 'Alerts', icon: Bell },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'logs', label: 'Movement Log', icon: History },
];

export default function Sidebar({ activeTab, setActiveTab, alertCount }) {
  return (
    <aside className="w-60 bg-navy-900 border-r border-navy-700/50 flex flex-col min-h-screen">
      {/* Logo */}
      <div className="px-5 py-6 border-b border-navy-700/50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-amber-500 rounded-lg flex items-center justify-center">
            <Zap className="w-5 h-5 text-navy-950" />
          </div>
          <div>
            <div className="text-white font-bold text-lg leading-none">StockSense</div>
            <div className="text-gray-500 text-xs font-mono mt-0.5">IMS v2.0</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        <div className="text-xs font-mono font-semibold text-gray-600 px-4 py-2 uppercase tracking-widest">
          Navigation
        </div>
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            id={`nav-${id}`}
            onClick={() => setActiveTab(id)}
            className={activeTab === id ? 'nav-item-active w-full text-left' : 'nav-item w-full text-left'}
          >
            <Icon className="w-4 h-4 flex-shrink-0" />
            <span className="flex-1">{label}</span>
            {id === 'alerts' && alertCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center">
                {alertCount}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-navy-700/50">
        <div className="flex items-center gap-2 px-2">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-navy-950 text-xs font-bold">
            A
          </div>
          <div>
            <div className="text-xs font-semibold text-gray-300">Admin</div>
            <div className="text-xs text-gray-600 font-mono">Warehouse Mgr.</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
