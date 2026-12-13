/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import katex from 'katex';

interface LatexRendererProps {
  content: string;
  className?: string;
  displayMode?: boolean;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export const LatexRenderer: React.FC<LatexRendererProps> = ({
  content,
  className = '',
  displayMode = false,
}) => {
  const renderedHtml = useMemo(() => {
    if (!content) return '';

    const cleanMath = (str: string) => {
      return str
        .replace(/([0-9a-zA-Z\)\}])\s*°/g, '$1^\\circ')
        .replace(/\^°/g, '^\\circ')
        .replace(/°/g, '^\\circ');
    };

    // 1. Process mixed text containing $...$ (inline) or $$...$$ (display block)
    if (content.includes('$')) {
      const regex = /(\$\$[\s\S]*?\$\$|\$[\s\S]*?\$)/g;
      const parts = content.split(regex);
      return parts
        .map((part) => {
          if (part.startsWith('$$') && part.endsWith('$$')) {
            const rawMath = part.slice(2, -2);
            const math = cleanMath(rawMath);
            try {
              const rendered = katex.renderToString(math.trim(), {
                displayMode: true,
                throwOnError: false,
              });
              return `<div class="my-3 overflow-x-auto text-center">${rendered}</div>`;
            } catch {
              return escapeHtml(part);
            }
          }
          if (part.startsWith('$') && part.endsWith('$')) {
            const rawMath = part.slice(1, -1);
            const math = cleanMath(rawMath);
            try {
              const rendered = katex.renderToString(math.trim(), {
                displayMode: false,
                throwOnError: false,
              });
              return `<span class="inline-block px-1 align-middle whitespace-nowrap">${rendered}</span>`;
            } catch {
              return escapeHtml(part);
            }
          }
          return escapeHtml(part);
        })
        .join('');
    }

    // 2. If content does NOT contain $, only render as KaTeX if it has explicit LaTeX commands
    //    or looks like a pure math expression (not an English prose sentence or vocabulary phrase).
    const hasLatexMacro = /\\[a-zA-Z]+/.test(content);
    const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
    const looksLikeProse = wordCount >= 3 && /[a-zA-Z]{3,}/.test(content) && !hasLatexMacro;

    if (looksLikeProse) {
      return escapeHtml(content);
    }

    // Check if it is a pure single-word or hyphenated English vocabulary term (e.g., "non-zero", "set", "factor")
    const isPlainEnglishTerm = /^[a-zA-Z0-9\s\-']+$/i.test(content) && !/[=<>+\^_{}*\/]/.test(content) && !hasLatexMacro;
    if (isPlainEnglishTerm) {
      return escapeHtml(content);
    }

    const hasMathSymbols = /[\^_{}=<>+*/]/.test(content);
    const hasDegree = content.includes('°');

    if (hasLatexMacro || hasMathSymbols || hasDegree) {
      try {
        const math = cleanMath(content.trim());
        return katex.renderToString(math, {
          displayMode: displayMode,
          throwOnError: false,
        });
      } catch {
        return escapeHtml(content);
      }
    }

    return escapeHtml(content);
  }, [content, displayMode]);

  return (
    <span
      className={`leading-relaxed text-slate-100 ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
};
