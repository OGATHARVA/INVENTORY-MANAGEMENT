export const CATEGORIES = ['Electronics', 'Raw Materials', 'Packaging', 'Finished Goods'];

export const UNITS = ['units', 'kg', 'liters', 'boxes', 'meters'];

export const initialProducts = [
  {
    id: 'p001',
    name: 'Arduino Mega 2560',
    sku: 'ELC-001',
    category: 'Electronics',
    stock: 8,
    minThreshold: 20,
    maxThreshold: 200,
    unit: 'units',
    lastUpdated: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: 'p002',
    name: 'Raspberry Pi 4 (8GB)',
    sku: 'ELC-002',
    category: 'Electronics',
    stock: 340,
    minThreshold: 30,
    maxThreshold: 300,
    unit: 'units',
    lastUpdated: new Date(Date.now() - 1 * 3600000).toISOString(),
  },
  {
    id: 'p003',
    name: 'Industrial Copper Wire',
    sku: 'RAW-001',
    category: 'Raw Materials',
    stock: 520,
    minThreshold: 100,
    maxThreshold: 1000,
    unit: 'kg',
    lastUpdated: new Date(Date.now() - 5 * 3600000).toISOString(),
  },
  {
    id: 'p004',
    name: 'Aluminum Alloy Sheet',
    sku: 'RAW-002',
    category: 'Raw Materials',
    stock: 12,
    minThreshold: 50,
    maxThreshold: 500,
    unit: 'kg',
    lastUpdated: new Date(Date.now() - 8 * 3600000).toISOString(),
  },
  {
    id: 'p005',
    name: 'Hydraulic Oil Grade 68',
    sku: 'RAW-003',
    category: 'Raw Materials',
    stock: 180,
    minThreshold: 100,
    maxThreshold: 800,
    unit: 'liters',
    lastUpdated: new Date(Date.now() - 3 * 3600000).toISOString(),
  },
  {
    id: 'p006',
    name: 'Cardboard Shipping Box L',
    sku: 'PKG-001',
    category: 'Packaging',
    stock: 2400,
    minThreshold: 500,
    maxThreshold: 2000,
    unit: 'units',
    lastUpdated: new Date(Date.now() - 6 * 3600000).toISOString(),
  },
  {
    id: 'p007',
    name: 'Bubble Wrap Roll 50m',
    sku: 'PKG-002',
    category: 'Packaging',
    stock: 45,
    minThreshold: 30,
    maxThreshold: 300,
    unit: 'units',
    lastUpdated: new Date(Date.now() - 4 * 3600000).toISOString(),
  },
  {
    id: 'p008',
    name: 'Industrial Shrink Film',
    sku: 'PKG-003',
    category: 'Packaging',
    stock: 3,
    minThreshold: 25,
    maxThreshold: 200,
    unit: 'boxes',
    lastUpdated: new Date(Date.now() - 1 * 3600000).toISOString(),
  },
  {
    id: 'p009',
    name: 'CNC Machined Gear Set',
    sku: 'FIN-001',
    category: 'Finished Goods',
    stock: 95,
    minThreshold: 40,
    maxThreshold: 300,
    unit: 'units',
    lastUpdated: new Date(Date.now() - 7 * 3600000).toISOString(),
  },
  {
    id: 'p010',
    name: 'Industrial Valve Assembly',
    sku: 'FIN-002',
    category: 'Finished Goods',
    stock: 22,
    minThreshold: 25,
    maxThreshold: 150,
    unit: 'units',
    lastUpdated: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
];

// Generate simulated 7-day sparkline data per product
export const generateSparkline = (currentStock, min, max) => {
  const data = [];
  let value = currentStock * (0.8 + Math.random() * 0.4);
  for (let i = 6; i >= 0; i--) {
    const delta = (Math.random() - 0.45) * value * 0.15;
    value = Math.max(0, Math.min(max * 1.2, value + delta));
    data.push({ day: i, value: Math.round(value) });
  }
  data[0].value = currentStock;
  return data.reverse();
};

// Generate 30-day movement data for analytics
export const generateMovementData = () => {
  const data = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      restock: Math.floor(Math.random() * 200 + 50),
      sold: Math.floor(Math.random() * 180 + 40),
      adjusted: Math.floor(Math.random() * 30),
    });
  }
  return data;
};

export const getProductStatus = (stock, minThreshold, maxThreshold) => {
  if (stock === 0 || stock < minThreshold * 0.5) return 'critical';
  if (stock < minThreshold) return 'low';
  if (stock > maxThreshold) return 'overstock';
  return 'healthy';
};

export const getStockValues = (products) => {
  const avgUnitValue = { Electronics: 85, 'Raw Materials': 12, Packaging: 3, 'Finished Goods': 250 };
  return products.reduce((total, p) => total + p.stock * (avgUnitValue[p.category] || 20), 0);
};
