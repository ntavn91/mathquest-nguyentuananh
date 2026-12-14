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

const SUPERSCRIPT_MAP: Record<string, string> = {
  '⁰': '0',
  '¹': '1',
  '²': '2',
  '³': '3',
  '⁴': '4',
  '⁵': '5',
  '⁶': '6',
  '⁷': '7',
  '⁸': '8',
  '⁹': '9',
};

const SUBSCRIPT_MAP: Record<string, string> = {
  '₀': '0',
  '₁': '1',
  '₂': '2',
  '₃': '3',
  '₄': '4',
  '₅': '5',
  '₆': '6',
  '₇': '7',
  '₈': '8',
  '₉': '9',
};

/**
 * Replaces √(...) and ∛(...) with balanced-parenthesis \sqrt{...} and \sqrt[3]{...}.
 */
function convertUnicodeRadicals(expr: string): string {
  let out = expr;

  const replaceBalancedRadical = (symbol: string, latexCmd: string) => {
    let idx = out.indexOf(symbol);
    let safety = 0;
    while (idx !== -1 && safety < 30) {
      safety++;
      const after = idx + symbol.length;
      if (out[after] === '(') {
        let depth = 0;
        let end = -1;
        for (let i = after; i < out.length; i++) {
          if (out[i] === '(') depth++;
          else if (out[i] === ')') {
            depth--;
            if (depth === 0) {
              end = i;
              break;
            }
          }
        }
        if (end !== -1) {
          const inner = out.slice(after + 1, end);
          out = out.slice(0, idx) + `${latexCmd}{${inner}}` + out.slice(end + 1);
          idx = out.indexOf(symbol);
          continue;
        }
      }

      // Match single token immediately following radical (e.g., √50, √a, √x^2, √3)
      const tokenMatch = out
        .slice(after)
        .match(/^([0-9]+(?:\.[0-9]+)?|[a-zA-Z](?:_[0-9a-zA-Z]+|\^\{?[0-9a-zA-Z]+\}?)?)/);
      if (tokenMatch) {
        out =
          out.slice(0, idx) +
          `${latexCmd}{${tokenMatch[1]}}` +
          out.slice(after + tokenMatch[1].length);
      } else {
        out = out.slice(0, idx) + `${latexCmd}{\\phantom{x}}` + out.slice(after);
      }
      idx = out.indexOf(symbol);
    }
  };

  replaceBalancedRadical('∛', '\\sqrt[3]');
  replaceBalancedRadical('√', '\\sqrt');
  return out;
}

/**
 * Normalizes a mathematical expression into clean, valid standard KaTeX / LaTeX.
 */
export function normalizeMathToStandardLatex(raw: string): string {
  let s = raw.trim();
  if (!s) return s;

  // 1. Convert unicode superscript runs (², ³, ⁶, etc.) into ^{...} and subscript runs (₁, ₂) into _{...}
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => {
    const digits = [...run].map((ch) => SUPERSCRIPT_MAP[ch] ?? ch).join('');
    return `^{${digits}}`;
  });
  s = s.replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, (run) => {
    const digits = [...run].map((ch) => SUBSCRIPT_MAP[ch] ?? ch).join('');
    return `_{${digits}}`;
  });

  // 2. Convert unit prefixes with powers (e.g., cm^{3}, m^{2}, km^{2}) into upright \text{...}
  s = s.replace(/\b(mm|cm|dm|km|m)\^\{([0-9]+)\}/g, '\\text{$1}^{$2}');

  // 3. Degree & temperature notation
  s = s.replace(/°\s*C\b/g, '^\\circ\\text{C}');
  s = s.replace(/([0-9a-zA-Z\)\}])\s*°/g, '$1^\\circ');
  s = s.replace(/\^°/g, '^\\circ');
  s = s.replace(/°/g, '^\\circ');

  // 4. Escape set braces { ... } when NOT already escaped and NOT part of a LaTeX macro/script
  if (!s.includes('\\{')) {
    s = s.replace(/\{\s*\}/g, '\\{\\,\\}');
    s = s.replace(/\{([^{}]*(?:,|∈|∉|\||\\in|\\notin|\.\.\.)[^{}]*)\}/g, (_m, inner) => {
      return `\\{${inner.replace(/\|/g, '\\mid ')}\\}`;
    });
  }

  // 5. Convert standard set letters N, N*, Z, Q, R inside set definitions or membership expressions
  s = s.replace(/\bN\*\s*=/g, '\\mathbb{N}^* =');
  s = s.replace(/\b([NZQR])\s*=\s*\\\{/g, '\\mathbb{$1} = \\{');
  s = s.replace(/(∈|∉|\\in|\\notin)\s*N\*/g, '$1 \\mathbb{N}^*');
  s = s.replace(/(∈|∉|\\in|\\notin)\s*([NZQR])\b/g, '$1 \\mathbb{$2}');
  s = s.replace(/^N\*$/, '\\mathbb{N}^*');

  // 6. Convert parenthesized exponents like a^(m+n), x^(m·n), 2^(n-1) -> a^{m+n}
  s = s.replace(/\^\(([^()]+)\)/g, '^{$1}');

  // 7. Convert radicals √ and ∛ BEFORE fractions so √3 / 2 becomes \frac{\sqrt{3}}{2}
  s = convertUnicodeRadicals(s);

  // 8. Convert unicode math symbols to standard LaTeX commands
  s = s
    .replace(/\.\.\./g, '\\dots')
    .replace(/×/g, '\\times ')
    .replace(/÷/g, '\\div ')
    .replace(/·/g, '\\cdot ')
    .replace(/≤/g, '\\le ')
    .replace(/≥/g, '\\ge ')
    .replace(/≠/g, '\\ne ')
    .replace(/≈/g, '\\approx ')
    .replace(/±/g, '\\pm ')
    .replace(/∓/g, '\\mp ')
    .replace(/∈/g, '\\in ')
    .replace(/∉/g, '\\notin ')
    .replace(/∩/g, '\\cap ')
    .replace(/∪/g, '\\cup ')
    .replace(/⊂/g, '\\subset ')
    .replace(/∠/g, '\\angle ')
    .replace(/△/g, '\\triangle ')
    .replace(/⊥/g, '\\perp ')
    .replace(/∥/g, '\\parallel ')
    .replace(/∞/g, '\\infty ')
    .replace(/π/g, '\\pi ')
    .replace(/α/g, '\\alpha ')
    .replace(/β/g, '\\beta ')
    .replace(/γ/g, '\\gamma ')
    .replace(/Δ/g, '\\Delta ')
    .replace(/θ/g, '\\theta ')
    .replace(/″/g, "''")
    .replace(/′/g, "'")
    .replace(/−/g, '-');

  // 9. Trig functions (only when not already escaped)
  s = s.replace(/(?<!\\)\b(sin|cos|tan|cot)\b/g, '\\$1');

  // 10. Simple indexed variables like x1, x2, y1, y2 -> x_1, x_2
  s = s.replace(/\b([xyab])([123])\b/g, '$1_$2');

  // 11. Convert slash fractions into standard \frac{num}{den}
  // Skip if expression already uses explicit \frac or \dfrac
  if (!/\\d?frac\b/.test(s)) {
    // 11a. Mixed number like "1 1/2" -> "1\frac{1}{2}"
    s = s.replace(/\b(\d+)\s+(\d+)\/(\d+)\b/g, '$1\\frac{$2}{$3}');

    // 11b. Product with degree numerator over denominator: "(n - 2) \times 180^\circ / n" -> "\frac{(n - 2) \times 180^\circ}{n}"
    s = s.replace(
      /(\([^()]+\)\s*(?:\\times|\\cdot)\s*[0-9]+(?:\^\\circ)?)\s*\/\s*([a-zA-Z0-9]+)/g,
      '\\frac{$1}{$2}'
    );

    // 11c. "(a + b)h / 2" -> "\frac{(a + b)h}{2}"
    s = s.replace(
      /(\([^()]+\)[a-zA-Z])\s*\/\s*([0-9]+|[a-zA-Z]+)/g,
      '\\frac{$1}{$2}'
    );

    // 11d. Parenthesized numerator and/or denominator: (a + c)/(b + d)
    s = s.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, '\\frac{$1}{$2}');

    // 11e. Keep outer exponent if written as (x / y)^n -> \left(\frac{x}{y}\right)^n
    s = s.replace(
      /\(([^()/]+)\s*\/\s*([^()/]+)\)(\^\{?[0-9a-zA-Z+\-]+\}?)/g,
      '\\left(\\frac{$1}{$2}\\right)$3'
    );

    // 11f. (1/3) or (m/n) or (n/180) inside larger expressions
    s = s.replace(
      /\(([+-]?(?:\\sqrt(?:\[\d+\])?\{[^{}]+\}|[0-9a-zA-Z_^{}\\]+))\s*\/\s*([+-]?(?:\\sqrt(?:\[\d+\])?\{[^{}]+\}|[0-9a-zA-Z_^{}\\]+))\)/g,
      '\\frac{$1}{$2}'
    );

    // 11g. (expr) / atom
    s = s.replace(
      /\(([^()]+)\)\s*\/\s*([0-9]+(?:\^\\circ)?|[a-zA-Z]+(?:\^\{?[0-9a-zA-Z]+\}?)?)/g,
      '\\frac{$1}{$2}'
    );

    // 11h. atom / (expr)  e.g. -5/(-8)
    s = s.replace(
      /(?<![\\a-zA-Z])(-?(?:\\sqrt(?:\[\d+\])?\{[^{}]+\}|[0-9]+(?:\^\\circ)?|[a-zA-Z]{1,2}(?:\^\{?[0-9a-zA-Z]+\}?)?))\s*\/\s*\(([^()]+)\)/g,
      '\\frac{$1}{$2}'
    );

    // 11i. atom / atom (never splits a \command thanks to (?<![\\a-zA-Z]))
    const numAtom =
      '(?:\\\\sqrt(?:\\[\\d+\\])?\\{[^{}]+\\}|[0-9]+(?:\\.[0-9]+)?(?:\\^\\\\circ|\\^\\{?[0-9a-zA-Z]+\\}?)?(?:[a-zA-Z]{1,2})?|[A-Za-z]{1,2}(?:_[0-9a-zA-Z]|\\^\\{?[0-9a-zA-Z]+\\}?)?)';
    const denAtom =
      '(?:\\\\sqrt(?:\\[\\d+\\])?\\{[^{}]+\\}|[0-9]+(?:\\.[0-9]+)?(?:\\^\\{?[0-9a-zA-Z]+\\}?)?(?:[a-zA-Z]{1,2})?|[A-Za-z]{1,2}(?:_[0-9a-zA-Z]|\\^\\{?[0-9a-zA-Z]+\\}?)?)';
    const simpleFracRegex = new RegExp(`(?<![\\\\a-zA-Z])(-?${numAtom})\\s*\\/\\s*(${denAtom})(?![a-zA-Z])`, 'g');
    s = s.replace(simpleFracRegex, (_match, num: string, den: string) => {
      if (num.startsWith('-')) {
        return `-\\frac{${num.slice(1)}}{${den}}`;
      }
      return `\\frac{${num}}{${den}}`;
    });
  }

  // 12. Normalize clean spacing around colon division/ratios inside math
  s = s.replace(/\s*:\s*/g, ' : ');

  // 13. Collapse accidental multi-spaces
  s = s.replace(/\s{2,}/g, ' ').trim();

  return s;
}

const EXP_SUFFIX = '(?:[\\^](?:\\([^()]+\\)|[0-9]+|[a-zA-Z])|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)';

// Algebraic factor with optional exponent (e.g., A², π, R^2, b^2, h, a')
const ALG_FACTOR = `(?:[ππαβγΔθ]|[A-Za-z][′']?(?:_[0-9a-zA-Z]+|[12](?![0-9]))?)(?:${EXP_SUFFIX})?`;

// Single math atom for inline prose formula scanning (explicitly prevents 3+ letter English words from starting a match)
const MATH_TERM =
  '(?:' +
  '\\[[^\\[\\]]{1,42}\\]' +
  '|\\([^()]{1,42}\\)(?:' +
  EXP_SUFFIX +
  '|(?:' +
  ALG_FACTOR +
  '){1,4})?' +
  '|[∛√]\\((?:[^()]|\\([^()]*\\)){1,42}\\)' +
  '|[∛√][0-9a-zA-Z]+' +
  EXP_SUFFIX +
  '?' +
  '|\\|[a-zA-Z0-9+\\-\\s]{1,12}\\|(?:[∛√][a-zA-Z0-9]+)?' +
  '|∠[a-zA-Z]{1,4}' +
  '|△[A-Z]{2,4}' +
  '|(?:sin|cos|tan|cot)\\s+[A-Za-zαβγθ]' +
  EXP_SUFFIX +
  '?' +
  '|(?<![a-zA-Z])[A-Za-z]{1,2}\\([a-zA-Z0-9;,\\s+\\-×÷·^²³]{1,24}\\)' +
  '|[0-9]+(?:,[0-9]{3})*(?:\\.[0-9]+|\\(\\.?[0-9]+\\))?(?:°C|°|' +
  EXP_SUFFIX +
  '|(?:' +
  ALG_FACTOR +
  '){1,4})?' +
  '|(?:mm|cm|dm|km|m)[⁰¹²³⁴⁵⁶⁷⁸⁹]+' +
  '|(?<![a-zA-Z])(?![a-zA-Z]{3})(?:[ππαβγΔθ]|[A-Za-z][′\']?(?:_[0-9a-zA-Z]+|[12](?![0-9]))?)(?:\\*|°|' +
  EXP_SUFFIX +
  ')?(?:(?![a-zA-Z]{3})' +
  ALG_FACTOR +
  '){0,3}(?![a-zA-Z])' +
  ')';

const MATH_OP =
  '(?:\\s*(?:=|≠|≤|≥|≈|∈|∉|∩|∪|⊂|⊥|∥|<|>|\\+|\\-|−|×|÷|·|±|∓|\\/|:)\\s*)';

/**
 * Splits plain English + embedded math prose (without $ delimiters) into text & math segments
 * so every embedded formula renders cleanly in KaTeX without mangling English words.
 */
const INLINE_MATH_PATTERNS: RegExp[] = [
  // 1. Set definitions: A = {0, 1, 2, 3, 4}, P = {n ∈ N | n < 6}, D(15) = {1, 3, 5, 15}, CD(24, 28) = {1, 2, 4}
  /\b[A-Z]{1,3}(?:\([^()]{1,24}\))?\*?\s*=\s*\{[^}]{1,68}\}/g,
  // 2. Empty curly braces { }
  /\{\s*\}/g,
  // 3. Equations / inequalities / chained formulas containing strong math relations or operators
  new RegExp(
    `(?<![a-zA-Z0-9_])(?:[+-]?${MATH_TERM})(?:${MATH_OP}[+-]?${MATH_TERM})+(?![a-zA-Z0-9_])`,
    'g'
  ),
  // 4. Mixed numbers like "1 1/2"
  /\b\d+\s+\d+\/\d+\b/g,
  // 5. Radicals like √(a^2 · b), ∛((x + 1)^3), |a|√b, √50
  /(?:\|[a-zA-Z0-9]+\|)?[∛√](?:\((?:[^()]|\([^()]*\))*\)|[0-9a-zA-Z]+)/g,
  // 6. Product of binomials like (A + B)(A - B), (A + B)(A + B)², (A² ∓ AB + B²), (x²)³
  /\([^()]{1,28}\)(?:[\^](?:\([^()]+\)|[0-9]+|[a-zA-Z])|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?\([^()]{1,28}\)(?:[\^](?:\([^()]+\)|[0-9]+|[a-zA-Z])|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?|\([^()]{1,28}\)(?:\^(?:\([^()]+\)|[0-9]+|[a-zA-Z])|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g,
  // 7. Standalone multi-factor powers/monomials/pi products/units: 2^3, 99², 2³, 3A²B, +A²B, -A²B, 25a^2b^2, 2πRh, πRl, cm³, m²
  /(?<![a-zA-Z0-9])[+-]?(?:[0-9]+)?(?:(?:mm|cm|dm|km|m)[⁰¹²³⁴⁵⁶⁷⁸⁹]+|(?:[πa-zA-Z](?:[\^](?:\([^()]+\)|[0-9]+|[a-zA-Z])|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?){1,4})(?![a-zA-Z0-9])/g,
  /(?<![a-zA-Z0-9])-?[0-9]+(?:[\^](?:\([^()]+\)|[0-9]+|[a-zA-Z])|[⁰¹²³⁴⁵⁶⁷⁸⁹]+)(?![a-zA-Z0-9])/g,
  // 8. Coordinates / function calls like O(0; 0), (x; y), (2; -1), (2, 1), P(E), f(x)
  /(?<![a-zA-Z])[A-Z]?\(\s*-?[0-9a-zA-Z]+\s*[;,]\s*-?[0-9a-zA-Z]+\s*\)|\b[fPgQh]\([xEy]\)/g,
  // 9. Repeating decimals like 0.(27)
  /\b\d+\.\(\d+\)/g,
  // 10. Angles, triangles, degrees, temperatures: ∠xOy, △ABC, 90°, n°, 100°C, °C
  /∠[a-zA-Z]{1,4}|△[A-Z]{2,4}|\b\d+(?:\.\d+)?°C\b|°C\b|\b(?:\d+(?:\.\d+)?|[a-zA-Z])°/g,
  // 11. Standalone mathematical Unicode symbols or N*
  /(?<![a-zA-Z])(?:N\*|[∈∉∩∪⊂≤≥≠≈±∓∞ππαβγΔθ″°√∛])(?![a-zA-Z])/g,
  // 12. Standalone relational operators mentioned in definitions (e.g., "using < or >", "relation >", "'='")
  /(?<=[\s('"])[=<>](?=[\s),.;'"])/g,
];

const ALLOWED_MATH_WORDS = new Set([
  'sin',
  'cos',
  'tan',
  'cot',
  'log',
  'lim',
  'max',
  'min',
  'mod',
  'gcd',
  'lcm',
  'deg',
  'cm',
  'mm',
  'dm',
  'km',
]);

function isValidAutoMathMatch(match: string, fullText: string, index: number): boolean {
  const trimmed = match.trim();
  if (!trimmed) return false;

  // Never treat ordinary hyphenated English words as subtraction (e.g., "base-10", "x-axis", "non-zero", "first-degree", "two-digit")
  if (/^[a-zA-Z]{2,}-[a-zA-Z0-9]+$/.test(trimmed)) return false;
  if (/^[xy]-axis$/i.test(trimmed)) return false;
  if (/^[0-9]+-[a-zA-Z]{2,}$/.test(trimmed)) return false;
  if (/^[a-zA-Z]+-[a-zA-Z]{2,}$/.test(trimmed)) return false;

  // Reject plain English word pairs accidentally bridged by ":" or "-" or "/"
  if (
    /^[a-zA-Z]{3,}\s*[:/\-]\s*[a-zA-Z0-9]/.test(trimmed) &&
    !/^(?:sin|cos|tan|cot)\b/.test(trimmed)
  ) {
    return false;
  }
  if (
    /[a-zA-Z0-9]\s*[:/\-]\s*[a-zA-Z]{3,}$/.test(trimmed) &&
    !/\b(?:sin|cos|tan|cot)\b/.test(trimmed)
  ) {
    return false;
  }

  // Strip valid geometry identifiers like ∠xOy, ∠xAy, △ABC before checking for English words
  const withoutGeomNames = trimmed.replace(/[∠△][a-zA-Z]{1,4}/g, '');
  const words = withoutGeomNames.match(/[a-zA-Z]{3,}/g) || [];
  if (words.some((w) => !ALLOWED_MATH_WORDS.has(w))) {
    return false;
  }

  // Reject bare single-letter + hyphenated word prefix (like "n-th")
  if (/^[a-zA-Z]-(?:th|st|nd|rd|axis|intercept|value|coordinate)$/i.test(trimmed)) return false;

  // Guard colons against prose punctuation like "form: a"
  if (trimmed.includes(':')) {
    if (!/[0-9a-zA-Z^)]\s*:\s*[0-9a-zA-Z(]/.test(trimmed)) return false;
    const before = fullText.slice(Math.max(0, index - 2), index);
    if (/[a-zA-Z]$/.test(before)) return false;
  }

  // Reject plain letters/numbers without any math symbol
  if (/^[a-zA-Z0-9.,\s]+$/.test(trimmed)) return false;

  // Reject hyphenated number ranges like "0-9" (keep spaced subtraction "7 - 4")
  if (/^\d+-\d+$/.test(trimmed)) return false;

  // Reject "(1)" or "(a)" alone
  if (/^\([a-zA-Z0-9]+\)$/.test(trimmed)) return false;

  // Ensure balanced parentheses & square brackets
  let pDepth = 0;
  let bDepth = 0;
  for (const ch of trimmed) {
    if (ch === '(') pDepth++;
    else if (ch === ')') pDepth--;
    else if (ch === '[') bDepth++;
    else if (ch === ']') bDepth--;
    if (pDepth < 0 || bDepth < 0) return false;
  }
  if (pDepth !== 0 || bDepth !== 0) return false;

  return true;
}

export interface TextSegment {
  type: 'text' | 'math';
  value: string;
  displayMode?: boolean;
}

/**
 * Finds all non-overlapping math spans in plain text using priority-ordered matchers.
 */
function segmentPlainTextWithMath(text: string): TextSegment[] {
  const candidates: Array<{ start: number; end: number; value: string }> = [];

  for (const baseRegex of INLINE_MATH_PATTERNS) {
    const regex = new RegExp(baseRegex.source, baseRegex.flags);
    let m: RegExpExecArray | null;
    while ((m = regex.exec(text)) !== null) {
      if (!m[0]) {
        regex.lastIndex++;
        continue;
      }
      const start = m.index;
      const end = start + m[0].length;
      if (isValidAutoMathMatch(m[0], text, start)) {
        candidates.push({ start, end, value: m[0] });
      }
    }
  }

  if (candidates.length === 0) {
    return [{ type: 'text', value: text }];
  }

  // Sort by earliest start, then longest span first so composite formulas win over sub-pieces
  candidates.sort((a, b) => a.start - b.start || b.end - a.end);

  const selected: Array<{ start: number; end: number; value: string }> = [];
  let cursor = 0;
  for (const c of candidates) {
    if (c.start >= cursor) {
      selected.push(c);
      cursor = c.end;
    }
  }

  const segments: TextSegment[] = [];
  let pos = 0;
  for (const span of selected) {
    if (span.start > pos) {
      segments.push({ type: 'text', value: text.slice(pos, span.start) });
    }
    segments.push({ type: 'math', value: span.value });
    pos = span.end;
  }
  if (pos < text.length) {
    segments.push({ type: 'text', value: text.slice(pos) });
  }

  return segments;
}

/**
 * Parses content with explicit LaTeX delimiters ($$...$$, \[...\], $...$, \(...\))
 * AND automatically detects embedded plain-text math formulas in non-delimited text.
 */
export function parseContentSegments(content: string, forceDisplayMode = false): TextSegment[] {
  if (!content) return [];

  // 1. Check for explicit LaTeX delimiters: $$...$$, \[...\], $...$, \(...\)
  const explicitDelimiterRegex =
    /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\$(?:\\.|[^$\\])+\$|\\\([\s\S]*?\\\))/g;
  if (explicitDelimiterRegex.test(content)) {
    const parts = content.split(explicitDelimiterRegex);
    const result: TextSegment[] = [];

    for (const part of parts) {
      if (!part) continue;
      if (part.startsWith('$$') && part.endsWith('$$')) {
        result.push({ type: 'math', value: part.slice(2, -2), displayMode: true });
      } else if (part.startsWith('\\[') && part.endsWith('\\]')) {
        result.push({ type: 'math', value: part.slice(2, -2), displayMode: true });
      } else if (part.startsWith('$') && part.endsWith('$')) {
        result.push({ type: 'math', value: part.slice(1, -1), displayMode: false });
      } else if (part.startsWith('\\(') && part.endsWith('\\)')) {
        result.push({ type: 'math', value: part.slice(2, -2), displayMode: false });
      } else {
        result.push(...segmentPlainTextWithMath(part));
      }
    }
    return result;
  }

  // 2. If content contains explicit LaTeX commands without $ delimiters
  const hasLatexMacro = /\\[a-zA-Z]+/.test(content);
  if (hasLatexMacro) {
    return [{ type: 'math', value: content.trim(), displayMode: forceDisplayMode }];
  }

  // 3. Pure plain English vocabulary terms (no math symbols/operators) pass through untouched
  if (/^[a-zA-Z\s\-',.;?!"]+$/.test(content)) {
    return [{ type: 'text', value: content }];
  }

  // 4. Standalone pure math expression (short, no 3+ letter English prose words)
  const trimmed = content.trim();
  const withoutGeom = trimmed.replace(/[∠△][a-zA-Z]{1,4}/g, '');
  const words = withoutGeom.match(/[a-zA-Z]{3,}/g) || [];
  const hasOnlyMathWords = words.every((w) => ALLOWED_MATH_WORDS.has(w));
  const hasMathIndicator = /[=<>≤≥≠≈∈∉∩∪⊂√∛π°±∓×÷·^²³⁴⁵⁶⁷⁸⁹⁰∠△⊥∥∞Δαβγθ+\-*/{}]/.test(trimmed);

  if (hasOnlyMathWords && hasMathIndicator && !/^[0-9]+-[0-9]+$/.test(trimmed)) {
    return [{ type: 'math', value: trimmed, displayMode: forceDisplayMode }];
  }

  // 5. Mixed prose with embedded mathematical formulas -> auto-segment and KaTeX-render each formula
  return segmentPlainTextWithMath(content);
}

/**
 * Renders a content string into standard KaTeX HTML (exported for testing & verification).
 */
export function renderMathContentToHtml(content: string, displayMode = false): string {
  if (!content) return '';

  const segments = parseContentSegments(content, displayMode);
  return segments
    .map((seg) => {
      if (seg.type === 'text') {
        return escapeHtml(seg.value);
      }

      const normalized = normalizeMathToStandardLatex(seg.value);
      const isDisplay = Boolean(seg.displayMode);

      try {
        const rendered = katex.renderToString(normalized, {
          displayMode: isDisplay,
          throwOnError: false,
          strict: 'ignore',
          trust: false,
        });
        if (isDisplay) {
          return `<div class="my-3 overflow-x-auto text-center katex-formula-block">${rendered}</div>`;
        }
        return `<span class="katex-formula-inline">${rendered}</span>`;
      } catch {
        return escapeHtml(seg.value);
      }
    })
    .join('');
}

/**
 * Strips LaTeX delimiters/commands so Web Speech TTS reads math clues cleanly.
 */
export function stripLatexForSpeech(content: string): string {
  return content
    .replace(/\$\$/g, '')
    .replace(/\$/g, '')
    .replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, '$1 over $2')
    .replace(/\\sqrt\[3\]\{([^{}]+)\}/g, 'cube root of $1')
    .replace(/\\sqrt\{([^{}]+)\}/g, 'square root of $1')
    .replace(/\\times/g, ' times ')
    .replace(/\\cdot/g, ' times ')
    .replace(/\\div/g, ' divided by ')
    .replace(/\\le/g, ' less than or equal to ')
    .replace(/\\ge/g, ' greater than or equal to ')
    .replace(/\\ne/g, ' not equal to ')
    .replace(/\\approx/g, ' approximately ')
    .replace(/\\in/g, ' belongs to ')
    .replace(/\\notin/g, ' does not belong to ')
    .replace(/\\pi/g, ' pi ')
    .replace(/\\circ/g, ' degrees ')
    .replace(/\\[a-zA-Z]+/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export const LatexRenderer: React.FC<LatexRendererProps> = ({
  content,
  className = '',
  displayMode = false,
}) => {
  const renderedHtml = useMemo(
    () => renderMathContentToHtml(content, displayMode),
    [content, displayMode]
  );

  return (
    <span
      className={`leading-relaxed text-inherit ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
};
