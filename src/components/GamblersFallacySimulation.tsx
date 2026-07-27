import React, { useState, useEffect, useRef } from 'react';
import { MathFormula } from './MathFormula';
import { Dices, TrendingUp, AlertTriangle, ShieldAlert, Sparkles, RefreshCw, Play, BarChart2, Flame } from 'lucide-react';

// --- 3D Dice Face Dots Renderer Helper ---
const DiceFacePips: React.FC<{ value: number }> = ({ value }) => {
  // Return pip grid according to standard dice face rules
  const renderPips = () => {
    switch (value) {
      case 1:
        return (
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-5 h-5 rounded-full bg-[#E11D48] shadow-inner" />
          </div>
        );
      case 2:
        return (
          <div className="w-full h-full p-2 flex justify-between">
            <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A] self-start" />
            <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A] self-end" />
          </div>
        );
      case 3:
        return (
          <div className="w-full h-full p-2 flex justify-between">
            <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A] self-start" />
            <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A] self-center" />
            <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A] self-end" />
          </div>
        );
      case 4:
        return (
          <div className="w-full h-full p-2 flex flex-col justify-between">
            <div className="flex justify-between">
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
            </div>
            <div className="flex justify-between">
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
            </div>
          </div>
        );
      case 5:
        return (
          <div className="w-full h-full p-2 flex flex-col justify-between">
            <div className="flex justify-between">
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
            </div>
            <div className="flex justify-center">
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
            </div>
            <div className="flex justify-between">
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
            </div>
          </div>
        );
      case 6:
        return (
          <div className="w-full h-full p-2 flex justify-between">
            <div className="flex flex-col justify-between">
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
            </div>
            <div className="flex flex-col justify-between">
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
              <div className="w-3.5 h-3.5 rounded-full bg-[#1A1A1A]" />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return <div className="w-full h-full">{renderPips()}</div>;
};

export const GamblersFallacySimulation: React.FC = () => {
  // --- Part 1: 3D Animated Dice Simulation State ---
  const [currentDiceValue, setCurrentDiceValue] = useState<number>(6);
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [diceRotation, setDiceRotation] = useState<{ x: number; y: number; z: number }>({
    x: 180,
    y: 0,
    z: 0,
  });
  const [diceHistory, setDiceHistory] = useState<number[]>([]);
  const [diceFaceCounts, setDiceFaceCounts] = useState<Record<number, number>>({
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
  });

  // Roll single 3D die with physics tumbling rotation animation
  const rollSingleDice3D = () => {
    if (isRolling) return;
    setIsRolling(true);

    const nextVal = Math.floor(Math.random() * 6) + 1;

    // Calculate rotation angles for target face with extra random 360 multi-turn spins
    const turnsX = (Math.floor(Math.random() * 3) + 2) * 360;
    const turnsY = (Math.floor(Math.random() * 3) + 2) * 360;

    let targetX = 0, targetY = 0;
    switch (nextVal) {
      case 1: targetX = 0; targetY = 0; break; // Front
      case 6: targetX = 180; targetY = 0; break; // Back
      case 2: targetX = 0; targetY = -90; break; // Right
      case 5: targetX = 0; targetY = 90; break; // Left
      case 3: targetX = -90; targetY = 0; break; // Top
      case 4: targetX = 90; targetY = 0; break; // Bottom
    }

    setDiceRotation({
      x: diceRotation.x + turnsX + targetX - (diceRotation.x % 360),
      y: diceRotation.y + turnsY + targetY - (diceRotation.y % 360),
      z: Math.floor(Math.random() * 4) * 90,
    });

    setTimeout(() => {
      setCurrentDiceValue(nextVal);
      setDiceHistory((prev) => [...prev, nextVal]);
      setDiceFaceCounts((prev) => ({ ...prev, [nextVal]: prev[nextVal] + 1 }));
      setIsRolling(false);
    }, 800);
  };

  // Batch Quick Roll
  const batchRollDice = (count: number) => {
    const newRolls: number[] = [];
    const countsCopy = { ...diceFaceCounts };

    for (let i = 0; i < count; i++) {
      const v = Math.floor(Math.random() * 6) + 1;
      newRolls.push(v);
      countsCopy[v] += 1;
    }

    const lastVal = newRolls[newRolls.length - 1];
    setCurrentDiceValue(lastVal);
    setDiceHistory((prev) => [...prev, ...newRolls]);
    setDiceFaceCounts(countsCopy);
  };

  const resetDiceHistory = () => {
    setDiceHistory([]);
    setDiceFaceCounts({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 });
    setCurrentDiceValue(6);
  };

  // Calculate dice stats
  const totalDiceRolls = diceHistory.length;
  const diceSum = diceHistory.reduce((a, b) => a + b, 0);
  const diceMean = totalDiceRolls > 0 ? diceSum / totalDiceRolls : 3.5;

  // Streak detection (e.g., consecutive 6s)
  let currentStreakOfSix = 0;
  for (let i = diceHistory.length - 1; i >= 0; i--) {
    if (diceHistory[i] === 6) currentStreakOfSix++;
    else break;
  }

  // --- Part 2: Casino House Edge Simulation State ---
  const [betCount, setBetCount] = useState<number>(1000);
  const [betPerRound, setBetPerRound] = useState<number>(100);
  const [casinoData, setCasinoData] = useState<{
    rounds: number[];
    playerBalances: number[];
    houseProfits: number[];
    houseWinRates: number[];
    finalHouseProfit: number;
    finalPlayerBalance: number;
  }>({
    rounds: [],
    playerBalances: [],
    houseProfits: [],
    houseWinRates: [],
    finalHouseProfit: 0,
    finalPlayerBalance: 0,
  });

  const casinoCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // --- Part 3: Gambler's Fallacy Streak Diagnostic State ---
  const [streakLength, setStreakLength] = useState<number>(10);
  const [streakSimulationsCount, setStreakSimulationsCount] = useState<number>(5000);
  const [streakResult, setStreakResult] = useState<{
    totalMatched: number;
    nextHeadsCount: number;
    nextTailsCount: number;
    headsProbability: number;
  }>({
    totalMatched: 0,
    nextHeadsCount: 0,
    nextTailsCount: 0,
    headsProbability: 50.0,
  });

  // Run Casino European Roulette Simulation
  const runCasinoSimulation = () => {
    const playerWinProb = 18 / 37; // ~0.486486

    let playerBalance = 10000;
    let houseProfit = 0;
    let houseWins = 0;

    const step = Math.max(1, Math.floor(betCount / 200));
    const rounds: number[] = [];
    const playerBalances: number[] = [];
    const houseProfits: number[] = [];
    const houseWinRates: number[] = [];

    for (let r = 1; r <= betCount; r++) {
      const isPlayerWin = Math.random() < playerWinProb;
      if (isPlayerWin) {
        playerBalance += betPerRound;
        houseProfit -= betPerRound;
      } else {
        playerBalance -= betPerRound;
        houseProfit += betPerRound;
        houseWins++;
      }

      if (r % step === 0 || r === betCount) {
        rounds.push(r);
        playerBalances.push(playerBalance);
        houseProfits.push(houseProfit);
        houseWinRates.push((houseWins / r) * 100);
      }
    }

    setCasinoData({
      rounds,
      playerBalances,
      houseProfits,
      houseWinRates,
      finalHouseProfit: houseProfit,
      finalPlayerBalance: playerBalance,
    });
  };

  // Run Gambler's Fallacy Monte Carlo Streak Diagnostic
  const runStreakDiagnostic = () => {
    let matchedInstances = 0;
    let nextHeads = 0;
    let nextTails = 0;

    for (let i = 0; i < streakSimulationsCount; i++) {
      let currentHeadsCount = 0;
      while (currentHeadsCount < streakLength) {
        const isHead = Math.random() < 0.5;
        if (isHead) {
          currentHeadsCount++;
        } else {
          currentHeadsCount = 0;
        }
      }

      matchedInstances++;
      const nextFlipIsHead = Math.random() < 0.5;
      if (nextFlipIsHead) {
        nextHeads++;
      } else {
        nextTails++;
      }
    }

    setStreakResult({
      totalMatched: matchedInstances,
      nextHeadsCount: nextHeads,
      nextTailsCount: nextTails,
      headsProbability: matchedInstances > 0 ? (nextHeads / matchedInstances) * 100 : 50.0,
    });
  };

  useEffect(() => {
    runCasinoSimulation();
    runStreakDiagnostic();
  }, [betCount, betPerRound, streakLength, streakSimulationsCount]);

  // Draw Casino Chart
  useEffect(() => {
    const canvas = casinoCanvasRef.current;
    if (!canvas || casinoData.rounds.length === 0) return;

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

    const rounds = casinoData.rounds;
    const houseProfits = casinoData.houseProfits;
    const maxR = rounds[rounds.length - 1];

    const minP = Math.min(0, ...houseProfits);
    const maxP = Math.max(0, ...houseProfits);

    const yMin = minP - (maxP - minP) * 0.1 - 100;
    const yMax = maxP + (maxP - minP) * 0.1 + 100;

    const getX = (r: number) => padding.left + (r / maxR) * (width - padding.left - padding.right);
    const getY = (val: number) => height - padding.bottom - ((val - yMin) / (yMax - yMin)) * (height - padding.top - padding.bottom);

    // Grid
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;

    // Zero Line
    const zeroY = getY(0);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padding.left, zeroY);
    ctx.lineTo(width - padding.right, zeroY);
    ctx.stroke();

    // Line
    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    rounds.forEach((r, i) => {
      const x = getX(r);
      const y = getY(houseProfits[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Axis Labels
    ctx.fillStyle = '#64748b';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`+$${Math.round(maxP)}`, padding.left - 8, getY(maxP));
    ctx.fillText('$0', padding.left - 8, zeroY + 4);
    if (minP < 0) {
      ctx.fillText(`-$${Math.abs(Math.round(minP))}`, padding.left - 8, getY(minP));
    }

    ctx.textAlign = 'center';
    ctx.fillText('0', getX(0), height - padding.bottom + 18);
    ctx.fillText(`${maxR} 次`, getX(maxR), height - padding.bottom + 18);
  }, [casinoData]);

  return (
    <div className="space-y-6">
      {/* Module Title Banner */}
      <div className="bg-[#FAF9F6] rounded-sm p-6 border border-[#D1CECA]">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-[#F0EFEA] border border-[#D1CECA] text-[#5E5C58] text-[10px] uppercase font-mono tracking-widest mb-2">
          <Dices className="w-3 h-3 text-[#1A1A1A]" />
          03. 经典案例 / Casino & Gambler's Fallacy
        </div>
        <h2 className="text-2xl font-serif italic font-medium text-[#2D2D2B] tracking-tight">
          3D 真实物理骰子、赌场大数盈利与赌徒谬误诊断
        </h2>
        <p className="text-xs text-[#5E5C58] mt-1">
          通过 3D 物理骰子动画、欧式轮盘赌 House Edge 与蒙特卡洛连击诊断，直观证明独立随机事件无记忆性，揭示赌场如何凭 <MathFormula math="N \to \infty" /> 锁定 100% 大数确定收益。
        </p>
      </div>

      {/* SECTION 1: 3D REALISTIC ANIMATED DICE SANDBOX */}
      <div className="bg-white rounded-sm p-6 border border-[#D1CECA] space-y-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3E0] pb-3">
          <div>
            <h3 className="font-serif italic font-medium text-[#2D2D2B] text-lg flex items-center gap-2">
              <Dices className="w-5 h-5 text-[#FF4E00]" />
              1. 3D 真实物理骰子摇掷与大数均值收敛 (3D Interactive Dice)
            </h3>
            <p className="text-xs text-[#5E5C58] mt-0.5">
              理论期望 <MathFormula math="E[X] = 3.5" />，理论方差 <MathFormula math="\sigma^2 = 2.9167" />。点击掷骰观察 3D 翻转动画与频数分布收敛。
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={resetDiceHistory}
              className="px-3 py-1.5 text-xs text-[#5E5C58] hover:text-[#1A1A1A] bg-[#FAF9F6] hover:bg-[#F0EFEA] rounded-xs border border-[#D1CECA] flex items-center gap-1 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> 重置骰子
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          {/* 3D Dice Stage */}
          <div className="flex flex-col items-center justify-center bg-[#FAF9F6] p-6 rounded-sm border border-[#E5E3E0] space-y-5">
            {/* 3D Perspective Container */}
            <div className="w-[120px] h-[120px] relative" style={{ perspective: '600px' }}>
              <div
                className="w-full h-full relative"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `rotateX(${diceRotation.x}deg) rotateY(${diceRotation.y}deg) rotateZ(${diceRotation.z}deg)`,
                  transition: 'transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)',
                }}
              >
                {/* Face 1 (Front) */}
                <div
                  className="absolute w-full h-full bg-[#FAF9F6] border-2 border-[#D1CECA] rounded-xl shadow-md flex items-center justify-center"
                  style={{ transform: 'translateZ(60px)' }}
                >
                  <DiceFacePips value={1} />
                </div>
                {/* Face 6 (Back) */}
                <div
                  className="absolute w-full h-full bg-[#FAF9F6] border-2 border-[#D1CECA] rounded-xl shadow-md flex items-center justify-center"
                  style={{ transform: 'rotateY(180deg) translateZ(60px)' }}
                >
                  <DiceFacePips value={6} />
                </div>
                {/* Face 2 (Right) */}
                <div
                  className="absolute w-full h-full bg-[#FAF9F6] border-2 border-[#D1CECA] rounded-xl shadow-md flex items-center justify-center"
                  style={{ transform: 'rotateY(90deg) translateZ(60px)' }}
                >
                  <DiceFacePips value={2} />
                </div>
                {/* Face 5 (Left) */}
                <div
                  className="absolute w-full h-full bg-[#FAF9F6] border-2 border-[#D1CECA] rounded-xl shadow-md flex items-center justify-center"
                  style={{ transform: 'rotateY(-90deg) translateZ(60px)' }}
                >
                  <DiceFacePips value={5} />
                </div>
                {/* Face 3 (Top) */}
                <div
                  className="absolute w-full h-full bg-[#FAF9F6] border-2 border-[#D1CECA] rounded-xl shadow-md flex items-center justify-center"
                  style={{ transform: 'rotateX(90deg) translateZ(60px)' }}
                >
                  <DiceFacePips value={3} />
                </div>
                {/* Face 4 (Bottom) */}
                <div
                  className="absolute w-full h-full bg-[#FAF9F6] border-2 border-[#D1CECA] rounded-xl shadow-md flex items-center justify-center"
                  style={{ transform: 'rotateX(-90deg) translateZ(60px)' }}
                >
                  <DiceFacePips value={4} />
                </div>
              </div>
            </div>

            {/* Current Result Tag */}
            <div className="text-center">
              <span className="text-xs text-[#8C8A84] block font-mono">当前点数</span>
              <span className="text-3xl font-mono font-bold text-[#1A1A1A]">
                {currentDiceValue} 点
              </span>
            </div>

            {/* Interactive Control Buttons */}
            <div className="w-full space-y-2">
              <button
                onClick={rollSingleDice3D}
                disabled={isRolling}
                className="w-full py-2.5 bg-[#FF4E00] hover:bg-[#e04400] text-white font-semibold text-xs uppercase tracking-wider rounded-xs shadow-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                <Dices className="w-4 h-4" />
                {isRolling ? '骰子翻转中...' : '掷一次 3D 骰子'}
              </button>

              <div className="grid grid-cols-3 gap-1.5">
                <button
                  onClick={() => batchRollDice(10)}
                  className="py-1.5 bg-[#FAF9F6] hover:bg-[#E5E3E0] text-[#1A1A1A] font-mono text-xs font-semibold rounded-xs border border-[#D1CECA] transition-colors"
                >
                  +10 次
                </button>
                <button
                  onClick={() => batchRollDice(100)}
                  className="py-1.5 bg-[#FAF9F6] hover:bg-[#E5E3E0] text-[#1A1A1A] font-mono text-xs font-semibold rounded-xs border border-[#D1CECA] transition-colors"
                >
                  +100 次
                </button>
                <button
                  onClick={() => batchRollDice(1000)}
                  className="py-1.5 bg-[#FAF9F6] hover:bg-[#E5E3E0] text-[#1A1A1A] font-mono text-xs font-semibold rounded-xs border border-[#D1CECA] transition-colors"
                >
                  +1,000 次
                </button>
              </div>
            </div>
          </div>

          {/* Histogram & Metrics Panel */}
          <div className="lg:col-span-2 space-y-4">
            {/* Key Summary Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 bg-[#FAF9F6] rounded-xs border border-[#E5E3E0]">
                <span className="text-[11px] text-[#5E5C58] block">累计投掷总次数 <MathFormula math="N" /></span>
                <span className="text-lg font-mono font-bold text-[#1A1A1A]">
                  {totalDiceRolls.toLocaleString()} 次
                </span>
              </div>

              <div className="p-3 bg-[#FAF9F6] rounded-xs border border-[#E5E3E0]">
                <span className="text-[11px] text-[#5E5C58] block">当前样本均值 <MathFormula math="\bar{X}_N" /></span>
                <span className="text-lg font-mono font-bold text-[#FF4E00]">
                  {diceMean.toFixed(4)}
                </span>
                <span className="text-[10px] text-[#8C8A84] block font-mono">理论期望 μ = 3.5000</span>
              </div>

              <div className="p-3 bg-[#FAF9F6] rounded-xs border border-[#E5E3E0]">
                <span className="text-[11px] text-[#5E5C58] block">连续掷出 6 点次数 (Streak)</span>
                <span className="text-lg font-mono font-bold text-[#E11D48] flex items-center gap-1">
                  <Flame className="w-4 h-4 text-[#E11D48]" />
                  {currentStreakOfSix} 次
                </span>
              </div>
            </div>

            {/* Live Distribution Bar Chart */}
            <div className="p-4 bg-[#FAF9F6] rounded-xs border border-[#D1CECA] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#2D2D2B] flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-[#1A1A1A]" />
                  点数频数与经验概率分布 P(X = k)
                </span>
                <span className="font-mono text-[#8C8A84]">理论概率: 1/6 ≈ 16.67%</span>
              </div>

              {/* Bar Chart Grid */}
              <div className="space-y-2 pt-1">
                {[1, 2, 3, 4, 5, 6].map((face) => {
                  const count = diceFaceCounts[face];
                  const prob = totalDiceRolls > 0 ? (count / totalDiceRolls) * 100 : 0;
                  return (
                    <div key={face} className="space-y-0.5">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="font-bold text-[#2D2D2B]">{face} 点</span>
                        <span className="text-[#5E5C58]">
                          {count} 次 ({prob.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#E5E3E0] h-2.5 rounded-xs overflow-hidden relative">
                        {/* Target Benchmark Line at 16.67% */}
                        <div className="absolute left-[16.67%] top-0 bottom-0 w-0.5 bg-[#FF4E00] z-10 opacity-70" />
                        <div
                          className="bg-[#1A1A1A] h-full transition-all duration-300"
                          style={{ width: `${Math.min(100, prob * 3)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-2.5 bg-white rounded-xs border border-[#E5E3E0] text-[11px] text-[#5E5C58] leading-relaxed">
                <strong>骰子大数收敛规律:</strong> 当投掷次数 <MathFormula math="N \ge 1,000" /> 时，6 个点数的出现比例将非常均匀地收敛在 <strong>16.67% (1/6)</strong> 附近，经验均值精确锁定在 <strong>3.500</strong>。这说明微观不可预测的骰子在宏观大样本下表现出完美的概率确定性。
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: CASINO HOUSE EDGE Simulation */}
      <div className="bg-white rounded-sm p-6 border border-[#D1CECA] space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3E0] pb-3">
          <div>
            <h3 className="font-serif italic font-medium text-[#2D2D2B] text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#059669]" />
              2. 轮盘赌与赌场大数盈利 (The House Edge)
            </h3>
            <p className="text-xs text-[#5E5C58] mt-0.5">
              欧式轮盘赌中，下注红/黑的玩家胜率为 <MathFormula math="18/37 \approx 48.65\%" />，赌场胜率为 <MathFormula math="19/37 \approx 51.35\%" /> (赌场优势 2.70%)。
            </p>
          </div>

          <button
            onClick={runCasinoSimulation}
            className="px-3.5 py-1.5 bg-[#1A1A1A] hover:bg-[#333333] text-[#FAF9F6] rounded-sm text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            重新运行下注模拟
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Controls & Summary */}
          <div className="space-y-4 bg-[#FAF9F6] p-4 rounded-sm border border-[#E5E3E0]">
            <div>
              <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
                <span>下注轮次 <MathFormula math="N" /></span>
                <span className="font-mono text-[#1A1A1A] font-bold">{betCount.toLocaleString()} 次</span>
              </div>
              <input
                type="range"
                min="100"
                max="100000"
                step="500"
                value={betCount}
                onChange={(e) => setBetCount(parseInt(e.target.value))}
                className="w-full accent-[#1A1A1A]"
              />
              <div className="flex justify-between text-[10px] text-[#8C8A84] font-mono mt-1">
                <span>100 (零星玩家)</span>
                <span>10,000</span>
                <span>100,000 (大数赌场)</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
                <span>每轮赌注金额</span>
                <span className="font-mono text-[#1A1A1A] font-bold">${betPerRound}</span>
              </div>
              <input
                type="range"
                min="10"
                max="500"
                step="10"
                value={betPerRound}
                onChange={(e) => setBetPerRound(parseInt(e.target.value))}
                className="w-full accent-[#1A1A1A]"
              />
            </div>

            <div className="pt-3 border-t border-[#E5E3E0] space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-[#5E5C58]">赌场累计净收益:</span>
                <span
                  className={`font-mono font-bold ${
                    casinoData.finalHouseProfit >= 0 ? 'text-[#059669]' : 'text-[#FF4E00]'
                  }`}
                >
                  {casinoData.finalHouseProfit >= 0 ? '+' : ''}${casinoData.finalHouseProfit.toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-[#5E5C58]">赌场实际胜率:</span>
                <span className="font-mono font-bold text-[#2D2D2B]">
                  {casinoData.houseWinRates[casinoData.houseWinRates.length - 1]?.toFixed(2)}%
                </span>
              </div>

              <div className="flex justify-between text-xs">
                <span className="text-[#5E5C58]">理论期望优势:</span>
                <span className="font-mono font-bold text-[#059669]">+2.70%</span>
              </div>
            </div>
          </div>

          {/* Chart Display */}
          <div className="md:col-span-2 space-y-2">
            <div className="flex justify-between items-center text-xs text-[#8C8A84] mb-1">
              <span>赌场累计收益曲线 (House Net Profit $ over Rounds)</span>
              <span className="text-[#059669] font-semibold font-mono">绿线：赌场累计收益</span>
            </div>

            <div className="relative w-full h-[220px] bg-[#FAF9F6] rounded-sm border border-[#E5E3E0] overflow-hidden">
              <canvas ref={casinoCanvasRef} className="w-full h-full block" />
            </div>

            <div className="p-3 bg-[#FAF9F6] rounded-sm border border-[#D1CECA] text-xs text-[#2D2D2B] leading-relaxed">
              <b>💡 商业直觉解读：</b> 当 <MathFormula math="N=100" /> 时，个别运气好的玩家完全可能让赌场亏钱；但当 <MathFormula math="N=100,000" /> 时，绿线死死向上挺进，<b>赌场收益率 100% 稳赚</b>。这就是“大数”赋予博彩业的终极商业确定性。
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: GAMBLER'S FALLACY Streak Diagnostic */}
      <div className="bg-white rounded-sm p-6 border border-[#D1CECA] space-y-5 shadow-xs">
        <div className="flex items-center justify-between border-b border-[#E5E3E0] pb-3">
          <div>
            <h3 className="font-serif italic font-medium text-[#2D2D2B] text-lg flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[#1A1A1A]" />
              3. 赌徒谬误诊断 (Gambler's Fallacy Diagnostic)
            </h3>
            <p className="text-xs text-[#5E5C58] mt-0.5">
              “已经连续抛出 10 次正面了，下一次出现反面的概率肯定更大吧？” —— 错！独立事件没有任何历史记忆！
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Diagnostic Controls */}
          <div className="space-y-4 bg-[#FAF9F6] p-4 rounded-sm border border-[#E5E3E0]">
            <div>
              <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
                <span>连续出现正面次数 (Streak)</span>
                <span className="font-mono text-[#1A1A1A] font-bold">{streakLength} 次正面</span>
              </div>
              <input
                type="range"
                min="3"
                max="12"
                step="1"
                value={streakLength}
                onChange={(e) => setStreakLength(parseInt(e.target.value))}
                className="w-full accent-[#1A1A1A]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
                <span>模拟蒙特卡洛匹配次数</span>
                <span className="font-mono text-[#1A1A1A] font-bold">{streakSimulationsCount.toLocaleString()} 次</span>
              </div>
              <input
                type="range"
                min="500"
                max="20000"
                step="500"
                value={streakSimulationsCount}
                onChange={(e) => setStreakSimulationsCount(parseInt(e.target.value))}
                className="w-full accent-[#1A1A1A]"
              />
            </div>

            <button
              onClick={runStreakDiagnostic}
              className="w-full py-2 bg-[#1A1A1A] hover:bg-[#333333] text-[#FAF9F6] text-xs font-semibold uppercase tracking-wider rounded-sm transition-colors shadow-xs cursor-pointer"
            >
              运行第 {streakLength + 1} 次抛硬币实测
            </button>
          </div>

          {/* Diagnostic Output */}
          <div className="md:col-span-2 space-y-4">
            <div className="bg-[#FAF9F6] p-4 rounded-sm border border-[#D1CECA] flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs text-[#2D2D2B] font-medium">
                  在捕获的 <b className="text-[#1A1A1A]">{streakResult.totalMatched.toLocaleString()}</b> 次“连续 {streakLength} 次正面”事件后：
                </div>
                <div className="text-xl font-bold font-mono text-[#1A1A1A] mt-1">
                  第 {streakLength + 1} 次正面概率 = {streakResult.headsProbability.toFixed(2)}%
                </div>
                <div className="text-xs text-[#8C8A84] mt-1 font-mono">
                  (其中正面 {streakResult.nextHeadsCount} 次，反面 {streakResult.nextTailsCount} 次)
                </div>
              </div>

              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded-xs bg-[#FAF9F6] text-[#059669] border border-[#059669] font-mono font-bold text-xs">
                  理论概率：严格等于 50.0%
                </span>
              </div>
            </div>

            {/* Core Math Dilution vs Compensation Comparison Slice */}
            <div className="bg-white p-4 rounded-sm border border-[#D1CECA] space-y-3">
              <h4 className="font-serif italic font-medium text-[#2D2D2B] text-sm flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#FF4E00]" />
                数学原理剖析：稀释 (Dilution) vs 补偿 (Compensation)
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E3E0]">
                  <span className="font-bold text-[#FF4E00] block mb-1">❌ 误区：补偿逻辑 (Correction)</span>
                  <p className="text-[#5E5C58] text-[11px] leading-relaxed">
                    认为前期正太多了，后面硬币会“主动多抛出反面”来抵消多出的正面。硬币没有记忆，宇宙不会为了迎合大数定律而干预后续概率！
                  </p>
                </div>

                <div className="p-3 bg-[#FAF9F6] rounded-sm border border-[#E5E3E0]">
                  <span className="font-bold text-[#059669] block mb-1">✅ 真相：稀释逻辑 (Dilution)</span>
                  <p className="text-[#5E5C58] text-[11px] leading-relaxed">
                    前期多出的 10 次正面偏差依然原封不动保存在总数里，但在后续 1,000,000 次 50% 试验的庞大分母面前，10 次偏差被分母<b>稀释得微乎其微</b>！
                  </p>
                </div>
              </div>

              <div className="p-2 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs">
                <MathFormula
                  math="\text{正面比例} = \frac{10 + 500,000}{10 + 1,000,000} = 0.500009999 \approx 50.0%"
                  block
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
