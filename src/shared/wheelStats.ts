// What the spin history can and can't tell you. On a fair wheel every remaining spot is equally
// likely, so past hits never make a prize "due"; they matter only because hit prizes come off.
// That leaves three honest questions: what spins sell for, how likely the wheel is to turn worth it
// soon, and whether the big prizes have been hitting as often as a fair wheel would allow.
import { prizeKey } from './breaks';

export interface StatPrize {
  title: string;
  left: number;
  // Floor value: unpriced prizes count as 0.
  value: number;
}

export interface StatHit {
  title: string;
  price: number | null;
}

const totals = (prizes: StatPrize[]) =>
  prizes.reduce((t, p) => ({ spots: t.spots + Math.max(0, p.left), sum: t.sum + Math.max(0, p.left) * p.value }), { spots: 0, sum: 0 });

// Exact chance that the very next spin leaves the wheel worth `price` a spin.
export const nextSpinTurnsWorth = (prizes: StatPrize[], price: number): number => {
  const { spots, sum } = totals(prizes);
  if (spots < 2) return 0;
  return prizes.reduce((p, s) => (s.left > 0 && (sum - s.value) / (spots - 1) >= price ? p + s.left / spots : p), 0);
};

// Simulated chance the wheel is worth `price` a spin at some point within the next `spins` spins.
export const chanceWorthWithin = (prizes: StatPrize[], price: number, spins: number, sims = 2000, rng: () => number = Math.random): number => {
  const start = totals(prizes);
  if (start.spots < 2) return 0;
  const lefts = prizes.map((p) => Math.max(0, p.left));
  let hits = 0;
  for (let sim = 0; sim < sims; sim++) {
    const left = [...lefts];
    let { spots, sum } = start;
    for (let k = 0; k < spins && spots > 1; k++) {
      let r = rng() * spots;
      let i = 0;
      while (r >= left[i]! && i < left.length - 1) r -= left[i++]!;
      left[i]! -= 1;
      sum -= prizes[i]!.value;
      spots -= 1;
      if (sum / spots >= price) {
        hits += 1;
        break;
      }
    }
  }
  return hits / sims;
};

export interface SpinPrices {
  count: number;
  median: number;
  low: number;
  high: number;
  last: number;
}

export const spinPrices = (hits: StatHit[]): SpinPrices | null => {
  const prices = hits.map((h) => h.price).filter((p): p is number => p !== null && p > 0);
  if (!prices.length) return null;
  const sorted = [...prices].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return {
    count: prices.length,
    median: sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2,
    low: sorted[0]!,
    high: sorted[sorted.length - 1]!,
    last: prices[prices.length - 1]!,
  };
};

export interface BigHitCheck {
  spins: number;
  observed: number;
  expected: number;
  // Chance a fair wheel gives this few (or this many) big hits.
  lowTail: number;
  highTail: number;
}

// Walks back from today's counts, putting each hit back, to get the wheel as it stood before every
// tracked spin. Needs the most recent spins without gaps.
export const bigHitCheck = (prizes: StatPrize[], hits: StatHit[], isBig: (title: string) => boolean): BigHitCheck | null => {
  if (!hits.length) return null;
  const counts = new Map<string, { left: number; big: boolean }>();
  for (const p of prizes) {
    const key = prizeKey(p.title);
    const c = counts.get(key);
    counts.set(key, { left: (c?.left ?? 0) + Math.max(0, p.left), big: isBig(p.title) });
  }
  const probs: number[] = [];
  let observed = 0;
  for (let i = hits.length - 1; i >= 0; i--) {
    const title = hits[i]!.title;
    const key = prizeKey(title);
    const c = counts.get(key) ?? { left: 0, big: isBig(title) };
    counts.set(key, { ...c, left: c.left + 1 });
    let spots = 0;
    let big = 0;
    for (const v of counts.values()) {
      spots += v.left;
      if (v.big) big += v.left;
    }
    probs.push(spots ? big / spots : 0);
    if (c.big) observed += 1;
  }
  // Poisson-binomial distribution of big hits across those spins.
  let dist = [1];
  for (const p of probs) {
    const next = Array<number>(dist.length + 1).fill(0);
    dist.forEach((q, k) => {
      next[k]! += q * (1 - p);
      next[k + 1]! += q * p;
    });
    dist = next;
  }
  const sum = (from: number, to: number) => dist.slice(from, to + 1).reduce((a, b) => a + b, 0);
  return {
    spins: hits.length,
    observed,
    expected: probs.reduce((a, b) => a + b, 0),
    lowTail: Math.min(1, sum(0, observed)),
    highTail: Math.min(1, sum(observed, dist.length - 1)),
  };
};

// Below this, a result is unlikely enough to be worth pointing out.
export const UNUSUAL = 0.05;

// Exact hypergeometric probability of hitting at least 1 ceiling prize across `spins` consecutive purchases.
export const multiSpinCeilingOdds = (spotsLeft: number, ceilingsLeft: number, spins: number): number => {
  if (spotsLeft <= 0 || ceilingsLeft <= 0 || spins <= 0) return 0;
  const k = Math.min(spins, spotsLeft);
  const nonCeilings = Math.max(0, spotsLeft - ceilingsLeft);
  if (nonCeilings < k) return 1;
  let probNoHit = 1;
  for (let i = 0; i < k; i++) {
    probNoHit *= (nonCeilings - i) / (spotsLeft - i);
  }
  return Math.max(0, Math.min(1, 1 - probNoHit));
};

export interface KellyStake {
  fraction: number;
  recommendedStake: number;
  isHighVariance: boolean;
  riskOfRuinWarning: boolean;
}

// Kelly Criterion fraction (half-Kelly for bankroll preservation)
export const calculateKellyStake = (
  prizes: StatPrize[],
  spinPrice: number,
  bankroll = 500,
): KellyStake => {
  const spots = prizes.reduce((s, p) => s + Math.max(0, p.left), 0);
  if (spots <= 0 || spinPrice <= 0) {
    return { fraction: 0, recommendedStake: 0, isHighVariance: false, riskOfRuinWarning: false };
  }
  const winners = prizes.filter((p) => p.value > spinPrice && p.left > 0);
  const winSpots = winners.reduce((s, p) => s + p.left, 0);
  const p = winSpots / spots;
  if (p <= 0) {
    return { fraction: 0, recommendedStake: 0, isHighVariance: false, riskOfRuinWarning: false };
  }
  const avgWinVal = winners.reduce((sum, w) => sum + w.value * w.left, 0) / winSpots;
  const netGain = avgWinVal - spinPrice;
  const b = netGain / spinPrice;
  if (b <= 0) {
    return { fraction: 0, recommendedStake: 0, isHighVariance: false, riskOfRuinWarning: false };
  }
  const fullKelly = (p * b - (1 - p)) / b;
  if (fullKelly <= 0) {
    return { fraction: 0, recommendedStake: 0, isHighVariance: p < 0.1, riskOfRuinWarning: false };
  }
  const fraction = Math.round(Math.min(0.25, Math.max(0, fullKelly / 2)) * 1000) / 1000;
  const isHighVariance = p < 0.15 && avgWinVal >= spinPrice * 3;
  const riskOfRuinWarning = isHighVariance && fraction * bankroll > spinPrice * 2;
  return {
    fraction,
    recommendedStake: Math.round(fraction * bankroll * 100) / 100,
    isHighVariance,
    riskOfRuinWarning,
  };
};

export type AdvantageGameState = 'cold_streak' | 'end_game' | 'price_anchored' | 'neutral';

export interface GameStateSignal {
  state: AdvantageGameState;
  badgeText: string;
  detail: string;
}

export const detectAdvantageGameState = (
  prizes: StatPrize[],
  initialSpots: number,
  initialEV: number | null,
  currentPrice: number | null,
  isCeiling: (title: string, value: number) => boolean = (_, v) => v >= 100,
): GameStateSignal => {
  const spotsLeft = prizes.reduce((s, p) => s + Math.max(0, p.left), 0);
  const totalValue = prizes.reduce((sum, p) => sum + Math.max(0, p.left) * p.value, 0);
  const currentEV = spotsLeft > 0 ? totalValue / spotsLeft : 0;
  const ceilingsLeft = prizes.filter((p) => p.left > 0 && isCeiling(p.title, p.value)).reduce((s, p) => s + p.left, 0);

  if (initialSpots > 0 && spotsLeft <= Math.max(2, Math.floor(initialSpots * 0.15)) && ceilingsLeft >= 1) {
    return {
      state: 'end_game',
      badgeText: '🎯 END-GAME LIQUIDATION',
      detail: `${spotsLeft}/${initialSpots} spots remain with ${ceilingsLeft} ceiling still live`,
    };
  }

  const spotsSpun = initialSpots > 0 ? initialSpots - spotsLeft : 0;
  const spunFraction = initialSpots > 0 ? spotsSpun / initialSpots : 0;
  if (
    spunFraction >= 0.3 &&
    ceilingsLeft >= 1 &&
    initialEV !== null &&
    initialEV > 0 &&
    currentEV >= initialEV * 1.2
  ) {
    const evIncrease = Math.round(((currentEV - initialEV) / initialEV) * 100);
    return {
      state: 'cold_streak',
      badgeText: '🔥 COLD STREAK COMPRESSION',
      detail: `Floors cleared; ceilings concentrated (+${evIncrease}% EV boost)`,
    };
  }

  if (currentPrice !== null && currentPrice > 0 && currentEV > 0 && currentPrice >= currentEV * 1.3 && ceilingsLeft === 0) {
    return {
      state: 'price_anchored',
      badgeText: '⚠️ NEGATIVE EV TRAP',
      detail: `Ceilings gone; market anchored high ($${currentPrice.toFixed(0)} bid vs $${currentEV.toFixed(0)} EV)`,
    };
  }

  return {
    state: 'neutral',
    badgeText: 'NORMAL',
    detail: 'Standard odds distribution',
  };
};
