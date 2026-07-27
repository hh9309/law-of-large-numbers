import React from 'react';
import { BookOpen, LineChart, Layers, Dices, AlertOctagon, Code, Sparkles, FileText, RefreshCw, Building2 } from 'lucide-react';
import { MathFormula } from './MathFormula';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onResetAll?: () => void;
  onOpenReportModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onResetAll,
  onOpenReportModal,
}) => {
  const tabs = [
    { id: 'guide', label: '知识引导', icon: BookOpen, desc: '概念与公式' },
    { id: 'sampling', label: '动效采样轨迹', icon: LineChart, desc: '收敛震荡折线' },
    { id: 'cases', label: '精算与金融工程', icon: Building2, desc: '保险聚类与VaR肥尾' },
    { id: 'gambler', label: '赌场与赌徒谬误', icon: Dices, desc: '轮盘与概率稀释' },
    { id: 'heavy', label: '极端分布失效边界', icon: AlertOctagon, desc: '柯西分布脉冲' },
    { id: 'python', label: 'Python验证', icon: Code, desc: '代码与代码切片' },
    { id: 'ai', label: 'AI智算与样本估算', icon: Sparkles, desc: '切比雪夫与AI诊断' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#D1CECA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Title Bar */}
        <div className="py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E3E0]">
          <div className="flex items-center space-x-3.5">
            <div className="w-9 h-9 rounded-sm bg-[#1A1A1A] text-[#FAF9F6] flex items-center justify-center font-serif italic font-medium text-xl shadow-xs">
              μ
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <h1 className="text-xl sm:text-2xl font-serif italic font-medium text-[#2D2D2B] tracking-tight">
                  大数定律与收敛直觉实验室
                </h1>
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#8C8A84] border border-[#D1CECA] px-2 py-0.5 rounded-sm bg-[#FAF9F6]">
                  v4.0 · LLN Lab
                </span>
              </div>
              <p className="text-xs text-[#5E5C58] mt-0.5">
                探索依概率收敛 <MathFormula math="\bar{X}_n \xrightarrow{P} \mu" /> 的数学本质、赌场商业逻辑与柯西分布失效边界
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onResetAll && (
              <button
                onClick={onResetAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#5E5C58] bg-[#F0EFEA] hover:bg-[#E5E3E0] border border-[#D1CECA] rounded-sm transition-colors"
                title="重置所有模拟数据"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#5E5C58]" />
                重置实验室
              </button>
            )}

            {onOpenReportModal && (
              <button
                onClick={onOpenReportModal}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#FAF9F6] bg-[#1A1A1A] hover:bg-[#333333] rounded-sm transition-colors shadow-xs"
              >
                <FileText className="w-3.5 h-3.5 text-[#FAF9F6]" />
                导出实验报告
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation Slices */}
        <nav className="flex space-x-1 sm:space-x-2 py-2 overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-sm text-xs font-medium whitespace-nowrap transition-all duration-150 border ${
                  isActive
                    ? 'bg-[#1A1A1A] text-[#FAF9F6] border-[#1A1A1A] shadow-xs'
                    : 'bg-[#FAF9F6] text-[#5E5C58] border-transparent hover:border-[#D1CECA] hover:bg-[#F0EFEA]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#FF4E00]' : 'text-[#8C8A84]'}`} />
                <div className="text-left">
                  <div className={`font-semibold leading-none ${isActive ? 'font-serif italic text-[#FAF9F6]' : ''}`}>
                    {tab.label}
                  </div>
                  <div className={`text-[10px] mt-0.5 ${isActive ? 'text-[#D1CECA]' : 'text-[#8C8A84]'}`}>
                    {tab.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
