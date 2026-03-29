import { Package, AlertTriangle, TrendingUp, DollarSign, Activity } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, Tooltip } from 'recharts';
import { getProductStatus, getStockValues, generateSparkline } from '../data/sampleData';

const StatCard = ({ icon: Icon, label, value, sub, accent, id }) => (
  <div className="stat-card" id={id}>
    <div className="flex items-start justify-between">
      <div>
        <div className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1">{label}</div>
        <div className={`text-3xl font-bold font-mono ${accent || 'text-white'}`}>{value}</div>
        {sub && <div className="text-xs text-gray-500 mt-1">{sub}</div>}
      </div>
      <div className={`p-2.5 rounded-lg ${accent === 'text-amber-400' ? 'bg-amber-500/10' : accent === 'text-red-400' ? 'bg-red-500/10' : accent === 'text-blue-400' ? 'bg-blue-500/10' : 'bg-emerald-500/10'}`}>
        <Icon className={`w-5 h-5 ${accent || 'text-emerald-400'}`} />
      </div>
    </div>
    <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/20 to-transparent" />
  </div>
);

const SparklineCard = ({ product }) => {
  const sparkData = generateSparkline(product.stock, product.minThreshold, product.maxThreshold);
  const status = getProductStatus(product.stock, product.minThreshold, product.maxThreshold);
  const colorMap = {
    critical: '#ef4444', low: '#eab308', healthy: '#10b981', overstock: '#3b82f6',
  };
  const color = colorMap[status];

  return (
    <div className="glass-card p-4 flex items-center gap-4 hover:border-amber-500/30 transition-all duration-200">
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-white truncate">{product.name}</div>
        <div className="text-xs font-mono text-gray-500 mt-0.5">{product.sku}</div>
        <div className="text-xs font-mono mt-1" style={{ color }}>
          {product.stock} {product.unit}
        </div>
      </div>
      <div className="w-24 h-10">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sparkData}>
            <Line
              type="monotone"
              dataKey="value"
              stroke={color}
              strokeWidth={1.5}
              dot={false}
            />
            <Tooltip
              contentStyle={{ background: '#0a1628', border: '1px solid #162a52', borderRadius: 8, fontSize: 11 }}
              labelStyle={{ display: 'none' }}
              itemStyle={{ color }}
              formatter={(val) => [val, '']}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const HealthBar = ({ products }) => {
  const counts = { critical: 0, low: 0, healthy: 0, overstock: 0 };
  products.forEach(p => {
    const s = getProductStatus(p.stock, p.minThreshold, p.maxThreshold);
    counts[s]++;
  });
  const total = products.length;

  return (
    <div className="glass-card p-5" id="stock-health-bar">
      <div className="flex items-center gap-2 mb-4">
        <Activity className="w-4 h-4 text-amber-400" />
        <span className="text-sm font-semibold text-gray-300">Stock Health Overview</span>
        <span className="ml-auto text-xs font-mono text-gray-500">{total} SKUs total</span>
      </div>
      <div className="flex rounded-full overflow-hidden h-4 gap-px">
        {counts.critical > 0 && (
          <div
            className="health-bar-fill bg-red-500"
            style={{ width: `${(counts.critical / total) * 100}%` }}
            title={`Critical: ${counts.critical}`}
          />
        )}
        {counts.low > 0 && (
          <div
            className="health-bar-fill bg-yellow-500"
            style={{ width: `${(counts.low / total) * 100}%` }}
            title={`Low: ${counts.low}`}
          />
        )}
        {counts.healthy > 0 && (
          <div
            className="health-bar-fill bg-emerald-500"
            style={{ width: `${(counts.healthy / total) * 100}%` }}
            title={`Healthy: ${counts.healthy}`}
          />
        )}
        {counts.overstock > 0 && (
          <div
            className="health-bar-fill bg-blue-500"
            style={{ width: `${(counts.overstock / total) * 100}%` }}
            title={`Overstock: ${counts.overstock}`}
          />
        )}
      </div>
      <div className="flex gap-4 mt-3 flex-wrap">
        {[
          { label: 'Critical', count: counts.critical, color: 'bg-red-500', text: 'text-red-400' },
          { label: 'Low', count: counts.low, color: 'bg-yellow-500', text: 'text-yellow-400' },
          { label: 'Healthy', count: counts.healthy, color: 'bg-emerald-500', text: 'text-emerald-400' },
          { label: 'Overstock', count: counts.overstock, color: 'bg-blue-500', text: 'text-blue-400' },
        ].map(({ label, count, color, text }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
            <span className={`text-xs font-mono ${text}`}>{count} {label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function Dashboard({ products }) {
  const lowStockCount = products.filter(p => {
    const s = getProductStatus(p.stock, p.minThreshold, p.maxThreshold);
    return s === 'critical' || s === 'low';
  }).length;
  const overstockCount = products.filter(p => getProductStatus(p.stock, p.minThreshold, p.maxThreshold) === 'overstock').length;
  const totalValue = getStockValues(products);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1 font-mono">
          Last synced: {new Date().toLocaleTimeString()} — All systems operational
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          id="stat-total-skus"
          icon={Package}
          label="Total SKUs"
          value={products.length}
          sub="Active products"
          accent="text-white"
        />
        <StatCard
          id="stat-low-stock"
          icon={AlertTriangle}
          label="Low Stock Alerts"
          value={lowStockCount}
          sub="Needs attention"
          accent="text-red-400"
        />
        <StatCard
          id="stat-overstock"
          icon={TrendingUp}
          label="Overstock Warnings"
          value={overstockCount}
          sub="Above max threshold"
          accent="text-blue-400"
        />
        <StatCard
          id="stat-value"
          icon={DollarSign}
          label="Total Inventory Value"
          value={`$${(totalValue / 1000).toFixed(1)}K`}
          sub="Estimated valuation"
          accent="text-amber-400"
        />
      </div>

      {/* Health Bar */}
      <HealthBar products={products} />

      {/* Sparklines Grid */}
      <div>
        <h2 className="text-sm font-mono font-semibold text-gray-400 uppercase tracking-widest mb-3">
          7-Day Stock Trends
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {products.map(product => (
            <SparklineCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </div>
  );
}
