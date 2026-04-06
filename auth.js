// ── TAB SWITCH ──
function switchTab(tab) {
  const isLogin = tab === 'login';
  document.getElementById('tabLogin').classList.toggle('active', isLogin);
  document.getElementById('tabRegister').classList.toggle('active', !isLogin);
  document.getElementById('tabIndicator').classList.toggle('right', !isLogin);
  document.getElementById('loginForm').classList.toggle('hidden', !isLogin);
  document.getElementById('registerForm').classList.toggle('hidden', isLogin);
  clearErrors();
}

// ── PASSWORD TOGGLE ──
function togglePwd(id, btn) {
  const input = document.getElementById(id);
  const isText = input.type === 'text';
  input.type = isText ? 'password' : 'text';
  btn.style.color = isText ? '' : 'var(--accent)';
}

// ── PASSWORD STRENGTH ──
function updateStrength(val) {
  const fill  = document.getElementById('strengthFill');
  const label = document.getElementById('strengthLabel');
  let score = 0;
  if (val.length >= 8)        score++;
  if (/[A-Z]/.test(val))      score++;
  if (/[0-9]/.test(val))      score++;
  if (/[^A-Za-z0-9]/.test(val)) score++;
  const levels = [
    { w: '0%',   bg: 'transparent',   txt: '' },
    { w: '25%',  bg: 'var(--red)',     txt: 'Weak' },
    { w: '50%',  bg: '#f59e0b',        txt: 'Fair' },
    { w: '75%',  bg: 'var(--accent)',  txt: 'Good' },
    { w: '100%', bg: 'var(--green)',   txt: 'Strong' },
  ];
  const lvl = val.length === 0 ? levels[0] : (levels[score] || levels[1]);
  fill.style.width      = lvl.w;
  fill.style.background = lvl.bg;
  label.textContent     = lvl.txt;
  label.style.color     = lvl.bg;
}

// ── ROLE PICKER ──
document.querySelectorAll('.role-card').forEach(card => {
  card.addEventListener('click', () => {
    document.querySelectorAll('.role-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    document.getElementById('regRole').value = card.dataset.role;
    const err = document.getElementById('regRoleErr');
    if (err) err.textContent = '';
  });
});

// ── WALLET CONNECT ──
let connectedWallet = null;

async function connectWallet(type) {
  const box      = document.getElementById('walletBox');
  const label    = document.getElementById('walletLabel');
  const addr     = document.getElementById('walletAddr');
  const iconWrap = box.querySelector('.wallet-icon-wrap');

  if (type === 'metamask') {
    if (!window.ethereum) {
      showToast('MetaMask not detected. Please install it first.', 'error');
      return;
    }
    try {
      document.getElementById('btnMetaMask').disabled = true;
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const account  = accounts[0];
      connectedWallet = account;
      box.classList.add('connected');
      label.textContent = 'MetaMask connected';
      addr.textContent  = account.slice(0, 6) + '…' + account.slice(-4);
      iconWrap.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`;
      showToast('✓ Wallet connected: ' + account.slice(0, 6) + '…' + account.slice(-4), 'success');
    } catch {
      showToast('Connection rejected.', 'error');
    } finally {
      document.getElementById('btnMetaMask').disabled = false;
    }
  } else {
    document.getElementById('btnWC').disabled = true;
    showToast('WalletConnect requires a live dApp environment.', 'error');
    setTimeout(() => { document.getElementById('btnWC').disabled = false; }, 1500);
  }
}

// ── VALIDATION HELPERS ──
function setErr(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
  if (msg) {
    const wrap = el?.previousElementSibling;
    if (wrap?.classList.contains('input-wrap')) wrap.classList.add('error');
  }
}
function clearErrors() {
  document.querySelectorAll('.err').forEach(e => e.textContent = '');
  document.querySelectorAll('.input-wrap').forEach(w => w.classList.remove('error'));
}
function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

// ── TOAST ──
let toastTimer;
function showToast(msg, type = 'success') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// ── LOADING STATE ──
function setLoading(btnId, spinnerId, loading) {
  const btn = document.getElementById(btnId);
  const sp  = document.getElementById(spinnerId);
  btn.disabled = loading;
  sp.classList.toggle('active', loading);
  btn.querySelector('.btn-text').style.opacity = loading ? '0.5' : '1';
}

// ── LOGIN ──
function handleLogin(e) {
  e.preventDefault();
  clearErrors();
  const email = document.getElementById('loginEmail').value.trim();
  const pwd   = document.getElementById('loginPassword').value;
  let valid   = true;

  if (!email)               { setErr('loginEmailErr', 'Email is required.'); valid = false; }
  else if (!isEmail(email)) { setErr('loginEmailErr', 'Enter a valid email address.'); valid = false; }
  if (!pwd)                 { setErr('loginPasswordErr', 'Password is required.'); valid = false; }
  else if (pwd.length < 6)  { setErr('loginPasswordErr', 'Password must be at least 6 characters.'); valid = false; }
  if (!valid) return;

  setLoading('loginBtn', 'loginSpinner', true);
  setTimeout(() => {
    setLoading('loginBtn', 'loginSpinner', false);
    showToast('✓ Signed in successfully! Redirecting…', 'success');
    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1400);
  }, 1600);
}

// ── REGISTER ──
function handleRegister(e) {
  e.preventDefault();
  clearErrors();
  const first   = document.getElementById('regFirst').value.trim();
  const last    = document.getElementById('regLast').value.trim();
  const email   = document.getElementById('regEmail').value.trim();
  const role    = document.getElementById('regRole').value;
  const pwd     = document.getElementById('regPassword').value;
  const confirm = document.getElementById('regConfirm').value;
  const agreed  = document.getElementById('agreeTerms').checked;
  let valid     = true;

  if (!first)               { setErr('regFirstErr', 'First name is required.'); valid = false; }
  if (!last)                { setErr('regLastErr', 'Last name is required.'); valid = false; }
  if (!email)               { setErr('regEmailErr', 'Email is required.'); valid = false; }
  else if (!isEmail(email)) { setErr('regEmailErr', 'Enter a valid email address.'); valid = false; }
  if (!role)                { setErr('regRoleErr', 'Please select a role.'); valid = false; }
  if (!pwd)                 { setErr('regPasswordErr', 'Password is required.'); valid = false; }
  else if (pwd.length < 8)  { setErr('regPasswordErr', 'Password must be at least 8 characters.'); valid = false; }
  if (pwd && confirm !== pwd) { setErr('regConfirmErr', 'Passwords do not match.'); valid = false; }
  if (!agreed) { showToast('Please accept the Terms of Service.', 'error'); valid = false; }
  if (!valid) return;

  setLoading('registerBtn', 'registerSpinner', true);
  setTimeout(async () => {
    setLoading('registerBtn', 'registerSpinner', false);

    // If wallet connected, register on-chain via backend
    if (connectedWallet) {
      try {
        await AgriAPI.registerUser({
          walletAddress: connectedWallet,
          role: role,
          name: `${first} ${last}`,
          contact: email,
        });
        showToast(`&#127881; Account created & registered on-chain!`, 'success');
      } catch (err) {
        // Backend not running — still proceed with UI registration
        showToast(`&#127881; Account created! (Chain: ${err.message})`, 'success');
      }
    } else {
      showToast(`&#127881; Account created! Connect a wallet to register on-chain.`, 'success');
    }

    setTimeout(() => { window.location.href = 'dashboard.html'; }, 1800);
  }, 1200);
}

// ── INPUT ERROR CLEAR ON FOCUS ──
document.querySelectorAll('input, select').forEach(el => {
  el.addEventListener('focus', () => {
    const wrap = el.closest('.input-wrap');
    if (wrap) wrap.classList.remove('error');
  });
});
