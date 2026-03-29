import { getProductStatus } from '../data/sampleData';

export const inventoryReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_PRODUCT': {
      const newProduct = {
        ...action.payload,
        id: `p${Date.now()}`,
        lastUpdated: new Date().toISOString(),
      };
      const log = {
        id: `log-${Date.now()}`,
        date: new Date().toISOString(),
        product: newProduct.name,
        productId: newProduct.id,
        action: 'Added',
        quantityChange: newProduct.stock,
        updatedBy: 'Admin',
      };
      return {
        ...state,
        products: [...state.products, newProduct],
        movementLog: [log, ...state.movementLog],
      };
    }

    case 'UPDATE_PRODUCT': {
      const updated = state.products.map(p =>
        p.id === action.payload.id
          ? { ...p, ...action.payload, lastUpdated: new Date().toISOString() }
          : p
      );
      return { ...state, products: updated };
    }

    case 'DELETE_PRODUCT': {
      return {
        ...state,
        products: state.products.filter(p => p.id !== action.payload),
      };
    }

    case 'ADJUST_STOCK': {
      const { productId, delta, reason, updatedBy } = action.payload;
      const updated = state.products.map(p => {
        if (p.id !== productId) return p;
        const newStock = Math.max(0, p.stock + delta);
        return { ...p, stock: newStock, lastUpdated: new Date().toISOString() };
      });
      const product = state.products.find(p => p.id === productId);
      const log = {
        id: `log-${Date.now()}-${Math.random()}`,
        date: new Date().toISOString(),
        product: product?.name || 'Unknown',
        productId,
        action: delta > 0 ? 'Restock' : delta < 0 ? 'Sold' : 'Adjusted',
        quantityChange: delta,
        reason: reason || '',
        updatedBy: updatedBy || 'Admin',
      };
      return {
        ...state,
        products: updated,
        movementLog: [log, ...state.movementLog],
      };
    }

    case 'DISMISS_ALERT': {
      return {
        ...state,
        dismissedAlerts: [...state.dismissedAlerts, action.payload],
      };
    }

    case 'CLEAR_ALL_ALERTS': {
      const allAlertIds = generateAlerts(state.products).map(a => a.id);
      return {
        ...state,
        dismissedAlerts: [...state.dismissedAlerts, ...allAlertIds],
      };
    }

    case 'RESET_DISMISSED_ALERTS': {
      return { ...state, dismissedAlerts: [] };
    }

    default:
      return state;
  }
};

export const generateAlerts = (products) => {
  const alerts = [];
  products.forEach(product => {
    const status = getProductStatus(product.stock, product.minThreshold, product.maxThreshold);
    if (status === 'critical') {
      alerts.push({
        id: `alert-${product.id}-critical`,
        productId: product.id,
        type: 'Stock Out Risk',
        severity: 'critical',
        message: `${product.name} (${product.sku}) is critically low — ${product.stock} ${product.unit} remaining`,
        timestamp: product.lastUpdated,
      });
    } else if (status === 'low') {
      alerts.push({
        id: `alert-${product.id}-low`,
        productId: product.id,
        type: 'Reorder Now',
        severity: 'warning',
        message: `${product.name} (${product.sku}) is below minimum — ${product.stock}/${product.minThreshold} ${product.unit}`,
        timestamp: product.lastUpdated,
      });
    } else if (status === 'overstock') {
      alerts.push({
        id: `alert-${product.id}-overstock`,
        productId: product.id,
        type: 'Overstock Warning',
        severity: 'info',
        message: `${product.name} (${product.sku}) exceeds max threshold — ${product.stock}/${product.maxThreshold} ${product.unit}`,
        timestamp: product.lastUpdated,
      });
    }
  });
  return alerts;
};
