import { useState } from 'react';
import { Search, Filter, Plus, ChevronUp, ChevronDown, Edit2, Trash2, ArrowUpDown, MinusCircle, PlusCircle } from 'lucide-react';
import { getProductStatus, CATEGORIES } from '../data/sampleData';

const statusConfig = {
  critical: { label: '● Critical', className: 'status-critical' },
  low: { label: '● Low', className: 'status-low' },
  healthy: { label: '● Healthy', className: 'status-healthy' },
  overstock: { label: '● Overstock', className: 'status-overstock' },
};

const StockBar = ({ stock, min, max }) => {
  const pct = Math.min(100, (stock / (max * 1.2)) * 100);
  const status = getProductStatus(stock, min, max);
  const colors = { critical: 'bg-red-500', low: 'bg-yellow-500', healthy: 'bg-emerald-500', overstock: 'bg-blue-500' };
  return (
    <div className="flex items-center gap-2 mt-1">
      <div className="flex-1 h-1.5 bg-navy-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all duration-500 ${colors[status]}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-mono text-gray-500 w-16 text-right shrink-0">
        {min}–{max}
      </span>
    </div>
  );
};

const InlineEdit = ({ value, onSave, unit }) => {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(value);

  const handleSave = () => {
    const num = parseInt(val, 10);
    if (!isNaN(num) && num >= 0) onSave(num);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <input
          type="number"
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') handleSave(); if (e.key === 'Escape') { setVal(value); setEditing(false); } }}
          className="w-20 bg-navy-800 border border-amber-500/60 rounded px-2 py-1 text-sm font-mono text-amber-400 focus:outline-none"
          autoFocus
        />
        <button onClick={handleSave} className="text-emerald-400 hover:text-emerald-300 text-xs">✓</button>
        <button onClick={() => { setVal(value); setEditing(false); }} className="text-gray-500 hover:text-gray-300 text-xs">✕</button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setEditing(true)}
      className="group flex items-center gap-1.5 font-mono text-sm font-semibold text-white hover:text-amber-400 transition-colors"
      title="Click to edit stock"
    >
      {value} <span className="text-gray-600 font-normal text-xs">{unit}</span>
      <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-100 text-amber-400 transition-opacity" />
    </button>
  );
};

const SortIcon = ({ col, sort }) => {
  if (sort.col !== col) return <ArrowUpDown className="w-3 h-3 ml-1 opacity-30" />;
  return sort.dir === 'asc' ? <ChevronUp className="w-3 h-3 ml-1 text-amber-400" /> : <ChevronDown className="w-3 h-3 ml-1 text-amber-400" />;
};

export default function InventoryTable({ products, dispatch, onAddProduct, onEditProduct }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState({ col: 'name', dir: 'asc' });
  const [adjustModal, setAdjustModal] = useState(null);
  const [adjustDelta, setAdjustDelta] = useState('');
  const [adjustReason, setAdjustReason] = useState('');

  const handleSort = (col) => {
    setSort(prev => ({ col, dir: prev.col === col && prev.dir === 'asc' ? 'desc' : 'asc' }));
  };

  const filtered = products
    .filter(p => {
      const q = search.toLowerCase();
      return (
        (category === 'All' || p.category === category) &&
        (p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => {
      let av = a[sort.col], bv = b[sort.col];
      if (typeof av === 'string') av = av.toLowerCase();
      if (typeof bv === 'string') bv = bv.toLowerCase();
      return sort.dir === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });

  const handleInlineEdit = (productId, newStock) => {
    const product = products.find(p => p.id === productId);
    const delta = newStock - product.stock;
    dispatch({ type: 'ADJUST_STOCK', payload: { productId, delta, reason: 'Inline edit', updatedBy: 'Admin' } });
  };

  const handleAdjust = () => {
    const delta = parseInt(adjustDelta, 10);
    if (isNaN(delta)) return;
    dispatch({ type: 'ADJUST_STOCK', payload: { productId: adjustModal.id, delta, reason: adjustReason || 'Manual adjustment', updatedBy: 'Admin' } });
    setAdjustModal(null);
    setAdjustDelta('');
    setAdjustReason('');
  };

  const columns = [
    { key: 'name', label: 'Product Name' },
    { key: 'sku', label: 'SKU' },
    { key: 'category', label: 'Category' },
    { key: 'stock', label: 'Current Stock' },
    { key: 'minThreshold', label: 'Min / Max' },
    { key: null, label: 'Status' },
    { key: 'lastUpdated', label: 'Last Updated' },
    { key: null, label: 'Actions' },
  ];

  return (
    <div className="p-6 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Inventory</h1>
          <p className="text-gray-500 text-sm mt-1 font-mono">{filtered.length} of {products.length} products</p>
        </div>
        <button id="btn-add-product" onClick={onAddProduct} className="btn-primary">
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            id="inventory-search"
            type="text"
            placeholder="Search by name, SKU, category..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <select
            id="category-filter"
            value={category}
            onChange={e => setCategory(e.target.value)}
            className="input-field pl-9 pr-8 appearance-none cursor-pointer"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-navy-700/50">
              <tr>
                {columns.map(({ key, label }) => (
                  <th
                    key={label}
                    className="table-header text-left"
                    onClick={() => key && handleSort(key)}
                  >
                    <div className="flex items-center">
                      {label}
                      {key && <SortIcon col={key} sort={sort} />}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-700/30">
              {filtered.map((product) => {
                const status = getProductStatus(product.stock, product.minThreshold, product.maxThreshold);
                const { label: statusLabel, className: statusClass } = statusConfig[status];
                const updated = new Date(product.lastUpdated);
                const timeAgo = Math.round((Date.now() - updated) / 60000);
                const timeStr = timeAgo < 60 ? `${timeAgo}m ago` : `${Math.round(timeAgo / 60)}h ago`;

                return (
                  <tr key={product.id} className="hover:bg-navy-800/40 transition-colors">
                    <td className="table-cell">
                      <div className="font-semibold text-white">{product.name}</div>
                      <div className="text-xs text-gray-500 font-mono">{product.category}</div>
                    </td>
                    <td className="table-cell">
                      <span className="font-mono text-amber-400 text-xs bg-amber-500/10 px-2 py-0.5 rounded">
                        {product.sku}
                      </span>
                    </td>
                    <td className="table-cell text-gray-400 text-sm">{product.category}</td>
                    <td className="table-cell">
                      <InlineEdit
                        value={product.stock}
                        unit={product.unit}
                        onSave={(v) => handleInlineEdit(product.id, v)}
                      />
                      <StockBar stock={product.stock} min={product.minThreshold} max={product.maxThreshold} />
                    </td>
                    <td className="table-cell">
                      <div className="text-xs font-mono text-gray-400">
                        <span className="text-yellow-400">{product.minThreshold}</span>
                        <span className="text-gray-600"> / </span>
                        <span className="text-blue-400">{product.maxThreshold}</span>
                        <span className="text-gray-600 ml-1">{product.unit}</span>
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className={statusClass}>{statusLabel}</span>
                    </td>
                    <td className="table-cell text-gray-500 text-xs font-mono">{timeStr}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <button
                          id={`adjust-${product.id}`}
                          onClick={() => setAdjustModal(product)}
                          className="p-1.5 rounded hover:bg-amber-500/10 text-gray-400 hover:text-amber-400 transition-colors"
                          title="Adjust stock"
                        >
                          <PlusCircle className="w-4 h-4" />
                        </button>
                        <button
                          id={`edit-${product.id}`}
                          onClick={() => onEditProduct(product)}
                          className="p-1.5 rounded hover:bg-navy-700 text-gray-400 hover:text-white transition-colors"
                          title="Edit product"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          id={`delete-${product.id}`}
                          onClick={() => dispatch({ type: 'DELETE_PRODUCT', payload: product.id })}
                          className="p-1.5 rounded hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="table-cell text-center text-gray-600 py-12 font-mono">
                    No products match your search criteria
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Stock Modal */}
      {adjustModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in">
          <div className="glass-card p-6 w-full max-w-sm mx-4">
            <h3 className="text-lg font-bold text-white mb-1">Adjust Stock</h3>
            <p className="text-sm text-gray-500 font-mono mb-4">{adjustModal.name} — Current: {adjustModal.stock} {adjustModal.unit}</p>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-mono text-gray-400 mb-1 block">
                  Quantity Change (+ add, − remove)
                </label>
                <input
                  type="number"
                  value={adjustDelta}
                  onChange={e => setAdjustDelta(e.target.value)}
                  placeholder="e.g. +50 or -10"
                  className="input-field"
                  autoFocus
                />
              </div>
              <div>
                <label className="text-xs font-mono text-gray-400 mb-1 block">Reason (optional)</label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={e => setAdjustReason(e.target.value)}
                  placeholder="e.g. Restock shipment, Damaged goods..."
                  className="input-field"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button onClick={handleAdjust} className="btn-primary flex-1 justify-center">
                  Apply
                </button>
                <button onClick={() => setAdjustModal(null)} className="btn-secondary flex-1 justify-center">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
