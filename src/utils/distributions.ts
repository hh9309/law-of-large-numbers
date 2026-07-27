import { DistributionInfo, DistributionType } from '../types';

export const DISTRIBUTIONS: Record<DistributionType, DistributionInfo> = {
  bernoulli: {
    id: 'bernoulli',
    name: '伯努利分布 (抛硬币)',
    theoreticalMean: 0.5,
    theoreticalVariance: 0.25,
    description: '单次结果为 0 (反面) 或 1 (正面)，理论期望 μ = 0.5，方差 σ² = 0.25。',
    hasMean: true,
  },
  dice: {
    id: 'dice',
    name: '公平骰子 (1 - 6 点)',
    theoreticalMean: 3.5,
    theoreticalVariance: 35 / 12, // ~2.9167
    description: '离散均匀分布 {1, 2, 3, 4, 5, 6}，理论期望 μ = 3.5，方差 σ² ≈ 2.917。',
    hasMean: true,
  },
  normal: {
    id: 'normal',
    name: '标准正态分布 N(0, 1)',
    theoreticalMean: 0,
    theoreticalVariance: 1,
    description: '连续对称钟形曲线，理论期望 μ = 0，方差 σ² = 1。',
    hasMean: true,
  },
  uniform: {
    id: 'uniform',
    name: '连续均匀分布 U(0, 10)',
    theoreticalMean: 5,
    theoreticalVariance: 100 / 12, // ~8.333
    description: '在 [0, 10] 区间内均匀分布，理论期望 μ = 5，方差 σ² ≈ 8.333。',
    hasMean: true,
  },
  poisson: {
    id: 'poisson',
    name: '泊松分布 Poisson(λ=4)',
    theoreticalMean: 4,
    theoreticalVariance: 4,
    description: '单位时间内罕见事件发生次数，离散轻尾，理论期望 μ = 4，方差 σ² = 4。',
    hasMean: true,
  },
  student_t: {
    id: 'student_t',
    name: "Student's t 分布 (df=2)",
    theoreticalMean: 0,
    theoreticalVariance: null, // Infinity for df=2
    description: '小样本与金融肥尾建模利器！自由度 df=2 时，期望 μ = 0，但方差发散 (σ² = ∞)，重尾特征突出。',
    hasMean: true,
  },
  gamma: {
    id: 'gamma',
    name: 'Gamma 分布 (k=2, θ=2)',
    theoreticalMean: 4,
    theoreticalVariance: 8,
    description: '连续正偏态分布，多用于排队论与保险理赔额建模，理论期望 μ = 4，方差 σ² = 8。',
    hasMean: true,
  },
  beta: {
    id: 'beta',
    name: 'Beta 分布 (α=2, β=5)',
    theoreticalMean: 2 / 7, // ~0.2857
    theoreticalVariance: 10 / (49 * 8), // ~0.0255
    description: '有界区间 [0, 1] 上的概率分布，常用于 Bayesian 概率与成功率建模，期望 μ ≈ 0.286。',
    hasMean: true,
  },
  cauchy: {
    id: 'cauchy',
    name: '柯西分布 Cauchy(0, 1) [重尾失效]',
    theoreticalMean: null,
    theoreticalVariance: null,
    description: '无期望、无方差的重尾分布！极端值发生概率极高，大数定律在此完全失效。',
    hasMean: false,
  },
};

// Helper for standard normal
function normalRandom(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

// Generate a single sample from a given distribution
export function sampleValue(type: DistributionType): number {
  switch (type) {
    case 'bernoulli':
      return Math.random() < 0.5 ? 0 : 1;
    case 'dice':
      return Math.floor(Math.random() * 6) + 1;
    case 'normal':
      return normalRandom();
    case 'uniform':
      return Math.random() * 10;
    case 'poisson': {
      // Knuth algorithm for Poisson(lambda=4)
      const L = Math.exp(-4);
      let k = 0;
      let p = 1;
      do {
        k++;
        p *= Math.random();
      } while (p > L);
      return k - 1;
    }
    case 'student_t': {
      // Student's t with df=2: T = Z / sqrt(V / 2) where V ~ Chi2(2) = Exp(1/2)
      const z = normalRandom();
      const v = -2 * Math.log(1 - Math.random());
      return z / Math.sqrt(v / 2);
    }
    case 'gamma': {
      // Gamma(k=2, theta=2): Sum of 2 Exp(1/2)
      const u1 = Math.random();
      const u2 = Math.random();
      return -2 * (Math.log(1 - u1) + Math.log(1 - u2));
    }
    case 'beta': {
      // Beta(alpha=2, beta=5) via Gamma ratio
      let g1 = 0;
      for (let i = 0; i < 2; i++) g1 += -Math.log(1 - Math.random());
      let g2 = 0;
      for (let i = 0; i < 5; i++) g2 += -Math.log(1 - Math.random());
      return g1 / (g1 + g2);
    }
    case 'cauchy': {
      // Standard Cauchy location=0, scale=1: tan(pi * (u - 0.5))
      let u = Math.random();
      while (u === 0 || u === 1 || Math.abs(u - 0.5) < 1e-6) {
        u = Math.random();
      }
      return Math.tan(Math.PI * (u - 0.5));
    }
    default:
      return Math.random();
  }
}

// Generate sampled checkpoints logarithmic or linear array for plot
export function generateCheckpoints(maxN: number): number[] {
  const points = new Set<number>();
  
  // First 100 points: every 1
  for (let i = 1; i <= Math.min(100, maxN); i++) {
    points.add(i);
  }

  // From 100 to 1,000: step 10
  if (maxN > 100) {
    for (let i = 100; i <= Math.min(1000, maxN); i += 10) {
      points.add(i);
    }
  }

  // From 1,000 to 10,000: step 100
  if (maxN > 1000) {
    for (let i = 1000; i <= Math.min(10000, maxN); i += 100) {
      points.add(i);
    }
  }

  // From 10,000 to 100,000: step 1000
  if (maxN > 10000) {
    for (let i = 10000; i <= maxN; i += 1000) {
      points.add(i);
    }
  }

  points.add(maxN);
  return Array.from(points).sort((a, b) => a - b);
}

// Compute Chebyshev minimum sample size
// P(|X_bar - mu| >= epsilon) <= sigma^2 / (N * epsilon^2) = alpha
// N >= sigma^2 / (epsilon^2 * alpha)
export function computeChebyshevN(epsilon: number, alpha: number, variance: number): number {
  if (epsilon <= 0 || alpha <= 0 || alpha >= 1) return 0;
  return Math.ceil(variance / (epsilon * epsilon * alpha));
}

// Compute Central Limit Theorem (CLT) sample size
// N >= (z_{alpha/2} * sigma / epsilon)^2
export function computeCltN(epsilon: number, alpha: number, variance: number): number {
  if (epsilon <= 0 || alpha <= 0 || alpha >= 1) return 0;
  
  // Inverse standard normal cumulative distribution approximation (probit) for alpha/2
  const p = 1 - alpha / 2;
  const z = approximateInverseNorm(p);
  const sigma = Math.sqrt(variance);
  
  return Math.ceil(Math.pow((z * sigma) / epsilon, 2));
}

// Rational approximation for z-score from probability p
function approximateInverseNorm(p: number): number {
  if (p >= 1) return 3.99;
  if (p <= 0.5) return 0;
  
  // Hastings approximation for z = Phi^-1(p)
  const t = Math.sqrt(-2 * Math.log(1 - p));
  const c0 = 2.515517;
  const c1 = 0.802853;
  const c2 = 0.010328;
  const d1 = 1.432788;
  const d2 = 0.189269;
  const d3 = 0.001308;
  
  return t - ((c2 * t + c1) * t + c0) / (((d3 * t + d2) * t + d1) * t + 1.0);
}
