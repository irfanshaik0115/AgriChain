// ── TIMELINE DATA ──
const events = [
  {
    type: "origin",
    icon: "🌿",
    label: "Origin Registered",
    title: "Harvested by Müller Farm",
    sub: "Batch AH-2026-001 registered on-chain at point of harvest. GPS coordinates and altitude logged.",
    time: "12 Aug 2025 · 06:14 UTC",
    details: [
      { k: "Farmer", v: "Hans Müller" },
      { k: "Location", v: "Grindelwald, CH" },
      { k: "Altitude", v: "2,400m" },
      { k: "Hives", v: "14" }
    ]
  },
  {
    type: "cert",
    icon: "✅",
    label: "Certification",
    title: "EU Organic Certified",
    sub: "Independent lab analysis confirmed zero pesticide residue. Certificate #EU-ORG-2025-8841 issued.",
    time: "19 Aug 2025 · 11:30 UTC",
    details: [
      { k: "Lab", v: "BioCheck AG" },
      { k: "Cert No.", v: "EU-ORG-8841" },
      { k: "Valid Until", v: "Aug 2026" }
    ]
  },
  {
    type: "price",
    icon: "💰",
    label: "Price Change",
    title: "Wholesale Price Set",
    sub: "Initial wholesale price established by producer cooperative after harvest yield assessment.",
    time: "22 Aug 2025 · 09:00 UTC",
    price: { from: null, to: "$18.50", delta: null }
  },
  {
    type: "ownership",
    icon: "🔄",
    label: "Ownership Transfer",
    title: "Transferred to Distributor",
    sub: "Ownership transferred to Alpine Foods GmbH. Cold-chain logistics initiated. Temperature monitoring active.",
    time: "28 Aug 2025 · 14:22 UTC",
    details: [
      { k: "From", v: "Müller Farm" },
      { k: "To", v: "Alpine Foods GmbH" },
      { k: "Method", v: "Cold Chain" }
    ]
  },
  {
    type: "price",
    icon: "📈",
    label: "Price Change",
    title: "Distribution Markup Applied",
    sub: "Price updated to reflect cold-chain logistics, storage, and distribution overhead costs.",
    time: "29 Aug 2025 · 08:15 UTC",
    price: { from: "$18.50", to: "$21.00", delta: "+13.5%", up: true }
  },
  {
    type: "ownership",
    icon: "🏪",
    label: "Ownership Transfer",
    title: "Received by Retailer",
    sub: "Batch received and quality-checked by NatureMart AG. QR labels applied to individual jars.",
    time: "05 Sep 2025 · 10:45 UTC",
    details: [
      { k: "From", v: "Alpine Foods GmbH" },
      { k: "To", v: "NatureMart AG" },
      { k: "Units", v: "240 jars" }
    ]
  },
  {
    type: "price",
    icon: "🏷️",
    label: "Price Change",
    title: "Retail Price Listed",
    sub: "Final consumer price set including retailer margin, VAT, and premium organic shelf placement.",
    time: "06 Sep 2025 · 07:00 UTC",
    price: { from: "$21.00", to: "$24.99", delta: "+19.0%", up: true }
  },
  {
    type: "cert",
    icon: "🔗",
    label: "Blockchain Anchored",
    title: "Full Provenance Anchored",
    sub: "Complete journey hash committed to Ethereum mainnet. Block #19,847,203. Immutable record finalized.",
    time: "06 Sep 2025 · 07:05 UTC",
    details: [
      { k: "Block", v: "#19,847,203" },
      { k: "TX", v: "0x3f8a…c92d" },
      { k: "Gas", v: "0.0021 ETH" }
    ]
  }
];

function typeClass(type) {
  return { ownership: 'type-ownership', price: 'type-price', cert: 'type-cert', origin: 'type-origin' }[type];
}

function renderTimeline() {
  const tl = document.getElementById('timeline');
  tl.innerHTML = events.map((e, i) => `
    <div class="tl-item" style="transition-delay:${i * 0.07}s">
      <div class="tl-dot">${e.icon}</div>
      <div class="tl-bubble">
        <div class="bubble-top">
          <span class="bubble-type ${typeClass(e.type)}">${e.label}</span>
          <span class="bubble-time">${e.time}</span>
        </div>
        <div class="bubble-title">${e.title}</div>
        <div class="bubble-sub">${e.sub}</div>
        ${e.details ? `
          <div class="bubble-detail">
            ${e.details.map(d => `<div class="detail-chip">${d.k}: <span>${d.v}</span></div>`).join('')}
          </div>` : ''}
        ${e.price ? `
          <div class="bubble-detail">
            ${e.price.from ? `<div class="detail-chip">From: <span>${e.price.from}</span></div>` : ''}
            <div class="detail-chip">Price: <span>${e.price.to}</span></div>
            ${e.price.delta ? `<div class="price-delta ${e.price.up ? 'delta-up' : 'delta-down'}">${e.price.up ? '↑' : '↓'} ${e.price.delta}</div>` : ''}
          </div>` : ''}
      </div>
    </div>
  `).join('');
}

// ── SCROLL REVEAL ──
function setupReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal, .tl-item').forEach(el => obs.observe(el));
}

// ── QR CODE (canvas drawn) ──
function drawQR() {
  const canvas = document.getElementById('qrCanvas');
  const ctx = canvas.getContext('2d');
  const size = 120;
  const cell = 6;
  const cols = Math.floor(size / cell);

  // deterministic pseudo-random pattern seeded by product id
  const seed = 'AH-2026-001';
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  const rand = () => { h ^= h << 13; h ^= h >> 17; h ^= h << 5; return (h >>> 0) / 0xffffffff; };

  ctx.clearRect(0, 0, size, size);

  for (let r = 0; r < cols; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * cell, y = r * cell;
      // finder patterns (corners)
      const inFinder = (r < 7 && c < 7) || (r < 7 && c >= cols - 7) || (r >= cols - 7 && c < 7);
      let fill = false;
      if (inFinder) {
        const lr = r < 7 ? r : r - (cols - 7);
        const lc = c < 7 ? c : c - (cols - 7);
        if (r >= cols - 7 && c >= cols - 7) { fill = false; }
        else {
          const border = lr === 0 || lr === 6 || lc === 0 || lc === 6;
          const inner  = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
          fill = border || inner;
        }
      } else {
        fill = rand() > 0.52;
      }
      if (fill) {
        ctx.fillStyle = 'rgba(74,63,143,0.85)';
        ctx.beginPath();
        ctx.roundRect(x + 0.5, y + 0.5, cell - 1, cell - 1, 1.5);
        ctx.fill();
      }
    }
  }
}

// ── VERIFY BUTTON ──
document.getElementById('verifyBtn').addEventListener('click', () => {
  document.getElementById('verifyModal').classList.add('open');
});
document.getElementById('closeVerify').addEventListener('click', () => {
  document.getElementById('verifyModal').classList.remove('open');
});
document.getElementById('verifyModal').addEventListener('click', e => {
  if (e.target === document.getElementById('verifyModal'))
    document.getElementById('verifyModal').classList.remove('open');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.getElementById('verifyModal').classList.remove('open');
});

// ── INIT ──
renderTimeline();
drawQR();
setupReveal();

// ── LOAD REAL CHAIN HISTORY ──
// Read product ID from URL param e.g. product-detail.html?id=1
(async () => {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');
  if (!productId || typeof AgriAPI === 'undefined') return;

  try {
    // Load product info
    const product = await AgriAPI.getProduct(productId);
    if (product && product.productName) {
      document.querySelector('.product-name').innerHTML =
        product.productName + '<br/><span class="gradient-text">' + product.category + '</span>';
      document.querySelector('.product-category').textContent = product.category;
      document.querySelector('.product-id').textContent = 'ID: #' + product.productId;
      document.querySelector('.price-val').textContent = parseFloat(product.basePrice).toFixed(4) + ' ETH';
      document.querySelector('.spec-val') && (() => {
        const specs = document.querySelectorAll('.spec-val');
        if (specs[0]) specs[0].textContent = product.farmer.slice(0,6) + '…' + product.farmer.slice(-4);
        if (specs[2]) specs[2].textContent = product.quantity + ' ' + product.unit;
        if (specs[4]) specs[4].textContent = product.stateName;
      })();
    }

    // Load on-chain history and replace timeline
    const history = await AgriAPI.getProductHistory(productId);
    if (!history.length) return;

    const stateIcons = ['🌱','⚙️','🚢','🚚','📦','🏪'];
    const stateTypes = ['origin','cert','price','ownership','cert','ownership'];

    const chainEvents = history.map(h => ({
      type: stateTypes[h.state] || 'ownership',
      icon: stateIcons[h.state] || '🔄',
      label: h.stateName,
      title: `${h.stateName} — ${h.location || 'On-chain'}`,
      sub: `Transfer from ${h.from.slice(0,6)}…${h.from.slice(-4)} to ${h.to.slice(0,6)}…${h.to.slice(-4)}. Qty: ${h.quantity}.`,
      time: new Date(h.timestamp).toLocaleString('en-GB', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' }) + ' UTC',
      details: [
        { k: 'From',  v: h.from.slice(0,6)  + '…' + h.from.slice(-4)  },
        { k: 'To',    v: h.to.slice(0,6)    + '…' + h.to.slice(-4)    },
        { k: 'Price', v: parseFloat(h.price).toFixed(4) + ' ETH'       },
        { k: 'Qty',   v: h.quantity                                     },
      ],
    }));

    // Replace static events with live chain data
    events.length = 0;
    chainEvents.forEach(e => events.push(e));
    renderTimeline();
    setupReveal();

    // Update TX hash in QR card
    const hashEl = document.getElementById('hashVal');
    if (hashEl && history[0]) hashEl.textContent = history[0].transactionId;

  } catch (err) {
    console.warn('[AgriChain] product-detail API error:', err.message);
  }
})();
