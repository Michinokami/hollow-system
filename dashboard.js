// ── Ranks ─────────────────────────────────────────────────────────────────────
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

const MAX_LEVEL    = 100;
const XP_PER_LEVEL = 100;
const TOTAL_XP_MAX = (MAX_LEVEL - 1) * XP_PER_LEVEL; // 9900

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

// ── State ─────────────────────────────────────────────────────────────────────
const DEFAULT_STATE = {
  level: 1, currentXP: 0, totalXP: 0,
  vcPoints:  0,
  voidCoins: 0,
  ap: 0, sp: 0, bp: 0, dp: 0, cp: 0, mb: 0, tc: 0,
  statLv: 0, skillLv: 0, bloodLv: 0, domainLv: 0, celestialLv: 0,
  physLv: 0,
  strLv: 0, lStr: 0, sStr: 0,
  dexLv: 0, spd: 0,  agl: 0,
  vitLv: 0, sta: 0,  end: 0,
  intLv: 0, wis: 0,  sns: 0,
  haxLv: 0, atk: 0,  def: 0,
  abilLv: 0,
  natLv: 0,   light: 0, dark: 0, space: 0, time: 0,
  elemLv: 0,  fire: 0,  water: 0, earth: 0, air: 0, gold: 0, wood: 0,
  martLv: 0,  combat: 0, closeR: 0, midR: 0, farR: 0,
  othLv: 0,   spiritMag: 0, summoner: 0, special: 0,
  craftLv: 0, alchemy: 0, tailor: 0, forger: 0,
  streak: 0, prestige: 0,
};

const VC_POINTS_PER_COIN = 1000; // 1000 points = 1 Void Coin

function loadState() {
  try {
    const s = localStorage.getItem('voidState');
    return s ? { ...DEFAULT_STATE, ...JSON.parse(s) } : { ...DEFAULT_STATE };
  } catch { return { ...DEFAULT_STATE }; }
}
function saveState(s) { localStorage.setItem('voidState', JSON.stringify(s)); }

// ── DOM refs ──────────────────────────────────────────────────────────────────
const rankNameEl   = document.getElementById('rank-name');
const rankSubEl    = document.getElementById('rank-subtitle');
const rankLionEl   = document.getElementById('rank-lion');
const levelNumEl   = document.getElementById('level-num');
const toastEl      = document.getElementById('toast');
const toastMsgEl   = document.getElementById('toast-msg');
const showRanksBtn = document.getElementById('show-ranks-btn');
const ranksList    = document.getElementById('ranks-list');
const skullBtn     = document.getElementById('skull-btn');
const particlesEl  = document.getElementById('particles');

// Void Coin DOM refs
const vcBalanceEl   = document.getElementById('vc-balance');
const vcFillEl      = document.getElementById('vc-fill');
const vcBarLabelEl  = document.getElementById('vc-bar-label');
const vcBarPctEl    = document.getElementById('vc-bar-pct');
const vcNextLabelEl = document.getElementById('vc-next-label');

// ── Render ────────────────────────────────────────────────────────────────────
function render(state) {
  const rank = getRankInfo(state.level);

  // Rank box
  rankNameEl.textContent      = `${rank.name} (Tier ${rank.tier})`;
  rankNameEl.style.color      = rank.color;
  rankNameEl.style.textShadow = `0 0 20px ${rank.color}88`;
  rankSubEl.textContent       = rank.subtitle;
  rankLionEl.style.filter     = `drop-shadow(0 0 10px ${rank.color}99)`;

  // Level
  levelNumEl.textContent = state.level;

  // ── Void Coins (mining model) ──
  const coins  = state.voidCoins || 0;
  const pts    = state.vcPoints  || 0;
  const pct    = (pts / VC_POINTS_PER_COIN) * 100;

  vcBalanceEl.textContent   = fmtCoins(coins);
  vcFillEl.style.width      = pct.toFixed(2) + '%';
  vcBarLabelEl.textContent  = `${pts.toFixed(1)} / ${VC_POINTS_PER_COIN} pts`;
  vcBarPctEl.textContent    = pct.toFixed(1) + '%';
  vcNextLabelEl.textContent = `Mining… ${(VC_POINTS_PER_COIN - pts).toFixed(1)} pts until next coin`;

  // Rank list
  document.querySelectorAll('.rank-row').forEach(row => {
    row.classList.toggle('current', row.dataset.rankName === rank.name);
  });
}

// ── Toast ─────────────────────────────────────────────────────────────────────
let toastTimer = null;
function showToast(msg) {
  toastMsgEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3000);
}

// ── Particles ─────────────────────────────────────────────────────────────────
function burst(color) {
  for (let i = 0; i < 22; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const angle = (i / 22) * 360;
    const dist  = 80 + Math.random() * 100;
    const rad   = angle * Math.PI / 180;
    p.style.cssText = `
      left:50%;top:50%;background:${color};
      --tx:${Math.cos(rad)*dist}px;--ty:${Math.sin(rad)*dist}px;
      animation-duration:${0.7+Math.random()*0.5}s;
    `;
    particlesEl.appendChild(p);
    p.addEventListener('animationend', () => p.remove());
  }
}

// ── VP ticker (background) ────────────────────────────────────────────────────
// 1,000,000 coins per microsecond = 1e12 pts per ms
const BASE_VP_RATE = 1e12; // pts per ms
let lastTime = null, vpAccum = 0;
let miningPaused = true; // starts paused

// ── Number formatter ──────────────────────────────────────────────────────────
function fmtCoins(n) {
  if (n === undefined || n === null) return '0';
  if (n >= 1e54) return (n / 1e54).toFixed(2) + 'sd';   // septendecillion
  if (n >= 1e18) return (n / 1e18).toFixed(2) + 'quin'; // quintillion
  if (n >= 1e15) return (n / 1e15).toFixed(2) + 'quad'; // quadrillion
  if (n >= 1e12) return (n / 1e12).toFixed(2) + 't';    // trillion
  if (n >= 1e9)  return (n / 1e9).toFixed(2)  + 'b';    // billion
  if (n >= 1e6)  return (n / 1e6).toFixed(2)  + 'm';    // million
  if (n >= 1e3)  return (n / 1e3).toFixed(2)  + 'k';    // thousand
  return String(Math.floor(n));
}

function tick(ts) {
  if (!miningPaused && lastTime !== null) {
    const s      = loadState();
    const mbMult = Math.pow(10, s.mb || 0);
    vpAccum += BASE_VP_RATE * mbMult * (ts - lastTime);

    if (vpAccum >= 1) {
      s.vcPoints = (s.vcPoints || 0) + vpAccum;
      vpAccum    = 0;

      if (s.vcPoints >= VC_POINTS_PER_COIN) {
        const minted = Math.floor(s.vcPoints / VC_POINTS_PER_COIN);
        s.voidCoins  = (s.voidCoins || 0) + minted;
        s.vcPoints   = s.vcPoints % VC_POINTS_PER_COIN;
        if (minted > 0) showToast(`🪙 +${fmtCoins(minted)} Void Coin${minted > 1 ? 's' : ''} mined!`);
      }

      saveState(s);
      render(s);
    }
  } else if (miningPaused) {
    vpAccum = 0;
  }
  lastTime = ts;
  requestAnimationFrame(tick);
}

// ── Mining pause button ───────────────────────────────────────────────────────
const vcPauseBtn = document.getElementById('vc-pause-btn');
vcPauseBtn.textContent = '▶'; // starts paused
vcPauseBtn.classList.add('paused');

vcPauseBtn.addEventListener('click', () => {
  miningPaused = !miningPaused;
  vcPauseBtn.textContent = miningPaused ? '▶' : '⏸';
  vcPauseBtn.classList.toggle('paused', miningPaused);
  if (!miningPaused) lastTime = null; // reset delta on resume
});
function buildRanksList(currentLevel) {
  ranksList.innerHTML = '';
  RANKS.forEach(rank => {
    const isCurrent  = currentLevel >= rank.minLevel && currentLevel <= rank.maxLevel;
    const isUnlocked = currentLevel >= rank.minLevel;
    const row = document.createElement('div');
    row.className        = `rank-row${isCurrent ? ' current' : ''}${!isUnlocked ? ' locked' : ''}`;
    row.dataset.rankName = rank.name;

    const badge = isUnlocked
      ? `<span class="rank-row-badge" style="background:${rank.color}22;color:${rank.color}">Unlocked</span>`
      : `<span class="rank-row-badge" style="background:rgba(255,255,255,0.05);color:var(--muted)">Lv ${rank.minLevel}</span>`;

    row.innerHTML = `
      <div class="rank-row-left">
        <span class="rank-row-icon">${rank.icon}</span>
        <div>
          <div class="rank-row-name" style="color:${isUnlocked ? rank.color : 'var(--muted)'}">${rank.name}</div>
          <div class="rank-row-sub">${rank.subtitle}</div>
          <div class="rank-row-range">Levels ${rank.minLevel}–${rank.maxLevel}</div>
        </div>
      </div>${badge}`;
    ranksList.appendChild(row);
  });
}

showRanksBtn.addEventListener('click', () => {
  const open = ranksList.classList.toggle('open');
  showRanksBtn.textContent = open ? 'Hide Ranks' : 'Show All Ranks';
  if (open) buildRanksList(loadState().level);
});

// ── Reset ─────────────────────────────────────────────────────────────────────
skullBtn.addEventListener('click', () => {
  if (!confirm('Void Attunement: Reset all progress?')) return;
  // Stop accumulator before anything else
  vpAccum  = 0;
  lastTime = null;
  const fresh = { level: 1, currentXP: 0, totalXP: 0, vcPoints: 0, voidCoins: 0,
                  ap: 0, sp: 0, bp: 0, dp: 0, cp: 0, mb: 0, tc: 0,
                  statLv: 0, skillLv: 0, bloodLv: 0, domainLv: 0, celestialLv: 0,
                  physLv: 0,
                  strLv: 0, lStr: 0, sStr: 0,
                  dexLv: 0, spd: 0,  agl: 0,
                  vitLv: 0, sta: 0,  end: 0,
                  intLv: 0, wis: 0,  sns: 0,
                  haxLv: 0, atk: 0,  def: 0,
                  abilLv: 0,
                  natLv: 0,   light: 0, dark: 0, space: 0, time: 0,
                  elemLv: 0,  fire: 0,  water: 0, earth: 0, air: 0, gold: 0, wood: 0,
                  martLv: 0,  combat: 0, closeR: 0, midR: 0, farR: 0,
                  othLv: 0,   spiritMag: 0, summoner: 0, special: 0,
                  craftLv: 0, alchemy: 0, tailor: 0, forger: 0,
                  dragonLv: 0, phoenixLv: 0, tigerLv: 0, tortoiseLv: 0,
                  dragonLvRank: 0, phoenixLvRank: 0, tigerLvRank: 0, tortoiseLvRank: 0,
  dragonLvRank: 0, phoenixLvRank: 0, tigerLvRank: 0, tortoiseLvRank: 0,
                  drgStr: 0, drgScl: 0, drgBrt: 0, drgDom: 0,
                  phxReb: 0, phxFlm: 0, phxAsc: 0, phxRad: 0,
                  tgrFer: 0, tgrAgl: 0, tgrIns: 0, tgrFng: 0,
                  torDef: 0, torEnd: 0, torShl: 0, torWis: 0,
  drgStr: 0, drgScl: 0, drgBrt: 0, drgDom: 0,
  phxReb: 0, phxFlm: 0, phxAsc: 0, phxRad: 0,
  tgrFer: 0, tgrAgl: 0, tgrIns: 0, tgrFng: 0,
  torDef: 0, torEnd: 0, torShl: 0, torWis: 0,
                  domainStatLv: 0, dStr: 0, dRes: 0, dGrt: 0, dDev: 0,
                  divineStatLv: 0, cTer: 0, cAut: 0, cDiv: 0, cFol: 0,
                  streak: 0, prestige: 0 };
  // Wipe and rewrite storage atomically
  localStorage.setItem('voidState', JSON.stringify(fresh));
  localStorage.removeItem('voidLastVisit');
  localStorage.setItem('voidLastSeen', String(Date.now()));
  render(fresh);
  ranksList.classList.remove('open');
  showRanksBtn.textContent = 'Show All Ranks';
});

// ── Streak ────────────────────────────────────────────────────────────────────
function checkStreak() {
  const today = new Date().toDateString();
  const last  = localStorage.getItem('voidLastVisit');
  if (last === today) return;
  const s = loadState(), y = new Date();
  y.setDate(y.getDate() - 1);
  s.streak = last === y.toDateString() ? s.streak + 1 : 1;
  localStorage.setItem('voidLastVisit', today);
  saveState(s);
}

// ── Offline mining catch-up ───────────────────────────────────────────────────
// Called on every page load — awards points for time spent on other pages.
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
      if (minted > 0) {
        setTimeout(() => showToast(`⛏️ Mined ${minted} Void Coin${minted > 1 ? 's' : ''} while away!`), 600);
      }
    }
    saveState(s);
  }
  // Stamp NOW so the next page knows when we left
  localStorage.setItem('voidLastSeen', String(now));
}

// Keep stamping while on this page so the gap is always fresh
function stampTime() {
  localStorage.setItem('voidLastSeen', String(Date.now()));
}

window.addEventListener('pagehide',          stampTime);
window.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') stampTime();
});

// ── Init ──────────────────────────────────────────────────────────────────────
checkStreak();
catchUpMining();
render(loadState());
requestAnimationFrame(tick);
