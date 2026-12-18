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
