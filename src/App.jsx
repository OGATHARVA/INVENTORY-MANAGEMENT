import { useReducer, useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import InventoryTable from './components/InventoryTable';
import AlertsPanel from './components/AlertsPanel';
import Analytics from './components/Analytics';
import MovementLog from './components/MovementLog';
import ProductModal from './components/ProductModal';
import { inventoryReducer, generateAlerts } from './store/inventoryReducer';
import { initialProducts } from './data/sampleData';

const initialState = {
  products: initialProducts,
  movementLog: [
    {
      id: 'log-init-1',
      date: new Date(Date.now() - 2 * 3600000).toISOString(),
      product: 'Arduino Mega 2560',
      productId: 'p001',
      action: 'Sold',
      quantityChange: -15,
      reason: 'Customer order #ORD-4412',
      updatedBy: 'Admin',
    },
    {
      id: 'log-init-2',
      date: new Date(Date.now() - 5 * 3600000).toISOString(),
      product: 'Cardboard Shipping Box L',
      productId: 'p006',
      action: 'Restock',
      quantityChange: 500,
      reason: 'Weekly shipment from supplier',
      updatedBy: 'Admin',
    },
    {
      id: 'log-init-3',
      date: new Date(Date.now() - 8 * 3600000).toISOString(),
      product: 'Industrial Shrink Film',
      productId: 'p008',
      action: 'Adjusted',
      quantityChange: -7,
      reason: 'Damaged in warehouse',
      updatedBy: 'Admin',
    },
    {
      id: 'log-init-4',
      date: new Date(Date.now() - 24 * 3600000).toISOString(),
      product: 'Hydraulic Oil Grade 68',
      productId: 'p005',
      action: 'Restock',
      quantityChange: 80,
      reason: 'Emergency reorder fulfilled',
      updatedBy: 'Admin',
    },
  ],
  dismissedAlerts: [],
};

export default function App() {
  const [state, dispatch] = useReducer(inventoryReducer, initialState);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [modalOpen, setModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);

  const { products, movementLog, dismissedAlerts } = state;

  const allAlerts = useMemo(() => generateAlerts(products), [products]);
  const activeAlerts = useMemo(
    () => allAlerts.filter(a => !dismissedAlerts.includes(a.id)),
    [allAlerts, dismissedAlerts]
  );

  const existingSKUs = useMemo(() => products.map(p => p.sku.toUpperCase()), [products]);

  const handleSaveProduct = (formData) => {
    if (editProduct) {
      dispatch({ type: 'UPDATE_PRODUCT', payload: { ...editProduct, ...formData } });
    } else {
      dispatch({ type: 'ADD_PRODUCT', payload: formData });
    }
    setModalOpen(false);
    setEditProduct(null);
  };

  const handleEditProduct = (product) => {
    setEditProduct(product);
    setModalOpen(true);
  };

  const handleAddProduct = () => {
    setEditProduct(null);
    setModalOpen(true);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard products={products} />;
      case 'inventory':
        return (
          <InventoryTable
            products={products}
            dispatch={dispatch}
            onAddProduct={handleAddProduct}
            onEditProduct={handleEditProduct}
          />
        );
      case 'alerts':
        return <AlertsPanel alerts={activeAlerts} dispatch={dispatch} />;
      case 'analytics':
        return <Analytics products={products} />;
      case 'logs':
        return <MovementLog logs={movementLog} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-navy-950">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        alertCount={activeAlerts.length}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Top Bar */}
        <div className="sticky top-0 z-30 bg-navy-950/80 backdrop-blur-md border-b border-navy-700/50 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-slow" />
            <span className="text-xs font-mono text-gray-500">Live — Auto-refresh every 30s</span>
          </div>
          {activeAlerts.filter(a => a.severity === 'critical').length > 0 && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-mono text-red-400 font-semibold">
                {activeAlerts.filter(a => a.severity === 'critical').length} Critical alert{activeAlerts.filter(a => a.severity === 'critical').length !== 1 ? 's' : ''} — Action required
              </span>
            </div>
          )}
          <div className="text-xs font-mono text-gray-600">
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        </div>

        {/* Page Content */}
        <div key={activeTab}>
          {renderContent()}
        </div>
      </main>

      {/* Product Modal */}
      {modalOpen && (
        <ProductModal
          onClose={() => { setModalOpen(false); setEditProduct(null); }}
          onSave={handleSaveProduct}
          editProduct={editProduct}
          existingSKUs={editProduct ? existingSKUs.filter(s => s !== editProduct.sku.toUpperCase()) : existingSKUs}
        />
      )}
    </div>
  );
}
