// ── Shared data ───────────────────────────────────────────────────────────────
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
const BASE_VP_RATE       = 1000; // pts per ms — 1000 coins/sec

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

// ── Offline catch-up ──────────────────────────────────────────────────────────
function catchUpMining() {
  const now      = Date.now();
  const lastSeen = parseInt(localStorage.getItem('voidLastSeen') || '0', 10);
  if (lastSeen > 0) {
    const s     = loadState();
    s.vcPoints  = (s.vcPoints || 0) + BASE_VP_RATE * (now - lastSeen);
    if (s.vcPoints >= VC_POINTS_PER_COIN) {
      const minted = Math.floor(s.vcPoints / VC_POINTS_PER_COIN);
      s.voidCoins  = (s.voidCoins || 0) + minted;
      s.vcPoints   = s.vcPoints % VC_POINTS_PER_COIN;
    }
    localStorage.setItem('voidState', JSON.stringify(s));
  }
  localStorage.setItem('voidLastSeen', String(now));
}

function stampTime() { localStorage.setItem('voidLastSeen', String(Date.now())); }
window.addEventListener('pagehide', stampTime);
window.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') stampTime(); });

// ── DOM refs ──────────────────────────────────────────────────────────────────
const stHeroIcon   = document.getElementById('st-hero-icon');
const stHeroRank   = document.getElementById('st-hero-rank');
const stHeroSub    = document.getElementById('st-hero-sub');
const stHeroLevel  = document.getElementById('st-hero-level');
const stHero       = document.getElementById('st-hero');
const stRpFill     = document.getElementById('st-rp-fill');
const stRpRange    = document.getElementById('st-rp-range');
const stRpSub      = document.getElementById('st-rp-sub');
const stCoinVal    = document.getElementById('st-coin-val');
const stAp         = document.getElementById('st-ap');
const stSp         = document.getElementById('st-sp');
const stBp         = document.getElementById('st-bp');
const stDp         = document.getElementById('st-dp');
const stCp         = document.getElementById('st-cp');
const stTc         = document.getElementById('st-tc');
const stMb         = document.getElementById('st-mb');
const stStreak     = document.getElementById('st-streak');
const stPrestige   = document.getElementById('st-prestige');
const stTotalXp    = document.getElementById('st-totalxp');
const stRate       = document.getElementById('st-rate');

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

function renderStats() {
  const state = loadState();
  const rank  = getRankInfo(state.level);
  const coins = state.voidCoins || 0;
  const mbMult  = (state.mb || 0) + 1;
  const rate    = BASE_VP_RATE * mbMult * 1000; // pts per second

  // Hero
  stHeroIcon.textContent  = rank.icon;
  stHeroRank.textContent  = `${rank.name} (Tier ${rank.tier})`;
  stHeroRank.style.color  = rank.color;
  stHeroRank.style.textShadow = `0 0 16px ${rank.color}88`;
  stHeroSub.textContent   = rank.subtitle;
  stHeroLevel.textContent = state.level;
  stHero.style.borderColor = `${rank.color}88`;

  // Rank progress
  const rankLevels = rank.maxLevel - rank.minLevel + 1;
  const rankPos    = state.level - rank.minLevel;
  const rankPct    = rank.maxLevel === rank.minLevel ? 100 : (rankPos / (rankLevels - 1)) * 100;
  stRpFill.style.width      = Math.min(rankPct, 100) + '%';
  stRpFill.style.background = `linear-gradient(90deg, ${rank.color}66, ${rank.color})`;
  stRpRange.textContent     = `Lv ${rank.minLevel} → ${rank.maxLevel}`;
  stRpSub.textContent       = `Level ${state.level} of ${rank.maxLevel} in ${rank.name}`;

  // Void Coins
  stCoinVal.textContent   = fmtCoins(coins);

  // Points
  stAp.textContent = state.ap || 0;
  stSp.textContent = state.sp || 0;
  stBp.textContent = state.bp || 0;
  stDp.textContent = state.dp || 0;
  stCp.textContent = state.cp || 0;
  stTc.textContent = state.tc || 0;
  stMb.textContent = `×${mbMult}`;

  // Misc
  stStreak.textContent   = state.streak;
  stPrestige.textContent = state.prestige;
  stTotalXp.textContent  = state.totalXP || 0;
  stRate.textContent     = `${rate.toFixed(1)} pts/s`;
}

// ── Init ──────────────────────────────────────────────────────────────────────
catchUpMining();
renderStats();

// Render section button levels
function renderSectionBtns() {
  const s = loadState();
  const sections = [
    { id: 'stat',      lv: s.statLv      || 0, pts: s.ap || 0 },
    { id: 'skill',     lv: s.skillLv     || 0, pts: s.sp || 0 },
    { id: 'blood',     lv: s.bloodLv     || 0, pts: s.bp || 0 },
    { id: 'domain',    lv: s.domainLv    || 0, pts: s.dp || 0 },
    { id: 'celestial', lv: s.celestialLv || 0, pts: s.cp || 0 },
  ];
  sections.forEach(({ id, lv, pts }) => {
    const lvEl  = document.getElementById(`btn-lv-${id}`);
    const barEl = document.getElementById(`btn-bar-${id}`);
    if (!lvEl || !barEl) return;
    const cost = (lv + 1) * 10;
    const pct  = Math.min((pts / cost) * 100, 100);
    lvEl.textContent    = `Lv ${lv}`;
    barEl.style.width   = pct + '%';
  });
}

renderSectionBtns();
setInterval(() => { renderStats(); renderSectionBtns(); }, 500);

// ── Action buttons ────────────────────────────────────────────────────────────
document.getElementById('btn-dashboard').addEventListener('click', () => {
  window.location.href = 'dashboard.html';
});

document.getElementById('btn-convert').addEventListener('click', () => {
  window.location.href = 'convert.html';
});

document.getElementById('btn-mining').addEventListener('click', () => {
  window.location.href = 'dashboard.html';
});

// Show All Ranks toggle
const stRanksList = document.getElementById('st-ranks-list');
const btnRanks    = document.getElementById('btn-ranks');

btnRanks.addEventListener('click', () => {
  const open = stRanksList.classList.toggle('open');
  btnRanks.querySelector('span:last-child').textContent = open ? 'Hide' : 'All Ranks';
  if (open) buildRanksList();
});

function buildRanksList() {
  stRanksList.innerHTML = '';
  const state = loadState();
  RANKS.forEach(rank => {
    const isCurrent  = state.level >= rank.minLevel && state.level <= rank.maxLevel;
    const isUnlocked = state.level >= rank.minLevel;
    const row = document.createElement('div');
    row.className = `st-rank-row${isCurrent ? ' current' : ''}${!isUnlocked ? ' locked' : ''}`;
    const badge = isUnlocked
      ? `<span class="st-rank-row-badge" style="background:${rank.color}22;color:${rank.color}">Unlocked</span>`
      : `<span class="st-rank-row-badge" style="background:rgba(255,255,255,0.05);color:var(--muted)">Lv ${rank.minLevel}</span>`;
    row.innerHTML = `
      <div class="st-rank-row-left">
        <span class="st-rank-row-icon">${rank.icon}</span>
        <div>
          <div class="st-rank-row-name" style="color:${isUnlocked ? rank.color : 'var(--muted)'}">${rank.name}</div>
          <div class="st-rank-row-sub">${rank.subtitle}</div>
          <div class="st-rank-row-range">Levels ${rank.minLevel}–${rank.maxLevel}</div>
        </div>
      </div>${badge}`;
    stRanksList.appendChild(row);
  });
}

// Reset
document.getElementById('btn-reset').addEventListener('click', () => {
  if (!confirm('Reset ALL progress? This cannot be undone.')) return;
  const fresh = { level: 1, currentXP: 0, totalXP: 0, vcPoints: 0, voidCoins: 0,
                  ap: 0, sp: 0, bp: 0, dp: 0, cp: 0, mb: 0, tc: 0,
                  streak: 0, prestige: 0 };
  localStorage.setItem('voidState', JSON.stringify(fresh));
  localStorage.setItem('voidLastSeen', String(Date.now()));
  localStorage.removeItem('voidLastVisit');
  renderStats();
});
