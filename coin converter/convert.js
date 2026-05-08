// ── Shared data (mirrors dashboard.js) ───────────────────────────────────────
const RANKS = [
  { name: 'Initiate',     subtitle: "Aethelon's Novice",    minLevel: 1,   maxLevel: 9,   icon: '🌑', color: '#94a3b8' },
  { name: 'Acolyte',      subtitle: 'Void Touched',         minLevel: 10,  maxLevel: 19,  icon: '🔮', color: '#a78bfa' },
  { name: 'Sentinel',     subtitle: "Aethelon's Chosen",    minLevel: 20,  maxLevel: 34,  icon: '🦁', color: '#c084fc' },
  { name: 'Voidwalker',   subtitle: 'Between the Realms',   minLevel: 35,  maxLevel: 49,  icon: '🌀', color: '#818cf8' },
  { name: 'Hexblade',     subtitle: 'Cursed by the Shard',  minLevel: 50,  maxLevel: 64,  icon: '⚔️', color: '#67e8f9' },
  { name: 'Dreadlord',    subtitle: 'Fear Made Manifest',   minLevel: 65,  maxLevel: 79,  icon: '💀', color: '#f59e0b' },
  { name: 'Archon',       subtitle: 'Shaper of Void',       minLevel: 80,  maxLevel: 89,  icon: '👁️', color: '#fb923c' },
  { name: 'Aethelon',     subtitle: 'The Undying One',      minLevel: 90,  maxLevel: 99,  icon: '👑', color: '#f43f5e' },
  { name: 'Transcendent', subtitle: 'Beyond All Limits',    minLevel: 100, maxLevel: 100, icon: '✨', color: '#e9d5ff' },
];

const VC_POINTS_PER_COIN = 1000;
const BASE_VP_RATE = 1.1574e-22; // pts per ms — must match dashboard.js

// ── Offline catch-up ──────────────────────────────────────────────────────────
function catchUpMining() {
  const now      = Date.now();
  const lastSeen = parseInt(localStorage.getItem('voidLastSeen') || '0', 10);

  if (lastSeen > 0) {
    const elapsedMs = now - lastSeen;
    const ptsEarned = BASE_VP_RATE * elapsedMs;
    const s         = loadState();
    s.vcPoints      = (s.vcPoints || 0) + ptsEarned;
    if (s.vcPoints >= VC_POINTS_PER_COIN) {
      const minted = Math.floor(s.vcPoints / VC_POINTS_PER_COIN);
      s.voidCoins  = (s.voidCoins || 0) + minted;
      s.vcPoints   = s.vcPoints % VC_POINTS_PER_COIN;
    }
    localStorage.setItem('voidState', JSON.stringify(s));
  }
  // Stamp NOW so the next page knows when we left
  localStorage.setItem('voidLastSeen', String(now));
}

function stampTime() {
  localStorage.setItem('voidLastSeen', String(Date.now()));
}

window.addEventListener('pagehide',          stampTime);
window.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') stampTime();
});

function getRankInfo(level) {
  const rank = RANKS.find(r => level >= r.minLevel && level <= r.maxLevel) || RANKS[RANKS.length - 1];
  const span = rank.maxLevel - rank.minLevel;
  const pos  = level - rank.minLevel;
  let tier;
  if (span <= 0)                          tier = 'MAX';
  else if (pos < Math.ceil(span / 3))     tier = 'I';
  else if (pos < Math.ceil(2 * span / 3)) tier = 'II';
  else                                    tier = 'III';
  return { ...rank, tier };
}

function loadState() {
  try {
    const s = localStorage.getItem('voidState');
    const d = { level: 1, currentXP: 0, totalXP: 0, vcPoints: 0, voidCoins: 0,
                ap: 0, sp: 0, bp: 0, dp: 0, cp: 0, mb: 0, tc: 0,
                streak: 0, prestige: 0 };
    return s ? { ...d, ...JSON.parse(s) } : d;
  } catch {
    return { level: 1, currentXP: 0, totalXP: 0, vcPoints: 0, voidCoins: 0,
             ap: 0, sp: 0, bp: 0, dp: 0, cp: 0, mb: 0, tc: 0,
             streak: 0, prestige: 0 };
  }
}

// ── DOM refs ──────────────────────────────────────────────────────────────────
const spRankIcon    = document.getElementById('sp-rank-icon');
const spRankName    = document.getElementById('sp-rank-name');
const spRankSub     = document.getElementById('sp-rank-sub');
const spRankBox     = document.getElementById('sp-rank-box');
const spLevelNum    = document.getElementById('sp-level-num');
const spCoinBalance = document.getElementById('sp-coin-balance');
const spRpFill      = document.getElementById('sp-rp-fill');
const spRpRange     = document.getElementById('sp-rp-range');
const spRpSub       = document.getElementById('sp-rp-sub');

// Conversion panel refs
const convVcBalance = document.getElementById('conv-vc-balance');
const convApVal     = document.getElementById('conv-ap-val');
const convSpVal     = document.getElementById('conv-sp-val');
const convBpVal     = document.getElementById('conv-bp-val');
const convDpVal     = document.getElementById('conv-dp-val');
const convCpVal     = document.getElementById('conv-cp-val');
const convMbVal     = document.getElementById('conv-mb-val');
const convMbMult    = document.getElementById('conv-mb-mult');
const convTcVal     = document.getElementById('conv-tc-val');
const spStatAp      = document.getElementById('sp-stat-ap');
const spStatSp      = document.getElementById('sp-stat-sp');
const spStatBp      = document.getElementById('sp-stat-bp');
const spStatDp      = document.getElementById('sp-stat-dp');
const spStatCp      = document.getElementById('sp-stat-cp');
const spStatMb      = document.getElementById('sp-stat-mb');
const spStatTc      = document.getElementById('sp-stat-tc');

// ── Render ────────────────────────────────────────────────────────────────────
function fmtCoins(n) {
  if (!n) return '0';
  if (n >= 1e54) return (n / 1e54).toFixed(2) + 'sd';
  if (n >= 1e18) return (n / 1e18).toFixed(2) + 'quin';
  if (n >= 1e15) return (n / 1e15).toFixed(2) + 'quad';
  if (n >= 1e12) return (n / 1e12).toFixed(2) + 't';
  if (n >= 1e9)  return (n / 1e9).toFixed(2)  + 'b';
  if (n >= 1e6)  return (n / 1e6).toFixed(2)  + 'm';
  if (n >= 1e3)  return (n / 1e3).toFixed(2)  + 'k';
  return String(Math.floor(n));
}

function renderStatus() {
  const state = loadState();
  const rank  = getRankInfo(state.level);
  const coins = state.voidCoins || 0;

  // Rank box
  spRankIcon.textContent       = rank.icon;
  spRankName.textContent       = `${rank.name} (Tier ${rank.tier})`;
  spRankName.style.color       = rank.color;
  spRankName.style.textShadow  = `0 0 16px ${rank.color}88`;
  spRankSub.textContent        = `${rank.subtitle} · Tier ${rank.tier}`;
  spRankBox.style.setProperty('--rank-color', rank.color);
  spLevelNum.textContent       = state.level;

  // Void Coins
  spCoinBalance.textContent = fmtCoins(coins);
  convVcBalance.textContent = fmtCoins(coins);

  // Conversion current values
  convApVal.textContent  = `${state.ap  || 0} AP`;
  convSpVal.textContent  = `${state.sp  || 0} SP`;
  convBpVal.textContent  = `${state.bp  || 0} BP`;
  convDpVal.textContent  = `${state.dp  || 0} DP`;
  convCpVal.textContent  = `${state.cp  || 0} CP`;
  convMbMult.textContent = `${(state.mb || 0) + 1}`;
  convTcVal.textContent  = `${state.tc  || 0} TC`;

  // Stats grid
  spStatAp.textContent       = state.ap  || 0;
  spStatSp.textContent       = state.sp  || 0;
  spStatBp.textContent       = state.bp  || 0;
  spStatDp.textContent       = state.dp  || 0;
  spStatCp.textContent       = state.cp  || 0;
  spStatMb.textContent       = `×${(state.mb || 0) + 1}`;
  spStatTc.textContent       = state.tc  || 0;

  // Rank progress bar
  const rankLevels = rank.maxLevel - rank.minLevel + 1;
  const rankPos    = state.level - rank.minLevel;
  const rankPct    = rank.maxLevel === rank.minLevel ? 100 : (rankPos / (rankLevels - 1)) * 100;
  spRpFill.style.width      = Math.min(rankPct, 100) + '%';
  spRpFill.style.background = `linear-gradient(90deg, ${rank.color}88, ${rank.color})`;
  spRpRange.textContent     = `Lv ${rank.minLevel} → ${rank.maxLevel}`;
  spRpSub.textContent       = `Level ${state.level} of ${rank.maxLevel} in ${rank.name}`;
}

// ── Conversion inputs — type VC amount, press Enter to convert ───────────────
const CONV_RATES = {
  ap: 1000,        // 1,000 VC = 1 AP
  sp: 10000,       // 10,000 VC = 1 SP
  bp: 100000,      // 100,000 VC = 1 BP
  dp: 1000000,     // 1,000,000 VC = 1 DP
  cp: 10000000,    // 10,000,000 VC = 1 CP
  mb: 20,          // 20 VC = 1 Mining Boost stack
  tc: 10,          // 10 VC = 1 TC
};

['ap','sp','bp','dp','cp','mb','tc'].forEach(type => {
  const input = document.getElementById(`conv-${type}-input`);
  if (!input) return;

  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;

    const s         = loadState();
    const coins     = s.voidCoins || 0;
    const vcAmount  = Math.floor(Math.abs(parseInt(input.value, 10) || 0));
    const rate      = CONV_RATES[type];

    if (vcAmount < rate) return;          // minimum 1 unit worth
    if (coins < vcAmount) return;         // not enough VC

    // How many units can we buy with the entered VC?
    const units = Math.floor(vcAmount / rate);
    const spent = units * rate;

    s.voidCoins -= spent;
    if (type === 'mb') {
      s.mb = (s.mb || 0) + units;
    } else {
      s[type] = (s[type] || 0) + units;
    }

    input.value = '';
    localStorage.setItem('voidState', JSON.stringify(s));
    renderStatus();
  });
});

// Live update every 200ms
catchUpMining();
renderStatus();

// ── Conversion panel toggle ───────────────────────────────────────────────────
const convToggle  = document.getElementById('conv-toggle');
const convBody    = document.getElementById('conv-body');
const convChevron = document.getElementById('conv-chevron');

convToggle.addEventListener('click', () => {
  const open = convBody.classList.toggle('open');
  convChevron.classList.toggle('open', open);
});

setInterval(renderStatus, 200);
