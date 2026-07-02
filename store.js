const STORAGE_KEYS = {
  services: 'salon_services',
  cart: 'salon_cart',
  sales: 'salon_sales',
};

const DEFAULT_SERVICES = [
  {
    id: 'svc-1',
    name: 'Hair Straightening',
    description: 'Professional keratin treatment for smooth, silky hair that lasts for weeks.',
    price: 2500,
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=300&fit=crop',
  },
  {
    id: 'svc-2',
    name: 'Pride Makeup',
    description: 'Elegant bridal makeup for weddings and special marriage celebrations.',
    price: 1800,
    image: 'https://images.unsplash.com/photo-1742891602747-383fc69b4e39?w=400&h=300&fit=crop',
  },
  {
    id: 'svc-3',
    name: 'Normal Makeup',
    description: 'Classic everyday makeup for a natural, polished and radiant appearance.',
    price: 1200,
    image: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=400&h=300&fit=crop',
  },
];

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function initServices() {
  if (!localStorage.getItem(STORAGE_KEYS.services)) {
    writeJson(STORAGE_KEYS.services, DEFAULT_SERVICES);
    return;
  }

  const services = readJson(STORAGE_KEYS.services, DEFAULT_SERVICES);
  const prideDefault = DEFAULT_SERVICES.find((s) => s.id === 'svc-2');
  const pride = services.find((s) => s.id === 'svc-2' || s.name === 'Pride Makeup');
  if (pride && prideDefault) {
    pride.image = prideDefault.image;
    writeJson(STORAGE_KEYS.services, services);
  }
}

function getServices() {
  initServices();
  return readJson(STORAGE_KEYS.services, DEFAULT_SERVICES);
}

function saveServices(services) {
  writeJson(STORAGE_KEYS.services, services);
}

function getCart() {
  return readJson(STORAGE_KEYS.cart, []);
}

function saveCart(cart) {
  writeJson(STORAGE_KEYS.cart, cart);
}

function addToCart(serviceId) {
  const services = getServices();
  const service = services.find((s) => s.id === serviceId);
  if (!service) return false;

  const cart = getCart();
  const existing = cart.find((item) => item.id === serviceId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: service.id, name: service.name, price: service.price, qty: 1 });
  }
  saveCart(cart);
  return true;
}

function removeFromCart(serviceId) {
  const cart = getCart().filter((item) => item.id !== serviceId);
  saveCart(cart);
}

function updateCartQty(serviceId, qty) {
  const cart = getCart();
  const item = cart.find((i) => i.id === serviceId);
  if (!item) return;
  if (qty <= 0) {
    removeFromCart(serviceId);
    return;
  }
  item.qty = qty;
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

function cartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function recordSale(cart, total) {
  const sales = readJson(STORAGE_KEYS.sales, []);
  sales.push({
    id: `sale-${Date.now()}`,
    date: new Date().toISOString(),
    items: cart.map((i) => ({ ...i })),
    total,
  });
  writeJson(STORAGE_KEYS.sales, sales);
}

function getSales() {
  return readJson(STORAGE_KEYS.sales, []);
}

function formatCurrency(amount) {
  return `₹${amount.toLocaleString('en-IN')}`;
}

function generateId() {
  return `svc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
