'use strict';

// ============ ADVANCED CODE ANALYSIS ============

// Cyclomatic complexity calculator
function cyclomaticComplexity(code) {
  let complexity = 1; // base
  const patterns = [
    /\bif\s*\(/g, /\belse\s+if\s*\(/g, /\bwhile\s*\(/g, /\bfor\s*\(/g,
    /\bcase\s+/g, /\bcatch\s*\(/g, /\?\s*[^:]+\s*:/g, /&&/g, /\|\|/g,
    /\bternary\b/g
  ];
  for (const p of patterns) {
    const matches = code.match(p);
    if (matches) complexity += matches.length;
  }
  return { complexity, rating: complexity <= 5 ? 'low' : complexity <= 10 ? 'moderate' : complexity <= 20 ? 'high' : 'very-high' };
}

// Halstead metrics
function halsteadMetrics(code) {
  const operators = code.match(/[+\-*/%=<>!&|^~?:;,.(){}[\]]/g) || [];
  const operands = code.match(/[a-zA-Z_][a-zA-Z0-9_]*/g) || [];
  const uniqueOps = new Set(operators).size;
  const uniqueOperands = new Set(operands).size;
  const totalOps = operators.length;
  const totalOperands = operands.length;
  const vocabulary = uniqueOps + uniqueOperands;
  const length = totalOps + totalOperands;
  const volume = length * Math.log2(Math.max(1, vocabulary));
  const difficulty = (uniqueOps / 2) * (totalOperands / Math.max(1, uniqueOperands));
  const effort = difficulty * volume;
  const time = effort / 18;
  const bugs = volume / 3000;
  return { vocabulary, length, volume: Math.round(volume), difficulty: Math.round(difficulty * 100) / 100, effort: Math.round(effort), time: Math.round(time), bugs: Math.round(bugs * 1000) / 1000, uniqueOperators: uniqueOps, uniqueOperands: uniqueOperands };
}

// Maintainability index
function maintainabilityIndex(halstead, cyclomatic, loc) {
  const mi = 171 - 5.2 * Math.log(halstead.volume || 1) - 0.23 * cyclomatic.complexity - 16.2 * Math.log(loc || 1);
  const normalized = Math.max(0, Math.min(100, mi));
  return { index: Math.round(normalized), rating: normalized >= 85 ? 'high' : normalized >= 65 ? 'moderate' : 'low' };
}

// Code smell detection
function detectCodeSmells(code) {
  const smells = [];
  const lines = code.split('\n');
  // Long method
  if (lines.length > 50) smells.push({ type: 'LONG_METHOD', severity: 'medium', message: `Method has ${lines.length} lines (threshold: 50)` });
  // Deep nesting
  let maxNesting = 0;
  let currentNesting = 0;
  for (const line of lines) {
    for (const c of line) { if (c === '{') currentNesting++; if (c === '}') currentNesting--; }
    maxNesting = Math.max(maxNesting, currentNesting);
  }
  if (maxNesting > 4) smells.push({ type: 'DEEP_NESTING', severity: 'high', message: `Maximum nesting depth: ${maxNesting} (threshold: 4)` });
  // Magic numbers
  const magicNumbers = code.match(/\b\d{2,}\b/g) || [];
  const filtered = magicNumbers.filter(n => !['10', '100', '1000', '0', '1', '2'].includes(n));
  if (filtered.length > 3) smells.push({ type: 'MAGIC_NUMBERS', severity: 'low', message: `${filtered.length} magic numbers found` });
  // God class (too many methods)
  const methods = code.match(/\b(function|def|method|public|private|protected)\s+\w+/g) || [];
  if (methods.length > 20) smells.push({ type: 'GOD_CLASS', severity: 'high', message: `${methods.length} methods (threshold: 20)` });
  // Duplicate code (repeated lines)
  const lineCounts = {};
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.length > 10) lineCounts[trimmed] = (lineCounts[trimmed] || 0) + 1;
  }
  const duplicates = Object.entries(lineCounts).filter(([, c]) => c > 2);
  if (duplicates.length > 0) smells.push({ type: 'DUPLICATE_CODE', severity: 'medium', message: `${duplicates.length} duplicated code blocks` });
  // Long parameter list
  const params = code.match(/\([^)]*\)/g) || [];
  for (const p of params) {
    const paramCount = p.split(',').length;
    if (paramCount > 5) smells.push({ type: 'LONG_PARAM_LIST', severity: 'medium', message: `Function has ${paramCount} parameters (threshold: 5)` });
  }
  return smells;
}

// Security vulnerability scoring
function securityScore(issues) {
  const weights = { critical: 25, high: 15, medium: 5, low: 2, info: 1 };
  let score = 100;
  for (const issue of issues) {
    score -= weights[issue.severity] || 1;
  }
  return Math.max(0, Math.min(100, score));
}

// Dependency risk analysis
function dependencyRiskAnalysis(deps) {
  const risks = [];
  const knownVulnerable = ['lodash@4.17.15', 'axios@0.21.1', 'express@4.17.1', 'moment@2.29.1'];
  for (const dep of deps) {
    const key = `${dep.name}@${dep.version}`;
    if (knownVulnerable.includes(key)) {
      risks.push({ dependency: key, risk: 'known-vulnerable', severity: 'critical', cve: 'CVE-XXXX-XXXXX' });
    }
    if (dep.version && dep.version.includes('alpha') || dep.version.includes('beta') || dep.version.includes('rc')) {
      risks.push({ dependency: key, risk: 'pre-release', severity: 'medium', message: 'Using pre-release version' });
    }
  }
  return risks;
}

// Technical debt estimation
function technicalDebt(code, issues) {
  const loc = code.split('\n').length;
  const smellCount = issues.length;
  const complexity = cyclomaticComplexity(code).complexity;
  // Estimate hours of technical debt
  const debtHours = (smellCount * 0.5) + (complexity > 10 ? (complexity - 10) * 0.25 : 0) + (loc > 500 ? (loc - 500) / 100 * 0.5 : 0);
  return { hours: Math.round(debtHours * 10) / 10, rating: debtHours < 4 ? 'low' : debtHours < 16 ? 'moderate' : 'high' };
}

// Code quality metrics
function qualityMetrics(code) {
  const lines = code.split('\n');
  const loc = lines.length;
  const commentLines = lines.filter(l => l.trim().startsWith('//') || l.trim().startsWith('#') || l.trim().startsWith('*')).length;
  const blankLines = lines.filter(l => l.trim() === '').length;
  const codeLines = loc - commentLines - blankLines;
  const commentRatio = loc > 0 ? commentLines / loc : 0;
  const avgLineLength = lines.reduce((a, l) => a + l.length, 0) / Math.max(1, loc);
  return {
    totalLines: loc, codeLines, commentLines, blankLines,
    commentRatio: Math.round(commentRatio * 100) / 100,
    avgLineLength: Math.round(avgLineLength),
    rating: commentRatio >= 0.2 ? 'good' : commentRatio >= 0.1 ? 'moderate' : 'poor'
  };
}

module.exports = { cyclomaticComplexity, halsteadMetrics, maintainabilityIndex, detectCodeSmells, securityScore, dependencyRiskAnalysis, technicalDebt, qualityMetrics };