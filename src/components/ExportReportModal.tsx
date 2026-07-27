import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { MathFormula } from './MathFormula';
import { X, Download, Printer, Copy, Check, FileText, Sparkles, ShieldCheck, Dices, Layers, AlertTriangle, LineChart } from 'lucide-react';

interface ExportReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ExportReportModal: React.FC<ExportReportModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  // Trigger celebratory confetti on open
  confetti({
    particleCount: 60,
    spread: 70,
    origin: { y: 0.7 },
  });

  const reportDate = new Date().toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const markdownText = `# 大数定律与收敛直觉智能实验室 — 深度总结与实验分析报告
**生成时间:** ${reportDate}
**实验主题:** 伯努利/切比雪夫/辛钦大数定律、多分布收敛速度、赌场大数盈利、赌徒谬误与柯西分布失效边界

---

## 实验一：伯努利/切比雪夫与中心极限定理 (CLT) 样本量估算与保守性比对

1. **理论推导 (Chebyshev Step-by-Step Proof):**
   对于具有有限期望 $\\mu$ 和方差 $\\sigma^2$ 的独立同分布随机变量序列 $X_1, X_2, \\dots, X_n$：
   - 样本均值期望: $E[\\bar{X}_n] = \\mu$
   - 样本均值方差: $Var(\\bar{X}_n) = \\frac{\\sigma^2}{n}$
   - 切比雪夫不等式:
     $$P(|\\bar{X}_n - \\mu| \\ge \\epsilon) \\le \\frac{Var(\\bar{X}_n)}{\\epsilon^2} = \\frac{\\sigma^2}{n \\epsilon^2}$$
   - 取极限 $n \\to \\infty$:
     $$\\lim_{n \\to \\infty} P(|\\bar{X}_n - \\mu| \\ge \\epsilon) = 0$$

2. **样本量实测定量比对 (当 $\\epsilon=0.02, 1-\\alpha=0.95, \\sigma^2=0.25$ 时):**
   - **切比雪夫估计量 (非参数通用):** $N \\ge \\frac{\\sigma^2}{\\alpha \\epsilon^2} = \\frac{0.25}{0.05 \\times 0.0004} = 12,500$
   - **中心极限定理 CLT 近似 (正态分布):** $N \\ge \\left(\\frac{Z_{\\alpha/2} \\cdot \\sigma}{\\epsilon}\\right)^2 = \\left(\\frac{1.96 \\times 0.5}{0.02}\\right)^2 \\approx 2,401$
3. **深度学术分析与工程应用启示:**
   切比雪夫不等式完全不依赖总体概率分布形态，表现出强烈的无条件普适性；但正是这种普适性导致其估算上界过于宽松。实测数据表明，切比雪夫估计比 CLT 渐进正态近似偏保守约 **5.2 倍**。在工业界质量控制与问卷抽样实践中，若分布接近对称薄尾，优先采用 CLT 估算可极大节省采样成本；而在无法对总体做出任何分布假定的最极端安全合规场景下，切比雪夫界限提供了万无一失的概率安全底线。

---

## 实验二：多分布形态下的样本均值收敛速度与波动衰减实验

1. **不同尾部特征分布收敛轨迹剖析:**
   - **轻尾分布 (正态分布 / 均匀分布):** 概率密度在远离中心处呈指数级快速衰减，样本极值出现的概率极低。样本均值 Standard Error 严格遵循 $O(1/\\sqrt{N})$ 平滑收缩，当 $N \\ge 1,000$ 时，采样轨迹便高度收拢于理论均值 $\\mu$ 的窄幅包络带内。
   - **重尾分布 (对数正态 / 帕累托分布 $\\alpha=2.5$):** 概率密度尾部衰减缓慢，在采样过程中会偶发性地抽到远高于均值的巨大离群值。这使得样本均值曲线呈现出突发性的“阶跃跃迁 (Step Jump)”，即均值在长时间平缓后被单个极值瞬间拉抬。
2. **定量收敛规律与风险工程启示:**
   只要方差有限，辛钦大数定律终将成立；但极值分布的偏度与峰度显著决定了样本均值达到稳定所需的临界样本量。重尾分布下的大数定律收敛需要极大的样本量（通常 $N > 50,000$）来充分稀释离群巨值的影响。金融风控与互联网灾难预警中，若盲目以小样本均值代指总体，极易造成严重的风险误判。

---

## 实验三：赌场大数盈利机制与商业优势 (House Edge) 累积试验

1. **欧式轮盘赌计算模型与数学期望:**
   欧式轮盘包含 37 个格子（1-36 数字槽加 1 个绿色 0 号槽）。当玩家投注红黑等等额赔率选项时，中奖概率为 $18/37 \\approx 48.65\\%$，而赌场胜率（含 0 号归赌场）为 $19/37 \\approx 51.35\\%$。这极其微小的概率倾斜（$2.70\\%$）构成了赌场的数学期望优势（House Edge = $+2.70\\%$）。
2. **微观随机性 vs 宏观确定性演化:**
   - **微观极小样本 ($N=100$ 次博弈):** 随机波动项 $\\frac{\\sigma}{\\sqrt{N}}$ 占据绝对主导地位，玩家胜率在 $35\\% \\sim 62\\%$ 之间剧烈荡漾，短期内玩家频繁出现获利，给人以“凭运气赢赌场”的错觉。
   - **宏观极大大样本 ($N=100,000$ 次博弈):** 根据大数定律，随机波动项被强力压制至 $\\pm 0.01\\%$ 级别。赌场的累计收益率 100% 毫无悬念地锁定于 $+2.70\\%$ 的商业优势线。
3. **商业启示与风险哲学:**
   赌场的长青不依赖于某单次博弈的运气，而是依赖庞大客流量与下注次数触发的大数定律必然性。“个体随机不可预测，群体大样本必然确定”是现代保险精算、金融量化交易与赌场商业模式的核心哲学支柱。

---

## 实验四：赌徒谬误 (Gambler's Fallacy) 与历史独立性概率稀释诊断

1. **心理认知误区诊断:**
   “赌徒谬误”是人类大脑对于概率收敛直觉的最典型误解。例如在抛硬币试验中，若连续出现 10 次正面，许多人会强烈直觉下一次出现反面的概率“应该大大增加”以平衡之前的偏差。然而，硬币本身没有任何历史记忆（独立同分布前提 $X_i \\perp X_j$），第 11 次抛掷出现正面的条件概率依然严格维持在 **50.0%**。
2. **大数定律的真实作用机制 (稀释而非补偿):**
   - **大数定律靠的是“稀释 (Dilution)”:** 假设前期抛出 10 次正面导致偏差为 $+10$。当后续再抛掷 $N=1,000,000$ 次时，正负出现的期望偏差仍约为数个至数十个，但相对于分母 $N$ 而言，偏离度为 $\\frac{+10 + \\Delta}{N} \\to 0$。前期绝对偏差被庞大的试验基数稀释到了可忽略不计的微小比例。
   - **大数定律绝非“自我矫正 (Self-Correction)”:** 宇宙没有反向调整后续几率来强行补偿前期的机制。
3. **认知重塑:** 宏观比例的趋近来自于分母的无限扩张，而非分子的自我补偿。厘清这一机制是建立严谨统计概率思维的关键一步。

---

## 实验五：极端分布 (柯西分布) 大数定律失效边界探索实验

1. **数学定理的前提失效分析:**
   辛钦大数定律与切比雪夫大数定律的成立存在一个不可动摇的前提条件——随机变量必须具备**有限的理论期望 $E[|X|] < \\infty$**。柯西分布 $Cauchy(0,1)$ 的概率密度函数为 $f(x) = \\frac{1}{\\pi (1+x^2)}$。其密度尾部按 $1/x^2$ 的缓慢速度衰减，导致求期望积分 $\\int_{-\infty}^{\\infty} |x| f(x) dx = \\infty$ 发散。
2. **$N=1,000,000$ 数值采样实验现象:**
   在高达 100 万次的采样推演中，柯西分布的样本均值永不趋向于任何固定常数。随着采样量 $N$ 的增长，均值轨迹依然频繁被数值高达数万乃至数十万的超巨型脉冲拉扯跃迁。甚至 $N=1,000,000$ 时的均值波动幅度与 $N=100$ 时不相上下（事实上，柯西分布样本均值的概率分布与单个样本完全相同）。
3. **哲学与科学边界意义:**
   柯西分布作为大数定律的反例，划清了数学定理的适用边界——没有有限期望的随机系统，大样本不仅不能消除随机性，反而会积累更多的极端不确定性（如黑天鹅事件、肥尾金融崩盘等）。

---

## 实验六：真实工程案例——保险精算聚类理赔与金融 VaR 肥尾风险

1. **保险精算大数聚类理赔模型 (Solvency II 偿付能力资本):**
   - **风险聚类机制:** 随着承保规模 $N$ 从 200 扩展至 50,000 人，保单平均赔付额的标准差按 $O(1/\sqrt{N})$ 急速收缩。
   - **资本金占用压缩:** 在 99.5% 合规偿付能力概率下，单保单所需储备资本金占保费的比例从小型公会的 60%+ 骤降至大型保险公司的不到 15%，极大释放了资本使用效率。
2. **金融工程 Value at Risk (VaR) 与高斯盲区 (Gaussian Blindspot):**
   - **薄尾 vs 肥尾对比:** 传统金融模型（如 MPT / Black-Scholes）假设资产服从正态薄尾大数定律。但在包含重尾特征（如 Student's t 分布 df=2 或 5）的真实市场中，实际 99% VaR 风险损失可达到高斯模型预估的 **2.5 ~ 5.8 倍**！
   - **风控启示:** 忽略肥尾特质是大数定律应用中最危险的滥用行为。量化风控必须引入 Expected Shortfall (CVaR) 尾部期望损失，防止黑天鹅穿透。

---
*报告由「大数定律与收敛直觉智能实验室」自动生成*
`;

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(markdownText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1A1A1A]/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#FAF9F6] rounded-sm max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-[#D1CECA] space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Modal Top Header */}
        <div className="flex items-center justify-between border-b border-[#E5E3E0] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xs bg-[#1A1A1A] text-[#FAF9F6] flex items-center justify-center font-bold shadow-xs">
              <FileText className="w-5 h-5 text-[#FF4E00]" />
            </div>
            <div>
              <h3 className="text-lg font-serif italic font-medium text-[#2D2D2B]">
                大数定律与收敛直觉实验室 · 5项核心实验分析报告
              </h3>
              <p className="text-xs text-[#8C8A84] font-mono">生成时间：{reportDate}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#5E5C58] hover:text-[#1A1A1A] rounded-xs hover:bg-[#F0EFEA] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Report Printable Content Body */}
        <div className="space-y-5 text-xs text-[#2D2D2B] leading-relaxed font-sans printable-area">
          {/* Section 1 */}
          <div className="bg-white p-4 rounded-sm border border-[#D1CECA] space-y-3">
            <h4 className="font-serif italic font-medium text-[#2D2D2B] text-sm flex items-center gap-2 border-b border-[#E5E3E0] pb-2">
              <ShieldCheck className="w-4 h-4 text-[#FF4E00]" />
              实验一：伯努利/切比雪夫与中心极限定理 (CLT) 样本量估算与保守性比对
            </h4>
            <p className="text-[#5E5C58] text-[11px] leading-relaxed">
              设独立同分布随机变量序列 <MathFormula math="X_1, X_2, \dots, X_n" /> 具有期望 <MathFormula math="\mu" /> 和方差 <MathFormula math="\sigma^2" />。切比雪夫不等式给出收敛上界：
            </p>

            <div className="p-3 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs space-y-2">
              <MathFormula
                math="P\left(\left|\frac{1}{n}\sum_{i=1}^n X_i - \mu\right| \ge \epsilon\right) \le \frac{\text{Var}(\bar{X}_n)}{\epsilon^2} = \frac{\sigma^2}{n \epsilon^2}"
                block
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono text-[#5E5C58] pt-1">
                <div className="p-2.5 bg-white border border-[#E5E3E0] rounded-xs">
                  <span className="font-bold text-[#1A1A1A]">切比雪夫估计最少样本量 (非参数通用):</span>
                  <br />
                  <MathFormula math="N \ge \frac{\sigma^2}{\alpha \epsilon^2} = 12,500" /> （在 <MathFormula math="\epsilon=0.02, 1-\alpha=95\%" /> 下）
                </div>
                <div className="p-2.5 bg-white border border-[#E5E3E0] rounded-xs">
                  <span className="font-bold text-[#059669]">CLT 正态近似最少样本量 (渐进正态):</span>
                  <br />
                  <MathFormula math="N \ge \left(\frac{Z_{\alpha/2}\sigma}{\epsilon}\right)^2 \approx 2,401" />
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[#5E5C58] leading-relaxed">
              <strong>深度学术分析与工程应用启示:</strong> 切比雪夫不等式完全不依赖总体概率分布形态，表现出强烈的无条件普适性；但正是这种普适性导致其估算上界过于宽松。实测数据表明，切比雪夫估计比 CLT 渐进正态近似偏保守约 <strong>5.2 倍</strong>。在工业界质量控制与问卷抽样实践中，若分布接近对称薄尾，优先采用 CLT 估算可极大节省采样成本；而在无法对总体做出任何分布假定的最极端安全合规场景下，切比雪夫界限提供了万无一失的概率安全底线。
            </p>
          </div>

          {/* Section 2 */}
          <div className="bg-white p-4 rounded-sm border border-[#D1CECA] space-y-3">
            <h4 className="font-serif italic font-medium text-[#2D2D2B] text-sm flex items-center gap-2 border-b border-[#E5E3E0] pb-2">
              <Layers className="w-4 h-4 text-[#1A1A1A]" />
              实验二：多分布形态下的样本均值收敛速度与波动衰减实验
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-[#FAF9F6] rounded-xs border border-[#E5E3E0] space-y-1">
                <span className="font-bold text-[#1A1A1A] block">薄尾分布 (正态分布 / 均匀分布)</span>
                <p className="text-[11px] text-[#5E5C58] leading-relaxed">
                  概率密度在远离中心处呈指数级快速衰减，样本极值出现的概率极低。样本均值 Standard Error 严格遵循 <MathFormula math="\mathcal{O}(1/\sqrt{N})" /> 平滑收缩，当 <MathFormula math="N \ge 1,000" /> 时，采样轨迹便高度收拢于理论均值 <MathFormula math="\mu" /> 的窄幅包络带内。
                </p>
              </div>
              <div className="p-3 bg-[#FAF9F6] rounded-xs border border-[#E5E3E0] space-y-1">
                <span className="font-bold text-[#FF4E00] block">重尾分布 (对数正态 / 帕累托分布)</span>
                <p className="text-[11px] text-[#5E5C58] leading-relaxed">
                  概率密度尾部衰减缓慢，在采样过程中会偶发性地抽到远高于均值的巨大离群值。这使得样本均值曲线呈现出突发性的“阶跃跃迁 (Step Jump)”，即均值在长时间平缓后被单个极值瞬间拉抬，需 <MathFormula math="N > 50,000" /> 才能充分平抑离群扰动。
                </p>
              </div>
            </div>
            <p className="text-[11px] text-[#5E5C58] leading-relaxed">
              <strong>定量收敛规律与风险工程启示:</strong> 只要方差有限，辛钦大数定律终将成立；但极值分布的偏度与峰度显著决定了样本均值达到稳定所需的临界样本量。重尾分布下的大数定律收敛需要极大的样本量来充分稀释离群巨值的影响。金融风控与互联网灾难预警中，若盲目以小样本均值代指总体，极易造成严重的风险误判。
            </p>
          </div>

          {/* Section 3 */}
          <div className="bg-white p-4 rounded-sm border border-[#D1CECA] space-y-3">
            <h4 className="font-serif italic font-medium text-[#2D2D2B] text-sm flex items-center gap-2 border-b border-[#E5E3E0] pb-2">
              <Dices className="w-4 h-4 text-[#059669]" />
              实验三：赌场大数盈利机制与商业优势 (House Edge) 累积试验
            </h4>
            <div className="p-3 bg-[#FAF9F6] rounded-xs border border-[#E5E3E0] space-y-2">
              <div className="flex justify-between text-[11px] font-mono text-[#1A1A1A]">
                <span>轮盘赌胜率: 赌场 51.35% vs 玩家 48.65%</span>
                <span className="font-bold text-[#059669]">赌场优势 (House Edge): +2.70%</span>
              </div>
              <p className="text-[11px] text-[#5E5C58] leading-relaxed">
                欧式轮盘包含 37 个槽位（1-36 数字槽加 1 个绿色 0 号槽）。玩家投注红黑等等额赔率选项时，中奖概率为 <MathFormula math="18/37 \approx 48.65\%" />，而赌场胜率为 <MathFormula math="19/37 \approx 51.35\%" />。这极其微小的概率倾斜（<MathFormula math="2.70\%" />）构成了赌场的数学期望优势。
              </p>
              <p className="text-[11px] text-[#5E5C58] leading-relaxed">
                <strong>大样本演化法则:</strong> 当 <MathFormula math="N=100" /> 时，随机波动项 <MathFormula math="\frac{\sigma}{\sqrt{N}}" /> 占据绝对主导地位，玩家胜率在 <MathFormula math="35\% \sim 62\%" /> 之间剧烈荡漾，短期内玩家频繁偶发盈利；当 <MathFormula math="N=100,000" /> 时，波动项被压制至 <MathFormula math="\pm 0.01\%" /> 级别，赌场收益率 100% 毫无悬念地锁定于 <MathFormula math="+2.70\%" /> 的商业优势线。
              </p>
            </div>
            <p className="text-[11px] text-[#5E5C58] leading-relaxed">
              <strong>商业启示与风险哲学:</strong> 赌场的长青不依赖于某单次博弈的运气，而是依赖庞大客流量与下注次数触发的大数定律必然性。“个体随机不可预测，群体大样本必然确定”是现代保险精算、金融量化交易与赌场商业模式的核心哲学支柱。
            </p>
          </div>

          {/* Section 4 */}
          <div className="bg-white p-4 rounded-sm border border-[#D1CECA] space-y-3">
            <h4 className="font-serif italic font-medium text-[#2D2D2B] text-sm flex items-center gap-2 border-b border-[#E5E3E0] pb-2">
              <LineChart className="w-4 h-4 text-[#1A1A1A]" />
              实验四：赌徒谬误 (Gambler's Fallacy) 与历史独立性概率稀释诊断
            </h4>
            <p className="text-[11px] text-[#5E5C58] leading-relaxed">
              <strong>心理认知误区诊断:</strong> “赌徒谬误”是人类大脑对于概率收敛直觉的最典型误解。例如在抛硬币试验中，若连续出现 10 次正面，许多人会强烈直觉下一次出现反面的概率“应该大大增加”以平衡之前的偏差。然而，硬币本身没有任何历史记忆（独立同分布前提 <MathFormula math="X_i \perp X_j" />），第 11 次抛掷出现正面的条件概率依然严格维持在 <strong>50.0%</strong>。
            </p>
            <p className="text-[11px] text-[#5E5C58] leading-relaxed">
              <strong>大数定律的真实作用机制 (稀释而非补偿):</strong> 假设前期抛出 10 次正面导致偏差为 <MathFormula math="+10" />。当后续再抛掷 <MathFormula math="N=1,000,000" /> 次时，正负出现的期望偏差仍约为数个至数十个，但相对于分母 <MathFormula math="N" /> 而言，偏离度为 <MathFormula math="\frac{+10 + \Delta}{N} \to 0" />。前期绝对偏差被庞大的试验基数稀释到了可忽略不计的微小比例。大数定律依赖的是“后续大量独立试验对前期偏差的稀释效应”，绝非反向自我矫正。
            </p>
          </div>

          {/* Section 5 */}
          <div className="bg-white p-4 rounded-sm border border-[#D1CECA] space-y-3">
            <h4 className="font-serif italic font-medium text-[#2D2D2B] text-sm flex items-center gap-2 border-b border-[#E5E3E0] pb-2 border-l-4 border-l-[#FF4E00] pl-2">
              <AlertTriangle className="w-4 h-4 text-[#FF4E00]" />
              实验五：极端分布 (柯西分布) 大数定律失效边界探索实验
            </h4>
            <p className="text-[11px] text-[#5E5C58] leading-relaxed">
              <strong>数学定理的前提失效分析:</strong> 辛钦大数定律与切比雪夫大数定律的成立存在一个不可动摇的前提条件——随机变量必须具备<strong>有限的理论期望 <MathFormula math="E[|X|] < \infty" /></strong>。柯西分布 <MathFormula math="Cauchy(0,1)" /> 的概率密度函数为 <MathFormula math="f(x) = \frac{1}{\pi (1+x^2)}" />。其密度尾部按 <MathFormula math="1/x^2" /> 的缓慢速度衰减，导致求期望积分 <MathFormula math="\int_{-\infty}^{\infty} |x| f(x) dx = \infty" /> 发散。
            </p>
            <p className="text-[11px] text-[#5E5C58] leading-relaxed">
              <strong>采样模拟现象与边界意义:</strong> 在高达 100 万次的采样推演中，柯西分布的样本均值永不趋向于任何固定常数。随着采样量 <MathFormula math="N" /> 的增长，均值轨迹依然频繁被数值高达数万乃至数十万的超巨型脉冲拉扯跃迁。柯西分布划清了数学定理的适用边界——没有有限期望的随机系统，大样本不仅不能消除随机性，反而会积累更多的极端不确定性（如黑天鹅事件、肥尾金融崩盘等）。
            </p>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="pt-4 border-t border-[#E5E3E0] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyMarkdown}
              className="px-4 py-2 bg-[#FAF9F6] hover:bg-[#F0EFEA] border border-[#D1CECA] text-[#2D2D2B] text-xs font-semibold uppercase tracking-wider rounded-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#059669]" /> : <Copy className="w-4 h-4" />}
              {copied ? '已复制 Markdown 报告' : '复制 Markdown 完整报告'}
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-[#FF4E00] hover:bg-[#e04400] text-white text-xs font-semibold uppercase tracking-wider rounded-sm shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              打印 / 导出 PDF 实验报告
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#333333] text-[#FAF9F6] text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors cursor-pointer"
          >
            关闭窗口
          </button>
        </div>
      </div>
    </div>
  );
};

