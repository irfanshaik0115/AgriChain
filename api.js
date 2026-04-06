// ── AgriChain API Client ──
// Connects the frontend to the Express + Hardhat backend at localhost:3000

const API_BASE = 'http://localhost:3000/api';

// Role mapping: frontend name → contract enum index
const ROLE_MAP = { admin: 1, farmer: 2, distributor: 3, retailer: 4, consumer: 5 };
const ROLE_NAME = ['None', 'Admin', 'Farmer', 'Distributor', 'Retailer', 'Consumer'];
const STATE_NAME = ['Harvested', 'Processed', 'Shipped', 'In Transit', 'Delivered', 'Sold'];

// Admin key from .env.example (Hardhat default account #0 — local dev only)
const ADMIN_KEY = '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';

async function apiFetch(path, opts = {}) {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...opts,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  } catch (err) {
    console.error(`[AgriChain API] ${path}:`, err.message);
    throw err;
  }
}

// ── HEALTH ──
async function checkHealth() {
  const res = await fetch('http://localhost:3000/health');
  return res.json();
}

// ── PRODUCTS ──
async function getProducts() {
  return apiFetch('/products');
}

async function getProduct(id) {
  return apiFetch(`/products/${id}`);
}

async function getProductHistory(id) {
  return apiFetch(`/products/${id}/history`);
}

async function addProduct({ privateKey, name, category, quantity, unit, price }) {
  return apiFetch('/products', {
    method: 'POST',
    body: JSON.stringify({ signerPrivateKey: privateKey, name, category, quantity, unit, price }),
  });
}

async function transferProduct(id, { privateKey, toAddress, quantity, price, state, location }) {
  return apiFetch(`/products/${id}/transfer`, {
    method: 'POST',
    body: JSON.stringify({ signerPrivateKey: privateKey, toAddress, quantity, price, state, location }),
  });
}

async function updateProductState(id, { privateKey, state, location }) {
  return apiFetch(`/products/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ signerPrivateKey: privateKey, state, location }),
  });
}

// ── USERS ──
async function getUser(address) {
  return apiFetch(`/users/${address}`);
}

async function getAllUsers() {
  return apiFetch('/users');
}

async function registerUser({ walletAddress, role, name, contact }) {
  const roleId = typeof role === 'string' ? ROLE_MAP[role.toLowerCase()] : role;
  return apiFetch('/users/register', {
    method: 'POST',
    body: JSON.stringify({
      adminPrivateKey: ADMIN_KEY,
      userAddress: walletAddress,
      role: roleId,
      name,
      contact: contact || '',
    }),
  });
}

// ── TRANSACTIONS ──
async function getStats() {
  return apiFetch('/transactions/stats/overview');
}

async function getTransaction(id) {
  return apiFetch(`/transactions/${id}`);
}

// ── HELPERS ──
function stateName(n) { return STATE_NAME[n] || 'Unknown'; }
function roleName(n)  { return ROLE_NAME[n]  || 'Unknown'; }

window.AgriAPI = {
  checkHealth, getProducts, getProduct, getProductHistory,
  addProduct, transferProduct, updateProductState,
  getUser, getAllUsers, registerUser,
  getStats, getTransaction,
  stateName, roleName, ROLE_MAP, STATE_NAME, ROLE_NAME,
};
