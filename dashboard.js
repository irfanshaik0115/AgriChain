const products = [
  {
    id: 1,
    name: "Alpine Honey",
    price: "$24.99",
    status: "farmer",
    origin: "Swiss Alps, 2,400m",
    batch: "AH-2026-001",
    weight: "500g",
    certified: "EU Organic",
    desc: "Raw, unfiltered honey harvested at high altitude in the Swiss Alps. Cold-extracted to preserve natural enzymes and antioxidants.",
    img: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=80"
  },
  {
    id: 2,
    name: "Heritage Wheat",
    price: "$12.50",
    status: "distributor",
    origin: "Kashmir Valley, India",
    batch: "HW-2026-014",
    weight: "2kg",
    certified: "Non-GMO",
    desc: "Ancient grain variety grown in high-altitude fields with zero pesticides. Stone-milled for maximum nutritional retention.",
    img: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&q=80"
  },
  {
    id: 3,
    name: "Mountain Saffron",
    price: "$89.00",
    status: "retailer",
    origin: "Pampore, Kashmir",
    batch: "MS-2026-007",
    weight: "10g",
    certified: "ISO 3632 Grade 1",
    desc: "Hand-picked at dawn in Kashmir's high valleys. Each thread is individually inspected and blockchain-logged for authenticity.",
    img: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&q=80"
  },
  {
    id: 4,
    name: "Organic Quinoa",
    price: "$18.75",
    status: "farmer",
    origin: "Andes, Bolivia, 3,800m",
    batch: "OQ-2026-022",
    weight: "1kg",
    certified: "USDA Organic",
    desc: "Grown by indigenous farmers in the Bolivian Andes. Naturally gluten-free and packed with complete protein.",
    img: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80"
  },
  {
    id: 5,
    name: "Cold Press Olive Oil",
    price: "$34.00",
    status: "distributor",
    origin: "Crete, Greece",
    batch: "OO-2026-033",
    weight: "750ml",
    certified: "PDO Certified",
    desc: "First cold press from century-old Koroneiki olive trees. Harvested by hand and pressed within 4 hours of picking.",
    img: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&q=80"
  },
  {
    id: 6,
    name: "Black Truffle",
    price: "$210.00",
    status: "retailer",
    origin: "Périgord, France",
    batch: "BT-2026-005",
    weight: "50g",
    certified: "AOC Périgord",
    desc: "Tuber melanosporum sourced from certified Périgord forests. Harvested December–March at peak aroma intensity.",
    img: "https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=600&q=80"
  },
  {
    id: 7,
    name: "Himalayan Pink Salt",
    price: "$9.99",
    status: "farmer",
    origin: "Khewra, Pakistan",
    batch: "HS-2026-041",
    weight: "1kg",
    certified: "Mineral Verified",
    desc: "Hand-mined from ancient Himalayan salt deposits. Contains 84 trace minerals in their natural ionic form.",
    img: "https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=600&q=80"
  },
  {
    id: 8,
    name: "Matcha Ceremonial",
    price: "$52.00",
    status: "distributor",
    origin: "Uji, Kyoto, Japan",
    batch: "MC-2026-018",
    weight: "30g",
    certified: "JAS Organic",
    desc: "Shade-grown for 30 days before harvest. Stone-ground to 10 microns for a smooth, umami-rich ceremonial grade.",
    img: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80"
  },
  {
    id: 9,
    name: "Argan Oil",
    price: "$44.50",
    status: "retailer",
    origin: "Souss Valley, Morocco",
    batch: "AO-2026-029",
    weight: "100ml",
    certified: "Fair Trade",
    desc: "Cold-pressed by a women's cooperative in the UNESCO-protected Argan forest. 100% pure, unrefined culinary grade.",
    img: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600&q=80"
  },
  {
    id: 10,
    name: "Vanilla Beans",
    price: "$28.00",
    status: "farmer",
    origin: "Sava Region, Madagascar",
    batch: "VB-2026-011",
    weight: "20g",
    certified: "Rainforest Alliance",
    desc: "Hand-pollinated Bourbon vanilla. Cured for 6 months using traditional methods for maximum vanillin content.",
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80"
  },
  {
    id: 11,
    name: "Chia Seeds",
    price: "$14.25",
    status: "distributor",
    origin: "Jalisco, Mexico",
    batch: "CS-2026-037",
    weight: "500g",
    certified: "USDA Organic",
    desc: "Grown in the volcanic soils of Jalisco. Rich in omega-3, fiber, and antioxidants. Tested for heavy metals.",
    img: "https://images.unsplash.com/photo-1514733670139-4d87a1941d55?w=600&q=80"
  },
  {
    id: 12,
    name: "Manuka Honey",
    price: "$68.00",
    status: "retailer",
    origin: "Bay of Plenty, New Zealand",
    batch: "MH-2026-003",
    weight: "250g",
    certified: "UMF 20+",
    desc: "Monofloral Manuka with UMF 20+ rating. Independently tested for MGO content and authenticity markers.",
    img: "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=600&q=80"
  }
];

let activeFilter = 'all';
let searchQuery = '';
let allProducts = [...products]; // starts with static, replaced by API data

// ── LOAD FROM BACKEND ──
async function loadFromAPI() {
  try {
    const health = await AgriAPI.checkHealth();
    if (!health.contractAddress) return; // contract not deployed yet

    const apiProducts = await AgriAPI.getProducts();
    if (!apiProducts.length) return;

    // Map blockchain product shape → dashboard card shape
    allProducts = apiProducts.map(p => ({
      id: p.productId,
      name: p.productName,
      price: `${parseFloat(p.basePrice).toFixed(2)} ETH`,
      status: AgriAPI.roleName(p.currentState + 2).toLowerCase(), // rough role from state
      origin: p.farmer,
      batch: `#${p.productId}`,
      weight: `${p.quantity} ${p.unit}`,
      certified: p.stateName,
      desc: `${p.category} product. Current state: ${p.stateName}. Farmer: ${p.farmer.slice(0,6)}…${p.farmer.slice(-4)}.`,
      img: getProductImage(p.productName, p.category),
    }));

    // Update stats from API
    try {
      const stats = await AgriAPI.getStats();
      document.querySelector('.stat-card:nth-child(1) .stat-val').textContent = stats.totalProducts;
      document.querySelector('.stat-card:nth-child(4) .stat-val').textContent = stats.totalTransactions + ' txns';
    } catch {}

    renderCards();
  } catch (err) {
    console.warn('[AgriChain] Backend not reachable, using static data:', err.message);
  }
}

function getProductImage(name, category) {
  const n = (name + ' ' + (category || '')).toLowerCase();
  if (n.includes('honey'))    return 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=80';
  if (n.includes('wheat') || n.includes('grain')) return 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&q=80';
  if (n.includes('saffron'))  return 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&q=80';
  if (n.includes('quinoa'))   return 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80';
  if (n.includes('olive'))    return 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&q=80';
  if (n.includes('truffle'))  return 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=600&q=80';
  if (n.includes('salt'))     return 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=600&q=80';
  if (n.includes('matcha') || n.includes('tea')) return 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80';
  if (n.includes('argan'))    return 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=600&q=80';
  if (n.includes('vanilla'))  return 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&q=80';
  if (n.includes('chia'))     return 'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?w=600&q=80';
  if (n.includes('manuka'))   return 'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=600&q=80';
  return 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80';
}

function badgeClass(status) {
  return { farmer: 'badge-farmer', distributor: 'badge-distributor', retailer: 'badge-retailer' }[status];
}

function renderCards() {
  const grid = document.getElementById('productGrid');
  const filtered = allProducts.filter(p => {
    const matchFilter = activeFilter === 'all' || p.status === activeFilter;
    const matchSearch = p.name.toLowerCase().includes(searchQuery) ||
                        (p.origin || '').toLowerCase().includes(searchQuery);
    return matchFilter && matchSearch;
  });

  document.getElementById('countBadge').textContent = `${filtered.length} product${filtered.length !== 1 ? 's' : ''}`;

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">🔍</div><p>No products match your search.</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map((p, i) => `
    <div class="glass-card product-card" data-id="${p.id}" style="animation-delay:${i * 0.05}s">
      <div class="card-glow"></div>
      <div class="card-img" style="background-image:url('${p.img}')"></div>
      <div class="card-body">
        <div class="card-top">
          <div class="card-name">${p.name}</div>
          <span class="status-badge ${badgeClass(p.status)}">${p.status}</span>
        </div>
        <div class="card-origin">&#128205; ${p.origin}</div>
        <div class="card-footer">
          <span class="card-price">${p.price}</span>
          <button class="card-btn" onclick="event.stopPropagation();window.location.href='product-detail.html?id=${p.id}'">View Trace</button>
        </div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', () => openModal(card.dataset.id));
  });
}

function openModal(id) {
  const p = allProducts.find(x => x.id == id);
  if (!p) return;
  document.getElementById('modalContent').innerHTML = `
    <div class="modal-img" style="background-image:url('${p.img}')"></div>
    <div class="modal-badge-row">
      <span class="status-badge ${badgeClass(p.status)}">${p.status}</span>
      <span class="status-badge" style="background:rgba(255,255,255,0.15);border:1px solid rgba(255,255,255,0.3);color:var(--muted)">Batch: ${p.batch}</span>
    </div>
    <h2>${p.name}</h2>
    <div class="modal-origin">&#128205; ${p.origin}</div>
    <p class="modal-desc">${p.desc}</p>
    <div class="modal-meta">
      <div class="meta-item"><div class="meta-label">Weight / Qty</div><div class="meta-val">${p.weight}</div></div>
      <div class="meta-item"><div class="meta-label">Certification</div><div class="meta-val">${p.certified}</div></div>
      <div class="meta-item"><div class="meta-label">Batch ID</div><div class="meta-val">${p.batch}</div></div>
      <div class="meta-item"><div class="meta-label">Status</div><div class="meta-val" style="text-transform:capitalize">${p.status}</div></div>
    </div>
    <div class="modal-price">${p.price}</div>
    <div id="modalHistory" style="margin-bottom:20px;font-size:0.82rem;color:var(--muted)">Loading chain history…</div>
    <div class="modal-actions">
      <button class="btn-primary">Full Trace Report</button>
      <button class="btn-outline">Add to Order</button>
    </div>
  `;
  document.getElementById('modalOverlay').classList.add('open');

  // Load on-chain history if backend is available
  AgriAPI.getProductHistory(p.id).then(history => {
    const el = document.getElementById('modalHistory');
    if (!el) return;
    if (!history.length) { el.textContent = 'No on-chain history yet.'; return; }
    el.innerHTML = `<div style="font-weight:700;margin-bottom:8px;color:var(--text)">On-Chain History (${history.length} events)</div>` +
      history.map(h => `
        <div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid rgba(255,255,255,0.15)">
          <span style="color:var(--text)">${h.stateName}</span>
          <span style="font-family:monospace;font-size:0.75rem">${new Date(h.timestamp).toLocaleDateString()}</span>
        </div>`).join('');
  }).catch(() => {
    const el = document.getElementById('modalHistory');
    if (el) el.textContent = '';
  });
}

// Filter tabs
document.getElementById('filterTabs').addEventListener('click', e => {
  const tab = e.target.closest('.filter-tab');
  if (!tab) return;
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  activeFilter = tab.dataset.filter;
  renderCards();
});

// Search
document.getElementById('searchInput').addEventListener('input', e => {
  searchQuery = e.target.value.toLowerCase().trim();
  renderCards();
});

// Modal close
document.getElementById('modalClose').addEventListener('click', () => {
  document.getElementById('modalOverlay').classList.remove('open');
});
document.getElementById('modalOverlay').addEventListener('click', e => {
  if (e.target === document.getElementById('modalOverlay'))
    document.getElementById('modalOverlay').classList.remove('open');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.getElementById('modalOverlay').classList.remove('open');
});

renderCards();
loadFromAPI();
