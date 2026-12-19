const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const advanced = require('./advanced.js');

class CodeAuditor {
  constructor() {
    this.ignoredDirs = ['node_modules', '.git', 'dist', 'build', '.next'];
    this.ignoredFiles = ['package-lock.json', 'yarn.lock', 'p-lock.json'];
  }

  // ============ FILE AUDIT ============
  auditFile(filePath) {
    const result = {
      file: filePath,
      errors: [],
      warnings: [],
      info: []
    };

    if (!fs.existsSync(filePath)) {
      result.errors.push({ type: 'file-not-found', message: 'File does not exist: ' + filePath });
      return result;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    // Check for console.log statements
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.startsWith('console.log')) {
        result.warnings.push({
          type: 'console-log',
          line: i + 1,
          message: 'Console.log statement found',
          severity: 'warning'
        });
      }
    }

    // Check for eval usage
    if (content.includes('eval(')) {
      result.errors.push({
        type: 'eval-usage',
        message: 'eval() usage detected - security risk',
        severity: 'error'
      });
    }

    // Check for TODO/FIXME comments
    const todoRegex = /(\/\/.*)*(TODO|FIXME)/i;
    for (let i = 0; i < lines.length; i++) {
      if (todoRegex.test(lines[i])) {
        result.info.push({
          type: 'todo-comment',
          line: i + 1,
          message: 'TODO or FIXME comment found',
          severity: 'info'
        });
      }
    }

    // Check line length
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].length > 120) {
        result.warnings.push({
          type: 'line-too-long',
          line: i + 1,
          message: 'Line exceeds 120 characters',
          severity: 'warning'
        });
        break; // Only report once per file
      }
    }

    // Check for hardcoded passwords/keys (basic patterns)
    const secretPatterns = [
      /password\s*[:=]\s*['"][^'"]{8,}['"]/i,
      /api[_-]?key\s*[:=]\s*['"][^'"]{16,}['"]/i,
      /secret\s*[:=]\s*['"][^'"]{10,}['"]/i
    ];
    for (const pattern of secretPatterns) {
      if (pattern.test(content)) {
        result.errors.push({
          type: 'hardcoded-secret',
          message: 'Potential hardcoded secret/credential detected',
          severity: 'error'
        });
        break; // Only report once per type
      }
    }

    return result;
  }

  // ============ DIRECTORY AUDIT ============
  auditDirectory(dirPath, options = {}) {
    const result = {
      directory: dirPath,
      filesAudited: 0,
      totalErrors: 0,
      totalWarnings: 0,
      totalInfo: 0,
      errors: [],
      warnings: [],
      info: []
    };

    try {
      const files = this._getFilesRecursive(dirPath, options.extensions);

      for (const file of files) {
        const audit = this.auditFile(file);
        result.filesAudited++;

        for (const err of audit.errors) {
          err.directory = dirPath;
          result.errors.push(err);
          result.totalErrors++;
        }

        for (const warn of audit.warnings) {
          warn.directory = dirPath;
          result.warnings.push(warn);
          result.totalWarnings++;
        }

        for (const inf of audit.info) {
          inf.directory = dirPath;
          result.info.push(inf);
          result.totalInfo++;
        }
      }
    } catch (e) {
      result.errors.push({
        type: 'audit-error',
        message: 'Error auditing directory: ' + e.message,
        severity: 'error'
      });
    }

    return result;
  }

  _getFilesRecursive(dirPath, extensions = []) {
    const files = [];

    try {
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);

        if (entry.isDirectory()) {
          if (!this.ignoredDirs.includes(entry.name)) {
            files.push(...this._getFilesRecursive(fullPath, extensions));
          }
        } else if (entry.isFile()) {
          const shouldInclude = extensions.length === 0 ||
            extensions.some(ext => entry.name.endsWith(ext));
          if (shouldInclude && !this.ignoredFiles.includes(entry.name)) {
            files.push(fullPath);
          }
        }
      }
    } catch (e) {
      // Skip directories that can't be read
    }

    return files;
  }

  // ============ PACKAGE.JSON AUDIT ============
  auditPackageJson(filePath = 'package.json') {
    const result = {
      file: filePath,
      valid: true,
      errors: [],
      warnings: [],
      recommendations: []
    };

    if (!fs.existsSync(filePath)) {
      result.valid = false;
      result.errors.push({ type: 'file-not-found', message: filePath + ' not found' });
      return result;
    }

    const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

    // Check required fields
    const requiredFields = ['name', 'version', 'main', 'license'];
    for (const field of requiredFields) {
      if (!content[field]) {
        result.valid = false;
        result.errors.push({
          type: 'missing-field',
          message: 'Missing required field: ' + field,
          severity: 'error'
        });
      }
    }

    // Check scripts
    if (!content.scripts) {
      result.valid = false;
      result.errors.push({
        type: 'missing-scripts',
        message: 'Missing scripts section',
        severity: 'error'
      });
    } else {
      const requiredScripts = ['test', 'build'];
      for (const script of requiredScripts) {
        if (!content.scripts[script]) {
          result.warnings.push({
            type: 'missing-script',
            message: 'Missing recommended script: ' + script,
            severity: 'warning'
          });
        }
      }
    }

    // Check engines
    if (!content.engines) {
      result.warnings.push({
        type: 'missing-engines',
        message: 'Missing engines field - specify Node.js version',
        severity: 'warning'
      });
    }

    // Check description
    if (!content.description) {
      result.warnings.push({
        type: 'missing-description',
        message: 'Missing description',
        severity: 'warning'
      });
    }

    return result;
  }

  // ============ DEPENDENCY AUDIT ============
  auditDependencies(filePath = 'package.json') {
    const result = {
      file: filePath,
      totalDependencies: 0,
      directDependencies: 0,
      devDependencies: 0,
      vulnerabilities: [],
      outdated: [],
      errors: []
    };

    if (!fs.existsSync(filePath)) {
      result.errors.push({ type: 'file-not-found', message: filePath + ' not found' });
      return result;
    }

    const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

    if (content.dependencies) {
      result.directDependencies = Object.keys(content.dependencies).length;
      result.totalDependencies += result.directDependencies;
    }

    if (content.devDependencies) {
      result.devDependencies = Object.keys(content.devDependencies).length;
      result.totalDependencies += result.devDependencies;
    }

    // Check for known vulnerable packages (basic check)
    const vulnerablePackages = [
      'event-stream', 'event-async', 'flatmap', 'strip-bom'
    ];

    for (const vuln of vulnerablePackages) {
      if (content.dependencies && content.dependencies[vuln]) {
        result.vulnerabilities.push({
          package: vuln,
          severity: 'high',
          message: 'Known vulnerable package detected'
        });
      }
      if (content.devDependencies && content.devDependencies[vuln]) {
        result.vulnerabilities.push({
          package: vuln,
          severity: 'medium',
          message: 'Vulnerable dev dependency detected'
        });
      }
    }

    return result;
  }

  // ============ GENERATE REPORT ============
  generateReport(auditResult, format = 'markdown') {
    switch (format) {
      case 'markdown':
        return this._generateMarkdownReport(auditResult);
      case 'json':
        return this._generateJsonReport(auditResult);
      case 'html':
        return this._generateHtmlReport(auditResult);
      default:
        return this._generateMarkdownReport(auditResult);
    }
  }

  _generateMarkdownReport(auditResult) {
    let md = '# Code Auditor Report\n\n';
    md += `**Directory:** ${auditResult.directory || 'N/A'}\n\n`;
    md += `**Files Audited:** ${auditResult.filesAudited || 0}\n\n`;
    md += `**Health Score:** ${this._calculateHealthScore(auditResult)}\n\n`;

    // Errors section
    if (auditResult.errors.length > 0) {
      md += '## ❌ Errors\n\n';
      for (const err of auditResult.errors) {
        md += `- **${err.type}**: ${err.message} (${err.severity})\n`;
      }
      md += '\n';
    }

    // Warnings section
    if (auditResult.warnings.length > 0) {
      md += '## ⚠️ Warnings\n\n';
      for (const warn of auditResult.warnings) {
        md += `- **${warn.type}**: ${warn.message} (${warn.severity})\n`;
      }
      md += '\n';
    }

    // Info section
    if (auditResult.info.length > 0) {
      md += '## ℹ️ Info\n\n';
      for (const inf of auditResult.info) {
        md += `- **${inf.type}**: ${inf.message} (${inf.severity})\n`;
      }
      md += '\n';
    }

    return md;
  }

  _calculateHealthScore(auditResult) {
    let score = 100;
    const deductions = [];

    for (const err of auditResult.errors) {
      score -= 20;
      deductions.push(err.type);
    }

    for (const warn of auditResult.warnings) {
      score -= 10;
      deductions.push(warn.type);
    }

    return Math.max(0, Math.min(100, score));
  }

  // ============ ADVANCED ANALYSIS ============
  analyzeComplexity(code) {
    return advanced.cyclomaticComplexity(code);
  }

  analyzeHalstead(code) {
    return advanced.halsteadMetrics(code);
  }

  analyzeMaintainability(code) {
    const halstead = advanced.halsteadMetrics(code);
    const cyclomatic = advanced.cyclomaticComplexity(code);
    const loc = code.split('\n').length;
    return advanced.maintainabilityIndex(halstead, cyclomatic, loc);
  }

  detectSmells(code) {
    return advanced.detectCodeSmells(code);
  }

  calculateSecurityScore(issues) {
    return advanced.securityScore(issues);
  }

  analyzeDependencyRisk(deps) {
    return advanced.dependencyRiskAnalysis(deps);
  }

  estimateTechnicalDebt(code, issues) {
    return advanced.technicalDebt(code, issues);
  }

  calculateQualityMetrics(code) {
    return advanced.qualityMetrics(code);
  }

  // Advanced report with all metrics
  generateAdvancedReport(code) {
    const cyclomatic = this.analyzeComplexity(code);
    const halstead = this.analyzeHalstead(code);
    const maintainability = this.analyzeMaintainability(code);
    const smells = this.detectSmells(code);
    const quality = this.calculateQualityMetrics(code);
    const debt = this.estimateTechnicalDebt(code, smells);
    return { cyclomatic, halstead, maintainability, smells, quality, debt };
  }
}

// Export advanced functions too
CodeAuditor.advanced = advanced;

module.exports = CodeAuditor;