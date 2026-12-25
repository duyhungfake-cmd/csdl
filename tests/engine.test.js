const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const engine = require('../evaluator.js');

// Load data.js in a simulated browser window global
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data.js'), 'utf8'), sandbox);
const DATA = sandbox.window.RA_DATA;

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  [PASS] ${name}`);
  } catch (err) {
    failed++;
    console.error(`  [FAIL] ${name}\n         ${err.message}`);
  }
}

console.log('1. Checking all 24 built-in problems across all datasets & accepted variants:');
for (const set of DATA.PROBLEM_SETS) {
  for (const q of set.questions) {
    test(`${set.id} (${q.id}) primary solution evaluates non-empty & grades correct`, () => {
      const res = engine.gradeExpression(q.solution, set, q);
      assert.strictEqual(res.ok, true, res.error || 'Should parse & evaluate');
      assert.strictEqual(res.correct, true, res.message || 'Primary solution must be correct');
      assert.ok(res.userResult.rows.length > 0, `Expected non-empty rows on dataset 0 for ${set.id}.${q.id}`);

      // Also verify dataset 1 returns non-empty rows
      const res2 = engine.evaluate(q.solution, set.tables, set.datasets[1]);
      assert.ok(res2.rows.length > 0, `Expected non-empty rows on dataset 1 for ${set.id}.${q.id}`);
    });

    for (let i = 1; i < (q.acceptedSolutions || []).length; i++) {
      test(`${set.id} (${q.id}) accepted variant #${i + 1}`, () => {
        const res = engine.gradeExpression(q.acceptedSolutions[i], set, q);
        assert.strictEqual(res.ok, true, res.error);
        assert.strictEqual(res.correct, true, res.message);
      });
    }
  }
}

console.log('\n2. Checking algebraic equivalence, alternative notations, and bug detection:');
const deMau = DATA.PROBLEM_SETS[0];
const bai2 = DATA.PROBLEM_SETS[2];
const bai3 = DATA.PROBLEM_SETS[3];

test('Selection pushdown & join reordering accepted (De mau c)', () => {
  const q = deMau.questions[2];
  const alt = 'Π_{TenMH, Ten}(MON * σ_{Diem < 4}(KQ) * SV)';
  const res = engine.gradeExpression(alt, deMau, q);
  assert.strictEqual(res.correct, true, res.message);
});

test('Bare textbook subscript notation without _{} works (De mau a, b, c)', () => {
  const qa = deMau.questions[0];
  const qb = deMau.questions[1];
  const qc = deMau.questions[2];
  assert.strictEqual(engine.gradeExpression("ΠHo, Ten(σTenLop = 'CNTT1'(SV))", deMau, qa).correct, true);
  assert.strictEqual(engine.gradeExpression("Π Ho, Ten(σ TenLop = 'CNTT1' ^ Ho = 'Lê'(SV))", deMau, qb).correct, true);
  assert.strictEqual(engine.gradeExpression('ΠTen,TenMH(σDiem <4(SV * KQ * MON ))', deMau, qc).correct, true);
});

test('Multi-line assignment with ← works for division (De mau f)', () => {
  const qf = deMau.questions[5];
  const multi = [
    'R1 ← Π_{MaSV, MaMH}(KQ)',
    'R2 ← Π_{MaMH}(MON)',
    'R3 ← R1 ÷ R2',
    'Π_{Ten}(R3 * SV)'
  ].join('\n');
  const res = engine.gradeExpression(multi, deMau, qf);
  assert.strictEqual(res.correct, true, res.message || res.error);
});

test('Theta-join ⋈_{SV.MaSV = KQ.MaSV} works (De mau d)', () => {
  const qd = deMau.questions[3];
  const expr = "Π_{SV.MaSV, Ten, TenLop}(σ_{TenLop = 'CN05' ∧ Diem > 5}(SV ⋈_{SV.MaSV = KQ.MaSV} KQ))";
  const res = engine.gradeExpression(expr, deMau, qd);
  assert.strictEqual(res.correct, true, res.message || res.error);
});

test('Classic mistake AND on same attribute is caught as wrong (De mau e)', () => {
  const qe = deMau.questions[4];
  const wrong = "Π_{MaSV}(σ_{MaMH = 'IT6006' ∧ MaMH = 'IT5004'}(KQ))";
  const res = engine.gradeExpression(wrong, deMau, qe);
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.correct, false);
  assert.strictEqual(res.userResult.rows.length, 0);
});

test('Missing Nam=2025 filter in divisor of Bai 2 f is caught as wrong', () => {
  const qf = bai2.questions[5];
  const wrong = 'Π_{TenGV}((Π_{MaGV, Thang}(σ_{Nam = 2025 ∧ Sotiet < 30}(GD)) ÷ Π_{Thang}(GD)) * GV)';
  const res = engine.gradeExpression(wrong, bai2, qf);
  assert.strictEqual(res.ok, true);
  assert.strictEqual(res.correct, false);
});

test('Incompatible union/diff arity throws helpful Vietnamese error', () => {
  const qe = bai2.questions[4];
  const bad = 'GV − Π_{MaGV}(σ_{Thang = 9 ∧ Nam = 2026}(GD))';
  const res = engine.gradeExpression(bad, bai2, qe);
  assert.strictEqual(res.ok, false);
  assert.ok(res.error.includes('khả hợp'), `Got: ${res.error}`);
});

test('Invalid division schema throws helpful Vietnamese error', () => {
  const qf = bai3.questions[5];
  const bad = 'Π_{TenNcc}(PHIEUNHAP) ÷ Π_{Mah}(HANG)';
  const res = engine.gradeExpression(bad, bai3, qf);
  assert.strictEqual(res.ok, false);
  assert.ok(res.error.includes('phép chia'), `Got: ${res.error}`);
});

test('Case-insensitive Vietnamese literal matching works (Bai 1 a: Hà Nội vs Hà nội)', () => {
  const bai1 = DATA.PROBLEM_SETS[1];
  const qa = bai1.questions[0];
  const res = engine.gradeExpression("Π_{Ho, Ten}(σ_{Que = 'Hà Nội'}(SV))", bai1, qa);
  assert.strictEqual(res.correct, true, res.message || res.error);
});

test('Typeset HTML & LaTeX render cleanly without crashing', () => {
  const html = engine.renderTypesetHtml("Π_{Ho, Ten}(σ_{TenLop = 'CNTT1'}(SV))", deMau.tables);
  assert.ok(html.includes('m-op') && html.includes('m-sub') && html.includes('m-table'));
  const tex = engine.toLatex("Π_{Ten}((Π_{MaSV, MaMH}(KQ) ÷ Π_{MaMH}(MON)) * SV)");
  assert.ok(tex.includes('\\Pi_{Ten}') && tex.includes('\\div'));
});

console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
