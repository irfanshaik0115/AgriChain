const express = require('express');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');
const crypto  = require('crypto');

const app  = express();
const PORT = 4000;
const DB   = path.join(__dirname, 'db.json');

app.use(cors());
app.use(express.json());

// ── Serve the frontend from the parent folder ──
app.use(express.static(path.join(__dirname, '..')));

// Root → auth page
app.get('/', (req, res) => res.redirect('/auth.html'));

// ── Tiny JSON database helpers ──
function readDB() {
  return JSON.parse(fs.readFileSync(DB, 'utf8'));
}
function writeDB(data) {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2));
}
function hash(str) {
  return crypto.createHash('sha256').update(str).digest('hex');
}

// ════════════════════════════════
//  AUTH
// ════════════════════════════════

// POST /api/auth/register
app.post('/api/auth/register', (req, res) => {
  const { firstName, lastName, email, password, role, walletAddress } = req.body;
  if (!firstName || !lastName || !email || !password || !role)
    return res.status(400).json({ error: 'Missing required fields' });

  const db = readDB();
  if (db.users.find(u => u.email === email))
    return res.status(409).json({ error: 'Email already registered' });

  const user = {
    id: crypto.randomUUID(),
    firstName, lastName, email,
    passwordHash: hash(password),
    role,
    walletAddress: walletAddress || null,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDB(db);

  const token = hash(user.id + Date.now());
  db.sessions[token] = user.id;
  writeDB(db);

  res.json({ token, user: safeUser(user) });
});

// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.email === email && u.passwordHash === hash(password));
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });

  const token = hash(user.id + Date.now());
  db.sessions[token] = user.id;
  writeDB(db);

  res.json({ token, user: safeUser(user) });
});

// GET /api/auth/me  (requires token)
app.get('/api/auth/me', auth, (req, res) => {
  res.json({ user: safeUser(req.user) });
});

// ════════════════════════════════
//  PRODUCTS
// ════════════════════════════════

// GET /api/products
app.get('/api/products', (req, res) => {
  const db = readDB();
  let list = db.products;
  if (req.query.status) list = list.filter(p => p.status === req.query.status);
  if (req.query.q) {
    const q = req.query.q.toLowerCase();
    list = list.filter(p => p.name.toLowerCase().includes(q) || p.origin.toLowerCase().includes(q));
  }
  res.json(list);
});

// GET /api/products/:id
app.get('/api/products/:id', (req, res) => {
  const db = readDB();
  const p = db.products.find(p => String(p.id) === req.params.id);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  res.json(p);
});

// GET /api/products/:id/history
app.get('/api/products/:id/history', (req, res) => {
  const db = readDB();
  const history = db.history.filter(h => String(h.productId) === req.params.id);
  res.json(history);
});

// POST /api/products  (auth required, farmer only)
app.post('/api/products', auth, (req, res) => {
  const { name, price, origin, batch, weight, certified, desc, img, category } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'name and price required' });

  const db = readDB();
  const product = {
    id: db.products.length + 1,
    name, price,
    status: req.user.role,
    origin: origin || '',
    batch: batch || `BATCH-${Date.now()}`,
    weight: weight || '',
    certified: certified || '',
    desc: desc || '',
    img: img || '',
    category: category || '',
    createdBy: req.user.id,
    createdAt: new Date().toISOString(),
  };
  db.products.push(product);

  // Add origin event to history
  db.history.push({
    id: crypto.randomUUID(),
    productId: product.id,
    type: 'origin',
    label: 'Origin Registered',
    title: `Registered by ${req.user.firstName} ${req.user.lastName}`,
    sub: `Product added to AgriChain by ${req.user.role}.`,
    time: new Date().toLocaleString('en-GB', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) + ' UTC',
    actor: req.user.id,
  });

  writeDB(db);
  res.status(201).json(product);
});

// PUT /api/products/:id/transfer  (auth required)
app.put('/api/products/:id/transfer', auth, (req, res) => {
  const { toRole, location, price } = req.body;
  const db = readDB();
  const p = db.products.find(p => String(p.id) === req.params.id);
  if (!p) return res.status(404).json({ error: 'Product not found' });

  const prevStatus = p.status;
  p.status = toRole || p.status;
  if (price) p.price = price;

  db.history.push({
    id: crypto.randomUUID(),
    productId: p.id,
    type: 'ownership',
    label: 'Ownership Transfer',
    title: `Transferred from ${prevStatus} to ${p.status}`,
    sub: `Location: ${location || 'N/A'}. New price: ${p.price}.`,
    time: new Date().toLocaleString('en-GB', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) + ' UTC',
    actor: req.user.id,
    details: [
      { k: 'From',     v: prevStatus },
      { k: 'To',       v: p.status   },
      { k: 'Location', v: location || 'N/A' },
      { k: 'Price',    v: p.price    },
    ],
  });

  writeDB(db);
  res.json(p);
});

// ════════════════════════════════
//  STATS
// ════════════════════════════════
app.get('/api/stats', (req, res) => {
  const db = readDB();
  const byRole = { farmer: 0, distributor: 0, retailer: 0, consumer: 0 };
  db.users.forEach(u => { if (byRole[u.role] !== undefined) byRole[u.role]++; });
  res.json({
    totalProducts:    db.products.length,
    totalUsers:       db.users.length,
    totalTransfers:   db.history.filter(h => h.type === 'ownership').length,
    verifiedProducts: db.products.filter(p => p.certified).length,
    usersByRole:      byRole,
  });
});

// ════════════════════════════════
//  HEALTH
// ════════════════════════════════
app.get('/health', (req, res) => res.json({ status: 'ok', uptime: process.uptime() }));

// ── Auth middleware ──
function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  const db = readDB();
  const userId = db.sessions[token];
  if (!userId) return res.status(401).json({ error: 'Invalid token' });
  req.user = db.users.find(u => u.id === userId);
  if (!req.user) return res.status(401).json({ error: 'User not found' });
  next();
}

function safeUser(u) {
  const { passwordHash, ...safe } = u;
  return safe;
}

app.listen(PORT, () => {
  console.log(`\n  AgriChain server running at http://localhost:${PORT}`);
  console.log(`  Frontend:  http://localhost:${PORT}/index.html`);
  console.log(`  Dashboard: http://localhost:${PORT}/dashboard.html`);
  console.log(`  Auth:      http://localhost:${PORT}/auth.html\n`);
});
