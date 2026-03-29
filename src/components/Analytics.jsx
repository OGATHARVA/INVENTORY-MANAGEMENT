import { useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Area, AreaChart,
} from 'recharts';
import { getProductStatus, generateMovementData, CATEGORIES } from '../data/sampleData';

const COLORS = {
  Electronics: '#f59e0b',
  'Raw Materials': '#10b981',
  Packaging: '#3b82f6',
  'Finished Goods': '#a855f7',
};

const tooltipStyle = {
  contentStyle: { background: '#0a1628', border: '1px solid #162a52', borderRadius: 10, fontSize: 12 },
  labelStyle: { color: '#9ca3af', marginBottom: 4 },
};

export default function Analytics({ products }) {
  const movementData = useMemo(() => generateMovementData(), []);

  // Bar chart: stock vs thresholds
  const stockData = products.map(p => ({
    name: p.name.length > 18 ? p.name.slice(0, 16) + '…' : p.name,
    Current: p.stock,
    Min: p.minThreshold,
    Max: p.maxThreshold,
    status: getProductStatus(p.stock, p.minThreshold, p.maxThreshold),
  }));

  // Pie chart: inventory by category
  const categoryData = CATEGORIES.map(cat => ({
    name: cat,
    value: products.filter(p => p.category === cat).reduce((sum, p) => sum + p.stock, 0),
  })).filter(d => d.value > 0);

  const CustomBarTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="glass-card p-3 min-w-[140px]">
        <p className="text-xs text-gray-400 font-mono mb-2">{label}</p>
        {payload.map(p => (
          <div key={p.name} className="flex justify-between gap-4 text-xs font-mono">
            <span style={{ color: p.fill }}>{p.name}</span>
            <span className="text-white font-bold">{p.value}</span>
          </div>
        ))}
      </div>
    );
  };

  const CustomPieLegend = () => (
    <div className="flex flex-col gap-2 mt-4">
      {categoryData.map(({ name, value }) => (
        <div key={name} className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full" style={{ background: COLORS[name] }} />
          <span className="text-xs text-gray-400 flex-1">{name}</span>
          <span className="text-xs font-mono text-white">{value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Analytics</h1>
        <p className="text-gray-500 text-sm mt-1 font-mono">Inventory insights & stock trends</p>
      </div>

      {/* Row 1: Bar + Pie */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Bar Chart */}
        <div className="glass-card p-5 xl:col-span-2">
          <h2 className="text-sm font-semibold text-gray-300 mb-1">Stock Levels vs Thresholds</h2>
          <p className="text-xs text-gray-600 font-mono mb-4">Current stock compared to min/max thresholds per product</p>
          <div style={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockData} barCategoryGap="25%" barGap={2}>
                <CartesianGrid strokeDasharray="3 3" stroke="#162a52" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'monospace' }}
                  angle={-30}
                  textAnchor="end"
                  height={55}
                  axisLine={{ stroke: '#162a52' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomBarTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: 11, color: '#9ca3af', fontFamily: 'monospace' }}
                />
                <Bar dataKey="Min" fill="#eab308" opacity={0.6} radius={[3, 3, 0, 0]} />
                <Bar dataKey="Current" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Max" fill="#3b82f6" opacity={0.5} radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-gray-300 mb-1">Inventory by Category</h2>
          <p className="text-xs text-gray-600 font-mono mb-4">Distribution by total stock units</p>
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryData.map(({ name }) => (
                    <Cell key={name} fill={COLORS[name]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={tooltipStyle.contentStyle}
                  formatter={(val, name) => [val.toLocaleString() + ' units', name]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <CustomPieLegend />
        </div>
      </div>

      {/* Row 2: Line Chart - 30-day movement */}
      <div className="glass-card p-5">
        <h2 className="text-sm font-semibold text-gray-300 mb-1">30-Day Stock Movement</h2>
        <p className="text-xs text-gray-600 font-mono mb-4">Restock, sold, and adjustment trends over the last 30 days</p>
        <div style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={movementData}>
              <defs>
                <linearGradient id="gradRestock" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradSold" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gradAdj" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#162a52" vertical={false} />
              <XAxis
                dataKey="date"
                tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'monospace' }}
                interval={4}
                axisLine={{ stroke: '#162a52' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#6b7280', fontSize: 10, fontFamily: 'monospace' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={tooltipStyle.contentStyle}
                labelStyle={tooltipStyle.labelStyle}
              />
              <Legend wrapperStyle={{ fontSize: 11, color: '#9ca3af', fontFamily: 'monospace' }} />
              <Area type="monotone" dataKey="restock" stroke="#10b981" strokeWidth={2} fill="url(#gradRestock)" name="Restock" dot={false} />
              <Area type="monotone" dataKey="sold" stroke="#ef4444" strokeWidth={2} fill="url(#gradSold)" name="Sold" dot={false} />
              <Area type="monotone" dataKey="adjusted" stroke="#f59e0b" strokeWidth={1.5} fill="url(#gradAdj)" name="Adjusted" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Units In', value: movementData.reduce((s, d) => s + d.restock, 0).toLocaleString(), color: 'text-emerald-400' },
          { label: 'Total Units Out', value: movementData.reduce((s, d) => s + d.sold, 0).toLocaleString(), color: 'text-red-400' },
          { label: 'Net Adjustments', value: movementData.reduce((s, d) => s + d.adjusted, 0).toLocaleString(), color: 'text-amber-400' },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass-card p-4 text-center">
            <div className={`text-2xl font-bold font-mono ${color}`}>{value}</div>
            <div className="text-xs text-gray-500 font-mono mt-1">{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
