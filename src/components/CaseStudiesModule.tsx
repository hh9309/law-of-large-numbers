import React, { useState, useMemo } from 'react';
import {
  ShieldAlert,
  TrendingUp,
  Building2,
  PieChart,
  Activity,
  DollarSign,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Play,
  RotateCcw,
  FileSpreadsheet,
  Layers,
  Info,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { MathFormula } from './MathFormula';

// Helper for Gaussian standard normal
const normalRandom = (): number => {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
};

// Hastings approximation for inverse standard normal quantile z_alpha
const getZValue = (confidence: number): number => {
  const p = Math.min(0.9999, Math.max(0.5, confidence));
  const t = Math.sqrt(-2.0 * Math.log(1.0 - p));
  const c0 = 2.515517, c1 = 0.802853, c2 = 0.010328;
  const d1 = 1.432788, d2 = 0.189269, d3 = 0.001308;
  return t - ((c2 * t + c1) * t + c0) / (((d3 * t + d2) * t + d1) * t + 1.0);
};

export const CaseStudiesModule: React.FC = () => {
  const [activeCase, setActiveCase] = useState<'insurance' | 'finance'>('insurance');

  // --- Case 1: Insurance Claims Pool State ---
  const [policyholdersN, setPolicyholdersN] = useState<number>(2000);
  const [premiumPerPolicy, setPremiumPerPolicy] = useState<number>(1200);
  const [claimProb, setClaimProb] = useState<number>(0.025); // 2.5%
  const [meanClaim, setMeanClaim] = useState<number>(40000); // $40,000 average claim
  const [claimType, setClaimType] = useState<'fixed' | 'gamma' | 'lognormal'>('gamma');
  const [simSeed, setSimSeed] = useState<number>(0);
  const [insuranceVarConfidence, setInsuranceVarConfidence] = useState<number>(0.995); // Default 99.5% Solvency II

  // --- Case 2: Financial VaR Fat-Tail State ---
  const [tradingDaysN, setTradingDaysN] = useState<number>(5000);
  const [assetModel, setAssetModel] = useState<'normal' | 't_df5' | 't_df2' | 'black_swan'>('t_df5');
  const [varConfidence, setVarConfidence] = useState<number>(0.99); // 99% VaR
  const [finSimSeed, setFinSimSeed] = useState<number>(0);

  // --- Insurance Simulation Calculations ---
  const insuranceMetrics = useMemo(() => {
    // Theoretical mean claim per policy: E[X] = p * meanClaim
    const expectedLossPerPolicy = claimProb * meanClaim;
    const netProfitMarginPerPolicy = premiumPerPolicy - expectedLossPerPolicy;
    const totalExpectedRevenue = policyholdersN * premiumPerPolicy;
    const totalExpectedPayout = policyholdersN * expectedLossPerPolicy;

    // Standard deviation of claim size
    let claimStdDev = 10000;
    if (claimType === 'gamma') claimStdDev = meanClaim * 0.7; // CV = 0.7
    if (claimType === 'lognormal') claimStdDev = meanClaim * 1.5; // Heavy claim volatility

    // Variance of single policy payout: Var(X) = p*(1-p)*E[S]^2 + p*Var(S)
    const varSinglePolicy = claimProb * (1 - claimProb) * (meanClaim * meanClaim) + claimProb * (claimStdDev * claimStdDev);
    const stdSinglePolicy = Math.sqrt(varSinglePolicy);

    // Standard error of aggregate average loss per policy
    const stdAvgLossPerPolicy = stdSinglePolicy / Math.sqrt(policyholdersN);

    // Capital reserve buffer per policy for 99.5% Solvency probability (z = 2.576)
    const z995 = 2.576;
    const reserveBufferPerPolicy = z995 * stdAvgLossPerPolicy;
    const totalRequiredReserveCapital = reserveBufferPerPolicy * policyholdersN;

    // Run Monte Carlo simulation for 1,000 independent insurance pool trials
    const poolTrialsCount = 1000;
    let insolvencyCount = 0;
    const trialLossRatios: number[] = [];

    for (let t = 0; t < poolTrialsCount; t++) {
      let aggregatePayout = 0;
      for (let i = 0; i < policyholdersN; i++) {
        if (Math.random() < claimProb) {
          let claimSize = meanClaim;
          if (claimType === 'gamma') {
            // Gamma(k=2, theta = mean/2)
            const u1 = Math.random(), u2 = Math.random();
            claimSize = -(meanClaim / 2) * (Math.log(1 - u1) + Math.log(1 - u2));
          } else if (claimType === 'lognormal') {
            // LogNormal with heavy tail
            claimSize = meanClaim * Math.exp(normalRandom() * 0.8 - 0.32);
          }
          aggregatePayout += claimSize;
        }
      }
      const lossRatio = aggregatePayout / totalExpectedRevenue;
      trialLossRatios.push(lossRatio);

      // Insolvency if total payout exceeds total revenue + initial capital buffer
      if (aggregatePayout > totalExpectedRevenue + totalRequiredReserveCapital) {
        insolvencyCount++;
      }
    }

    const insolvencyProbability = (insolvencyCount / poolTrialsCount) * 100;
    trialLossRatios.sort((a, b) => a - b);
    const p95LossRatio = trialLossRatios[Math.floor(poolTrialsCount * 0.95)] || 0;
    const p99LossRatio = trialLossRatios[Math.floor(poolTrialsCount * 0.99)] || 0;

    // --- Dynamic VaR Risk Exposure Calculations across Sample Sizes N ---
    const zUserConf = getZValue(insuranceVarConfidence);
    const expectedLossRatio = expectedLossPerPolicy / premiumPerPolicy;

    const sampleSizes = [100, 300, 1000, 3000, 10000, 30000, 50000, 100000];
    const varFunnelPoints = sampleSizes.map((n) => {
      const stdAvgN = stdSinglePolicy / Math.sqrt(n);
      const bufferPerPolicyN = zUserConf * stdAvgN;
      const varLossRatioUpper = (expectedLossPerPolicy + bufferPerPolicyN) / premiumPerPolicy;
      const varLossRatioLower = Math.max(0, (expectedLossPerPolicy - bufferPerPolicyN) / premiumPerPolicy);
      const totalVarExposure = n * (expectedLossPerPolicy + bufferPerPolicyN);
      const bufferRatioToPremium = (bufferPerPolicyN / premiumPerPolicy) * 100;
      return {
        n,
        stdAvgN,
        bufferPerPolicyN,
        varLossRatioUpper,
        varLossRatioLower,
        totalVarExposure,
        bufferRatioToPremium,
      };
    });

    // Current active policyholdersN dynamic calculation
    const currentStdAvg = stdSinglePolicy / Math.sqrt(policyholdersN);
    const currentBufferPerPolicy = zUserConf * currentStdAvg;
    const currentVarLossRatioUpper = (expectedLossPerPolicy + currentBufferPerPolicy) / premiumPerPolicy;
    const currentTotalVarExposure = policyholdersN * (expectedLossPerPolicy + currentBufferPerPolicy);
    const currentBufferRatioToPremium = (currentBufferPerPolicy / premiumPerPolicy) * 100;

    // Baseline N=100 risk buffer for comparison
    const baseBuffer100 = zUserConf * (stdSinglePolicy / Math.sqrt(100));
    const riskReductionRatioVs100 = baseBuffer100 / currentBufferPerPolicy;

    return {
      expectedLossPerPolicy,
      expectedLossRatio,
      netProfitMarginPerPolicy,
      totalExpectedRevenue,
      totalExpectedPayout,
      stdSinglePolicy,
      stdAvgLossPerPolicy,
      reserveBufferPerPolicy,
      totalRequiredReserveCapital,
      insolvencyProbability,
      p95LossRatio,
      p99LossRatio,
      trialLossRatios,
      // VaR simulation returns
      zUserConf,
      varFunnelPoints,
      currentBufferPerPolicy,
      currentVarLossRatioUpper,
      currentTotalVarExposure,
      currentBufferRatioToPremium,
      riskReductionRatioVs100,
    };
  }, [policyholdersN, premiumPerPolicy, claimProb, meanClaim, claimType, simSeed, insuranceVarConfidence]);

  // --- Financial VaR Calculations ---
  const financeMetrics = useMemo(() => {
    // Generate N daily asset returns
    const returns: number[] = [];
    const mu = 0.0005; // 0.05% daily expected return
    const sigma = 0.012; // 1.2% daily volatility

    for (let i = 0; i < tradingDaysN; i++) {
      let r = 0;
      if (assetModel === 'normal') {
        r = mu + sigma * normalRandom();
      } else if (assetModel === 't_df5') {
        const z = normalRandom();
        let v = 0;
        for (let k = 0; k < 5; k++) { const zi = normalRandom(); v += zi * zi; }
        r = mu + sigma * (z / Math.sqrt(v / 5));
      } else if (assetModel === 't_df2') {
        const z = normalRandom();
        const v = -2 * Math.log(1 - Math.random());
        r = mu + sigma * (z / Math.sqrt(v / 2));
      } else if (assetModel === 'black_swan') {
        if (Math.random() < 0.01) { // 1% chance of black swan crash
          r = -0.08 - Math.random() * 0.12; // -8% to -20% crash
        } else {
          r = mu + sigma * normalRandom();
        }
      }
      returns.push(r);
    }

    // Sort returns ascending (worst losses first)
    const sortedReturns = [...returns].sort((a, b) => a - b);
    const cutoffIndex = Math.floor(tradingDaysN * (1 - varConfidence));
    const empiricalVaR = -sortedReturns[cutoffIndex]; // Positive number representing percentage loss

    // Tail losses beyond VaR (Expected Shortfall / CVaR)
    const tailLosses = sortedReturns.slice(0, cutoffIndex);
    const expectedShortfall = tailLosses.length > 0
      ? -tailLosses.reduce((sum, val) => sum + val, 0) / tailLosses.length
      : empiricalVaR;

    // Gaussian Theoretical VaR
    let zVal = 1.645; // 95%
    if (varConfidence === 0.99) zVal = 2.326;
    if (varConfidence === 0.999) zVal = 3.09;
    const gaussianTheoreticalVaR = zVal * sigma - mu;

    // Underestimation ratio: Empirical VaR / Gaussian VaR
    const underestimationRatio = empiricalVaR / Math.max(0.0001, gaussianTheoreticalVaR);

    // Count extreme loss days (> 3 sigma loss = > 3.6%)
    const extremeLossDays = returns.filter((r) => r < -0.036).length;

    return {
      returns,
      sortedReturns,
      empiricalVaR,
      gaussianTheoreticalVaR,
      expectedShortfall,
      underestimationRatio,
      extremeLossDays,
      extremeLossPercent: (extremeLossDays / tradingDaysN) * 100,
    };
  }, [tradingDaysN, assetModel, varConfidence, finSimSeed]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#1A1A1A] text-[#FAF9F6] p-6 rounded-sm shadow-md border border-[#333333]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#333333] pb-4 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FF4E00]" />
              <h2 className="text-xl font-serif italic font-medium tracking-tight text-[#FAF9F6]">
                真实工程案例：精算聚类理赔与金融 VaR 肥尾风险
              </h2>
            </div>
            <p className="text-xs text-[#D1CECA] mt-1 leading-relaxed">
              探索大数定律在商业保险资本聚类 (Solvency II) 与金融量化投资组合风险建模中的落地实践与边界陷阱。
            </p>
          </div>

          {/* Sub-tab Toggle Buttons */}
          <div className="flex items-center bg-[#2D2D2B] p-1 rounded-sm border border-[#444444]">
            <button
              onClick={() => setActiveCase('insurance')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xs text-xs font-semibold transition-all ${
                activeCase === 'insurance'
                  ? 'bg-[#FF4E00] text-[#FAF9F6] shadow-xs'
                  : 'text-[#D1CECA] hover:text-[#FAF9F6]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              1. 保险大数聚类理赔
            </button>

            <button
              onClick={() => setActiveCase('finance')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xs text-xs font-semibold transition-all ${
                activeCase === 'finance'
                  ? 'bg-[#FF4E00] text-[#FAF9F6] shadow-xs'
                  : 'text-[#D1CECA] hover:text-[#FAF9F6]'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              2. 金融 VaR 与肥尾风险
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-[#D1CECA]">
          <div className="flex items-start gap-2 bg-[#262626] p-3 rounded-xs border border-[#383838]">
            <Layers className="w-4 h-4 text-[#FF4E00] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#FAF9F6] block">风险分散聚类 (Risk Pooling)</span>
              <span>通过大数定律将个体独立不确定风险聚类，使单位保单标准差按 <MathFormula math="O(1/\sqrt{N})" /> 衰减。</span>
            </div>
          </div>

          <div className="flex items-start gap-2 bg-[#262626] p-3 rounded-xs border border-[#383838]">
            <ShieldAlert className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#FAF9F6] block">偿付能力资本 (Solvency Reserve)</span>
              <span>通过量化 99.5% 置信度下的极值赔付界限，确保大数聚类在应对周期性离群损失时的资本安全。</span>
            </div>
          </div>

          <div className="flex items-start gap-2 bg-[#262626] p-3 rounded-xs border border-[#383838]">
            <AlertTriangle className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-[#FAF9F6] block">高斯盲区 (Gaussian Illusion)</span>
              <span>盲目假设资产服从正态薄尾大数定律会导致 VaR 严重低估极值损失，诱发金融系统性黑天鹅危机。</span>
            </div>
          </div>
        </div>
      </div>

      {/* CASE 1: INSURANCE CLAIM RISK POOLING */}
      {activeCase === 'insurance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Control Panel */}
            <div className="bg-white p-5 rounded-sm border border-[#D1CECA] space-y-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-[#F0EFEA] pb-3">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#1A1A1A]" />
                  <h3 className="font-serif italic font-medium text-base text-[#2D2D2B]">
                    保险池参数设定
                  </h3>
                </div>
                <button
                  onClick={() => setSimSeed((prev) => prev + 1)}
                  className="flex items-center gap-1 text-[11px] text-[#5E5C58] hover:text-[#1A1A1A] bg-[#FAF9F6] px-2.5 py-1 rounded-xs border border-[#D1CECA]"
                >
                  <RotateCcw className="w-3 h-3" /> 重新模拟
                </button>
              </div>

              {/* Policyholders Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#2D2D2B]">承保投保人数 <MathFormula math="N" /></span>
                  <span className="font-mono font-bold text-[#FF4E00]">{policyholdersN.toLocaleString()} 人</span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="50000"
                  step="200"
                  value={policyholdersN}
                  onChange={(e) => setPolicyholdersN(parseInt(e.target.value))}
                  className="w-full accent-[#1A1A1A]"
                />
                <div className="flex justify-between text-[10px] text-[#8C8A84] font-mono">
                  <span>200 (小型公会)</span>
                  <span>50,000 (大型人寿)</span>
                </div>
              </div>

              {/* Annual Premium Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#2D2D2B]">单保单年保费 <MathFormula math="P" /></span>
                  <span className="font-mono font-bold text-[#1A1A1A]">${premiumPerPolicy.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="3000"
                  step="50"
                  value={premiumPerPolicy}
                  onChange={(e) => setPremiumPerPolicy(parseInt(e.target.value))}
                  className="w-full accent-[#1A1A1A]"
                />
              </div>

              {/* Claim Probability */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#2D2D2B]">出险发生概率 <MathFormula math="p" /></span>
                  <span className="font-mono font-bold text-[#1A1A1A]">{(claimProb * 100).toFixed(1)}%</span>
                </div>
                <input
                  type="range"
                  min="0.005"
                  max="0.1"
                  step="0.005"
                  value={claimProb}
                  onChange={(e) => setClaimProb(parseFloat(e.target.value))}
                  className="w-full accent-[#1A1A1A]"
                />
              </div>

              {/* Mean Claim Size */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#2D2D2B]">案均理赔金额 <MathFormula math="\mu_{claim}" /></span>
                  <span className="font-mono font-bold text-[#1A1A1A]">${meanClaim.toLocaleString()}</span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="100000"
                  step="5000"
                  value={meanClaim}
                  onChange={(e) => setMeanClaim(parseInt(e.target.value))}
                  className="w-full accent-[#1A1A1A]"
                />
              </div>

              {/* Claim Size Distribution Selection */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#2D2D2B] block">
                  案均出险金额分布类型
                </label>
                <select
                  value={claimType}
                  onChange={(e) => setClaimType(e.target.value as any)}
                  className="w-full bg-[#FAF9F6] border border-[#D1CECA] rounded-xs px-3 py-1.5 text-xs font-sans text-[#2D2D2B]"
                >
                  <option value="fixed">确定定额理赔 (Fixed $40,000)</option>
                  <option value="gamma">Gamma 正偏态分布 (常规理赔)</option>
                  <option value="lognormal">LogNormal 重尾巨灾分布 (高离群风险)</option>
                </select>
              </div>

              <div className="p-3 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#5E5C58]">纯精算保费期望:</span>
                  <span className="font-mono font-bold text-[#1A1A1A]">${insuranceMetrics.expectedLossPerPolicy.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5E5C58]">单保单预期利润:</span>
                  <span className="font-mono font-bold text-[#059669]">+${insuranceMetrics.netProfitMarginPerPolicy.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Main Result Displays */}
            <div className="lg:col-span-2 space-y-5">
              {/* Key Quantitative Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-sm border border-[#D1CECA] shadow-xs">
                  <div className="text-[11px] text-[#5E5C58] font-medium flex items-center justify-between">
                    <span>总承保保费总额 (Revenue)</span>
                    <DollarSign className="w-3.5 h-3.5 text-[#059669]" />
                  </div>
                  <div className="text-xl font-mono font-bold text-[#1A1A1A] mt-1">
                    ${(insuranceMetrics.totalExpectedRevenue / 10000).toFixed(2)} 万
                  </div>
                  <div className="text-[10px] text-[#8C8A84] mt-1 font-mono">
                    ${premiumPerPolicy} × {policyholdersN.toLocaleString()} 人
                  </div>
                </div>

                <div className="bg-white p-4 rounded-sm border border-[#D1CECA] shadow-xs">
                  <div className="text-[11px] text-[#5E5C58] font-medium flex items-center justify-between">
                    <span>单保单标准差 (Std Error)</span>
                    <Activity className="w-3.5 h-3.5 text-[#2563EB]" />
                  </div>
                  <div className="text-xl font-mono font-bold text-[#2563EB] mt-1">
                    ${Math.round(insuranceMetrics.stdAvgLossPerPolicy).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-[#8C8A84] mt-1 font-mono">
                    <MathFormula math={`\\sigma_N = \\frac{\\sigma}{\\sqrt{${policyholdersN}}}`} />
                  </div>
                </div>

                <div className="bg-white p-4 rounded-sm border border-[#D1CECA] shadow-xs">
                  <div className="text-[11px] text-[#5E5C58] font-medium flex items-center justify-between">
                    <span>单保单最低储备资本 Buffer</span>
                    <ShieldAlert className="w-3.5 h-3.5 text-[#FF4E00]" />
                  </div>
                  <div className="text-xl font-mono font-bold text-[#FF4E00] mt-1">
                    ${Math.round(insuranceMetrics.reserveBufferPerPolicy).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-[#8C8A84] mt-1 font-mono">
                    Solvency II 99.5% 偿付能力要求
                  </div>
                </div>
              </div>

              {/* Capital Compression Visual Comparison */}
              <div className="bg-white p-5 rounded-sm border border-[#D1CECA] space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif italic font-medium text-base text-[#2D2D2B] flex items-center gap-2">
                    <PieChart className="w-4 h-4 text-[#1A1A1A]" />
                    大数聚类带来的资本占用压缩效应 (Capital Efficiency Gain)
                  </h4>
                  <span className="text-xs font-mono bg-[#FAF9F6] px-2 py-0.5 rounded-xs border border-[#E5E3E0] text-[#5E5C58]">
                    1,000 次蒙特卡洛模拟
                  </span>
                </div>

                {/* Capital Ratio Bars */}
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs text-[#5E5C58] mb-1 font-sans">
                      <span>保单纯出险成本占保费比例 (Expected Loss Ratio)</span>
                      <span className="font-mono font-bold text-[#1A1A1A]">
                        {((insuranceMetrics.expectedLossPerPolicy / premiumPerPolicy) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-[#E5E3E0] rounded-xs h-3 overflow-hidden">
                      <div
                        className="bg-[#059669] h-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, (insuranceMetrics.expectedLossPerPolicy / premiumPerPolicy) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[#5E5C58] mb-1 font-sans">
                      <span>所需偿付能力储备资本金占保费比例 (Reserve Ratio)</span>
                      <span className="font-mono font-bold text-[#FF4E00]">
                        {((insuranceMetrics.reserveBufferPerPolicy / premiumPerPolicy) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-[#E5E3E0] rounded-xs h-3 overflow-hidden">
                      <div
                        className="bg-[#FF4E00] h-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, (insuranceMetrics.reserveBufferPerPolicy / premiumPerPolicy) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Insolvency / Loss Ratio Percentiles */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="p-3 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs">
                    <span className="text-[11px] text-[#5E5C58] block">破产倒闭风险概率 (Insolvency)</span>
                    <span className="text-base font-mono font-bold text-[#1A1A1A]">
                      {insuranceMetrics.insolvencyProbability.toFixed(2)}%
                    </span>
                  </div>

                  <div className="p-3 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs">
                    <span className="text-[11px] text-[#5E5C58] block">95% 场景最大赔付率 (VaR 95)</span>
                    <span className="text-base font-mono font-bold text-[#2563EB]">
                      {(insuranceMetrics.p95LossRatio * 100).toFixed(1)}%
                    </span>
                  </div>

                  <div className="p-3 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs">
                    <span className="text-[11px] text-[#5E5C58] block">99% 极端场景赔付率 (VaR 99)</span>
                    <span className="text-base font-mono font-bold text-[#E11D48]">
                      {(insuranceMetrics.p99LossRatio * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-[#FAF9F6] border-l-2 border-l-[#059669] border-[#E5E3E0] text-xs text-[#5E5C58] leading-relaxed">
                  <strong>精算学工程原理:</strong> 随着承保规模 <MathFormula math={`N = ${policyholdersN.toLocaleString()}`} /> 的增大，
                  保险公司整体赔付额占保费的比例波动幅度急速收缩（方差按 <MathFormula math="1/N" /> 衰减）。
                  这使得保险公司只需保留极低比例的储备资本金（仅占保费的 <strong>{((insuranceMetrics.reserveBufferPerPolicy / premiumPerPolicy) * 100).toFixed(1)}%</strong>），
                  即可确保 99.5% 以上的合规偿付概率。大数定律是商业保险能够以极低边际成本运作的数学基石！
                </div>
              </div>

              {/* INTERACTIVE VALUE AT RISK (VaR) SIMULATION CARD */}
              <div className="bg-white p-5 rounded-sm border border-[#D1CECA] space-y-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#F0EFEA] pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-4.5 h-4.5 text-[#FF4E00]" />
                      <h4 className="font-serif italic font-medium text-base text-[#2D2D2B]">
                        3. 交互式风险价值 (VaR) 模拟与样本量风险敞口收敛漏斗
                      </h4>
                    </div>
                    <p className="text-xs text-[#5E5C58] mt-0.5">
                      调节风控置信度参数 <MathFormula math="\alpha" />，观察不同承保规模 <MathFormula math="N" /> 下保险池的极端风险敞口与资本占用收敛衰减曲线。
                    </p>
                  </div>

                  <div className="flex items-center gap-2 bg-[#FAF9F6] px-3 py-1.5 rounded-xs border border-[#E5E3E0]">
                    <span className="text-[11px] font-medium text-[#5E5C58]">分位数 <MathFormula math="z_\alpha" />:</span>
                    <span className="font-mono font-bold text-xs text-[#FF4E00]">{insuranceMetrics.zUserConf.toFixed(3)}</span>
                  </div>
                </div>

                {/* Interactive Controls & Key Metric Highlights */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Left Controls */}
                  <div className="md:col-span-1 space-y-4 bg-[#FAF9F6] p-4 rounded-xs border border-[#E5E3E0]">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-medium text-[#2D2D2B]">
                          风控置信度 <MathFormula math="\alpha" />
                        </span>
                        <span className="font-mono font-bold text-sm text-[#FF4E00]">
                          {(insuranceVarConfidence * 100).toFixed(1)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0.900"
                        max="0.999"
                        step="0.001"
                        value={insuranceVarConfidence}
                        onChange={(e) => setInsuranceVarConfidence(parseFloat(e.target.value))}
                        className="w-full accent-[#FF4E00]"
                      />
                      <div className="flex justify-between text-[10px] text-[#8C8A84] font-mono">
                        <span>90.0% (宽松)</span>
                        <span>99.9% (极端)</span>
                      </div>
                    </div>

                    {/* Preset Buttons */}
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-medium text-[#5E5C58] block">快捷监管标准预设:</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { label: '95.0% 常规', val: 0.95 },
                          { label: '99.0% 严格', val: 0.99 },
                          { label: '99.5% Solvency II', val: 0.995 },
                          { label: '99.9% 极值', val: 0.999 },
                        ].map((item) => (
                          <button
                            key={item.val}
                            onClick={() => setInsuranceVarConfidence(item.val)}
                            className={`px-2 py-1.5 text-[11px] font-mono rounded-xs border transition-all ${
                              Math.abs(insuranceVarConfidence - item.val) < 0.0005
                                ? 'bg-[#FF4E00] text-[#FAF9F6] border-[#FF4E00] font-bold shadow-xs'
                                : 'bg-white text-[#5E5C58] border-[#D1CECA] hover:bg-[#E5E3E0]'
                            }`}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-2.5 bg-white border border-[#E5E3E0] rounded-xs text-[11px] text-[#5E5C58] space-y-1">
                      <div className="font-semibold text-[#2D2D2B]">VaR 风险敞口数学表达:</div>
                      <MathFormula math="\text{VaR}_\alpha(N) = N \cdot P \cdot \left[ \frac{p \mu}{P} + \frac{z_\alpha \cdot \sigma_{\text{single}}}{P \cdot \sqrt{N}} \right]" />
                    </div>
                  </div>

                  {/* Right Metric Summary Cards */}
                  <div className="md:col-span-2 grid grid-cols-2 gap-3">
                    <div className="bg-[#FAF9F6] p-3.5 rounded-xs border border-[#E5E3E0]">
                      <span className="text-[11px] text-[#5E5C58] block font-medium">当前 N 下 VaR 赔付率上界</span>
                      <span className="text-xl font-mono font-bold text-[#FF4E00] mt-1 block">
                        {(insuranceMetrics.currentVarLossRatioUpper * 100).toFixed(1)}%
                      </span>
                      <span className="text-[10px] text-[#8C8A84] mt-0.5 block font-mono">
                        期望赔付率: {(insuranceMetrics.expectedLossRatio * 100).toFixed(1)}%
                      </span>
                    </div>

                    <div className="bg-[#FAF9F6] p-3.5 rounded-xs border border-[#E5E3E0]">
                      <span className="text-[11px] text-[#5E5C58] block font-medium">单保单储备金 Buffer 需求</span>
                      <span className="text-xl font-mono font-bold text-[#2563EB] mt-1 block">
                        ${Math.round(insuranceMetrics.currentBufferPerPolicy).toLocaleString()}
                      </span>
                      <span className="text-[10px] text-[#8C8A84] mt-0.5 block font-mono">
                        保费占比: {insuranceMetrics.currentBufferRatioToPremium.toFixed(1)}%
                      </span>
                    </div>

                    <div className="bg-[#FAF9F6] p-3.5 rounded-xs border border-[#E5E3E0]">
                      <span className="text-[11px] text-[#5E5C58] block font-medium">全承保池最大 VaR 赔付总额</span>
                      <span className="text-xl font-mono font-bold text-[#1A1A1A] mt-1 block">
                        ${(insuranceMetrics.currentTotalVarExposure / 10000).toFixed(1)} 万
                      </span>
                      <span className="text-[10px] text-[#8C8A84] mt-0.5 block font-mono">
                        {policyholdersN.toLocaleString()} 人承保池
                      </span>
                    </div>

                    <div className="bg-[#FAF9F6] p-3.5 rounded-xs border border-[#E5E3E0]">
                      <span className="text-[11px] text-[#5E5C58] block font-medium">相对 N=100 的风控资本收缩倍数</span>
                      <span className="text-xl font-mono font-bold text-[#059669] mt-1 block">
                        {insuranceMetrics.riskReductionRatioVs100.toFixed(1)}x
                      </span>
                      <span className="text-[10px] text-[#8C8A84] mt-0.5 block font-mono">
                        资本占用下降 {((1 - 1 / insuranceMetrics.riskReductionRatioVs100) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* SVG Risk Exposure Funnel Chart */}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs font-medium text-[#2D2D2B]">
                    <span>不同样本量 N 下的 VaR 理赔率区间与风险收敛漏斗 (Loss Ratio % vs N)</span>
                    <span className="text-[11px] font-mono text-[#8C8A84]">X 轴: 承保规模 N (对数刻度)</span>
                  </div>

                  {(() => {
                    const svgW = 680;
                    const svgH = 220;
                    const padL = 45;
                    const padR = 25;
                    const padT = 25;
                    const padB = 35;

                    const minN = 100, maxN = 100000;
                    const logMin = Math.log(minN), logMax = Math.log(maxN);

                    const getX = (nVal: number) => {
                      const logN = Math.log(Math.max(minN, Math.min(maxN, nVal)));
                      return padL + ((logN - logMin) / (logMax - logMin)) * (svgW - padL - padR);
                    };

                    const maxUpper = Math.max(2.2, insuranceMetrics.varFunnelPoints[0]?.varLossRatioUpper || 2.2);
                    const getY = (ratio: number) => {
                      const clamped = Math.max(0, Math.min(maxUpper, ratio));
                      return padT + (1 - clamped / maxUpper) * (svgH - padT - padB);
                    };

                    const upperPoints = insuranceMetrics.varFunnelPoints
                      .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(p.n).toFixed(1)} ${getY(p.varLossRatioUpper).toFixed(1)}`)
                      .join(' ');

                    const lowerPoints = [...insuranceMetrics.varFunnelPoints]
                      .reverse()
                      .map((p) => `L ${getX(p.n).toFixed(1)} ${getY(p.varLossRatioLower).toFixed(1)}`)
                      .join(' ');

                    const polygonD = `${upperPoints} ${lowerPoints} Z`;
                    const expectedY = getY(insuranceMetrics.expectedLossRatio);

                    const activeX = getX(policyholdersN);
                    const activeUpperY = getY(insuranceMetrics.currentVarLossRatioUpper);
                    const activeLowerY = getY(Math.max(0, (insuranceMetrics.expectedLossPerPolicy - insuranceMetrics.currentBufferPerPolicy) / premiumPerPolicy));

                    return (
                      <div className="w-full bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs p-3 overflow-x-auto">
                        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto min-w-[500px]">
                          {/* Grid Lines */}
                          {[0, 0.5, 1.0, 1.5, 2.0].filter(r => r <= maxUpper).map((r) => {
                            const y = getY(r);
                            return (
                              <g key={r}>
                                <line x1={padL} y1={y} x2={svgW - padR} y2={y} stroke="#E5E3E0" strokeDasharray="3 3" />
                                <text x={padL - 6} y={y + 3} textAnchor="end" className="text-[9px] fill-[#8C8A84] font-mono">
                                  {(r * 100).toFixed(0)}%
                                </text>
                              </g>
                            );
                          })}

                          {/* X-Axis Labels */}
                          {[100, 300, 1000, 3000, 10000, 30000, 50000, 100000].map((nVal) => {
                            const x = getX(nVal);
                            return (
                              <g key={nVal}>
                                <line x1={x} y1={svgH - padB} x2={x} y2={svgH - padB + 4} stroke="#8C8A84" />
                                <text x={x} y={svgH - padB + 16} textAnchor="middle" className="text-[9px] fill-[#8C8A84] font-mono">
                                  {nVal >= 1000 ? `${nVal / 1000}k` : nVal}
                                </text>
                              </g>
                            );
                          })}

                          {/* Shaded Risk Exposure Funnel Polygon */}
                          <path d={polygonD} fill="#FF4E00" fillOpacity="0.12" stroke="#FF4E00" strokeWidth="1.5" />

                          {/* Expected Loss Ratio Line */}
                          <line x1={padL} y1={expectedY} x2={svgW - padR} y2={expectedY} stroke="#059669" strokeWidth="2" strokeDasharray="4 4" />
                          <text x={svgW - padR - 5} y={expectedY - 5} textAnchor="end" className="text-[10px] fill-[#059669] font-bold font-mono">
                            期望赔付率 E[L] = {(insuranceMetrics.expectedLossRatio * 100).toFixed(1)}%
                          </text>

                          {/* Active N Indicator Line & Dots */}
                          <line x1={activeX} y1={padT} x2={activeX} y2={svgH - padB} stroke="#1A1A1A" strokeWidth="1.5" strokeDasharray="2 2" />
                          
                          {/* Upper VaR active dot */}
                          <circle cx={activeX} cy={activeUpperY} r="4" fill="#FF4E00" stroke="#FAF9F6" strokeWidth="2" />
                          {/* Lower VaR active dot */}
                          <circle cx={activeX} cy={activeLowerY} r="4" fill="#FF4E00" stroke="#FAF9F6" strokeWidth="2" />

                          {/* Active Tooltip Box */}
                          <g transform={`translate(${Math.min(svgW - padR - 150, Math.max(padL + 10, activeX - 70))}, ${Math.max(padT + 5, activeUpperY - 30)})`}>
                            <rect width="140" height="24" rx="3" fill="#1A1A1A" fillOpacity="0.9" />
                            <text x="70" y="16" textAnchor="middle" className="text-[10px] fill-[#FAF9F6] font-mono font-bold">
                              N = {policyholdersN.toLocaleString()} | VaR = {(insuranceMetrics.currentVarLossRatioUpper * 100).toFixed(1)}%
                            </text>
                          </g>

                          {/* Axis Titles */}
                          <text x={padL} y={15} className="text-[10px] fill-[#5E5C58] font-sans font-medium">
                            赔付率 % (Aggregate Loss Ratio)
                          </text>
                          <text x={svgW - padR} y={svgH - 8} textAnchor="end" className="text-[10px] fill-[#5E5C58] font-sans font-medium">
                            承保保单数 N
                          </text>
                        </svg>
                      </div>
                    );
                  })()}
                </div>

                {/* Multi-Sample-Size Breakdown Table */}
                <div className="space-y-2 pt-1">
                  <span className="text-xs font-medium text-[#2D2D2B] block">
                    典型承保规模下的 VaR 风险指标与精算资本对比 (α = {(insuranceVarConfidence * 100).toFixed(1)}%)
                  </span>
                  <div className="overflow-x-auto border border-[#E5E3E0] rounded-xs">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#FAF9F6] border-b border-[#E5E3E0] text-[#5E5C58] font-medium font-mono text-[11px]">
                          <th className="py-2 px-3">承保规模 N</th>
                          <th className="py-2 px-3">VaR 赔付率上界</th>
                          <th className="py-2 px-3">单保单储备金</th>
                          <th className="py-2 px-3">储备/保费占比</th>
                          <th className="py-2 px-3">全池 VaR 总敞口</th>
                          <th className="py-2 px-3">风控资本收缩</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E3E0] font-mono text-[11px]">
                        {[100, 1000, 10000, 50000].map((sampleN) => {
                          const stdAvg = insuranceMetrics.stdSinglePolicy / Math.sqrt(sampleN);
                          const bufPerPolicy = insuranceMetrics.zUserConf * stdAvg;
                          const varUpper = (insuranceMetrics.expectedLossPerPolicy + bufPerPolicy) / premiumPerPolicy;
                          const totalExposure = sampleN * (insuranceMetrics.expectedLossPerPolicy + bufPerPolicy);
                          const bufRatio = (bufPerPolicy / premiumPerPolicy) * 100;
                          const reduction = (insuranceMetrics.zUserConf * (insuranceMetrics.stdSinglePolicy / Math.sqrt(100))) / bufPerPolicy;

                          const isCurrentChoice = Math.abs(policyholdersN - sampleN) < 100;

                          return (
                            <tr
                              key={sampleN}
                              className={`transition-colors ${
                                isCurrentChoice ? 'bg-[#FF4E00]/10 font-bold text-[#1A1A1A]' : 'hover:bg-[#FAF9F6] text-[#2D2D2B]'
                              }`}
                            >
                              <td className="py-2 px-3 flex items-center gap-1.5 font-bold">
                                {sampleN.toLocaleString()} 人
                                {isCurrentChoice && <span className="text-[9px] bg-[#FF4E00] text-white px-1.5 py-0.5 rounded-xs">当前</span>}
                              </td>
                              <td className="py-2 px-3 text-[#FF4E00]">{(varUpper * 100).toFixed(1)}%</td>
                              <td className="py-2 px-3">${Math.round(bufPerPolicy).toLocaleString()}</td>
                              <td className="py-2 px-3">{bufRatio.toFixed(1)}%</td>
                              <td className="py-2 px-3">${(totalExposure / 10000).toFixed(1)} 万</td>
                              <td className="py-2 px-3 text-[#059669]">{reduction.toFixed(1)}x</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Operational Insight Footer */}
                <div className="p-3.5 bg-[#FAF9F6] border-l-2 border-l-[#FF4E00] border-[#E5E3E0] text-xs text-[#5E5C58] leading-relaxed space-y-1">
                  <div className="font-bold text-[#2D2D2B] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#FF4E00]" />
                    商业风控启示：大数定律如何让不确定性消融为精准精算定价
                  </div>
                  <p>
                    单张保单面临极高的偶然随机性（标准差高达 <strong>${Math.round(insuranceMetrics.stdSinglePolicy).toLocaleString()}</strong>），如果只有 100 人投保，为了防止 <strong>{(insuranceVarConfidence * 100).toFixed(1)}%</strong> 极端置信度下的破产，每张 <strong>${premiumPerPolicy}</strong> 保单必须额外准备 <strong>${Math.round((insuranceMetrics.zUserConf * insuranceMetrics.stdSinglePolicy) / 10).toLocaleString()}</strong> 的巨额储备资本金（占保费的 <strong>{(((insuranceMetrics.zUserConf * insuranceMetrics.stdSinglePolicy) / 10 / premiumPerPolicy) * 100).toFixed(1)}%</strong>）。
                  </p>
                  <p>
                    而当承保池扩大至 <strong>50,000 人</strong>，平均极值赔付的标准误下降 <strong>22.4 倍</strong>，单保单储备资本金缩减至仅需 <strong>${Math.round((insuranceMetrics.zUserConf * insuranceMetrics.stdSinglePolicy) / Math.sqrt(50000)).toLocaleString()}</strong>！大数定律成功消除了商业个体风险的极大不确定性，将极值风控敞口锁定在极窄范围。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CASE 2: FINANCIAL PORTFOLIO VAR & FAT TAIL RISK */}
      {activeCase === 'finance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Control Panel */}
            <div className="bg-white p-5 rounded-sm border border-[#D1CECA] space-y-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-[#F0EFEA] pb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#1A1A1A]" />
                  <h3 className="font-serif italic font-medium text-base text-[#2D2D2B]">
                    投资组合资产与场景设定
                  </h3>
                </div>
                <button
                  onClick={() => setFinSimSeed((prev) => prev + 1)}
                  className="flex items-center gap-1 text-[11px] text-[#5E5C58] hover:text-[#1A1A1A] bg-[#FAF9F6] px-2.5 py-1 rounded-xs border border-[#D1CECA]"
                >
                  <RotateCcw className="w-3 h-3" /> 重新抽样
                </button>
              </div>

              {/* Asset Model Selection */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#2D2D2B] block">
                  资产收益率分布模型 (Return Model)
                </label>
                <select
                  value={assetModel}
                  onChange={(e) => setAssetModel(e.target.value as any)}
                  className="w-full bg-[#FAF9F6] border border-[#D1CECA] rounded-xs px-3 py-2 text-xs font-sans text-[#2D2D2B]"
                >
                  <option value="normal">高斯正态分布 N(μ, σ²) [经典 MPT 假设]</option>
                  <option value="t_df5">Student's t 分布 (df=5) [常规金融肥尾]</option>
                  <option value="t_df2">Student's t 分布 (df=2) [重尾/方差发散 (σ²=∞)]</option>
                  <option value="black_swan">闪崩黑天鹅模型 (99% 正态 + 1% -15% 暴跌)</option>
                </select>
              </div>

              {/* Trading Days / Scenarios */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-[#2D2D2B]">交易日场景数 <MathFormula math="N" /></span>
                  <span className="font-mono font-bold text-[#1A1A1A]">{tradingDaysN.toLocaleString()} 天</span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="20000"
                  step="500"
                  value={tradingDaysN}
                  onChange={(e) => setTradingDaysN(parseInt(e.target.value))}
                  className="w-full accent-[#1A1A1A]"
                />
                <div className="flex justify-between text-[10px] text-[#8C8A84] font-mono">
                  <span>500 天 (~2年)</span>
                  <span>20,000 天 (~80年)</span>
                </div>
              </div>

              {/* Confidence Level */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-[#2D2D2B] block">
                  VaR 风险置信水平 (Confidence Level)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[0.95, 0.99, 0.999].map((c) => (
                    <button
                      key={c}
                      onClick={() => setVarConfidence(c)}
                      className={`py-1.5 text-xs font-mono font-bold rounded-xs border transition-all ${
                        varConfidence === c
                          ? 'bg-[#1A1A1A] text-[#FAF9F6] border-[#1A1A1A]'
                          : 'bg-[#FAF9F6] text-[#5E5C58] border-[#D1CECA] hover:bg-[#E5E3E0]'
                      }`}
                    >
                      {(c * 100).toFixed(1)}%
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs text-xs space-y-1.5 text-[#5E5C58]">
                <div className="font-semibold text-[#2D2D2B]">VaR (Value at Risk) 定义:</div>
                <p className="text-[11px] leading-relaxed">
                  在给定的置信度 <MathFormula math="1-\alpha" /> 下，投资组合在未来 1 天内可能面临的最大百分比损失值。
                </p>
              </div>
            </div>

            {/* Main Result Displays */}
            <div className="lg:col-span-2 space-y-5">
              {/* Key Quantitative Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-sm border border-[#D1CECA] shadow-xs">
                  <div className="text-[11px] text-[#5E5C58] font-medium">
                    高斯理论预估 VaR
                  </div>
                  <div className="text-xl font-mono font-bold text-[#2563EB] mt-1">
                    {(financeMetrics.gaussianTheoreticalVaR * 100).toFixed(2)}%
                  </div>
                  <div className="text-[10px] text-[#8C8A84] mt-1 font-mono">
                    假设薄尾正态分布
                  </div>
                </div>

                <div className="bg-white p-4 rounded-sm border border-[#D1CECA] shadow-xs">
                  <div className="text-[11px] text-[#5E5C58] font-medium">
                    实际蒙特卡洛实测 VaR
                  </div>
                  <div className="text-xl font-mono font-bold text-[#FF4E00] mt-1">
                    {(financeMetrics.empiricalVaR * 100).toFixed(2)}%
                  </div>
                  <div className="text-[10px] text-[#8C8A84] mt-1 font-mono">
                    真实采样第 {(100 - varConfidence * 100).toFixed(1)}% 分位数
                  </div>
                </div>

                <div className="bg-white p-4 rounded-sm border border-[#D1CECA] shadow-xs">
                  <div className="text-[11px] text-[#5E5C58] font-medium">
                    尾部期望损失 (CVaR / ES)
                  </div>
                  <div className="text-xl font-mono font-bold text-[#E11D48] mt-1">
                    {(financeMetrics.expectedShortfall * 100).toFixed(2)}%
                  </div>
                  <div className="text-[10px] text-[#8C8A84] mt-1 font-mono">
                    突破 VaR 后的平均穿透损失
                  </div>
                </div>
              </div>

              {/* Comparison & Blindspot Alert */}
              <div className="bg-white p-5 rounded-sm border border-[#D1CECA] space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <h4 className="font-serif italic font-medium text-base text-[#2D2D2B] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-[#E11D48]" />
                    高斯幻觉 (Gaussian Blindspot) 漏斗风险诊断
                  </h4>
                  <span className="text-xs font-mono bg-[#FAF9F6] px-2 py-0.5 rounded-xs border border-[#E5E3E0] font-bold text-[#E11D48]">
                    低估倍数: {financeMetrics.underestimationRatio.toFixed(2)}x
                  </span>
                </div>

                {/* Risk Bar Comparison */}
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs text-[#5E5C58] mb-1">
                      <span>传统高斯正态模型计算得出的日最大风险损失 (Gaussian VaR)</span>
                      <span className="font-mono font-bold text-[#2563EB]">
                        {(financeMetrics.gaussianTheoreticalVaR * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="w-full bg-[#E5E3E0] rounded-xs h-3 overflow-hidden">
                      <div
                        className="bg-[#2563EB] h-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, financeMetrics.gaussianTheoreticalVaR * 500)}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[#5E5C58] mb-1">
                      <span>包含重尾特征下的真实风险损失 (Empirical VaR)</span>
                      <span className="font-mono font-bold text-[#FF4E00]">
                        {(financeMetrics.empiricalVaR * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="w-full bg-[#E5E3E0] rounded-xs h-3 overflow-hidden">
                      <div
                        className="bg-[#FF4E00] h-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, financeMetrics.empiricalVaR * 500)}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-xs text-[#5E5C58] mb-1">
                      <span>黑天鹅极端穿透条件下的 Expected Shortfall (CVaR)</span>
                      <span className="font-mono font-bold text-[#E11D48]">
                        {(financeMetrics.expectedShortfall * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="w-full bg-[#E5E3E0] rounded-xs h-3 overflow-hidden">
                      <div
                        className="bg-[#E11D48] h-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, financeMetrics.expectedShortfall * 500)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Extreme Loss Days Box */}
                <div className="p-3 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs flex items-center justify-between text-xs">
                  <span className="text-[#5E5C58]">
                    在 {tradingDaysN.toLocaleString()} 个交易日中，发生 <b>{"> 3.6%"} (3倍标准差)</b> 暴跌天数:
                  </span>
                  <span className="font-mono font-bold text-[#E11D48]">
                    {financeMetrics.extremeLossDays} 天 ({financeMetrics.extremeLossPercent.toFixed(2)}%)
                  </span>
                </div>

                <div className="p-3 bg-[#FAF9F6] border-l-2 border-l-[#E11D48] border-[#E5E3E0] text-xs text-[#5E5C58] leading-relaxed">
                  <strong>金融工程教训:</strong> 传统金融学（如 Markowitz 投资组合理论、Black-Scholes 期权定价）依赖正态分布与薄尾大数定律假设。然而在真实的金融市场中，资产收益率表现出强烈的 <strong>Heavy-Tailed (肥尾)</strong> 属性（如 Student's t 分布）。
                  若以正态分布估算 VaR，极度看轻尾部风险，实际损失常可达到理论模型的 <strong>{financeMetrics.underestimationRatio.toFixed(1)} 倍</strong>！这也正是 1998 年长期资本管理公司 (LTCM) 倒闭与 2008 年次贷危机的量化风控根源。
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
