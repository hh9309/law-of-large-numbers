import React, { useState, useEffect } from 'react';
import { MathFormula } from './MathFormula';
import { HelpCircle, ArrowRight, CheckCircle2, AlertTriangle, ShieldCheck, Layers, BookOpen, Play, Pause, RotateCcw, ChevronRight, Sparkles, LineChart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ProofStep {
  id: number;
  title: string;
  subtitle: string;
  latex: string;
  explanation: string;
  keyHighlight: string;
  auxLines: {
    target: string;
    label: string;
    color: string;
  }[];
}

const PROOF_STEPS: ProofStep[] = [
  {
    id: 1,
    title: "1. 确定样本均值的统计性质 (Expectation & Variance)",
    subtitle: "从独立的随机变量序列出发，计算样本均值的期望与方差",
    latex: "\\bar{X}_n = \\frac{1}{n}\\sum_{i=1}^n X_i \\implies \\mathbb{E}[\\bar{X}_n] = \\mu, \\quad \\text{Var}(\\bar{X}_n) = \\frac{\\sigma^2}{n}",
    explanation: "由于随机变量序列 X_1, X_2, ..., X_n 独立同分布，相加后除以样本量 n，其均值期望仍为总体期望 μ，但其方差以 1/n 的速率平抑收缩。",
    keyHighlight: "关键特征：样本均值的方差 Var(X̄_n) = σ²/n 随 n 增大而不断趋近于 0。",
    auxLines: [
      { target: "\\mathbb{E}[\\bar{X}_n] = \\mu", label: "无偏估计: 期望维持为总体均值", color: "#059669" },
      { target: "\\text{Var}(\\bar{X}_n) = \\frac{\\sigma^2}{n}", label: "方差平抑: 波动随 n 增大呈 1/n 衰减", color: "#FF4E00" },
    ]
  },
  {
    id: 2,
    title: "2. 引入切比雪夫核心不等式 (Chebyshev's Inequality)",
    subtitle: "切比雪夫不等式为任何具有有限方差的随机变量提供概率上限",
    latex: "P\\left(|Y - \\mathbb{E}[Y]| \\ge \\epsilon\\right) \\le \\frac{\\text{Var}(Y)}{\\epsilon^2}, \\quad \\forall \\epsilon > 0",
    explanation: "切比雪夫不等式指出：任何随机变量 Y 偏离其期望值 E[Y] 超过 ε 的概率，永远受限于其总体方差 Var(Y) 除以 ε²。",
    keyHighlight: "核心价值：此界限不依赖于变量的具体概率分布形态，具有极广的普适性。",
    auxLines: [
      { target: "|Y - \\mathbb{E}[Y]| \\ge \\epsilon", label: "偏离事件: 样本偏离均值超过容许界限 ε", color: "#1A1A1A" },
      { target: "\\frac{\\text{Var}(Y)}{\\epsilon^2}", label: "概率上界: 由方差与容许误差平方决定", color: "#FF4E00" },
    ]
  },
  {
    id: 3,
    title: "3. 将样本均值代入不等式 (Substitution & Upper Bound)",
    subtitle: "把样本均值 Y = X̄_n 代入切比雪夫不等式，推出显式包含样本量 n 的公式",
    latex: "P\\left(|\\bar{X}_n - \\mu| \\ge \\epsilon\\right) \\le \\frac{\\text{Var}(\\bar{X}_n)}{\\epsilon^2} = \\frac{\\sigma^2}{n \\epsilon^2}",
    explanation: "将第一步算得的 Var(X̄_n) = σ²/n 代入右侧，可直接得到偏离概率界限由 σ² / (n * ε²) 控制。",
    keyHighlight: "动态洞察：样本量 n 位于分母，随着 n 增加，分母变大，整个偏差概率上界必然缩小！",
    auxLines: [
      { target: "P(|\\bar{X}_n - \\mu| \\ge \\epsilon)", label: "偏离概率: 均值偏离大于 ε 的发生几率", color: "#1A1A1A" },
      { target: "\\frac{\\sigma^2}{n \\epsilon^2}", label: "n 位于分母: 样本量加大强制推低偏差上界", color: "#059669" },
    ]
  },
  {
    id: 4,
    title: "4. 取极限 n → ∞ 证明弱大数定律 (Limiting Proof of LLN)",
    subtitle: "当样本量趋于无穷时，上界归零，证明依概率收敛",
    latex: "\\lim_{n \\to \\infty} P\\left(|\\bar{X}_n - \\mu| \\ge \\epsilon\\right) \\le \\lim_{n \\to \\infty} \\frac{\\sigma^2}{n \\epsilon^2} = 0 \\implies \\bar{X}_n \\xrightarrow{P} \\mu",
    explanation: "因为对于固定的 σ² 和 ε > 0，当 n → ∞ 时，σ² / (n * ε²) 的极限为 0。因此偏差概率被夹挤为 0，完成了切比雪夫大数定律的完整证明！",
    keyHighlight: "终极结论：样本均值 X̄_n 依概率收敛于理论期望 μ (Weak Law of Large Numbers)。",
    auxLines: [
      { target: "\\lim_{n \\to \\infty}", label: "极限定律: 大样本条件下概率的必然归宿", color: "#1A1A1A" },
      { target: "\\bar{X}_n \\xrightarrow{P} \\mu", label: "依概率收敛: 随机性在宏观演变为确定性", color: "#FF4E00" },
    ]
  }
];

export const ConceptualGuide: React.FC = () => {
  // Chebyshev Interactive Parameter Sandbox
  const [epsilon, setEpsilon] = useState<number>(0.05);
  const [sampleN, setSampleN] = useState<number>(1000);
  const [variance, setVariance] = useState<number>(0.25); // e.g. Bernoulli p=0.5

  const boundValue = Math.min(1.0, variance / (sampleN * epsilon * epsilon));
  const successProbBound = ((1 - boundValue) * 100).toFixed(2);

  // Step-by-Step LaTeX Animation Sandbox State
  const [activeProofStep, setActiveProofStep] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isAutoPlaying) {
      timer = setInterval(() => {
        setActiveProofStep((prev) => {
          if (prev >= PROOF_STEPS.length - 1) {
            setIsAutoPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 3500);
    }
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const currentStepData = PROOF_STEPS[activeProofStep];

  return (
    <div className="space-y-6">
      {/* Hero Banner Slice */}
      <div className="bg-[#FAF9F6] rounded-sm p-6 sm:p-8 border border-[#D1CECA] relative overflow-hidden">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-[#F0EFEA] border border-[#D1CECA] text-[#5E5C58] text-[10px] uppercase font-mono tracking-widest">
            <BookOpen className="w-3 h-3 text-[#1A1A1A]" />
            01. 知识引导 / Conceptual Guide
          </div>
          <h2 className="text-2xl sm:text-3xl font-serif italic font-medium text-[#2D2D2B] tracking-tight">
            大数定律：随机混沌中的秩序与“收敛”直觉
          </h2>
          <p className="text-xs sm:text-sm text-[#5E5C58] leading-relaxed">
            大数定律 (Law of Large Numbers, LLN) 是现代概率论与统计学的基石。它深刻揭示了：<b className="text-[#2D2D2B]">单次随机试验是不可预测的，但无数次独立重复试验的平均结果却具有必然的确定性。</b>
          </p>
        </div>
      </div>

      {/* Step-by-Step Editorial LaTeX Derivation Animation Showcase */}
      <div className="bg-white rounded-sm p-6 border border-[#D1CECA] shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#E5E3E0] pb-4 gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-serif italic text-[#FF4E00] font-semibold mb-1">
              <Sparkles className="w-4 h-4" /> Editorial 渐进推导演播室
            </div>
            <h3 className="text-lg font-serif italic font-medium text-[#2D2D2B]">
              切比雪夫大数定律 · LaTeX 逐步证明与数学意象
            </h3>
          </div>

          {/* Derivation Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className={`px-3 py-1.5 text-xs font-mono font-bold rounded-xs border transition-colors flex items-center gap-1.5 cursor-pointer ${
                isAutoPlaying
                  ? 'bg-[#FF4E00] text-white border-[#FF4E00]'
                  : 'bg-[#FAF9F6] text-[#2D2D2B] border-[#D1CECA] hover:bg-[#F0EFEA]'
              }`}
            >
              {isAutoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-[#059669]" />}
              {isAutoPlaying ? '暂停演示' : '自动推导演播'}
            </button>

            <button
              onClick={() => {
                setIsAutoPlaying(false);
                setActiveProofStep(0);
              }}
              className="p-1.5 text-[#5E5C58] hover:text-[#1A1A1A] bg-[#FAF9F6] hover:bg-[#F0EFEA] border border-[#D1CECA] rounded-xs cursor-pointer transition-colors"
              title="重置推导步骤"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Proof Step Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {PROOF_STEPS.map((step, idx) => (
            <button
              key={step.id}
              onClick={() => {
                setIsAutoPlaying(false);
                setActiveProofStep(idx);
              }}
              className={`p-2.5 rounded-xs border text-left transition-all cursor-pointer ${
                activeProofStep === idx
                  ? 'bg-[#1A1A1A] text-white border-[#1A1A1A] shadow-xs'
                  : 'bg-[#FAF9F6] text-[#5E5C58] border-[#E5E3E0] hover:bg-[#F0EFEA] hover:text-[#1A1A1A]'
              }`}
            >
              <div className="text-[10px] font-mono opacity-70 mb-0.5">STEP 0{step.id}</div>
              <div className="text-xs font-serif italic truncate font-medium">
                {step.id === 1 && '期望与方差'}
                {step.id === 2 && '切比雪夫不等式'}
                {step.id === 3 && '均值代入上界'}
                {step.id === 4 && '极限归零证明'}
              </div>
            </button>
          ))}
        </div>

        {/* Animated Step Display Area */}
        <div className="bg-[#FAF9F6] border border-[#D1CECA] rounded-sm p-5 sm:p-6 space-y-4 relative overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStepData.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[#E5E3E0] pb-2">
                <span className="font-serif italic text-sm font-bold text-[#2D2D2B]">
                  {currentStepData.title}
                </span>
                <span className="text-[10px] font-mono text-[#8C8A84] bg-white px-2 py-0.5 rounded-xs border border-[#E5E3E0]">
                  {currentStepData.subtitle}
                </span>
              </div>

              {/* LaTeX Formula Step Core Display with Fade-in Effect */}
              <div className="bg-white border border-[#D1CECA] rounded-xs p-5 shadow-2xs relative my-2">
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="overflow-x-auto text-center py-2 text-base sm:text-lg"
                >
                  <MathFormula math={currentStepData.latex} block />
                </motion.div>

                {/* Editorial Auxiliary Annotation Overlay Lines & Labels */}
                <div className="mt-4 pt-3 border-t border-dashed border-[#E5E3E0] grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentStepData.auxLines.map((line, lIdx) => (
                    <motion.div
                      key={lIdx}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.25 + lIdx * 0.15 }}
                      className="flex items-center gap-2 text-xs bg-[#FAF9F6] p-2 rounded-xs border border-[#E5E3E0]"
                    >
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: line.color }}
                      />
                      <span className="font-mono text-[11px] font-semibold text-[#2D2D2B]">
                        {line.label}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Step Explanation & Highlight Card */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="sm:col-span-2 text-xs text-[#5E5C58] leading-relaxed bg-white p-3 rounded-xs border border-[#E5E3E0]">
                  {currentStepData.explanation}
                </div>
                <div className="text-xs font-mono font-medium text-[#1A1A1A] bg-[#F0EFEA] p-3 rounded-xs border border-[#D1CECA] flex items-center">
                  💡 {currentStepData.keyHighlight}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Step Progress Line */}
          <div className="w-full bg-[#E5E3E0] h-1 rounded-full overflow-hidden mt-3">
            <motion.div
              className="bg-[#1A1A1A] h-full"
              initial={{ width: `${(activeProofStep / (PROOF_STEPS.length - 1)) * 100}%` }}
              animate={{ width: `${((activeProofStep + 1) / PROOF_STEPS.length) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>

      {/* Sliced Grid: 3 Core Theorems */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Chebyshev */}
        <div className="bg-white rounded-sm p-5 border border-[#D1CECA] flex flex-col justify-between hover:border-[#1A1A1A] transition-all">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-serif italic font-medium px-2 py-0.5 rounded-xs bg-[#F0EFEA] text-[#1A1A1A] border border-[#D1CECA]">
                切比雪夫大数定律
              </span>
              <span className="text-[10px] text-[#8C8A84] font-mono uppercase tracking-wider">Weak LLN</span>
            </div>
            <h3 className="font-serif italic font-medium text-[#2D2D2B] text-lg mb-2">最普遍条件的依概率收敛</h3>
            <p className="text-xs text-[#5E5C58] leading-relaxed mb-3">
              适用于独立随机变量序列，只要方差均有上界 <MathFormula math="\sigma^2 < \infty" />，则样本均值依概率收敛于均值：
            </p>
            <div className="p-3 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs my-2">
              <MathFormula math="\lim_{n \to \infty} P\left(\left|\bar{X}_n - \mu\right| \ge \epsilon\right) = 0" block />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#F0EFEA] text-[11px] text-[#8C8A84] flex items-center justify-between">
            <span>核心前提：方差有限 <MathFormula math="\sigma^2 < \infty" /></span>
            <span className="text-[#1A1A1A] font-semibold text-[10px] uppercase tracking-wider">公式细节 →</span>
          </div>
        </div>

        {/* Card 2: Khinchin */}
        <div className="bg-white rounded-sm p-5 border border-[#D1CECA] flex flex-col justify-between hover:border-[#1A1A1A] transition-all">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-serif italic font-medium px-2 py-0.5 rounded-xs bg-[#F0EFEA] text-[#1A1A1A] border border-[#D1CECA]">
                辛钦大数定律
              </span>
              <span className="text-[10px] text-[#8C8A84] font-mono uppercase tracking-wider">L^1 Convergence</span>
            </div>
            <h3 className="font-serif italic font-medium text-[#2D2D2B] text-lg mb-2">i.i.d. 同分布的收敛经典</h3>
            <p className="text-xs text-[#5E5C58] leading-relaxed mb-3">
              若随机变量 <MathFormula math="X_1, X_2, \dots, X_n" /> 独立同分布 (i.i.d.)，且具有有限的数学期望 <MathFormula math="\mathbb{E}[X_i] = \mu" />，即使方差未知或不明确，仍满足：
            </p>
            <div className="p-3 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs my-2">
              <MathFormula math="\bar{X}_n = \frac{1}{n}\sum_{i=1}^n X_i \xrightarrow{P} \mu" block />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#F0EFEA] text-[11px] text-[#8C8A84] flex items-center justify-between">
            <span>核心前提：i.i.d. + 期望有限</span>
            <span className="text-[#1A1A1A] font-semibold text-[10px] uppercase tracking-wider">应用广泛 →</span>
          </div>
        </div>

        {/* Card 3: Bernoulli */}
        <div className="bg-white rounded-sm p-5 border border-[#D1CECA] flex flex-col justify-between hover:border-[#1A1A1A] transition-all">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-serif italic font-medium px-2 py-0.5 rounded-xs bg-[#F0EFEA] text-[#1A1A1A] border border-[#D1CECA]">
                伯努利大数定律
              </span>
              <span className="text-[10px] text-[#8C8A84] font-mono uppercase tracking-wider">Frequency</span>
            </div>
            <h3 className="font-serif italic font-medium text-[#2D2D2B] text-lg mb-2">频率无限逼近事件概率</h3>
            <p className="text-xs text-[#5E5C58] leading-relaxed mb-3">
              大数定律历史上的第一个形式（1713年）。在 <MathFormula math="n" /> 次伯努利试验中，事件 <MathFormula math="A" /> 发生的频率 <MathFormula math="f_n = \frac{k}{n}" /> 依概率收敛于概率 <MathFormula math="p" />：
            </p>
            <div className="p-3 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs my-2">
              <MathFormula math="\lim_{n \to \infty} P\left(\left|\frac{k}{n} - p\right| < \epsilon\right) = 1" block />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#F0EFEA] text-[11px] text-[#8C8A84] flex items-center justify-between">
            <span>核心应用：抛硬币/蒙特卡洛</span>
            <span className="text-[#1A1A1A] font-semibold text-[10px] uppercase tracking-wider">历史源头 →</span>
          </div>
        </div>
      </div>

      {/* Interactive Chebyshev Inequality Bound Sandbox Slice */}
      <div className="bg-white rounded-sm p-6 border border-[#D1CECA]">
        <div className="flex items-center justify-between mb-4 border-b border-[#F0EFEA] pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#1A1A1A]" />
            <h3 className="text-base font-serif italic font-medium text-[#2D2D2B]">
              切比雪夫不等式交互探秘：概率界限如何随 <MathFormula math="n" /> 衰减？
            </h3>
          </div>
          <span className="text-xs text-[#8C8A84] font-mono">
            <MathFormula math="P(|\bar{X}_n - \mu| \ge \epsilon) \le \frac{\sigma^2}{n\epsilon^2}" />
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Controls column */}
          <div className="space-y-4 bg-[#FAF9F6] p-4 rounded-sm border border-[#E5E3E0]">
            <div>
              <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
                <span>容许偏差 <MathFormula math="\epsilon" /> (Error Threshold)</span>
                <span className="font-mono text-[#1A1A1A] font-bold">{epsilon}</span>
              </div>
              <input
                type="range"
                min="0.005"
                max="0.2"
                step="0.005"
                value={epsilon}
                onChange={(e) => setEpsilon(parseFloat(e.target.value))}
                className="w-full accent-[#1A1A1A]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
                <span>样本量 <MathFormula math="n" /> (Sample Size)</span>
                <span className="font-mono text-[#1A1A1A] font-bold">{sampleN.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min="10"
                max="50000"
                step="50"
                value={sampleN}
                onChange={(e) => setSampleN(parseInt(e.target.value))}
                className="w-full accent-[#1A1A1A]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
                <span>总体方差 <MathFormula math="\sigma^2" /> (Population Variance)</span>
                <span className="font-mono text-[#1A1A1A] font-bold">{variance}</span>
              </div>
              <select
                value={variance}
                onChange={(e) => setVariance(parseFloat(e.target.value))}
                className="w-full bg-white border border-[#D1CECA] rounded-sm px-3 py-1.5 text-xs text-[#2D2D2B]"
              >
                <option value={0.25}>0.25 (抛硬币 Bernoulli p=0.5)</option>
                <option value={2.9167}>2.9167 (骰子 Dice 1-6)</option>
                <option value={1.0}>1.0000 (标准正态 N(0,1))</option>
                <option value={8.3333}>8.3333 (均匀分布 U(0,10))</option>
              </select>
            </div>
          </div>

          {/* Math Output & Progress Visualization */}
          <div className="md:col-span-2 flex flex-col justify-between space-y-4">
            <div className="bg-[#FAF9F6] p-4 rounded-sm border border-[#E5E3E0] space-y-3">
              <div className="text-xs text-[#2D2D2B] font-medium">
                切比雪夫不等式给出偏离理论均值超过 <MathFormula math={`\\epsilon = ${epsilon}`} /> 的<b>概率上界</b>：
              </div>
              <MathFormula
                math={`P\\left(|\\bar{X}_{${sampleN.toLocaleString()}} - \\mu| \\ge ${epsilon}\\right) \\le \\frac{${variance}}{${sampleN.toLocaleString()} \\times (${epsilon})^2} = ${boundValue.toFixed(4)}`}
                block
              />
              <div className="flex items-center justify-between text-xs pt-2">
                <span className="text-[#5E5C58]">
                  至少有 <b className="text-[#1A1A1A]">{successProbBound}%</b> 的把握，样本均值落入区间 <MathFormula math={`[\\mu - ${epsilon}, \\mu + ${epsilon}]`} /> 内！
                </span>
              </div>
            </div>

            {/* Visual Probability Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#5E5C58]">
                <span>偏差上界概率 ( Upper Bound )</span>
                <span className="font-mono font-bold text-[#2D2D2B]">{(boundValue * 100).toFixed(2)}%</span>
              </div>
              <div className="w-full bg-[#E5E3E0] rounded-xs h-3 overflow-hidden flex">
                <div
                  className="bg-[#1A1A1A] h-full transition-all duration-300"
                  style={{ width: `${Math.max(0, 100 - boundValue * 100)}%` }}
                  title="在误差以内的概率保证"
                />
                <div
                  className="bg-[#FF4E00] h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, boundValue * 100)}%` }}
                  title="允许的最大偏差上界"
                />
              </div>
              <div className="flex justify-between text-[11px] text-[#8C8A84]">
                <span className="text-[#1A1A1A] font-semibold">深色：置信收敛安全区</span>
                <span className="text-[#FF4E00] font-semibold">橙色：可能偏差上限界</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sliced Deep Dive: Convergence Modes Comparison */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-sm p-5 border border-[#D1CECA]">
          <h4 className="font-serif italic font-medium text-[#2D2D2B] text-base mb-2 flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#1A1A1A]" />
            依概率收敛 <MathFormula math="\xrightarrow{P}" /> (弱大数定律)
          </h4>
          <p className="text-xs text-[#5E5C58] leading-relaxed">
            对于任意给定的微小正数 <MathFormula math="\epsilon > 0" />，当 <MathFormula math="n" /> 趋于无穷大时，样本均值与理论期望偏差超过 <MathFormula math="\epsilon" /> 的<b>概率趋近于 0</b>。
            这并不意味着永远不会出现偏离，而是偏离事件发生的“概率测度”被压缩至零。
          </p>
        </div>

        <div className="bg-white rounded-sm p-5 border border-[#D1CECA]">
          <h4 className="font-serif italic font-medium text-[#2D2D2B] text-base mb-2 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#059669]" />
            几乎处处收敛 <MathFormula math="\xrightarrow{a.s.}" /> (强大数定律)
          </h4>
          <p className="text-xs text-[#5E5C58] leading-relaxed">
            比弱大数定律更强的收敛概念（Kolmogorov Strong LLN）。它指出<b>几乎所有的具体实验轨迹</b>（除了概率为0的零测集外），其样本均值序列本身作为数列都会最终收敛到 <MathFormula math="\mu" />。
          </p>
        </div>
      </div>
    </div>
  );
};
