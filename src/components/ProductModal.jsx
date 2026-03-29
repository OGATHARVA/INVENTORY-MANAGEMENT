import { useState, useEffect } from 'react';
import { X, AlertCircle } from 'lucide-react';
import { CATEGORIES, UNITS } from '../data/sampleData';

const defaultForm = {
  name: '',
  sku: '',
  category: 'Electronics',
  stock: '',
  minThreshold: '',
  maxThreshold: '',
  unit: 'units',
};

export default function ProductModal({ onClose, onSave, editProduct, existingSKUs }) {
  const [form, setForm] = useState(editProduct ? {
    name: editProduct.name,
    sku: editProduct.sku,
    category: editProduct.category,
    stock: editProduct.stock,
    minThreshold: editProduct.minThreshold,
    maxThreshold: editProduct.maxThreshold,
    unit: editProduct.unit,
  } : defaultForm);
  const [errors, setErrors] = useState({});

  const isEdit = Boolean(editProduct);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Product name is required';
    if (!form.sku.trim()) e.sku = 'SKU is required';
    else if (!isEdit && existingSKUs.includes(form.sku.trim().toUpperCase())) e.sku = 'SKU already exists';
    const stock = parseInt(form.stock, 10);
    const min = parseInt(form.minThreshold, 10);
    const max = parseInt(form.maxThreshold, 10);
    if (isNaN(stock) || stock < 0) e.stock = 'Stock must be ≥ 0';
    if (isNaN(min) || min < 0) e.minThreshold = 'Min threshold required';
    if (isNaN(max) || max <= 0) e.maxThreshold = 'Max threshold required';
    if (!isNaN(min) && !isNaN(max) && min >= max) e.maxThreshold = 'Max must be greater than Min';
    return e;
  };

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors(prev => ({ ...prev, [key]: null }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    onSave({
      ...form,
      sku: form.sku.trim().toUpperCase(),
      stock: parseInt(form.stock, 10),
      minThreshold: parseInt(form.minThreshold, 10),
      maxThreshold: parseInt(form.maxThreshold, 10),
    });
  };

  const fields = [
    { key: 'name', label: 'Product Name', type: 'text', placeholder: 'e.g. Industrial Copper Wire', col: 2 },
    { key: 'sku', label: 'SKU', type: 'text', placeholder: 'e.g. RAW-001', col: 1 },
    { key: 'category', label: 'Category', type: 'select', options: CATEGORIES, col: 1 },
    { key: 'stock', label: 'Initial Stock', type: 'number', placeholder: '0', col: 1 },
    { key: 'unit', label: 'Unit', type: 'select', options: UNITS, col: 1 },
    { key: 'minThreshold', label: 'Min Threshold', type: 'number', placeholder: '50', col: 1 },
    { key: 'maxThreshold', label: 'Max Threshold', type: 'number', placeholder: '500', col: 1 },
  ];

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="glass-card w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-navy-700/50">
          <div>
            <h2 className="text-lg font-bold text-white">{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
            <p className="text-xs text-gray-500 font-mono mt-0.5">
              {isEdit ? `Editing ${editProduct.sku}` : 'Fill in product details'}
            </p>
          </div>
          <button id="close-modal" onClick={onClose} className="text-gray-500 hover:text-white p-1 rounded transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5">
          <div className="grid grid-cols-2 gap-4">
            {fields.map(({ key, label, type, placeholder, options, col }) => (
              <div key={key} className={col === 2 ? 'col-span-2' : 'col-span-1'}>
                <label className="text-xs font-mono text-gray-400 mb-1.5 block">{label}</label>
                {type === 'select' ? (
                  <select
                    id={`field-${key}`}
                    value={form[key]}
                    onChange={e => handleChange(key, e.target.value)}
                    className={`input-field ${errors[key] ? 'border-red-500/60' : ''}`}
                  >
                    {options.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <input
                    id={`field-${key}`}
                    type={type}
                    value={form[key]}
                    onChange={e => handleChange(key, e.target.value)}
                    placeholder={placeholder}
                    className={`input-field ${errors[key] ? 'border-red-500/60' : ''}`}
                  />
                )}
                {errors[key] && (
                  <div className="flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3 h-3 text-red-400" />
                    <span className="text-xs text-red-400 font-mono">{errors[key]}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-6">
            <button type="submit" id="submit-product" className="btn-primary flex-1 justify-center">
              {isEdit ? 'Save Changes' : 'Add Product'}
            </button>
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
