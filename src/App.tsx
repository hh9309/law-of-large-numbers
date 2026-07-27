import React, { useState } from 'react';
import { Header } from './components/Header';
import { ConceptualGuide } from './components/ConceptualGuide';
import { DynamicSamplingSandbox } from './components/DynamicSamplingSandbox';
import { CaseStudiesModule } from './components/CaseStudiesModule';
import { GamblersFallacySimulation } from './components/GamblersFallacySimulation';
import { HeavyTailedBreakdown } from './components/HeavyTailedBreakdown';
import { PythonCodeSandbox } from './components/PythonCodeSandbox';
import { AiInsightsModule } from './components/AiInsightsModule';
import { ExportReportModal } from './components/ExportReportModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('sampling'); // Start with core animation sandbox
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [resetKey, setResetKey] = useState<number>(0);

  const handleResetAll = () => {
    setResetKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#2D2D2B] font-sans selection:bg-[#1A1A1A] selection:text-[#FAF9F6] flex flex-col justify-between">
      <div>
        {/* Navigation Header Slice */}
        <Header
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onResetAll={handleResetAll}
          onOpenReportModal={() => setIsReportModalOpen(true)}
        />

        {/* Main Content Area */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div key={resetKey}>
            {activeTab === 'guide' && <ConceptualGuide />}
            {activeTab === 'sampling' && <DynamicSamplingSandbox />}
            {activeTab === 'cases' && <CaseStudiesModule />}
            {activeTab === 'gambler' && <GamblersFallacySimulation />}
            {activeTab === 'heavy' && <HeavyTailedBreakdown />}
            {activeTab === 'python' && <PythonCodeSandbox />}
            {activeTab === 'ai' && <AiInsightsModule />}
          </div>
        </main>
      </div>

      {/* Editorial Footer Slice */}
      <footer className="mt-12 bg-[#FAF9F6] border-t border-[#D1CECA] py-6 text-xs text-[#5E5C58]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-serif italic text-[#2D2D2B]">
            <span className="w-2 h-2 rounded-full bg-[#059669] inline-block animate-pulse" />
            <span>大数定律与收敛直觉实验室</span>
            <span className="text-[10px] font-sans not-italic font-mono uppercase tracking-widest text-[#8C8A84] border border-[#D1CECA] px-1.5 py-0.2 rounded-xs">
              EDITORIAL LAB
            </span>
          </div>
          <p className="text-[11px] font-sans text-[#8C8A84]">
            切比雪夫 / 辛钦 / 伯努利大数定律 · 轮盘赌场商业逻辑 · 柯西分布失效边界 · Python 蒙特卡洛验证
          </p>
        </div>
      </footer>

      {/* Export Report Modal */}
      <ExportReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
      />
    </div>
  );
}
