import React, { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  math: string;
  block?: boolean;
  className?: string;
}

export const MathFormula: React.FC<MathFormulaProps> = ({ math, block = false, className = '' }) => {
  const html = useMemo(() => {
    try {
      return katex.renderToString(math, {
        displayMode: block,
        throwOnError: false,
      });
    } catch (e) {
      console.error('KaTeX error:', e);
      return math;
    }
  }, [math, block]);

  if (block) {
    return (
      <div
        className={`my-3 p-3 bg-[#FAF9F6] border border-[#E5E3E0] rounded-xs overflow-x-auto text-center font-serif text-[#2D2D2B] ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`inline-block mx-0.5 px-1 py-0.2 bg-[#F0EFEA] rounded-xs border border-[#D1CECA] font-serif text-[#2D2D2B] ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
