// ── Shared section page logic ─────────────────────────────────────────────────
const BASE_VP_RATE       = 1.1574e-22;
const VC_POINTS_PER_COIN = 1000;

// Each section has its own level. Cost to level up = current level × 10 of that point type.
// e.g. Stat Lv 1 → 2 costs 10 AP, Lv 2 → 3 costs 20 AP, etc.
const SECTION_DEFS = {
  stat:      { key: 'statLv',      pointKey: 'ap', label: 'Stat',      icon: '⚔️',  color: '#60a5fa', pointName: 'AP' },
  skill:     { key: 'skillLv',     pointKey: 'sp', label: 'Skill',     icon: '✨',  color: '#a78bfa', pointName: 'SP' },
  blood:     { key: 'bloodLv',     pointKey: 'bp', label: 'Blood',     icon: '🩸',  color: '#f87171', pointName: 'BP' },
  domain:    { key: 'domainLv',    pointKey: 'dp', label: 'Domain',    icon: '🌐',  color: '#34d399', pointName: 'DP' },
  celestial: { key: 'celestialLv', pointKey: 'cp', label: 'Celestial', icon: '⭐',  color: '#fde68a', pointName: 'CP' },
};

function levelUpCost(currentLevel) {
  return currentLevel * 10;
}

function loadState() {
  try {
    const s = localStorage.getItem('voidState');
    const d = {
      level: 1, currentXP: 0, totalXP: 0, vcPoints: 0, voidCoins: 0,
      ap: 0, sp: 0, bp: 0, dp: 0, cp: 0, mb: 0, tc: 0,
      streak: 0, prestige: 0,
      // Section levels
      statLv: 0, skillLv: 0, bloodLv: 0, domainLv: 0, celestialLv: 0,
      // Physique stat tree
      physLv: 0,
      strLv: 0,  lStr: 0, sStr: 0,
      dexLv: 0,  spd: 0,  agl: 0,
      vitLv: 0,  sta: 0,  end: 0,
      intLv: 0,  wis: 0,  sns: 0,
      haxLv: 0,  atk: 0,  def: 0,
      // Ability stat tree
      abilLv: 0,
      natLv: 0,   light: 0, dark: 0, space: 0, time: 0,
      elemLv: 0,  fire: 0,  water: 0, earth: 0, air: 0, gold: 0, wood: 0,
      martLv: 0,  combat: 0, closeR: 0, midR: 0, farR: 0,
      othLv: 0,   spiritMag: 0, summoner: 0, special: 0,
      craftLv: 0, alchemy: 0, tailor: 0, forger: 0,
      // Bloodline tree
      dragonLv: 0, phoenixLv: 0, tigerLv: 0, tortoiseLv: 0,
      // Domain stat tree
      domainStatLv: 0, dStr: 0, dRes: 0, dGrt: 0, dDev: 0,
      // Divine stat tree
      divineStatLv: 0, cTer: 0, cAut: 0, cDiv: 0, cFol: 0,
    };
    return s ? { ...d, ...JSON.parse(s) } : d;
  } catch {
    return {
      level: 1, currentXP: 0, totalXP: 0, vcPoints: 0, voidCoins: 0,
      ap: 0, sp: 0, bp: 0, dp: 0, cp: 0, mb: 0, tc: 0,
      streak: 0, prestige: 0,
      statLv: 0, skillLv: 0, bloodLv: 0, domainLv: 0, celestialLv: 0,
      physLv: 0,
      strLv: 0,  lStr: 0, sStr: 0,
      dexLv: 0,  spd: 0,  agl: 0,
      vitLv: 0,  sta: 0,  end: 0,
      intLv: 0,  wis: 0,  sns: 0,
      haxLv: 0,  atk: 0,  def: 0,
      abilLv: 0,
      natLv: 0,   light: 0, dark: 0, space: 0, time: 0,
      elemLv: 0,  fire: 0,  water: 0, earth: 0, air: 0, gold: 0, wood: 0,
      martLv: 0,  combat: 0, closeR: 0, midR: 0, farR: 0,
      othLv: 0,   spiritMag: 0, summoner: 0, special: 0,
      craftLv: 0, alchemy: 0, tailor: 0, forger: 0,
      dragonLv: 0, phoenixLv: 0, tigerLv: 0, tortoiseLv: 0,
      domainStatLv: 0, dStr: 0, dRes: 0, dGrt: 0, dDev: 0,
      divineStatLv: 0, cTer: 0, cAut: 0, cDiv: 0, cFol: 0,
    };
  }
}

function saveState(s) {
  localStorage.setItem('voidState', JSON.stringify(s));
}

// Offline mining catch-up
function catchUpMining() {
  const now      = Date.now();
  const lastSeen = parseInt(localStorage.getItem('voidLastSeen') || '0', 10);
  if (lastSeen > 0) {
    const s    = loadState();
    s.vcPoints = (s.vcPoints || 0) + BASE_VP_RATE * (now - lastSeen);
    if (s.vcPoints >= VC_POINTS_PER_COIN) {
      const minted = Math.floor(s.vcPoints / VC_POINTS_PER_COIN);
      s.voidCoins  = (s.voidCoins || 0) + minted;
      s.vcPoints   = s.vcPoints % VC_POINTS_PER_COIN;
    }
    saveState(s);
  }
  localStorage.setItem('voidLastSeen', String(now));
}

function stampTime() { localStorage.setItem('voidLastSeen', String(Date.now())); }
window.addEventListener('pagehide', stampTime);
window.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') stampTime(); });

catchUpMining();
