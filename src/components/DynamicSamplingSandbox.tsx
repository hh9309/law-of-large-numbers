import React, { useState, useEffect, useRef, useCallback } from 'react';
import { DISTRIBUTIONS, generateCheckpoints, sampleValue } from '../utils/distributions';
import { DistributionType, PathData } from '../types';
import { Play, Pause, RotateCcw, FastForward, Sliders, Zap, Eye, CheckCircle2 } from 'lucide-react';
import { MathFormula } from './MathFormula';

const PATH_COLORS = [
  '#4f46e5', // Indigo
  '#0284c7', // Sky
  '#059669', // Emerald
  '#d97706', // Amber
  '#dc2626', // Red
  '#9333ea', // Purple
  '#e11d48', // Rose
  '#0d9488', // Teal
  '#475569', // Slate
  '#2563eb', // Blue
];

export const DynamicSamplingSandbox: React.FC = () => {
  // Config state
  const [distribution, setDistribution] = useState<DistributionType>('bernoulli');
  const [maxN, setMaxN] = useState<number>(10000);
  const [pathsCount, setPathsCount] = useState<number>(3);
  const [isLogScale, setIsLogScale] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(120); // default speed slowed down for clear convergence trajectory
  const [showErrorBand, setShowErrorBand] = useState<boolean>(true);
  const [epsilonBand, setEpsilonBand] = useState<number>(0.05);

  // Simulation execution state
  const [paths, setPaths] = useState<PathData[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0); // index in checkpoints
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const checkpointsRef = useRef<number[]>([]);

  // Canvas ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const info = DISTRIBUTIONS[distribution];
  const theoreticalMean = info.theoreticalMean ?? 0.5;

  // Initialize or generate paths
  const initSimulation = useCallback(() => {
    setIsPlaying(false);
    const checkPts = generateCheckpoints(maxN);
    checkpointsRef.current = checkPts;

    const newPaths: PathData[] = [];
    for (let p = 0; p < pathsCount; p++) {
      let cumulativeSum = 0;
      const runningMeans: number[] = [];
      let currentCheckPtIdx = 0;

      for (let i = 1; i <= maxN; i++) {
        const val = sampleValue(distribution);
        cumulativeSum += val;

        if (i === checkPts[currentCheckPtIdx]) {
          runningMeans.push(cumulativeSum / i);
          currentCheckPtIdx++;
        }
      }

      newPaths.push({
        id: p + 1,
        color: PATH_COLORS[p % PATH_COLORS.length],
        label: `轨迹 #${p + 1}`,
        checkpoints: checkPts,
        runningMeans,
        finalMean: runningMeans[runningMeans.length - 1] || 0,
      });
    }

    setPaths(newPaths);
    setCurrentIndex(checkPts.length); // Start with full path shown or reset to 1
  }, [distribution, maxN, pathsCount]);

  // Run initial simulation on mount or config change
  useEffect(() => {
    initSimulation();
  }, [initSimulation]);

  // Handle Play/Pause Animation Loop
  useEffect(() => {
    if (!isPlaying) return;

    const totalPoints = checkpointsRef.current.length;
    let lastTime = performance.now();

    const renderLoop = (time: number) => {
      const delta = time - lastTime;
      if (delta > 35) {
        // Step forward by speed (slowed down so user can perceive convergence)
        const stepInc = Math.max(1, Math.floor(speed / 60));
        setCurrentIndex((prev) => {
          if (prev >= totalPoints) {
            setIsPlaying(false);
            return totalPoints;
          }
          return Math.min(totalPoints, prev + stepInc);
        });
        lastTime = time;
      }
      animationFrameRef.current = requestAnimationFrame(renderLoop);
    };

    animationFrameRef.current = requestAnimationFrame(renderLoop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, speed]);

  // Draw Canvas Chart
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || paths.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 30, right: 40, bottom: 40, left: 55 };

    ctx.clearRect(0, 0, width, height);

    // Compute Y-Axis domain
    let yMin = theoreticalMean - 1.5;
    let yMax = theoreticalMean + 1.5;

    if (distribution === 'bernoulli') {
      yMin = -0.05;
      yMax = 1.05;
    } else if (distribution === 'dice') {
      yMin = 0.5;
      yMax = 6.5;
    } else if (distribution === 'uniform') {
      yMin = -0.5;
      yMax = 10.5;
    }

    const checkPts = checkpointsRef.current;
    const sliceEnd = Math.min(currentIndex, checkPts.length);
    const visibleCheckpts = checkPts.slice(0, sliceEnd);

    if (visibleCheckpts.length === 0) return;

    // Mapping Functions
    const getX = (nVal: number) => {
      const minX = checkPts[0] || 1;
      const maxX = checkPts[checkPts.length - 1] || maxN;
      let ratio = 0;
      if (isLogScale) {
        ratio = (Math.log10(nVal) - Math.log10(minX)) / (Math.log10(maxX) - Math.log10(minX));
      } else {
        ratio = (nVal - minX) / (maxX - minX);
      }
      return padding.left + ratio * (width - padding.left - padding.right);
    };

    const getY = (yVal: number) => {
      const ratio = (yVal - yMin) / (yMax - yMin);
      return height - padding.bottom - ratio * (height - padding.top - padding.bottom);
    };

    // 1. Draw Grid Lines & Axes
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;

    // 1. Grid lines and labels
    ctx.strokeStyle = '#E5E3E0';
    ctx.lineWidth = 1;

    // Y Grid
    const ySteps = 6;
    for (let i = 0; i <= ySteps; i++) {
      const yVal = yMin + (i * (yMax - yMin)) / ySteps;
      const yPos = getY(yVal);

      ctx.beginPath();
      ctx.moveTo(padding.left, yPos);
      ctx.lineTo(width - padding.right, yPos);
      ctx.stroke();

      ctx.fillStyle = '#8C8A84';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(yVal.toFixed(2), padding.left - 8, yPos + 4);
    }

    // X Grid
    const xTicks = isLogScale ? [1, 10, 100, 1000, 10000, 100000].filter((x) => x <= maxN) : [1, maxN * 0.25, maxN * 0.5, maxN * 0.75, maxN];
    xTicks.forEach((xVal) => {
      const xPos = getX(xVal);
      ctx.beginPath();
      ctx.moveTo(xPos, padding.top);
      ctx.lineTo(xPos, height - padding.bottom);
      ctx.stroke();

      ctx.fillStyle = '#8C8A84';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(xVal >= 10000 ? `${xVal / 10000}万` : xVal.toString(), xPos, height - padding.bottom + 18);
    });

    // X axis label
    ctx.fillStyle = '#5E5C58';
    ctx.font = 'bold 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`试验次数 N (${isLogScale ? '对数坐标 Log Scale' : '线性坐标 Linear'})`, width - padding.right, height - 10);

    // 2. Draw Error Tolerance Band if enabled
    if (showErrorBand) {
      const upperY = getY(theoreticalMean + epsilonBand);
      const lowerY = getY(theoreticalMean - epsilonBand);

      ctx.fillStyle = 'rgba(26, 26, 26, 0.04)'; // Subtle dark tint
      ctx.fillRect(padding.left, upperY, width - padding.left - padding.right, Math.abs(lowerY - upperY));

      ctx.strokeStyle = 'rgba(26, 26, 26, 0.2)';
      ctx.setLineDash([4, 4]);
      
      // Upper line
      ctx.beginPath();
      ctx.moveTo(padding.left, upperY);
      ctx.lineTo(width - padding.right, upperY);
      ctx.stroke();

      // Lower line
      ctx.beginPath();
      ctx.moveTo(padding.left, lowerY);
      ctx.lineTo(width - padding.right, lowerY);
      ctx.stroke();

      ctx.setLineDash([]);
    }

    // 3. Draw Theoretical Target Baseline (Terracotta line)
    const targetY = getY(theoreticalMean);
    ctx.strokeStyle = '#FF4E00';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(padding.left, targetY);
    ctx.lineTo(width - padding.right, targetY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Baseline Tag
    ctx.fillStyle = '#FF4E00';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`理论均值 μ = ${theoreticalMean.toFixed(2)}`, width - padding.right + 4, targetY + 4);

    // 4. Draw Trajectory Paths
    paths.forEach((path) => {
      const means = path.runningMeans.slice(0, sliceEnd);
      if (means.length === 0) return;

      ctx.strokeStyle = path.color;
      ctx.lineWidth = 2;
      ctx.beginPath();

      means.forEach((mean, i) => {
        const nVal = visibleCheckpts[i];
        const xPos = getX(nVal);
        const yPos = getY(mean);

        if (i === 0) {
          ctx.moveTo(xPos, yPos);
        } else {
          ctx.lineTo(xPos, yPos);
        }
      });

      ctx.stroke();

      // Draw current tip glowing dot
      const lastIdx = means.length - 1;
      const lastX = getX(visibleCheckpts[lastIdx]);
      const lastY = getY(means[lastIdx]);

      ctx.fillStyle = path.color;
      ctx.beginPath();
      ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  }, [paths, currentIndex, isLogScale, showErrorBand, epsilonBand, theoreticalMean, distribution, maxN]);

  const currentN = checkpointsRef.current[currentIndex - 1] || 1;

  return (
    <div className="space-y-6">
      {/* Top Banner Slice */}
      <div className="bg-[#FAF9F6] rounded-sm p-6 border border-[#D1CECA] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-[#F0EFEA] border border-[#D1CECA] text-[#5E5C58] text-[10px] uppercase font-mono tracking-widest mb-2">
            <Zap className="w-3 h-3 text-[#1A1A1A]" />
            02. 核心动效 / Dynamic Sampling Sandbox
          </div>
          <h2 className="text-2xl font-serif italic font-medium text-[#2D2D2B] tracking-tight">
            样本均值收敛震荡轨迹实验室
          </h2>
          <p className="text-xs text-[#5E5C58] mt-1">
            动态绘制样本量 <MathFormula math="n \in [1, 100000]" /> 过程中样本均值 <MathFormula math="\bar{X}_n" /> 的收敛轨迹，直观展示震荡由剧烈衰减收敛于理论期望 <MathFormula math="\mu" /> 的全过程。
          </p>
        </div>

        {/* Live Stat Badges */}
        <div className="flex items-center gap-3 bg-white p-3 rounded-sm border border-[#D1CECA]">
          <div className="text-center px-3 border-r border-[#E5E3E0]">
            <div className="text-[10px] text-[#8C8A84] font-mono uppercase tracking-wider">当前样本量 N</div>
            <div className="text-base font-bold font-mono text-[#1A1A1A]">{currentN.toLocaleString()}</div>
          </div>
          <div className="text-center px-3 border-r border-[#E5E3E0]">
            <div className="text-[10px] text-[#8C8A84] font-mono uppercase tracking-wider">理论期望 μ</div>
            <div className="text-base font-bold font-mono text-[#FF4E00]">{theoreticalMean.toFixed(2)}</div>
          </div>
          <div className="text-center px-3">
            <div className="text-[10px] text-[#8C8A84] font-mono uppercase tracking-wider">并行轨迹数</div>
            <div className="text-base font-bold font-mono text-[#2D2D2B]">{pathsCount} 条</div>
          </div>
        </div>
      </div>

      {/* Main Sliced Layout: Controls + Canvas Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Control Panel Slice */}
        <div className="bg-white rounded-sm p-5 border border-[#D1CECA] space-y-5">
          <h3 className="font-serif italic font-medium text-[#2D2D2B] text-base flex items-center gap-2 border-b border-[#E5E3E0] pb-3">
            <Sliders className="w-4 h-4 text-[#1A1A1A]" />
            实验参数配置
          </h3>

          {/* Distribution Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#2D2D2B] mb-1.5">
              概率分布类型 (Distribution)
            </label>
            <select
              value={distribution}
              onChange={(e) => setDistribution(e.target.value as DistributionType)}
              className="w-full bg-[#FAF9F6] border border-[#D1CECA] rounded-sm px-3 py-2 text-xs font-medium text-[#2D2D2B] focus:ring-1 focus:ring-[#1A1A1A]"
            >
              <option value="bernoulli">伯努利抛硬币 (0/1, μ = 0.5)</option>
              <option value="dice">公平骰子 (1-6点, μ = 3.5)</option>
              <option value="normal">标准正态分布 N(0, 1) (μ = 0)</option>
              <option value="uniform">连续均匀分布 U(0, 10) (μ = 5)</option>
              <option value="poisson">泊松分布 Poisson(λ=4) (μ = 4)</option>
              <option value="student_t">Student's t 分布 (df=2, μ = 0, σ²=∞)</option>
              <option value="gamma">Gamma 分布 (k=2, θ=2, μ = 4)</option>
              <option value="beta">Beta 分布 (α=2, β=5, μ ≈ 0.286)</option>
              <option value="cauchy">柯西分布 Cauchy(0, 1) [重尾/无期望失效]</option>
            </select>
            <p className="text-[11px] text-[#8C8A84] mt-1.5 leading-snug">{info.description}</p>
          </div>

          {/* Max N Slider */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
              <span>最大样本量 <MathFormula math="N" /></span>
              <span className="font-mono text-[#1A1A1A] font-bold">{maxN.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="100"
              max="100000"
              step="500"
              value={maxN}
              onChange={(e) => setMaxN(parseInt(e.target.value))}
              className="w-full accent-[#1A1A1A]"
            />
            <div className="flex justify-between text-[10px] text-[#8C8A84] font-mono mt-1">
              <span>100</span>
              <span>10,000</span>
              <span>100,000</span>
            </div>
          </div>

          {/* Parallel Paths Count */}
          <div>
            <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
              <span>并行模拟轨迹条数</span>
              <span className="font-mono text-[#1A1A1A] font-bold">{pathsCount} 条</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={pathsCount}
              onChange={(e) => setPathsCount(parseInt(e.target.value))}
              className="w-full accent-[#1A1A1A]"
            />
            <p className="text-[10px] text-[#8C8A84] mt-1">
              多条独立轨迹同时呈现，证明任何单次路径都必然收敛至 <MathFormula math="\mu" />！
            </p>
          </div>

          {/* Error Band Tolerance */}
          <div className="space-y-2 pt-2 border-t border-[#E5E3E0]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#2D2D2B] flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={showErrorBand}
                  onChange={(e) => setShowErrorBand(e.target.checked)}
                  className="rounded-xs text-[#1A1A1A] focus:ring-[#1A1A1A]"
                />
                显示偏差带 <MathFormula math="\pm \epsilon" />
              </label>
              <span className="text-xs font-mono text-[#1A1A1A] font-bold">{epsilonBand}</span>
            </div>

            {showErrorBand && (
              <input
                type="range"
                min="0.01"
                max="0.5"
                step="0.01"
                value={epsilonBand}
                onChange={(e) => setEpsilonBand(parseFloat(e.target.value))}
                className="w-full accent-[#1A1A1A]"
              />
            )}
          </div>

          {/* Scale Switch */}
          <div className="flex items-center justify-between pt-2 border-t border-[#E5E3E0]">
            <span className="text-xs font-semibold text-[#2D2D2B]">X轴对数坐标</span>
            <button
              onClick={() => setIsLogScale(!isLogScale)}
              className={`px-3 py-1 rounded-xs text-[10px] uppercase font-mono font-bold transition-colors border ${
                isLogScale ? 'bg-[#1A1A1A] text-[#FAF9F6] border-[#1A1A1A]' : 'bg-[#FAF9F6] text-[#5E5C58] border-[#D1CECA]'
              }`}
            >
              {isLogScale ? 'Log10 对数' : 'Linear 线性'}
            </button>
          </div>

          {/* Re-simulate Button */}
          <button
            onClick={initSimulation}
            className="w-full py-2.5 px-4 bg-[#1A1A1A] hover:bg-[#333333] text-[#FAF9F6] rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            重新生成随机采样
          </button>
        </div>

        {/* Right Canvas Display Slice */}
        <div className="lg:col-span-3 bg-white rounded-sm p-5 border border-[#D1CECA] flex flex-col justify-between">
          {/* Top Control Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 pb-3 border-b border-[#E5E3E0]">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors ${
                  isPlaying
                    ? 'bg-[#FF4E00] text-white hover:bg-[#e04400]'
                    : 'bg-[#1A1A1A] text-white hover:bg-[#333333]'
                }`}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPlaying ? '暂停演进' : '播放演进动效'}
              </button>

              <button
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentIndex(1);
                }}
                className="px-3 py-1.5 bg-[#FAF9F6] hover:bg-[#F0EFEA] border border-[#D1CECA] text-[#5E5C58] rounded-sm text-xs font-medium"
              >
                重置起始
              </button>

              <button
                onClick={() => {
                  setIsPlaying(false);
                  setCurrentIndex(checkpointsRef.current.length);
                }}
                className="px-3 py-1.5 bg-[#FAF9F6] hover:bg-[#F0EFEA] border border-[#D1CECA] text-[#5E5C58] rounded-sm text-xs font-medium flex items-center gap-1"
              >
                <FastForward className="w-3.5 h-3.5" />
                跳至终点
              </button>
            </div>

            {/* Speed controller */}
            <div className="flex items-center gap-2 text-xs text-[#5E5C58]">
              <span>演进速度 (平滑趋近):</span>
              <input
                type="range"
                min="10"
                max="600"
                step="10"
                value={speed}
                onChange={(e) => setSpeed(parseInt(e.target.value))}
                className="w-24 accent-[#1A1A1A] cursor-pointer"
              />
              <span className="font-mono text-[#1A1A1A] font-bold">{speed}点/秒</span>
            </div>
          </div>

          {/* Interactive Canvas */}
          <div className="relative w-full h-[400px] bg-[#FAF9F6] rounded-sm border border-[#E5E3E0] overflow-hidden">
            <canvas ref={canvasRef} className="w-full h-full block" />
          </div>

          {/* Paths Final Status Cards */}
          <div className="mt-4 pt-3 border-t border-[#E5E3E0]">
            <div className="text-xs font-serif italic font-medium text-[#2D2D2B] mb-2">当前轨迹收敛状态对比：</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
              {paths.map((p) => {
                const dev = Math.abs(p.finalMean - theoreticalMean);
                const isVeryClose = dev <= epsilonBand;
                return (
                  <div
                    key={p.id}
                    className="bg-[#FAF9F6] p-2 rounded-sm border border-[#E5E3E0] flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold font-mono" style={{ color: p.color }}>
                        {p.label}
                      </span>
                      {isVeryClose ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#059669]" />
                      ) : (
                        <span className="text-[10px] text-[#FF4E00] font-medium font-mono">微偏</span>
                      )}
                    </div>
                    <div className="text-xs font-mono font-bold text-[#2D2D2B] mt-1">
                      {p.finalMean.toFixed(4)}
                    </div>
                    <div className="text-[10px] text-[#8C8A84] font-mono">
                      偏差: {dev.toFixed(4)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
