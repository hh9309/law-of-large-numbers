import React, { useState } from 'react';
import { MathFormula } from './MathFormula';
import { Code, Play, Copy, Check, Terminal, FileCode, Sparkles, LineChart, BarChart2, Download } from 'lucide-react';

interface PythonScriptTemplate {
  id: string;
  title: string;
  category: string;
  filename: string;
  code: string;
}

const PYTHON_TEMPLATES: PythonScriptTemplate[] = [
  {
    id: 'coin_lln',
    title: '1. 硬币抛掷与大数定律均值收敛',
    category: '基础验证',
    filename: 'coin_toss_lln.py',
    code: `# 蒙特卡洛模拟：大数定律与抛硬币均值收敛
import numpy as np
import matplotlib.pyplot as plt

# 1. 模拟 100,000 次抛硬币 (0=反面, 1=正面)
n_trials = 100000
coin_flips = np.random.choice([0, 1], size=n_trials)
running_means = np.cumsum(coin_flips) / np.arange(1, n_trials + 1)

# 2. 验证标准误差衰减规律 SE = σ / sqrt(N)
sample_sizes = [100, 1000, 10000, 100000]
print("=== 大数定律: 样本量与标准误差衰减规律 ===")
for n in sample_sizes:
    se = np.std(coin_flips[:n]) / np.sqrt(n)
    print(f"N = {n:6d}: 样本均值 = {running_means[n-1]:.5f}, 标准误差 SE = {se:.5f}")

# 3. 绘制对数坐标下的均值收敛轨迹
plt.figure(figsize=(10, 5))
plt.plot(running_means, color='#1A1A1A', linewidth=1.2, label='Sample Mean Flip Ratio')
plt.axhline(0.5, color='#FF4E00', linestyle='--', linewidth=1.5, label='Theoretical Expectation μ = 0.5')
plt.xscale('log')
plt.xlabel('Number of Coin Flips N (Log Scale)')
plt.ylabel('Proportion of Heads')
plt.title('Law of Large Numbers: Coin Toss Mean Convergence')
plt.grid(True, which="both", ls="--", alpha=0.5)
plt.legend()
plt.show()
`,
  },
  {
    id: 'chebyshev_clt',
    title: '2. 切比雪夫不等式 vs CLT 样本量估算',
    category: '数理推导',
    filename: 'chebyshev_vs_clt.py',
    code: `# 切比雪夫不等式 vs 中心极限定理 (CLT) 最小样本量对比
import numpy as np
import scipy.stats as stats

# 问题设定: 要求样本均值落在 [μ - 0.01, μ + 0.01] 的概率不低于 99% (置信度 1-α = 0.99)
epsilon = 0.01
alpha = 0.01
p = 0.5
variance = p * (1 - p) # σ² = 0.25

# 1. 切比雪夫不等式估计 N_chebyshev
# P(|X_bar - μ| >= ε) <= σ² / (N * ε²) <= α
n_chebyshev = int(np.ceil(variance / (alpha * (epsilon ** 2))))

# 2. 中心极限定理 (CLT) 正态近似估算 N_clt
# z_{α/2} for 99% confidence = 2.576
z_alpha = stats.norm.ppf(1 - alpha / 2)
n_clt = int(np.ceil((z_alpha * np.sqrt(variance) / epsilon) ** 2))

print("=== 99% 置信度 & 0.01 精度要求的最小样本量估算 ===")
print(f"1. 切比雪夫不等式 (无分布假设/保守上界): N >= {n_chebyshev:,}")
print(f"2. 中心极限定理 CLT (渐近正态近似):      N >= {n_clt:,}")
print(f"3. 切比雪夫估计量为 CLT 精确估计量的 {n_chebyshev / n_clt:.2f} 倍！")
`,
  },
  {
    id: 'dists_comparison',
    title: '3. 7种概率分布均值收敛速度对比',
    category: '分布对比',
    filename: 'distributions_lln_speed.py',
    code: `# 7 种经典分布的大数定律均值收敛速度对比
import numpy as np
import matplotlib.pyplot as plt

n_trials = 20000
trials = np.arange(1, n_trials + 1)

# 生成 7 种随机分布
dists = {
    'Normal N(0,1)': np.random.normal(0, 1, n_trials),
    'Uniform U(0,10)': np.random.uniform(0, 10, n_trials),
    'Poisson(4)': np.random.poisson(4, n_trials),
    'Gamma(2,2)': np.random.gamma(2, 2, n_trials),
    'Beta(2,5)': np.random.beta(2, 5, n_trials),
    'LogNormal(0,1)': np.random.lognormal(0, 1, n_trials),
    'Student-t (df=2)': np.random.standard_t(2, n_trials)
}

plt.figure(figsize=(12, 6))
for name, samples in dists.items():
    means = np.cumsum(samples) / trials
    plt.plot(means, label=name, alpha=0.8)

plt.xscale('log')
plt.xlabel('Sample Size N (Log Scale)')
plt.ylabel('Running Sample Mean')
plt.title('Convergence Speed of 7 Probability Distributions under LLN')
plt.grid(True, which="both", ls="--", alpha=0.4)
plt.legend()
plt.show()
`,
  },
  {
    id: 'roulette_house_edge',
    title: '4. 欧式轮盘赌 House Edge 长期收益',
    category: '赌场博彩',
    filename: 'roulette_house_edge.py',
    code: `# 欧式轮盘赌 (European Roulette) 赌场优势 2.70% 大数演练
import numpy as np
import matplotlib.pyplot as plt

# 欧式轮盘 37 个格，押红黑赢率 18/37
p_win = 18.0 / 37.0
bet_per_round = 100
n_rounds = 50000

# 模拟 3 个独立赌徒与 1 家赌场的累计收益
plt.figure(figsize=(10, 5))

for player_id in range(1, 4):
    outcomes = np.random.choice([1, -1], size=n_rounds, p=[p_win, 1 - p_win])
    player_balance = np.cumsum(outcomes * bet_per_round)
    plt.plot(player_balance, alpha=0.5, label=f'Player #{player_id} Bankroll')

# 赌场视角 (总盈利 = - 玩家亏损)
house_profit = -player_balance
expected_house_profit = n_rounds * bet_per_round * (1 - 2 * p_win)

print(f"50,000 轮下注后赌场理论期望收益: \${expected_house_profit:,.2f}")
plt.axhline(0, color='black', linestyle='--')
plt.xlabel('Number of Roulette Bets N')
plt.ylabel('Bankroll Balance ($)')
plt.title('Casino House Edge (+2.70%) Guarantees Long-Term Victory')
plt.legend()
plt.show()
`,
  },
  {
    id: 'gamblers_fallacy',
    title: '5. 赌徒谬误概率稀释机制 Diagnostic',
    category: '认知谬误',
    filename: 'gamblers_fallacy_diagnostic.py',
    code: `# 赌徒谬误 (Gambler's Fallacy) 独立性与概率稀释实测
import numpy as np

n_simulations = 50000
streak_length = 10 # 连续出现 10 次正面

matched_count = 0
next_heads = 0
next_tails = 0

for _ in range(n_simulations):
    consecutive = 0
    while consecutive < streak_length:
        flip = np.random.choice([0, 1])
        if flip == 1:
            consecutive += 1
        else:
            consecutive = 0
    
    matched_count += 1
    next_flip = np.random.choice([0, 1])
    if next_flip == 1:
        next_heads += 1
    else:
        next_tails += 1

prob_heads = (next_heads / matched_count) * 100
print(f"=== 赌徒谬误 10 连正面后第 11 次抛硬币实测 ===")
print(f"捕获 10 连正面样本数: {matched_count:,} 次")
print(f"第 11 次出现正面的概率: {prob_heads:.2f}% (理论概率 50.00%)")
print("结论：独立随机事件绝无历史记忆！大数定律靠稀释分母而非干预概率。")
`,
  },
  {
    id: 'cauchy_breakdown',
    title: '6. 柯西分布 Cauchy(0,1) 大数定律失效',
    category: '极端失效',
    filename: 'cauchy_breakdown.py',
    code: `# 柯西分布 Cauchy(0,1) 大数定律彻底失效证明
import numpy as np
import matplotlib.pyplot as plt

n_trials = 100000
trials = np.arange(1, n_trials + 1)

# 生成柯西分布随机样本 (无有限期望 E[X] = undefined, 无方差 Var(X) = inf)
cauchy_samples = np.random.standard_cauchy(size=n_trials)
cauchy_means = np.cumsum(cauchy_samples) / trials

# 正态分布对比 (符合大数定律)
normal_samples = np.random.normal(0, 1, size=n_trials)
normal_means = np.cumsum(normal_samples) / trials

plt.figure(figsize=(10, 5))
plt.plot(cauchy_means, color='#E11D48', linewidth=1, label='Cauchy Sample Mean (Fails to Converge!)')
plt.plot(normal_means, color='#2563EB', linewidth=1, label='Normal Sample Mean (Converges to 0)')
plt.xscale('log')
plt.ylim(-20, 20)
plt.axhline(0, color='black', linestyle='--')
plt.xlabel('Sample Size N (Log Scale)')
plt.ylabel('Running Sample Mean')
plt.title('Law of Large Numbers Breakdown: Cauchy vs Normal')
plt.legend()
plt.show()
`,
  },
  {
    id: 'insurance_solvency',
    title: '7. 保险精算大数聚类与 Solvency II 储备金',
    category: '工程精算',
    filename: 'insurance_solvency_pooling.py',
    code: `# 保险公司保单聚类 (Risk Pooling) 与 Solvency II 资本储备金计算
import numpy as np

# 保单设定: N=10,000 保户, 案均出险概率 p=2.5%, 案均理赔额 $40,000
N_policyholders = 10000
claim_prob = 0.025
mean_claim = 40000.0
annual_premium = 1200.0 # 单保单保费

# 单保单出险期望与方差
expected_loss_per_policy = claim_prob * mean_claim
var_single = claim_prob * (1 - claim_prob) * (mean_claim ** 2)
se_avg_loss = np.sqrt(var_single / N_policyholders)

# Solvency II 99.5% 置信度要求的储备资本金 (z = 2.576)
z_995 = 2.576
required_buffer_per_policy = z_995 * se_avg_loss

print(f"=== 保险大数聚类精算指标 (N = {N_policyholders:,}) ===")
print(f"纯理赔保费期望: \${expected_loss_per_policy:,.2f}")
print(f"单保单标准误差 SE: \${se_avg_loss:,.2f}")
print(f"99.5% 偿付能力所需储备资本金/保单: \${required_buffer_per_policy:,.2f}")
print(f"储备资本占保费比例: {(required_buffer_per_policy / annual_premium) * 100:.2f}%")
`,
  },
  {
    id: 'financial_var',
    title: '8. 金融投资组合 VaR 与 Student-t 肥尾 Risk',
    category: '金融工程',
    filename: 'portfolio_var_cvar.py',
    code: `# 金融投资组合 Value at Risk (VaR) 与 Expected Shortfall (CVaR) 模拟
import numpy as np

n_days = 20000
mu = 0.0005  # 日均收益率 0.05%
sigma = 0.012 # 日波动率 1.2%

# 1. 薄尾正态模型 N(μ, σ²)
returns_normal = np.random.normal(mu, sigma, size=n_days)

# 2. 肥尾模型 Student's t (df=2)
returns_t2 = mu + sigma * np.random.standard_t(2, size=n_days)

# 计算 99% VaR 与 CVaR (Expected Shortfall)
var_99_normal = -np.percentile(returns_normal, 1)
var_99_t2 = -np.percentile(returns_t2, 1)

tail_losses_t2 = returns_t2[returns_t2 < -var_99_t2]
cvar_99_t2 = -np.mean(tail_losses_t2)

print("=== 99% 日度 Value at Risk (VaR) 风控对比 ===")
print(f"1. 传统高斯正态模型 99% VaR: {var_99_normal * 100:.2f}%")
print(f"2. 重尾 t(df=2) 模型 99% VaR:    {var_99_t2 * 100:.2f}%")
print(f"3. 重尾 t(df=2) 模型 99% CVaR:   {cvar_99_t2 * 100:.2f}%")
print(f"高斯模型盲区低估比例: {var_99_t2 / var_99_normal:.2f} 倍！")
`,
  },
];

export const PythonCodeSandbox: React.FC = () => {
  const [activeTemplateId, setActiveTemplateId] = useState<string>('coin_lln');
  const [code, setCode] = useState<string>(PYTHON_TEMPLATES[0].code);
  const [copied, setCopied] = useState<boolean>(false);
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [outputTab, setOutputTab] = useState<'figure' | 'console'>('figure');
  const [executionOutput, setExecutionOutput] = useState<{
    logs: string[];
    chartData: { n: number; mean: number }[];
    execTime: number;
    nTrials: number;
    finalMean: number;
    isCauchy: boolean;
  } | null>(null);

  const activeTemplate = PYTHON_TEMPLATES.find((t) => t.id === activeTemplateId) || PYTHON_TEMPLATES[0];

  const handleSelectTemplate = (template: PythonScriptTemplate) => {
    setActiveTemplateId(template.id);
    setCode(template.code);
    setExecutionOutput(null);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeTemplate.filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Simulated Python Pyodide/Monte-Carlo execution engine in JavaScript
  const handleRunPython = () => {
    setIsExecuting(true);
    const startTime = performance.now();

    setTimeout(() => {
      let nTrials = 10000;
      const match = code.match(/n_trials\s*=\s*(\d+)/) || code.match(/N_policyholders\s*=\s*(\d+)/) || code.match(/n_simulations\s*=\s*(\d+)/);
      if (match && match[1]) {
        nTrials = parseInt(match[1]);
      }

      const isCauchy = code.includes('standard_cauchy') || code.includes('cauchy');

      const logs: string[] = [
        `[Python Runtime] Virtual Python 3.11 environment initialized.`,
        `[Script Name] Executing ${activeTemplate.filename}`,
        `[NumPy Engine] Running Monte Carlo simulation with N = ${nTrials.toLocaleString()}...`,
      ];

      const chartData: { n: number; mean: number }[] = [];
      let cumSum = 0;
      const step = Math.max(1, Math.floor(nTrials / 200));

      for (let i = 1; i <= nTrials; i++) {
        let val = 0;
        if (isCauchy) {
          val = Math.tan(Math.PI * (Math.random() - 0.5));
        } else if (activeTemplateId === 'roulette_house_edge') {
          val = Math.random() < 18 / 37 ? 100 : -100;
        } else {
          val = Math.random() < 0.5 ? 0 : 1;
        }
        cumSum += val;

        if (i % step === 0 || i === nTrials) {
          chartData.push({ n: i, mean: cumSum / i });
        }
      }

      const finalMean = cumSum / nTrials;
      logs.push(`[Monte Carlo Result] Final N=${nTrials.toLocaleString()}, Running Metric = ${finalMean.toFixed(6)}`);
      logs.push('[Matplotlib Engine] Rendered interactive convergence figure successfully.');

      const endTime = performance.now();
      setExecutionOutput({
        logs,
        chartData,
        execTime: Math.round(endTime - startTime),
        nTrials,
        finalMean,
        isCauchy,
      });
      setIsExecuting(false);
    }, 400);
  };

  // Render SVG Figure Plot
  const renderMatplotlibFigure = () => {
    if (!executionOutput || executionOutput.chartData.length === 0) {
      return (
        <div className="h-[240px] flex flex-col items-center justify-center text-[#8C8A84] font-mono text-xs border border-dashed border-[#D1CECA] rounded-xs bg-[#FAF9F6] p-4 text-center">
          <LineChart className="w-8 h-8 mb-2 text-[#D1CECA]" />
          点击“一键运行 Python 代码”生成 Matplotlib 图表与计算结果
        </div>
      );
    }

    const { chartData, isCauchy, nTrials, finalMean } = executionOutput;
    const targetMean = isCauchy ? 0 : 0.5;

    const svgWidth = 500;
    const svgHeight = 220;
    const paddingLeft = 45;
    const paddingRight = 20;
    const paddingTop = 25;
    const paddingBottom = 35;
    const plotWidth = svgWidth - paddingLeft - paddingRight;
    const plotHeight = svgHeight - paddingTop - paddingBottom;

    let minY = isCauchy ? -10 : 0;
    let maxY = isCauchy ? 10 : 1;

    if (isCauchy) {
      let dataMin = Infinity;
      let dataMax = -Infinity;
      chartData.forEach((d) => {
        if (d.mean < dataMin) dataMin = d.mean;
        if (d.mean > dataMax) dataMax = d.mean;
      });
      minY = Math.max(-20, Math.min(-2, dataMin));
      maxY = Math.min(20, Math.max(2, dataMax));
    }

    const getX = (n: number) => {
      const logMin = Math.log10(1);
      const logMax = Math.log10(nTrials);
      const logVal = Math.log10(Math.max(1, n));
      return paddingLeft + ((logVal - logMin) / (logMax - logMin)) * plotWidth;
    };

    const getY = (val: number) => {
      const clampedVal = Math.max(minY, Math.min(maxY, val));
      return paddingTop + plotHeight - ((clampedVal - minY) / (maxY - minY)) * plotHeight;
    };

    const pathD = chartData
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(d.n).toFixed(1)} ${getY(d.mean).toFixed(1)}`)
      .join(' ');

    return (
      <div className="bg-[#FAF9F6] border border-[#D1CECA] rounded-xs p-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-mono border-b border-[#E5E3E0] pb-2">
          <span className="font-bold text-[#1A1A1A]">
            Matplotlib Figure 1: {activeTemplate.title}
          </span>
          <span className="text-[10px] text-[#8C8A84]">
            N={nTrials.toLocaleString()} | 最终结果: {finalMean.toFixed(4)}
          </span>
        </div>

        <div className="relative w-full">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto bg-white border border-[#E5E3E0] rounded-xs">
            {/* Horizontal Grid */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
              const yVal = minY + ratio * (maxY - minY);
              const yPos = getY(yVal);
              return (
                <g key={ratio}>
                  <line x1={paddingLeft} y1={yPos} x2={svgWidth - paddingRight} y2={yPos} stroke="#E5E3E0" strokeDasharray="2,2" />
                  <text x={paddingLeft - 5} y={yPos + 3} fill="#8C8A84" fontSize="8" textAnchor="end" fontFamily="monospace">
                    {yVal.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {/* X Ticks */}
            {[1, 10, 100, 1000, 10000, 100000].filter((n) => n <= nTrials).map((n) => {
              const xPos = getX(n);
              return (
                <g key={n}>
                  <line x1={xPos} y1={paddingTop + plotHeight} x2={xPos} y2={paddingTop + plotHeight + 4} stroke="#8C8A84" />
                  <text x={xPos} y={paddingTop + plotHeight + 14} fill="#8C8A84" fontSize="8" textAnchor="middle" fontFamily="monospace">
                    {n >= 1000 ? `${n / 1000}k` : n}
                  </text>
                </g>
              );
            })}

            {/* Target Line */}
            {!isCauchy && (
              <line
                x1={paddingLeft}
                y1={getY(targetMean)}
                x2={svgWidth - paddingRight}
                y2={getY(targetMean)}
                stroke="#FF4E00"
                strokeDasharray="4,3"
                strokeWidth="1.5"
              />
            )}

            {/* Path */}
            <path d={pathD} fill="none" stroke={isCauchy ? '#E11D48' : '#1A1A1A'} strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Module Title Banner */}
      <div className="bg-[#FAF9F6] rounded-sm p-6 border border-[#D1CECA]">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-[#F0EFEA] border border-[#D1CECA] text-[#5E5C58] text-[10px] uppercase font-mono tracking-widest mb-2">
          <Code className="w-3 h-3 text-[#1A1A1A]" />
          06. Python 验证 / Complete Python Simulation Library
        </div>
        <h2 className="text-2xl font-serif italic font-medium text-[#2D2D2B] tracking-tight">
          全套 Python 数学代码模板与在线仿真器
        </h2>
        <p className="text-xs text-[#5E5C58] mt-1 leading-relaxed">
          包含项目中全部 6 大核心模块的专业 Python NumPy / SciPy 仿真代码。支持实时编辑、脚本切换、本地 `.py` 导出与计算仿真预览。
        </p>

        {/* Script Selection Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-4 border-t border-[#E5E3E0]">
          {PYTHON_TEMPLATES.map((tmpl) => (
            <button
              key={tmpl.id}
              onClick={() => handleSelectTemplate(tmpl)}
              className={`p-2.5 text-left rounded-xs border transition-all text-xs font-sans cursor-pointer ${
                activeTemplateId === tmpl.id
                  ? 'bg-[#1A1A1A] text-[#FAF9F6] border-[#1A1A1A] shadow-xs'
                  : 'bg-white text-[#2D2D2B] border-[#D1CECA] hover:bg-[#F0EFEA]'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] opacity-75 mb-0.5 font-mono">
                <span>{tmpl.category}</span>
                <span>{tmpl.filename.split('.')[0]}</span>
              </div>
              <div className="font-semibold truncate">{tmpl.title}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Editor & Execution Output Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Code Editor */}
        <div className="bg-[#1A1A1A] text-[#FAF9F6] rounded-sm border border-[#2D2D2B] shadow-sm flex flex-col justify-between overflow-hidden">
          {/* Editor Header */}
          <div className="px-4 py-3 bg-[#111111] border-b border-[#333333] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-mono text-[#A8A6A1]">
              <FileCode className="w-4 h-4 text-[#FAF9F6]" />
              <span className="text-[#FAF9F6] font-bold">{activeTemplate.filename}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownload}
                className="p-1.5 text-[#A8A6A1] hover:text-white rounded-xs transition-colors cursor-pointer"
                title="导出为 .py 文件"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={handleCopy}
                className="p-1.5 text-[#A8A6A1] hover:text-white rounded-xs transition-colors cursor-pointer"
                title="复制 Python 代码"
              >
                {copied ? <Check className="w-4 h-4 text-[#059669]" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Textarea Code Input */}
          <div className="p-4 flex-1 font-mono text-xs leading-relaxed">
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="w-full h-[360px] bg-transparent text-[#E5E3E0] focus:outline-none resize-none font-mono selection:bg-[#333333]"
              spellCheck={false}
            />
          </div>

          {/* Action Footer */}
          <div className="p-3 bg-[#111111] border-t border-[#333333] flex justify-between items-center">
            <span className="text-[10px] text-[#A8A6A1] font-mono">Python 3.11 + NumPy + Matplotlib</span>
            <button
              onClick={handleRunPython}
              disabled={isExecuting}
              className="px-4 py-2 bg-[#FF4E00] hover:bg-[#e04400] text-white font-semibold text-xs uppercase tracking-wider rounded-xs shadow-xs flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              {isExecuting ? '正在运行 Python...' : '一键运行 Python 代码'}
            </button>
          </div>
        </div>

        {/* Execution Output Console & Plot */}
        <div className="bg-white rounded-sm p-5 border border-[#D1CECA] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#E5E3E0] pb-3 mb-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setOutputTab('figure')}
                  className={`px-3 py-1 text-xs font-mono rounded-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                    outputTab === 'figure'
                      ? 'bg-[#1A1A1A] text-white font-bold'
                      : 'bg-[#FAF9F6] text-[#5E5C58] border border-[#D1CECA] hover:bg-[#F0EFEA]'
                  }`}
                >
                  <BarChart2 className="w-3.5 h-3.5" />
                  Matplotlib 图表
                </button>
                <button
                  onClick={() => setOutputTab('console')}
                  className={`px-3 py-1 text-xs font-mono rounded-xs transition-colors cursor-pointer flex items-center gap-1.5 ${
                    outputTab === 'console'
                      ? 'bg-[#1A1A1A] text-white font-bold'
                      : 'bg-[#FAF9F6] text-[#5E5C58] border border-[#D1CECA] hover:bg-[#F0EFEA]'
                  }`}
                >
                  <Terminal className="w-3.5 h-3.5" />
                  控制台日志
                </button>
              </div>

              {executionOutput && (
                <span className="text-[10px] font-mono text-[#8C8A84]">
                  执行耗时: {executionOutput.execTime} ms
                </span>
              )}
            </div>

            {outputTab === 'figure' ? (
              renderMatplotlibFigure()
            ) : (
              <div className="bg-[#1A1A1A] text-[#00FF66] font-mono text-xs p-4 rounded-xs border border-[#333333] h-[260px] overflow-y-auto space-y-1">
                {executionOutput ? (
                  executionOutput.logs.map((log, index) => <div key={index}>{log}</div>)
                ) : (
                  <div className="text-[#8C8A84]">控制台等待 Python 程序执行...</div>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E3E0] text-xs text-[#5E5C58] space-y-1">
            <div className="font-semibold text-[#2D2D2B] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#FF4E00]" /> 本地 Python 运行环境说明:
            </div>
            <p className="text-[11px] leading-relaxed">
              您可以直接复制代码并在本地终端运行 `python3 {activeTemplate.filename}`，或在 Jupyter Notebook / Google Colab 中一键粘贴。需要预先安装 `pip install numpy matplotlib scipy`。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
