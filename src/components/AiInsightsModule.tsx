import React, { useState } from 'react';
import { computeChebyshevN, computeCltN } from '../utils/distributions';
import { MathFormula } from './MathFormula';
import { Sparkles, Calculator, Bot, Send, CheckCircle, HelpCircle, Loader2, Settings, Key, Cpu, Check, X, Eye, EyeOff } from 'lucide-react';

export const AiInsightsModule: React.FC = () => {
  // Calculator State
  const [epsilon, setEpsilon] = useState<number>(0.01);
  const [confidence, setConfidence] = useState<number>(0.95);
  const [variance, setVariance] = useState<number>(0.25); // Bernoulli coin toss

  const alpha = 1 - confidence;
  const chebyshevN = computeChebyshevN(epsilon, alpha, variance);
  const cltN = computeCltN(epsilon, alpha, variance);
  const conservatismRatio = cltN > 0 ? (chebyshevN / cltN).toFixed(1) : '1.0';

  // AI Assistant State
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [aiResponse, setAiResponse] = useState<string>('');
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // LLM Settings State
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showKeyPassword, setShowKeyPassword] = useState<boolean>(false);
  const [selectedModel, setSelectedModel] = useState<string>(() => {
    return localStorage.getItem('llm_selected_model') || 'gemini-2.5-flash';
  });
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem('llm_api_key') || '';
  });
  const [savedSuccessMsg, setSavedSuccessMsg] = useState<boolean>(false);

  const presetQuestions = [
    '为什么切比雪夫不等式估计的样本量比中心极限定理大这么多？',
    '大数定律在机器学习 SGD 随机梯度下降优化中的核心应用是什么？',
    '如何利用切比雪夫大数定律计算民意调查抽样的最小样本量？',
    '解释依概率收敛与几乎处处收敛在实践中的直观区别？',
  ];

  const handleSaveSettings = () => {
    localStorage.setItem('llm_selected_model', selectedModel);
    localStorage.setItem('llm_api_key', apiKey.trim());
    setSavedSuccessMsg(true);
    setAiError(null);
    setTimeout(() => {
      setSavedSuccessMsg(false);
      setShowSettings(false);
    }, 1200);
  };

  const handleFetchAiInsight = async (queryText?: string) => {
    const promptToUse = queryText || customPrompt || '请对当前的切比雪夫与中心极限定理样本量估计结果做出深度概率统计学诊断。';

    const trimmedKey = apiKey.trim() || localStorage.getItem('llm_api_key') || '';
    if (!trimmedKey) {
      setShowSettings(true);
      setAiError('请先在下方【大模型设置】中手动输入您的 API-Key 并点击确认保存，方能在前端发起直接调用。');
      return;
    }

    setIsLoadingAi(true);
    setAiError(null);

    const systemPrompt = `你是一位精通概率论与数理统计的顶级 AI 专家导师。请简明扼要、学术严谨地解答用户关于大数定律、极限定理或统计抽样的疑问。
当前实验上下文参数:
- 容许误差 ε = ${epsilon}
- 置信水平 1-α = ${confidence} (${(confidence * 100).toFixed(0)}%)
- 总体方差 σ² = ${variance}
- 切比雪夫不等式推算最少样本量 N >= ${chebyshevN.toLocaleString()}
- 中心极限定理 (CLT) 正态近似推算最少样本量 N >= ${cltN.toLocaleString()}
- 保守比率 (切比雪夫/CLT) = ${conservatismRatio} 倍`;

    try {
      if (selectedModel.startsWith('gemini')) {
        const modelName = selectedModel === 'gemini-2.5-flash' ? 'gemini-2.5-flash' : 'gemini-1.5-flash';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${trimmedKey}`;

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: `${systemPrompt}\n\n【用户提问】: ${promptToUse}` }
                ]
              }
            ]
          })
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error?.message || `Gemini API 请求失败 (状态码 ${res.status})`);
        }

        const data = await res.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error('Gemini API 返回内容为空，请检查 API-Key 权限或模型状态。');
        setAiResponse(text);
      } else {
        // DeepSeek model execution
        const url = 'https://api.deepseek.com/chat/completions';

        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${trimmedKey}`
          },
          body: JSON.stringify({
            model: 'deepseek-chat',
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: promptToUse }
            ],
            stream: false
          })
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error?.message || `DeepSeek API 请求失败 (状态码 ${res.status})`);
        }

        const data = await res.json();
        const text = data.choices?.[0]?.message?.content;
        if (!text) throw new Error('DeepSeek API 返回内容为空，请检查 Key 是否有效。');
        setAiResponse(text);
      }
    } catch (err: any) {
      setAiError(`AI 调用异常 (${selectedModel}): ${err.message || '网络无法连接'}`);
    } finally {
      setIsLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title Banner Slice */}
      <div className="bg-[#FAF9F6] rounded-sm p-6 border border-[#D1CECA]">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xs bg-[#F0EFEA] border border-[#D1CECA] text-[#5E5C58] text-[10px] uppercase font-mono tracking-widest mb-2">
          <Sparkles className="w-3 h-3 text-[#FF4E00]" />
          06. 智算洞察 / AI Insights
        </div>
        <h2 className="text-2xl font-serif italic font-medium text-[#2D2D2B] tracking-tight">
          样本量估算与概率收敛智算实验室
        </h2>
        <p className="text-xs text-[#5E5C58] mt-1">
          根据容许误差 <MathFormula math="\epsilon" /> 与置信度 <MathFormula math="1-\alpha" />，对比<b>切比雪夫不等式</b>（非参数保守估计）与<b>中心极限定理 CLT</b>（正态近似精确估计）推算的最少采样点 <MathFormula math="N" />；并由 AI 导师提供智算诊断。
        </p>
      </div>

      {/* Calculator Section Slice */}
      <div className="bg-white rounded-sm p-6 border border-[#D1CECA] space-y-5">
        <div className="flex items-center justify-between border-b border-[#E5E3E0] pb-3">
          <h3 className="font-serif italic font-medium text-[#2D2D2B] text-lg flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#1A1A1A]" />
            1. 样本量下界双引擎推算器
          </h3>
          <span className="text-xs text-[#5E5C58] font-mono">
            <MathFormula math="N_{\text{Chebyshev}} \ge \frac{\sigma^2}{\epsilon^2 \alpha}" /> vs <MathFormula math="N_{\text{CLT}} \ge \frac{z_{\alpha/2}^2 \sigma^2}{\epsilon^2}" />
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Controls */}
          <div className="space-y-4 bg-[#FAF9F6] p-4 rounded-sm border border-[#E5E3E0]">
            <div>
              <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
                <span>容许误差 <MathFormula math="\epsilon" /></span>
                <span className="font-mono text-[#1A1A1A] font-bold">{epsilon}</span>
              </div>
              <input
                type="range"
                min="0.001"
                max="0.05"
                step="0.001"
                value={epsilon}
                onChange={(e) => setEpsilon(parseFloat(e.target.value))}
                className="w-full accent-[#1A1A1A]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
                <span>置信水平 <MathFormula math="1-\alpha" /></span>
                <span className="font-mono text-[#1A1A1A] font-bold">{(confidence * 100).toFixed(0)}%</span>
              </div>
              <select
                value={confidence}
                onChange={(e) => setConfidence(parseFloat(e.target.value))}
                className="w-full bg-white border border-[#D1CECA] rounded-sm px-3 py-1.5 text-xs text-[#2D2D2B] font-medium focus:ring-1 focus:ring-[#1A1A1A]"
              >
                <option value={0.90}>90% (α = 0.10)</option>
                <option value={0.95}>95% (α = 0.05)</option>
                <option value={0.99}>99% (α = 0.01)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-[#2D2D2B] mb-1">
                <span>总体方差 <MathFormula math="\sigma^2" /></span>
                <span className="font-mono text-[#1A1A1A] font-bold">{variance}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="5.0"
                step="0.05"
                value={variance}
                onChange={(e) => setVariance(parseFloat(e.target.value))}
                className="w-full accent-[#1A1A1A]"
              />
            </div>
          </div>

          {/* Results Comparison Slices */}
          <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Chebyshev Result */}
            <div className="bg-[#FAF9F6] p-4 rounded-sm border border-[#E5E3E0] flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#8C8A84] uppercase tracking-wider">切比雪夫不等式下界</span>
                <div className="text-2xl font-bold font-mono text-[#2D2D2B] mt-2">
                  <MathFormula math={`N \\ge ${chebyshevN.toLocaleString()}`} />
                </div>
                <p className="text-[11px] text-[#5E5C58] mt-2 leading-relaxed">
                  完全无需假设分布形态（非参数），保证在最坏分布下的绝对上界。
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-[#E5E3E0] text-[10px] font-mono text-[#8C8A84]">
                公式: <MathFormula math="\frac{\sigma^2}{\epsilon^2 \alpha}" />
              </div>
            </div>

            {/* CLT Result */}
            <div className="bg-[#FAF9F6] p-4 rounded-sm border border-[#D1CECA] flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#FF4E00] uppercase tracking-wider">中心极限定理 (CLT) 下界</span>
                <div className="text-2xl font-bold font-mono text-[#1A1A1A] mt-2">
                  <MathFormula math={`N \\ge ${cltN.toLocaleString()}`} />
                </div>
                <p className="text-[11px] text-[#5E5C58] mt-2 leading-relaxed">
                  基于渐进正态分布假设，给出实际抽样调查中精准可行的样本量。
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-[#E5E3E0] text-[10px] font-mono text-[#2D2D2B] flex justify-between items-center">
                <span>保守比率: 切比雪夫是 CLT 的 <b>{conservatismRatio} 倍</b></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Assistant Section Slice */}
      <div className="bg-white rounded-sm p-6 border border-[#D1CECA] space-y-4">
        <div className="flex items-center justify-between border-b border-[#E5E3E0] pb-3">
          <div className="flex items-center gap-2">
            <h3 className="font-serif italic font-medium text-[#2D2D2B] text-lg flex items-center gap-2">
              <Bot className="w-5 h-5 text-[#1A1A1A]" />
              2. AI 概率与统计导师诊断
            </h3>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-1.5 text-[#5E5C58] hover:text-[#1A1A1A] hover:bg-[#FAF9F6] rounded-xs border border-transparent hover:border-[#D1CECA] transition-colors cursor-pointer"
              title="大模型 API-Key 与模型设置"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

          <span
            onClick={() => setShowSettings(!showSettings)}
            className="text-[10px] font-mono text-[#1A1A1A] font-semibold bg-[#FAF9F6] hover:bg-[#F0EFEA] px-2.5 py-1 rounded-xs border border-[#D1CECA] cursor-pointer flex items-center gap-1.5 transition-colors"
          >
            <Cpu className="w-3 h-3 text-[#FF4E00]" />
            {selectedModel}
            {apiKey.trim() ? (
              <span className="text-[#059669] font-bold">● Key已设置</span>
            ) : (
              <span className="text-[#FF4E00] font-bold">○ 需输入Key</span>
            )}
          </span>
        </div>

        {/* LLM Settings Box Dialog */}
        {showSettings && (
          <div className="bg-[#FAF9F6] border border-[#D1CECA] rounded-sm p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-[#E5E3E0] pb-2">
              <div className="font-mono font-bold text-xs text-[#1A1A1A] flex items-center gap-1.5">
                <Settings className="w-4 h-4 text-[#FF4E00]" />
                大模型参数与 API-Key 配置 (用于 GitHub / Netlify 无服务器网页端调用)
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="text-[#8C8A84] hover:text-[#1A1A1A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Model Selection */}
              <div className="space-y-1">
                <label className="text-[11px] font-mono font-bold text-[#5E5C58] flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5 text-[#1A1A1A]" /> 选择大模型 (Model):
                </label>
                <select
                  value={selectedModel}
                  onChange={(e) => setSelectedModel(e.target.value)}
                  className="w-full bg-white border border-[#D1CECA] rounded-xs px-3 py-1.5 text-xs font-mono text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] cursor-pointer"
                >
                  <option value="gemini-2.5-flash">gemini-2.5-flash (Google Gemini 2.5 Flash)</option>
                  <option value="deepseek-v4-pro">deepseek-v4-pro (DeepSeek V4 Pro / Chat)</option>
                </select>
              </div>

              {/* API Key Input */}
              <div className="space-y-1">
                <label className="text-[11px] font-mono font-bold text-[#5E5C58] flex items-center gap-1">
                  <Key className="w-3.5 h-3.5 text-[#1A1A1A]" /> 手工输入 API-Key:
                </label>
                <div className="relative flex items-center">
                  <input
                    type={showKeyPassword ? 'text' : 'password'}
                    placeholder={selectedModel.startsWith('gemini') ? '输入 Gemini API Key (AIzaSy...)' : '输入 DeepSeek API Key (sk-...)'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="w-full bg-white border border-[#D1CECA] rounded-xs pl-3 pr-8 py-1.5 text-xs font-mono text-[#1A1A1A] focus:outline-none focus:ring-1 focus:ring-[#1A1A1A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKeyPassword(!showKeyPassword)}
                    className="absolute right-2 text-[#8C8A84] hover:text-[#1A1A1A] cursor-pointer"
                  >
                    {showKeyPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#E5E3E0]">
              <p className="text-[10px] text-[#8C8A84]">
                🔒 密钥安全: 密码与 Key 仅保存在本机 LocalStorage 中直接发起前端跨域请求，部署至 GitHub / Netlify 完全无需后端支持。
              </p>
              <button
                onClick={handleSaveSettings}
                className="px-4 py-1.5 bg-[#1A1A1A] hover:bg-[#333333] text-[#FAF9F6] text-xs font-mono font-bold rounded-xs flex items-center gap-1 transition-colors cursor-pointer"
              >
                {savedSuccessMsg && <Check className="w-3.5 h-3.5 text-[#059669]" />}
                {savedSuccessMsg ? '已成功保存！' : '确认大模型设置'}
              </button>
            </div>
          </div>
        )}

        {/* Preset Prompt Pills */}
        <div className="flex flex-wrap gap-2">
          {presetQuestions.map((q, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCustomPrompt(q);
                handleFetchAiInsight(q);
              }}
              className="text-xs text-[#2D2D2B] bg-[#FAF9F6] hover:bg-[#1A1A1A] hover:text-[#FAF9F6] px-3 py-1.5 rounded-xs border border-[#D1CECA] transition-colors text-left cursor-pointer"
            >
              💡 {q}
            </button>
          ))}
        </div>

        {/* Question Input */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="输入你的概率统计疑问（如：如何向非统计专业人士解释大数定律？）..."
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleFetchAiInsight()}
            className="flex-1 bg-[#FAF9F6] border border-[#D1CECA] rounded-sm px-4 py-2.5 text-xs text-[#2D2D2B] focus:outline-none focus:ring-1 focus:ring-[#1A1A1A]"
          />
          <button
            onClick={() => handleFetchAiInsight()}
            disabled={isLoadingAi}
            className="px-4 py-2.5 bg-[#1A1A1A] hover:bg-[#333333] text-[#FAF9F6] rounded-sm text-xs font-semibold uppercase tracking-wider shadow-xs flex items-center gap-1.5 transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
          >
            {isLoadingAi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            AI 提问诊断
          </button>
        </div>

        {/* Error notice if any */}
        {aiError && (
          <div className="p-3 bg-[#FAF9F6] text-[#FF4E00] text-xs rounded-sm border border-[#FF4E00] font-medium flex items-center justify-between">
            <span>⚠️ {aiError}</span>
            {!apiKey.trim() && (
              <button
                onClick={() => setShowSettings(true)}
                className="underline font-bold text-xs hover:text-[#1A1A1A] cursor-pointer"
              >
                立即设置 Key
              </button>
            )}
          </div>
        )}

        {/* AI Output Card */}
        {aiResponse && (
          <div className="p-5 bg-[#FAF9F6] rounded-sm border border-[#D1CECA] space-y-2 leading-relaxed text-xs text-[#2D2D2B]">
            <div className="font-serif italic font-medium text-[#2D2D2B] text-sm flex items-center justify-between border-b border-[#E5E3E0] pb-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#FF4E00]" />
                {selectedModel} 导师专家诊断：
              </div>
              <span className="text-[10px] font-mono text-[#8C8A84] font-normal">
                模型: {selectedModel}
              </span>
            </div>
            <div className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#2D2D2B]">
              {aiResponse}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
