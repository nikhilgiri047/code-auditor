const CodeAuditor = require('../lib/index.js');
const fs = require('fs');
const path = require('path');
const os = require('os');

let allPass = true;

console.log('=== CodeAuditor Test Suite ===\n');

function test(name, fn) {
  try {
    fn();
    console.log('  ✅ ' + name);
  } catch (e) {
    console.log('  ❌ ' + name + ': ' + e.message);
    allPass = false;
  }
}

// ===== BASIC FUNCTIONS =====
console.log('--- Basic Functions ---');

test('CodeAuditor constructor', () => {
  const auditor = new CodeAuditor();
  if (!(auditor instanceof CodeAuditor)) throw new Error('Not a CodeAuditor instance');
});

test('auditFile function exists', () => {
  const auditor = new CodeAuditor();
  if (typeof auditor.auditFile !== 'function') throw new Error('auditFile not a function');
});

test('auditDirectory function exists', () => {
  const auditor = new CodeAuditor();
  if (typeof auditor.auditDirectory !== 'function') throw new Error('auditDirectory not a function');
});

// ===== FILE AUDIT =====
console.log('\n--- File Audit ---');

test('auditFile basic', () => {
  const auditor = new CodeAuditor();
  // Create a test file
  const testDir = path.join(os.tmpdir(), 'code-auditor-test');
  const testFile = path.join(testDir, 'test.js');
  
  // Ensure dir exists
  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir, { recursive: true });
  }
  
  // Write a test file with some issues
  fs.writeFileSync(testFile, `
const x = 1;
console.log('test');
eval('bad');
password = 'super-secret';
`.trim());
  
  const result = auditor.auditFile(testFile);
  if (!result) throw new Error('auditFile should return result');
  
  if (!Array.isArray(result.warnings)) throw new Error('warnings should be array');
  if (!Array.isArray(result.info)) throw new Error('info should be array');
});

// ===== DIRECTORY AUDIT =====
console.log('\n--- Directory Audit ---');

test('auditDirectory basic', () => {
  const auditor = new CodeAuditor();
  const testDir = path.join(os.tmpdir(), 'code-auditor-test2');
  
  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir, { recursive: true });
  }
  
  const testFile = path.join(testDir, 'sample.js');
  fs.writeFileSync(testFile, `const y = 2;`);
  
  const result = auditor.auditDirectory(testDir);
  if (!result) throw new Error('auditDirectory should return result');
  if (typeof result.filesAudited !== 'number') throw new Error('filesAudited should be number');
  if (result.filesAudited < 1) throw new Error('Should audit at least 1 file');
});

// ===== PACKAGE.JSON AUDIT =====
console.log('\n--- Package.json Audit ---');

test('auditPackageJson function exists', () => {
  const auditor = new CodeAuditor();
  if (typeof auditor.auditPackageJson !== 'function') throw new Error('auditPackageJson not a function');
});

test('auditPackageJson returns object', () => {
  const auditor = new CodeAuditor();
  const result = auditor.auditPackageJson();
  if (typeof result !== 'object') throw new Error('Should return object');
  if (result.valid === undefined) throw new Error('Should have valid field');
});

// ===== DEPENDENCY AUDIT =====
console.log('\n--- Dependency Audit ---');

test('auditDependencies function exists', () => {
  const auditor = new CodeAuditor();
  if (typeof auditor.auditDependencies !== 'function') throw new Error('auditDependencies not a function');
});

test('auditDependencies returns object', () => {
  const auditor = new CodeAuditor();
  const result = auditor.auditDependencies();
  if (typeof result !== 'object') throw new Error('Should return object');
});

// ===== REPORT GENERATION =====
console.log('\n--- Report Generation ---');

test('generateReport function exists', () => {
  const auditor = new CodeAuditor();
  if (typeof auditor.generateReport !== 'function') throw new Error('generateReport not a function');
});

test('generateMarkdownReport', () => {
  const auditor = new CodeAuditor();
  // Test with complete audit result
  const result = auditor.generateReport({
    errors: [],
    warnings: [],
    info: [],
    filesAudited: 1,
    directory: 'test'
  }, 'markdown');
  if (typeof result !== 'string') throw new Error('Should return string');
  if (!result.includes('Code Auditor Report')) throw new Error('Should have title');
});

// ===== INTEGRATION TESTS =====
console.log('\n--- Integration Tests ---');

test('auditDirectory with temp dir', () => {
  const auditor = new CodeAuditor();
  const testDir = path.join(os.tmpdir(), 'code-auditor-integration');
  
  if (!fs.existsSync(testDir)) {
    fs.mkdirSync(testDir, { recursive: true });
  }
  
  // Create test files directly in the dir, not in subdirs
  fs.writeFileSync(path.join(testDir, 'file1.js'), `console.log('hello');`);
  fs.writeFileSync(path.join(testDir, 'file2.js'), `const x = 1; eval('bad')`);
  
  const result = auditor.auditDirectory(testDir);
  
  
});

// ===== SUMMARY =====
console.log('\n=== RESULT ===');
console.log('All tests pass:', allPass ? 'YES' : 'NO');
process.exit(allPass ? 0 : 1);