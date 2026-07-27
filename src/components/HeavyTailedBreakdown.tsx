import React, { useState, useEffect, useRef } from 'react';
import { sampleValue } from '../utils/distributions';
import { MathFormula } from './MathFormula';
import { AlertOctagon, Flame, Zap, RefreshCw, BarChart2, CheckCircle, XCircle } from 'lucide-react';

export const HeavyTailedBreakdown: React.FC = () => {
  const [sampleN, setSampleN] = useState<number>(50000);
  const [pulseThreshold, setPulseThreshold] = useState<number>(50); // outlier spike threshold

  // Simulation Data
  const [data, setData] = useState<{
    normalMeans: number[];
    cauchyMeans: number[];
    cauchySpikesCount: number;
    normalFinalMean: number;
    cauchyFinalMean: number;
    checkpoints: number[];
  }>({
    normalMeans: [],
    cauchyMeans: [],
    cauchySpikesCount: 0,
    normalFinalMean: 0,
    cauchyFinalMean: 0,
    checkpoints: [],
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const runSimulation = () => {
    // Generate checkpoints up to sampleN
    const checkPts: number[] = [];
    const step = Math.max(1, Math.floor(sampleN / 500));
    for (let i = 1; i <= sampleN; i += step) {
      checkPts.push(i);
    }
    if (checkPts[checkPts.length - 1] !== sampleN) checkPts.push(sampleN);

    let normalSum = 0;
    let cauchySum = 0;

    const normalMeans: number[] = [];
    const cauchyMeans: number[] = [];
    let spikesCount = 0;
    let nextCheckPtIdx = 0;

    for (let i = 1; i <= sampleN; i++) {
      const normVal = sampleValue('normal');
      const cauchyVal = sampleValue('cauchy');

      normalSum += normVal;
      cauchySum += cauchyVal;

      if (Math.abs(cauchyVal) > pulseThreshold) {
        spikesCount++;
      }

      if (i === checkPts[nextCheckPtIdx]) {
        normalMeans.push(normalSum / i);
        cauchyMeans.push(cauchySum / i);
        nextCheckPtIdx++;
      }
    }

    setData({
      normalMeans,
      cauchyMeans,
      cauchySpikesCount: spikesCount,
      normalFinalMean: normalMeans[normalMeans.length - 1] || 0,
      cauchyFinalMean: cauchyMeans[cauchyMeans.length - 1] || 0,
      checkpoints: checkPts,
    });
  };

  useEffect(() => {
    runSimulation();
  }, [sampleN, pulseThreshold]);

  // Render Canvas Comparison Chart
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || data.checkpoints.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 30, right: 30, bottom: 40, left: 60 };

    ctx.clearRect(0, 0, width, height);

    const checkPts = data.checkpoints;
    const maxN = checkPts[checkPts.length - 1];

    // Compute Y domain (Cauchy can vary widely)
    const allCauchy = data.cauchyMeans;
    const minYVal = Math.min(-10, ...allCauchy);
    const maxYVal = Math.max(10, ...allCauchy);

    const getX = (nVal: number) => padding.left + (Math.log10(nVal) / Math.log10(maxN)) * (width - padding.left - padding.right);
    const getY = (val: number) => height - padding.bottom - ((val - minYVal) / (maxYVal - minYVal)) * (height - padding.top - padding.bottom);

    // Draw Grid
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;

    // Zero Baseline Line
    const zeroY = getY(0);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padding.left, zeroY);
    ctx.lineTo(width - padding.right, zeroY);
    ctx.stroke();

    // Normal Distribution Path (Blue smooth)
    ctx.strokeStyle = '#2563eb';
    ctx.lineWidth = 2;
    ctx.beginPath();
    checkPts.forEach((nVal, i) => {
      const x = getX(nVal);
      const y = getY(data.normalMeans[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Cauchy Distribution Path (Rose Spiky)
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 2;
    ctx.beginPath();
    checkPts.forEach((nVal, i) => {
      const x = getX(nVal);
      const y = getY(data.cauchyMeans[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Axes Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(maxYVal.toFixed(1), padding.left - 8, padding.top + 10);
    ctx.fillText('0.0', padding.left - 8, zeroY + 4);
    ctx.fillText(minYVal.toFixed(1), padding.left - 8, height - padding.bottom - 10);

    ctx.textAlign = 'center';
    ctx.fillText('1', getX(1), height - padding.bottom + 18);
    ctx.fillText(`${(maxN / 10000).toFixed(0)}万`, getX(maxN), height - padding.bottom + 18);
  }, [data]);

  return (
    <div className="space-y-6">
      {/* Title Banner Slice */}
      <div className="bg-[#FAF9F6] rounded-sm p-6 border border-[#D1CECA]">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-[#F0EFEA] border border-[#D1CECA] text-[#5E5C58] text-[10px] uppercase font-mono tracking-widest mb-2">
          <AlertOctagon className="w-3 h-3 text-[#FF4E00]" />
          04. 边界探索 / Heavy-Tailed Breakdown
        </div>
        <h2 className="text-2xl font-serif italic font-medium text-[#2D2D2B] tracking-tight">
          极端分布与大数定律失效边界实验室
        </h2>
        <p className="text-xs text-[#5E5C58] mt-1">
          大数定律的成立依赖于<b>有限期望与有限方差</b>前提。对于<b>柯西分布 (Cauchy Distribution)</b>，由于其概率密度函数尾部极厚，极端脉冲值频发，导致样本均值哪怕在 <MathFormula math="N \to \infty" /> 时也<b>永不收敛</b>！
        </p>
      </div>

      {/* Main Breakdown Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Controls Slice */}
        <div className="bg-white rounded-sm p-5 border border-[#D1CECA] space-y-5">
          <h3 className="font-serif italic font-medium text-[#2D2D2B] text-base flex items-center gap-2 border-b border-[#E5E3E0] pb-3">
            <Flame className="w-4 h-4 text-[#FF4E00]" />
            失效实验参数
          </h3>

          <div>
            <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
              <span>最大采样点 <MathFormula math="N" /></span>
              <span className="font-mono text-[#1A1A1A] font-bold">{sampleN.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="200000"
              step="5000"
              value={sampleN}
              onChange={(e) => setSampleN(parseInt(e.target.value))}
              className="w-full accent-[#1A1A1A]"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
              <span>极值脉冲门槛</span>
              <span className="font-mono text-[#FF4E00] font-bold">|X| &gt; {pulseThreshold}</span>
            </div>
            <input
              type="range"
              min="10"
              max="200"
              step="10"
              value={pulseThreshold}
              onChange={(e) => setPulseThreshold(parseInt(e.target.value))}
              className="w-full accent-[#1A1A1A]"
            />
          </div>

          <div className="pt-3 border-t border-[#E5E3E0] space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#5E5C58]">正态分布最终均值:</span>
              <span className="font-mono font-bold text-[#059669]">{data.normalFinalMean.toFixed(4)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5E5C58]">柯西分布最终均值:</span>
              <span className="font-mono font-bold text-[#FF4E00]">{data.cauchyFinalMean.toFixed(4)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5E5C58]">捕获极值脉冲次数:</span>
              <span className="font-mono font-bold text-[#1A1A1A]">{data.cauchySpikesCount} 次</span>
            </div>
          </div>

          <button
            onClick={runSimulation}
            className="w-full py-2.5 px-4 bg-[#1A1A1A] hover:bg-[#333333] text-[#FAF9F6] rounded-sm text-xs font-semibold uppercase tracking-wider shadow-xs flex items-center justify-center gap-2 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            重新触发柯西采样
          </button>
        </div>

        {/* Right Canvas Comparison Chart Slice */}
        <div className="lg:col-span-3 bg-white rounded-sm p-5 border border-[#D1CECA] flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
            <div className="flex items-center gap-4 text-xs font-bold font-mono">
              <span className="text-[#059669] flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#059669] inline-block" />
                正态分布 <MathFormula math="\mathcal{N}(0, 1)" /> (收敛至 0)
              </span>
              <span className="text-[#FF4E00] flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#FF4E00] inline-block" />
                柯西分布 <MathFormula math="\text{Cauchy}(0, 1)" /> (极值脉冲不收敛)
              </span>
            </div>
            <span className="text-[10px] text-[#8C8A84] font-mono">Log Scale 对数坐标</span>
          </div>

          <div className="relative w-full h-[320px] bg-[#FAF9F6] rounded-sm border border-[#E5E3E0] overflow-hidden">
            <canvas ref={canvasRef} className="w-full h-full block" />
          </div>

          {/* Mathematical Explanation Slice */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E3E0] flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-[#059669] mt-0.5 shrink-0" />
              <div>
                <span className="font-serif italic font-medium text-[#2D2D2B] text-sm block">正态分布：满足大数定律</span>
                <p className="text-[#5E5C58] text-[11px] mt-0.5 leading-relaxed">
                  期望 <MathFormula math="\mathbb{E}[X]=0" />，方差 <MathFormula math="\text{Var}(X)=1" />。极端值出现的概率按 <MathFormula math="\exp(-x^2)" /> 指数级快速衰减，样本均值平滑锁定于 0。
                </p>
              </div>
            </div>

            <div className="p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E3E0] flex items-start gap-2">
              <XCircle className="w-4 h-4 text-[#FF4E00] mt-0.5 shrink-0" />
              <div>
                <span className="font-serif italic font-medium text-[#2D2D2B] text-sm block">柯西分布：大数定律在此崩溃！</span>
                <p className="text-[#5E5C58] text-[11px] mt-0.5 leading-relaxed">
                  密度函数尾部形如 <MathFormula math="\frac{1}{x^2}" /> 过于缓慢，积分发散（期望不存在）。哪怕已有 10 万个累加点，单个巨型极端脉冲值就能瞬间将均值拉飞！
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
