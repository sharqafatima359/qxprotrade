const firebaseConfig = {
  apiKey: "AIzaSyBLMvqvI0kjL1HOAh-d3G9DQjraGkp9OQ4",
  authDomain: "https://firebaseapp.com",
  projectId: "quotex-bb15e",
  storageBucket: "quotex-bb15e.firebasestorage.app",
  messagingSenderId: "378603471749",
  appId: "1:378603471749:web:87e24a099c16b7e5eafaec",
  measurementId: "G-1XC5SDX0V3"
};

let auth = null, db = null, currentUserUid = null;
try {
  if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
} catch (e) {}

const ADMIN_EMAIL = "fatima.vu.2018@gmail.com";
const WALLETS = {
  "USDT (BEP-20)": "0x71E1F1632d7F74CE51dBfFf39ba200f2Cf2f94C9",
  "USDT (TRC-20)": "TNjiMFL9YffhZiuQUWn9nAiAwgRNsBqpXt",
  "USDT (ERC-20)": "0x0eb506CCcFFf4967A4869b87613a31DAAAF354E4"
};

const ASSETS = [
  { name: "🇪🇺🇺🇸 EUR/USD (OTC)", cat: "CURRENCIES", base: 1.08450, step: 0.00012, dec: 5, payout: 92 },
  { name: "🇬🇧🇺🇸 GBP/USD (OTC)", cat: "CURRENCIES", base: 1.26840, step: 0.00015, dec: 5, payout: 91 },
  { name: "🇺🇸🇯🇵 USD/JPY (OTC)", cat: "CURRENCIES", base: 154.320, step: 0.018, dec: 3, payout: 90 },
  { name: "🇦🇺🇺🇸 AUD/USD (OTC)", cat: "CURRENCIES", base: 0.65420, step: 0.00011, dec: 5, payout: 89 },
  { name: "🇺🇸🇨🇦 USD/CAD (OTC)", cat: "CURRENCIES", base: 1.38910, step: 0.00013, dec: 5, payout: 88 },
  { name: "🇪🇺🇯🇵 EUR/JPY (OTC)", cat: "CURRENCIES", base: 167.450, step: 0.022, dec: 3, payout: 91 },
  { name: "🇬🇧🇯🇵 GBP/JPY (OTC)", cat: "CURRENCIES", base: 195.820, step: 0.025, dec: 3, payout: 92 },
  { name: "🇺🇸🇵🇰 USD/PKR (OTC)", cat: "CURRENCIES", base: 278.65, step: 0.04, dec: 2, payout: 93 },
  { name: "₿ Bitcoin (OTC)", cat: "CRYPTO", base: 94250.0, step: 18.5, dec: 2, payout: 94 },
  { name: "Ξ Ethereum (OTC)", cat: "CRYPTO", base: 3380.50, step: 1.45, dec: 2, payout: 92 },
  { name: "◎ Solana (OTC)", cat: "CRYPTO", base: 218.40, step: 0.25, dec: 2, payout: 91 },
  { name: "🔶 BNB (OTC)", cat: "CRYPTO", base: 645.20, step: 0.45, dec: 2, payout: 90 },
  { name: "🥇 Gold XAU/USD (OTC)", cat: "COMMODITIES", base: 2684.50, step: 0.65, dec: 2, payout: 93 },
  { name: "🥈 Silver XAG/USD (OTC)", cat: "COMMODITIES", base: 31.420, step: 0.025, dec: 3, payout: 90 },
  { name: "📈 NASDAQ 100 (OTC)", cat: "STOCKS", base: 21140.0, step: 4.5, dec: 2, payout: 92 },
  { name: "🍎 Apple Inc (OTC)", cat: "STOCKS", base: 229.40, step: 0.18, dec: 2, payout: 89 },
  { name: "🚗 Tesla Inc (OTC)", cat: "STOCKS", base: 342.80, step: 0.45, dec: 2, payout: 92 }
];

const WALLET_COINS = [
  { sym: "USDT", name: "Tether USDT", price: 1.00, icon: "💵" },
  { sym: "BTC", name: "Bitcoin", price: 94250.00, icon: "₿" },
  { sym: "ETH", name: "Ethereum", price: 3380.50, icon: "Ξ" },
  { sym: "BNB", name: "BNB Smart Chain", price: 645.20, icon: "🔶" },
  { sym: "SOL", name: "Solana", price: 218.40, icon: "◎" },
  { sym: "TRX", name: "TRON", price: 0.204, icon: "🔺" }
];

const WORD_LIST = ["alpha","bravo","crypto","delta","eagle","flame","galaxy","harbor","island","jungle","kinetic","lunar","matrix","nebula","ocean","phoenix","quantum","river","solar","titan","ultra","vector","whisper","zenith"];

let currentAsset = ASSETS[0], currentPrice = currentAsset.base, displayPrice = currentAsset.base;
let appData = { currentMode: 'demo', demoBalance: 10000, liveBalance: 0, hasDeposited: false, referralsCount: 0, referredBy: null, referralRewardPaid: false, coinBalances: { BTC: 0, ETH: 0, BNB: 0, SOL: 0, TRX: 0 }, history: [] };
let authMode = 'login', marketCat = 'ALL';
let qxCandles = [], qxOpenTrades = [], qxCandleTf = '1m', qxChartType = 'CANDLES', qxCandleTick = 0;
let qxIndicators = { SMA: false, EMA: false, BB: false, RSI: false, MACD: false };
let qxDrawMode = null, qxTrendStart = null, qxDrawings = [];
let uploadedScreenshotBase64 = "", kycIdBase64 = "", kycSelfieBase64 = "";

const urlRef = new URLSearchParams(window.location.search).get('ref');
if (urlRef) localStorage.setItem('qx_ref_uid', urlRef);

function setAuthTab(mode) {
  authMode = mode;
  document.getElementById('tabLoginBtn').style.background = mode === 'login' ? '#F0B90B' : '#1e2638';
  document.getElementById('tabLoginBtn').style.color = mode === 'login' ? '#0d111a' : 'white';
  document.getElementById('tabRegBtn').style.background = mode === 'reg' ? '#F0B90B' : '#1e2638';
  document.getElementById('tabRegBtn').style.color = mode === 'reg' ? '#0d111a' : 'white';
  document.getElementById('authSubmitBtn').innerText = mode === 'login' ? 'Sign In →' : 'Create Account →';
}

async function handleAuthSubmit() {
  let email = document.getElementById('authEmail').value.trim(), pass = document.getElementById('authPass').value;
  if (!email || pass.length < 6) { alert("Enter valid email and password (min 6 chars)."); return; }
  try {
    if (authMode === 'reg') {
      let cred = await auth.createUserWithEmailAndPassword(email, pass);
      await cred.user.sendEmailVerification();
      alert("Verification link sent to " + email + "! Verify your email and Sign In.");
      setAuthTab('login');
    } else {
      let cred = await auth.signInWithEmailAndPassword(email, pass);
      enterApp(cred.user);
    }
  } catch (e) { alert(e.message); }
}

async function loginWithGoogle() {
  try {
    let res = await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
    enterApp(res.user);
  } catch (e) { alert(e.message); }
}

if (auth) auth.onAuthStateChanged(u => { if (u) enterApp(u); });

async function enterApp(user) {
  currentUserUid = user.uid;
  let email = user.email || "trader@qxprotrade.com";
  document.getElementById('authScreen').style.display = 'none';
  document.getElementById('mainApp').style.display = 'block';
  document.getElementById('profEmail').innerText = email;
  document.getElementById('refLinkInput').value = window.location.origin + "/?ref=" + currentUserUid;

  if (db) {
    let ref = db.collection('users').doc(currentUserUid), snap = await ref.get();
    if (snap.exists) appData = Object.assign(appData, snap.data());
    else {
      appData.referredBy = localStorage.getItem('qx_ref_uid') || null;
      await ref.set({ email: email, liveBalance: 0, demoBalance: 10000, hasDeposited: false, referralsCount: 0, referredBy: appData.referredBy, totalFeesEarned: 0, coinBalances: { BTC: 0, ETH: 0, BNB: 0, SOL: 0, TRX: 0 }, history: [] });
    }
  }

  if (email.trim().toLowerCase() === ADMIN_EMAIL) {
    document.getElementById('adminNavBtn').style.display = 'flex';
    document.getElementById('secretAdminBox').style.display = 'block';
    loadAdminData();
  }
  updateBal(); renderHistory(); renderMarketList(); initQxCandles(); startSmoothEngine();
}

function logoutUser() { if (auth) auth.signOut(); location.reload(); }

function saveState() {
  if (db && currentUserUid) {
    db.collection('users').doc(currentUserUid).set({
      liveBalance: appData.liveBalance, demoBalance: appData.demoBalance,
      hasDeposited: appData.hasDeposited || false, referralsCount: appData.referralsCount || 0,
      referralRewardPaid: appData.referralRewardPaid || false, coinBalances: appData.coinBalances || {},
      history: appData.history || []
    }, { merge: true });
  }
}

function updateBal() {
  let isLive = (appData.currentMode === 'live');
  document.getElementById('topAccMode').innerText = isLive ? 'LIVE ACCOUNT ⌄' : 'DEMO ACCOUNT ⌄';
  document.getElementById('topAccMode').style.color = isLive ? '#0faf59' : '#ffab00';
  document.getElementById('topAccBal').innerText = '$' + (isLive ? appData.liveBalance : appData.demoBalance).toFixed(2);
  document.getElementById('dropLiveBal').innerText = '$' + appData.liveBalance.toFixed(2);
  document.getElementById('dropDemoBal').innerText = '$' + appData.demoBalance.toFixed(2);
  document.getElementById('profRefCount').innerText = appData.referralsCount || 0;

  let unlocked = (appData.hasDeposited === true || appData.liveBalance > 0);
  document.getElementById('refLockedMsg').style.display = unlocked ? 'none' : 'block';
  document.getElementById('refUnlockedBox').style.display = unlocked ? 'block' : 'none';
  updatePayout();
}

function toggleAccountSwitch() { let b = document.getElementById('accSwitchBox'); b.style.display = b.style.display === 'block' ? 'none' : 'block'; }
function switchAccount(m) { appData.currentMode = m; document.getElementById('accSwitchBox').style.display = 'none'; updateBal(); }
function refillDemo() { appData.demoBalance = 10000; saveState(); updateBal(); alert("Demo balance refilled to $10,000.00!"); }

function show(secId) {
  ['trade', 'market', 'qxWallet', 'deposit', 'withdraw', 'profile', 'adminPanel'].forEach(id => {
    let el = document.getElementById(id);
    if (el) el.style.display = (id === secId) ? 'block' : 'none';
  });
  if (secId === 'qxWallet') renderPrivateWalletUI();
  if (secId === 'adminPanel') loadAdminData();
}

function changeAmt(d) { let inp = document.getElementById('amt'); inp.value = Math.max(1, (parseFloat(inp.value) || 1) + d); updatePayout(); }
function updatePayout() { let amt = parseFloat(document.getElementById('amt').value) || 0; document.getElementById('payoutDisplay').innerText = (amt * (1 + currentAsset.payout / 100)).toFixed(2); }

function getLocalPrivateWallet() {
  let raw = localStorage.getItem('qx_private_wallet_' + (currentUserUid || 'guest'));
  return raw ? JSON.parse(raw) : null;
}

function createPrivateWallet() {
  let words = [];
  for (let i = 0; i < 12; i++) words.push(WORD_LIST[Math.floor(Math.random() * WORD_LIST.length)]);
  let hex = Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  localStorage.setItem('qx_private_wallet_' + (currentUserUid || 'guest'), JSON.stringify({ publicAddress: "0x" + hex, localPhrase: words.join(" ") }));
  renderPrivateWalletUI();
  alert("✅ Private Wallet Created on Your Device! Tap 'Show My 12-Word Backup Phrase' and save it safely.");
}

function renderPrivateWalletUI() {
  let w = getLocalPrivateWallet();
function renderPrivateWalletUI() {
  let w = getLocalPrivateWallet();
  document.getElementById('walletSetupBox').style.display = w ? 'none' : 'block';
  document.getElementById('walletMainBox').style.display = w ? 'block' : 'none';
  if (!w) return;
  document.getElementById('userPublicAddr').innerText = w.publicAddress;
  if (!appData.coinBalances) appData.coinBalances = { BTC: 0, ETH: 0, BNB: 0, SOL: 0, TRX: 0 };

  document.getElementById('coinPortfolioList').innerHTML = WALLET_COINS.map(c => {
    let units = (c.sym === 'USDT') ? (appData.liveBalance || 0) : (appData.coinBalances[c.sym] || 0);
    return '<div class="item" style="display:flex; justify-content:space-between; align-items:center;">' +
           '<div><b>' + c.icon + ' ' + c.sym + '</b><div style="font-size:11px; color:#8c96ad;">' + c.name + '</div></div>' +
           '<div style="text-align:right;"><b>' + units.toFixed(c.sym === 'USDT' ? 2 : 5) + ' ' + c.sym + '</b><div style="font-size:11px; color:#0faf59;">$' + (units * c.price).toFixed(2) + '</div></div></div>';
  }).join('');
}

function copyUserWalletAddr() { navigator.clipboard.writeText(document.getElementById('userPublicAddr').innerText); alert("Public Wallet Address Copied!"); }
function revealMyPhrase() {
  let w = getLocalPrivateWallet(), box = document.getElementById('myPhraseBox');
  if (!w) return;
  box.style.display = box.style.display === 'block' ? 'none' : 'block';
  box.innerText = w.localPhrase;
}

function executeCoinSwap() {
  let fromSym = document.getElementById('swapFromCoin').value, toSym = document.getElementById('swapToCoin').value;
  let usd = parseFloat(document.getElementById('swapUsdAmt').value);
  if (fromSym === toSym) { alert("Select two different coins."); return; }
  if (isNaN(usd) || usd <= 0) { alert("Enter a valid USD amount."); return; }
  if (!appData.coinBalances) appData.coinBalances = { BTC: 0, ETH: 0, BNB: 0, SOL: 0, TRX: 0 };

  let fCoin = WALLET_COINS.find(c => c.sym === fromSym), tCoin = WALLET_COINS.find(c => c.sym === toSym);
  let avail = (fromSym === 'USDT') ? appData.liveBalance : (appData.coinBalances[fromSym] || 0);
  let need = usd / fCoin.price;
  if (avail < need) { alert("Insufficient " + fromSym + " balance!"); return; }

  if (fromSym === 'USDT') appData.liveBalance -= usd; else appData.coinBalances[fromSym] -= need;
  let got = usd / tCoin.price;
  if (toSym === 'USDT') appData.liveBalance += usd; else appData.coinBalances[toSym] = (appData.coinBalances[toSym] || 0) + got;

  addHistory("WALLET SWAP", need.toFixed(4) + " " + fromSym + " → " + got.toFixed(4) + " " + toSym, "$" + usd.toFixed(2), true);
  saveState(); updateBal(); renderPrivateWalletUI();
  document.getElementById('swapUsdAmt').value = "";
  alert("✅ Swapped $" + usd.toFixed(2) + " from " + fromSym + " to " + toSym + "!");
}

function getTfSeconds(tf) {
  return { '5s': 5, '15s': 15, '30s': 30, '1m': 60, '2m': 120, '5m': 300, '15m': 900, '1h': 3600, '4h': 14400, '1d': 86400 }[tf] || 60;
}
function formatQxClock(s) {
  let h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return (h > 0 ? String(h).padStart(2, '0') + ':' : '') + String(m).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
}
function initQxCandles() {
  qxCandles = [];
  let p = currentAsset.base, mult = Math.max(1, Math.sqrt(getTfSeconds(qxCandleTf) / 15)), step = currentAsset.step * 3 * mult;
  for (let i = 0; i < 32; i++) {
    let o = p, c = o + (Math.random() - 0.48) * step;
    qxCandles.push({ o: o, c: c, h: Math.max(o, c) + Math.random() * step * 0.7, l: Math.min(o, c) - Math.random() * step * 0.7 });
    p = c;
  }
  currentPrice = p; displayPrice = p;
}
function closeAllQxMenus() { document.querySelectorAll('.qx-pop-menu').forEach(m => m.style.display = 'none'); }
function toggleQxMenu(id) { let el = document.getElementById(id), open = el.style.display === 'block'; closeAllQxMenus(); el.style.display = open ? 'none' : 'block'; }
function setCandleTf(tf) { qxCandleTf = tf; qxCandleTick = 0; document.getElementById('tfActiveBtn').innerText = tf; closeAllQxMenus(); initQxCandles(); }
function setQxChartType(t) { qxChartType = t; closeAllQxMenus(); }
function toggleQxIndicator(k, v) { qxIndicators[k] = v; }
function toggleTradesDrawer() { let d = document.getElementById('qxTradesDrawer'); d.style.display = d.style.display === 'block' ? 'none' : 'block'; }
function startQxDraw(m) { qxDrawMode = m; qxTrendStart = null; closeAllQxMenus(); alert(m === 'HLINE' ? "Tap anywhere on the chart to place a Horizontal Line." : "Tap 2 points on the chart to draw a Trend Line."); }
function clearQxDrawings() { qxDrawings = []; qxDrawMode = null; closeAllQxMenus(); }
function handleChartCanvasClick(e) {
  if (!qxDrawMode) { closeAllQxMenus(); return; }
  let r = document.getElementById('qxChartCanvas').getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  if (qxDrawMode === 'HLINE') { qxDrawings.push({ type: 'HLINE', yRatio: y }); qxDrawMode = null; }
  else if (qxDrawMode === 'TREND') {
    if (!qxTrendStart) qxTrendStart = { x: x, y: y };
    else { qxDrawings.push({ type: 'TREND', x1: qxTrendStart.x, y1: qxTrendStart.y, x2: x, y2: y }); qxTrendStart = null; qxDrawMode = null; }
  }
}

let smoothStarted = false;
function startSmoothEngine() {
  if (smoothStarted) return;
  smoothStarted = true;
  setInterval(() => {
    let tfSec = getTfSeconds(qxCandleTf), mult = Math.max(1, Math.sqrt(tfSec / 30));
    currentPrice += (Math.random() - 0.495) * currentAsset.step * mult;
    document.getElementById('livePriceDisplay').innerText = currentPrice.toFixed(currentAsset.dec);
    qxCandleTick++;
    let last = qxCandles[qxCandles.length - 1];
    if (qxCandleTick % tfSec === 0) { qxCandles.shift(); qxCandles.push({ o: currentPrice, c: currentPrice, h: currentPrice, l: currentPrice }); }
    else { last.c = currentPrice; if (currentPrice > last.h) last.h = currentPrice; if (currentPrice < last.l) last.l = currentPrice; }
    updateOpenTradesUI();
  }, 1000);

  function renderLoop() {
    displayPrice += (currentPrice - displayPrice) * 0.14;
    if (qxCandles.length) {
      let last = qxCandles[qxCandles.length - 1]; last.c = displayPrice;
      if (displayPrice > last.h) last.h = displayPrice; if (displayPrice < last.l) last.l = displayPrice;
    }
    drawQxChart(); requestAnimationFrame(renderLoop);
  }
  requestAnimationFrame(renderLoop);
}
