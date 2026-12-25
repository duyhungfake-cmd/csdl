/**
 * Bộ phân tích cú pháp (Parser), thực thi (Evaluator), chấm bài theo ngữ nghĩa (Semantic Grader)
 * và hiển thị công thức toán học (Typesetter) cho Đại số Quan hệ — CSDL SC6206.
 * Hỗ trợ chạy cả trên trình duyệt (window.RA_ENGINE) lẫn Node.js (module.exports) để kiểm thử tự động.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.RA_ENGINE = api;
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  // ---------------- Utilities ----------------

  function normalizeText(val) {
    if (val === null || val === undefined) return '';
    return String(val).normalize('NFC').trim().toLowerCase();
  }

  function valuesEqual(a, b) {
    if (typeof a === 'number' && typeof b === 'number') {
      return Math.abs(a - b) < 1e-9;
    }
    const na = Number(a);
    const nb = Number(b);
    if (
      a !== '' &&
      b !== '' &&
      typeof a !== 'boolean' &&
      typeof b !== 'boolean' &&
      !Number.isNaN(na) &&
      !Number.isNaN(nb) &&
      String(a).trim() !== '' &&
      String(b).trim() !== ''
    ) {
      return Math.abs(na - nb) < 1e-9;
    }
    return normalizeText(a) === normalizeText(b);
  }

  function compareValues(a, b) {
    const na = Number(a);
    const nb = Number(b);
    const aNum = typeof a === 'number' || (typeof a === 'string' && a.trim() !== '' && !Number.isNaN(na));
    const bNum = typeof b === 'number' || (typeof b === 'string' && b.trim() !== '' && !Number.isNaN(nb));
    if (aNum && bNum) {
      if (Math.abs(na - nb) < 1e-9) return 0;
      return na < nb ? -1 : 1;
    }
    const sa = normalizeText(a);
    const sb = normalizeText(b);
    if (sa === sb) return 0;
    return sa < sb ? -1 : 1;
  }

  function tupleKey(row, cols) {
    return cols
      .map((c) => {
        const v = row[c.key];
        if (typeof v === 'number') return 'N:' + v;
        return 'S:' + normalizeText(v);
      })
      .join('\u001f');
  }

  function dedupeRows(rows, cols) {
    const seen = new Set();
    const out = [];
    for (const r of rows) {
      const k = tupleKey(r, cols);
      if (!seen.has(k)) {
        seen.add(k);
        out.push(r);
      }
    }
    return out;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------------- Condition Parser ----------------

  function tokenizeCondition(input) {
    const tokens = [];
    let i = 0;
    const len = input.length;

    while (i < len) {
      const ch = input[i];

      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      // String literal: '...', "...", ‘...’, “...”
      if (ch === "'" || ch === '"' || ch === '‘' || ch === '“') {
        const closeMap = { "'": "'", '"': '"', '‘': '’', '“': '”' };
        const endChar = closeMap[ch];
        let j = i + 1;
        let str = '';
        let closed = false;
        while (j < len) {
          if (input[j] === '\\' && j + 1 < len) {
            str += input[j + 1];
            j += 2;
            continue;
          }
          if (input[j] === endChar || (endChar === '’' && input[j] === "'") || (endChar === '”' && input[j] === '"')) {
            closed = true;
            j++;
            break;
          }
          str += input[j];
          j++;
        }
        if (!closed) {
          throw new Error(`Thiếu dấu đóng nháy cho chuỗi "${str}" trong điều kiện.`);
        }
        tokens.push({ type: 'STRING', value: str });
        i = j;
        continue;
      }

      // Parentheses
      if (ch === '(' || ch === ')') {
        tokens.push({ type: ch, value: ch });
        i++;
        continue;
      }

      // Two-char comparison / logic operators
      const two = input.slice(i, i + 2);
      if (two === '<=' || two === '>=' || two === '!=' || two === '<>' || two === '==') {
        const norm = two === '<=' ? '≤' : two === '>=' ? '≥' : two === '==' ? '=' : '≠';
        tokens.push({ type: 'CMP', value: norm });
        i += 2;
        continue;
      }
      if (two === '&&') {
        tokens.push({ type: 'AND', value: '∧' });
        i += 2;
        continue;
      }
      if (two === '||') {
        tokens.push({ type: 'OR', value: '∨' });
        i += 2;
        continue;
      }

      // Single-char operators
      if (ch === '∧' || ch === '^' || ch === '&') {
        tokens.push({ type: 'AND', value: '∧' });
        i++;
        continue;
      }
      if (ch === '∨' || ch === '|') {
        tokens.push({ type: 'OR', value: '∨' });
        i++;
        continue;
      }
      if (ch === '¬' || ch === '!' || ch === '~') {
        tokens.push({ type: 'NOT', value: '¬' });
        i++;
        continue;
      }
      if (ch === '=' || ch === '≠' || ch === '<' || ch === '>' || ch === '≤' || ch === '≥') {
        tokens.push({ type: 'CMP', value: ch });
        i++;
        continue;
      }

      // Number (including negative number when unary)
      const prev = tokens[tokens.length - 1];
      const canBeUnaryMinus = !prev || ['(', 'AND', 'OR', 'NOT', 'CMP'].includes(prev.type);
      if (/[0-9]/.test(ch) || (ch === '-' && canBeUnaryMinus && /[0-9]/.test(input[i + 1] || ''))) {
        let j = i;
        if (input[j] === '-') j++;
        while (j < len && /[0-9.]/.test(input[j])) j++;
        const raw = input.slice(i, j);
        const num = Number(raw);
        if (Number.isNaN(num)) {
          throw new Error(`Số không hợp lệ "${raw}" trong điều kiện.`);
        }
        tokens.push({ type: 'NUMBER', value: num });
        i = j;
        continue;
      }

      // Identifier (attribute, Table.Attr, or AND/OR/NOT)
      if (/[\p{L}_]/u.test(ch)) {
        let j = i;
        while (j < len && /[\p{L}\p{N}_.]/u.test(input[j])) j++;
        const word = input.slice(i, j);
        const upper = word.toUpperCase();
        if (upper === 'AND') {
          tokens.push({ type: 'AND', value: '∧' });
        } else if (upper === 'OR') {
          tokens.push({ type: 'OR', value: '∨' });
        } else if (upper === 'NOT') {
          tokens.push({ type: 'NOT', value: '¬' });
        } else {
          tokens.push({ type: 'IDENT', value: word });
        }
        i = j;
        continue;
      }

      throw new Error(`Ký tự không hợp lệ "${ch}" trong biểu thức điều kiện "${input}".`);
    }

    return tokens;
  }

  function parseCondition(input) {
    const trimmed = input.trim();
    if (!trimmed) {
      throw new Error('Điều kiện trong phép chọn σ (hoặc kết nối ⋈) đang bị bỏ trống.');
    }
    const tokens = tokenizeCondition(trimmed);
    let pos = 0;

    function peek() {
      return tokens[pos];
    }
    function consume() {
      return tokens[pos++];
    }

    function parseOr() {
      let left = parseAnd();
      while (peek() && peek().type === 'OR') {
        consume();
        const right = parseAnd();
        left = { type: 'OR', left, right };
      }
      return left;
    }

    function parseAnd() {
      let left = parseNot();
      while (peek() && peek().type === 'AND') {
        consume();
        const right = parseNot();
        left = { type: 'AND', left, right };
      }
      return left;
    }

    function parseNot() {
      if (peek() && peek().type === 'NOT') {
        consume();
        return { type: 'NOT', operand: parseNot() };
      }
      return parseAtom();
    }

    function parseAtom() {
      if (peek() && peek().type === '(') {
        consume();
        const expr = parseOr();
        if (!peek() || peek().type !== ')') {
          throw new Error('Thiếu dấu đóng ngoặc ")" trong điều kiện.');
        }
        consume();
        return expr;
      }

      const left = parseOperand();
      if (!peek() || peek().type !== 'CMP') {
        throw new Error(`Thiếu phép so sánh (=, ≠, <, >, ≤, ≥) sau "${left.raw}" trong điều kiện.`);
      }
      const op = consume().value;
      const right = parseOperand();
      return { type: 'CMP', op, left, right };
    }

    function parseOperand() {
      const tok = peek();
      if (!tok) {
        throw new Error('Biểu thức điều kiện bị thiếu vế so sánh.');
      }
      if (tok.type === 'IDENT') {
        consume();
        return { kind: 'ATTR', value: tok.value, raw: tok.value };
      }
      if (tok.type === 'STRING') {
        consume();
        return { kind: 'LITERAL', value: tok.value, raw: `'${tok.value}'` };
      }
      if (tok.type === 'NUMBER') {
        consume();
        return { kind: 'LITERAL', value: tok.value, raw: String(tok.value) };
      }
      throw new Error(`Không hiểu thành phần "${tok.value}" trong điều kiện.`);
    }

    const ast = parseOr();
    if (pos < tokens.length) {
      throw new Error(`Thừa ký tự "${tokens[pos].value}" trong điều kiện. (Có thể bạn quên dấu ∧ hoặc ∨?)`);
    }
    return ast;
  }

  // ---------------- Expression Lexer & Parser ----------------

  function readBalanced(str, startIdx, openCh, closeCh) {
    let depth = 0;
    let i = startIdx;
    let inQuote = null;
    const closeMap = { "'": "'", '"': '"', '‘': '’', '“': '”' };

    while (i < str.length) {
      const ch = str[i];
      if (inQuote) {
        if (ch === '\\' && i + 1 < str.length) {
          i += 2;
          continue;
        }
        if (
          ch === inQuote ||
          (inQuote === '’' && ch === "'") ||
          (inQuote === '”' && ch === '"')
        ) {
          inQuote = null;
        }
        i++;
        continue;
      }
      if (ch === "'" || ch === '"' || ch === '‘' || ch === '“') {
        inQuote = closeMap[ch];
        i++;
        continue;
      }
      if (ch === openCh) depth++;
      else if (ch === closeCh) {
        depth--;
        if (depth === 0) {
          return {
            content: str.slice(startIdx + 1, i),
            nextIndex: i + 1
          };
        }
      }
      i++;
    }
    throw new Error(`Thiếu dấu đóng "${closeCh}" cho cặp "${openCh}...${closeCh}".`);
  }

  function readSubscriptAfterOperator(str, startIdx, opSymbol) {
    let i = startIdx;
    while (i < str.length && /\s/.test(str[i])) i++;

    // Case 1: _{...}
    if (str[i] === '_' && str[i + 1] === '{') {
      return readBalanced(str, i + 1, '{', '}');
    }
    // Case 2: {...}
    if (str[i] === '{') {
      return readBalanced(str, i, '{', '}');
    }
    // Case 3: [...]
    if (str[i] === '[') {
      return readBalanced(str, i, '[', ']');
    }
    // Case 4: Bare subscript up to "(" (e.g. ΠHo, Ten(SV) or σDiem < 4(KQ))
    if (opSymbol !== '⋈') {
      let j = i;
      let inQuote = null;
      const closeMap = { "'": "'", '"': '"', '‘': '’', '“': '”' };
      while (j < str.length) {
        const ch = str[j];
        if (inQuote) {
          if (ch === inQuote || (inQuote === '’' && ch === "'") || (inQuote === '”' && ch === '"')) {
            inQuote = null;
          }
          j++;
          continue;
        }
        if (ch === "'" || ch === '"' || ch === '‘' || ch === '“') {
          inQuote = closeMap[ch];
          j++;
          continue;
        }
        if (ch === '(') {
          const content = str.slice(i, j).trim();
          if (!content) {
            throw new Error(`Thiếu danh sách thuộc tính hoặc điều kiện ngay sau phép toán "${opSymbol}".`);
          }
          return { content, nextIndex: j };
        }
        j++;
      }
      throw new Error(`Thiếu biểu thức quan hệ đặt trong ngoặc (...) sau phép toán "${opSymbol}".`);
    }
    return null;
  }

  function tokenizeRA(input) {
    const tokens = [];
    let i = 0;
    const len = input.length;

    while (i < len) {
      const ch = input[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      if (ch === '(') {
        tokens.push({ type: 'LPAREN', value: '(' });
        i++;
        continue;
      }
      if (ch === ')') {
        tokens.push({ type: 'RPAREN', value: ')' });
        i++;
        continue;
      }

      // Projection
      if (ch === 'Π' || ch === 'π') {
        const sub = readSubscriptAfterOperator(input, i + 1, 'Π');
        tokens.push({ type: 'PROJ', arg: sub.content });
        i = sub.nextIndex;
        continue;
      }

      // Selection
      if (ch === 'σ' || ch === 'Σ') {
        const sub = readSubscriptAfterOperator(input, i + 1, 'σ');
        tokens.push({ type: 'SEL', arg: sub.content });
        i = sub.nextIndex;
        continue;
      }

      // Rename
      if (ch === 'ρ') {
        const sub = readSubscriptAfterOperator(input, i + 1, 'ρ');
        tokens.push({ type: 'RENAME', arg: sub.content });
        i = sub.nextIndex;
        continue;
      }

      // Natural Join / Theta Join
      if (ch === '⋈' || ch === '*') {
        let j = i + 1;
        while (j < len && /\s/.test(input[j])) j++;
        if (input[j] === '_' && input[j + 1] === '{') {
          const sub = readBalanced(input, j + 1, '{', '}');
          tokens.push({ type: 'JOIN', cond: sub.content.trim() || null });
          i = sub.nextIndex;
        } else if (input[j] === '[') {
          const sub = readBalanced(input, j, '[', ']');
          tokens.push({ type: 'JOIN', cond: sub.content.trim() || null });
          i = sub.nextIndex;
        } else {
          tokens.push({ type: 'JOIN', cond: null });
          i++;
        }
        continue;
      }

      if (ch === '×') {
        tokens.push({ type: 'TIMES', value: '×' });
        i++;
        continue;
      }
      if (ch === '÷' || ch === '/') {
        tokens.push({ type: 'DIV', value: '÷' });
        i++;
        continue;
      }
      if (ch === '∩') {
        tokens.push({ type: 'INTER', value: '∩' });
        i++;
        continue;
      }
      if (ch === '∪') {
        tokens.push({ type: 'UNION', value: '∪' });
        i++;
        continue;
      }
      if (ch === '−' || ch === '–' || ch === '-') {
        tokens.push({ type: 'DIFF', value: '−' });
        i++;
        continue;
      }

      // Identifiers or keyword operators (pi, sigma, rho, union, intersect, minus, join)
      if (/[\p{L}_]/u.test(ch)) {
        let j = i;
        while (j < len && /[\p{L}\p{N}_]/u.test(input[j])) j++;
        const word = input.slice(i, j);
        const lower = word.toLowerCase();

        // Check if keyword followed by subscript or '('
        const nextChar = input.slice(j).trimStart()[0];
        if ((lower === 'pi' || lower === 'proj') && (nextChar === '_' || nextChar === '[' || nextChar === '{')) {
          const sub = readSubscriptAfterOperator(input, j, 'Π');
          tokens.push({ type: 'PROJ', arg: sub.content });
          i = sub.nextIndex;
          continue;
        }
        if ((lower === 'sigma' || lower === 'sel') && (nextChar === '_' || nextChar === '[' || nextChar === '{')) {
          const sub = readSubscriptAfterOperator(input, j, 'σ');
          tokens.push({ type: 'SEL', arg: sub.content });
          i = sub.nextIndex;
          continue;
        }
        if ((lower === 'rho' || lower === 'rename') && (nextChar === '_' || nextChar === '[' || nextChar === '{')) {
          const sub = readSubscriptAfterOperator(input, j, 'ρ');
          tokens.push({ type: 'RENAME', arg: sub.content });
          i = sub.nextIndex;
          continue;
        }
        if (lower === 'union') {
          tokens.push({ type: 'UNION', value: '∪' });
          i = j;
          continue;
        }
        if (lower === 'intersect') {
          tokens.push({ type: 'INTER', value: '∩' });
          i = j;
          continue;
        }
        if (lower === 'minus' || lower === 'diff') {
          tokens.push({ type: 'DIFF', value: '−' });
          i = j;
          continue;
        }
        if (lower === 'join') {
          tokens.push({ type: 'JOIN', cond: null });
          i = j;
          continue;
        }
        if (lower === 'cross') {
          tokens.push({ type: 'TIMES', value: '×' });
          i = j;
          continue;
        }

        tokens.push({ type: 'IDENT', value: word });
        i = j;
        continue;
      }

      throw new Error(`Không nhận diện được ký hiệu "${ch}" trong biểu thức đại số quan hệ.`);
    }

    return tokens;
  }

  function parseSingleExpression(input) {
    const tokens = tokenizeRA(input);
    if (tokens.length === 0) {
      throw new Error('Biểu thức đang trống.');
    }

    let pos = 0;
    function peek() {
      return tokens[pos];
    }
    function consume() {
      return tokens[pos++];
    }

    // Precedence (low to high):
    // 1. Set Ops: ∪, −, ∩
    // 2. Join / Product / Division: *, ⋈, ×, ÷
    // 3. Unary Ops: Π, σ, ρ
    // 4. Primary: (Expr), RelationName

    function parseSetOp() {
      let left = parseJoinDiv();
      while (peek() && (peek().type === 'UNION' || peek().type === 'DIFF' || peek().type === 'INTER')) {
        const op = consume();
        const right = parseJoinDiv();
        left = { type: op.type, left, right };
      }
      return left;
    }

    function parseJoinDiv() {
      let left = parseUnary();
      while (peek() && (peek().type === 'JOIN' || peek().type === 'TIMES' || peek().type === 'DIV')) {
        const op = consume();
        const right = parseUnary();
        if (op.type === 'JOIN') {
          left = {
            type: 'JOIN',
            condAst: op.cond ? parseCondition(op.cond) : null,
            condRaw: op.cond,
            left,
            right
          };
        } else {
          left = { type: op.type, left, right };
        }
      }
      return left;
    }

    function parseUnary() {
      const tok = peek();
      if (!tok) {
        throw new Error('Thiếu biểu thức quan hệ ở cuối câu lệnh.');
      }
      if (tok.type === 'PROJ') {
        consume();
        const attrs = tok.arg
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
        if (attrs.length === 0) {
          throw new Error('Phép chiếu Π cần ít nhất một thuộc tính (VD: Π_{Ho, Ten}(SV)).');
        }
        const child = parseUnaryArg('Π');
        return { type: 'PROJ', attrs, child };
      }
      if (tok.type === 'SEL') {
        consume();
        const condAst = parseCondition(tok.arg);
        const child = parseUnaryArg('σ');
        return { type: 'SEL', condAst, condRaw: tok.arg, child };
      }
      if (tok.type === 'RENAME') {
        consume();
        const child = parseUnaryArg('ρ');
        return { type: 'RENAME', arg: tok.arg.trim(), child };
      }
      return parsePrimary();
    }

    function parseUnaryArg(opName) {
      if (!peek()) {
        throw new Error(`Thiếu quan hệ trong ngoặc (...) sau phép toán ${opName}.`);
      }
      if (peek().type === 'LPAREN') {
        return parsePrimary();
      }
      // Allow chained unary without outer parens e.g. Π_{Ho} σ_{...}(SV)
      return parseUnary();
    }

    function parsePrimary() {
      const tok = peek();
      if (!tok) {
        throw new Error('Thiếu tên bảng (quan hệ) hoặc biểu thức trong ngoặc.');
      }
      if (tok.type === 'LPAREN') {
        consume();
        const inner = parseSetOp();
        if (!peek() || peek().type !== 'RPAREN') {
          throw new Error('Thiếu dấu đóng ngoặc ")" trong biểu thức.');
        }
        consume();
        return inner;
      }
      if (tok.type === 'IDENT') {
        consume();
        return { type: 'REL', name: tok.value };
      }
      throw new Error(`Vị trí không hợp lệ cho "${tok.value || tok.type}". Cần tên bảng hoặc dấu "(".`);
    }

    const ast = parseSetOp();
    if (pos < tokens.length) {
      const extra = tokens[pos];
      throw new Error(
        `Thừa thành phần "${extra.value || extra.type}" ở gần cuối biểu thức. Kiểm tra lại dấu ngoặc hoặc toán tử giữa các bảng.`
      );
    }
    return ast;
  }

  function parseProgram(rawText) {
    const cleaned = String(rawText || '').trim();
    if (!cleaned) {
      throw new Error('Hãy nhập hoặc bấm các nút ký hiệu để tạo biểu thức đại số quan hệ.');
    }

    // Split by newlines or ';'
    const lines = cleaned
      .split(/\r?\n|;/)
      .map((l) => l.trim())
      .filter(Boolean);

    const statements = [];
    for (const line of lines) {
      const assignMatch = line.match(/^([\p{L}_][\p{L}\p{N}_]*)\s*(?:←|:=)\s*(.+)$/u);
      if (assignMatch) {
        statements.push({
          type: 'ASSIGN',
          target: assignMatch[1],
          expr: parseSingleExpression(assignMatch[2])
        });
      } else {
        statements.push({
          type: 'EXPR',
          expr: parseSingleExpression(line)
        });
      }
    }
    return statements;
  }

  // ---------------- Evaluator ----------------

  function buildRelationFromSchema(tableDef, rowsData) {
    const cols = tableDef.attrs.map((a) => ({
      name: a.name,
      table: tableDef.name,
      key: `${tableDef.name}.${a.name}`
    }));
    const rows = (rowsData || []).map((r) => {
      const obj = {};
      for (const c of cols) {
        obj[c.key] = r[c.name];
      }
      return obj;
    });
    return { cols, rows: dedupeRows(rows, cols) };
  }

  function resolveColumn(cols, attrRef) {
    const ref = attrRef.trim();
    const dotIdx = ref.indexOf('.');
    if (dotIdx !== -1) {
      const tbl = ref.slice(0, dotIdx).toLowerCase();
      const attr = ref.slice(dotIdx + 1).toLowerCase();
      const matches = cols.filter(
        (c) => (c.table || '').toLowerCase() === tbl && c.name.toLowerCase() === attr
      );
      if (matches.length === 1) return matches[0];
      if (matches.length === 0) {
        const avail = cols.map((c) => (c.table ? `${c.table}.${c.name}` : c.name)).join(', ');
        throw new Error(`Không tìm thấy thuộc tính "${ref}". Các cột hiện có: ${avail}`);
      }
      return matches[0];
    }

    const target = ref.toLowerCase();
    const matches = cols.filter((c) => c.name.toLowerCase() === target);
    if (matches.length === 0) {
      const avail = cols.map((c) => c.name).join(', ');
      throw new Error(`Không tìm thấy thuộc tính "${ref}" trong quan hệ hiện tại. Các cột có sẵn: ${avail}`);
    }
    if (matches.length > 1) {
      const qual = matches.map((c) => `${c.table}.${c.name}`).join(', ');
      throw new Error(
        `Thuộc tính "${ref}" bị trùng tên ở nhiều bảng (${qual}). Hãy dùng kết nối tự nhiên (*) hoặc ghi rõ tên bảng (VD: ${matches[0].table}.${matches[0].name}).`
      );
    }
    return matches[0];
  }

  function evalConditionAst(node, row, cols) {
    if (node.type === 'AND') {
      return evalConditionAst(node.left, row, cols) && evalConditionAst(node.right, row, cols);
    }
    if (node.type === 'OR') {
      return evalConditionAst(node.left, row, cols) || evalConditionAst(node.right, row, cols);
    }
    if (node.type === 'NOT') {
      return !evalConditionAst(node.operand, row, cols);
    }
    if (node.type === 'CMP') {
      const lv =
        node.left.kind === 'ATTR'
          ? row[resolveColumn(cols, node.left.value).key]
          : node.left.value;
      const rv =
        node.right.kind === 'ATTR'
          ? row[resolveColumn(cols, node.right.value).key]
          : node.right.value;

      switch (node.op) {
        case '=':
          return valuesEqual(lv, rv);
        case '≠':
          return !valuesEqual(lv, rv);
        case '<':
          return compareValues(lv, rv) < 0;
        case '>':
          return compareValues(lv, rv) > 0;
        case '≤':
          return compareValues(lv, rv) <= 0;
        case '≥':
          return compareValues(lv, rv) >= 0;
        default:
          throw new Error(`Phép so sánh không hỗ trợ: ${node.op}`);
      }
    }
    throw new Error('Điều kiện không hợp lệ.');
  }

  function validateConditionColumns(node, cols) {
    if (node.type === 'AND' || node.type === 'OR') {
      validateConditionColumns(node.left, cols);
      validateConditionColumns(node.right, cols);
    } else if (node.type === 'NOT') {
      validateConditionColumns(node.operand, cols);
    } else if (node.type === 'CMP') {
      if (node.left.kind === 'ATTR') resolveColumn(cols, node.left.value);
      if (node.right.kind === 'ATTR') resolveColumn(cols, node.right.value);
    }
  }

  function evalAst(node, env) {
    switch (node.type) {
      case 'REL': {
        const key = Object.keys(env).find((k) => k.toLowerCase() === node.name.toLowerCase());
        if (!key) {
          const valid = Object.keys(env).join(', ');
          throw new Error(`Không tồn tại bảng (quan hệ) "${node.name}". Các bảng hiện có: ${valid}`);
        }
        return env[key];
      }

      case 'SEL': {
        const rel = evalAst(node.child, env);
        validateConditionColumns(node.condAst, rel.cols);
        const rows = rel.rows.filter((r) => evalConditionAst(node.condAst, r, rel.cols));
        return { cols: rel.cols, rows };
      }

      case 'PROJ': {
        const rel = evalAst(node.child, env);
        const picked = node.attrs.map((a) => resolveColumn(rel.cols, a));
        // Deduplicate columns if user repeated same attribute
        const seenKeys = new Set();
        const uniqueCols = [];
        for (const c of picked) {
          if (!seenKeys.has(c.key)) {
            seenKeys.add(c.key);
            uniqueCols.push({ name: c.name, table: c.table, key: c.key });
          }
        }
        const rows = rel.rows.map((r) => {
          const nr = {};
          for (const c of uniqueCols) {
            nr[c.key] = r[c.key];
          }
          return nr;
        });
        return { cols: uniqueCols, rows: dedupeRows(rows, uniqueCols) };
      }

      case 'RENAME': {
        const rel = evalAst(node.child, env);
        const spec = node.arg;
        // Support: NewTable(a1, a2) | NewTable | old→new
        const arrowMatch = spec.match(/^([\p{L}\p{N}_]+)\s*(?:→|->)\s*([\p{L}\p{N}_]+)$/u);
        if (arrowMatch) {
          const oldName = arrowMatch[1].toLowerCase();
          const newName = arrowMatch[2];
          let found = false;
          const cols = rel.cols.map((c) => {
            if (c.name.toLowerCase() === oldName) {
              found = true;
              return { name: newName, table: c.table, key: c.key };
            }
            return c;
          });
          if (!found) {
            throw new Error(`Không tìm thấy thuộc tính "${arrowMatch[1]}" để đổi tên.`);
          }
          return { cols, rows: rel.rows };
        }

        const tableAttrsMatch = spec.match(/^([\p{L}_][\p{L}\p{N}_]*)\s*\(([^)]+)\)$/u);
        if (tableAttrsMatch) {
          const newTable = tableAttrsMatch[1];
          const newAttrs = tableAttrsMatch[2].split(',').map((s) => s.trim()).filter(Boolean);
          if (newAttrs.length !== rel.cols.length) {
            throw new Error(
              `Phép đổi tên ρ yêu cầu đúng ${rel.cols.length} tên cột (bạn nhập ${newAttrs.length}).`
            );
          }
          const cols = rel.cols.map((c, idx) => ({
            name: newAttrs[idx],
            table: newTable,
            key: `${newTable}.${newAttrs[idx]}`
          }));
          const rows = rel.rows.map((r) => {
            const nr = {};
            rel.cols.forEach((oldC, idx) => {
              nr[cols[idx].key] = r[oldC.key];
            });
            return nr;
          });
          return { cols, rows: dedupeRows(rows, cols) };
        }

        // Rename table alias only
        const newTable = spec;
        const cols = rel.cols.map((c) => ({
          name: c.name,
          table: newTable,
          key: `${newTable}.${c.name}`
        }));
        const rows = rel.rows.map((r) => {
          const nr = {};
          rel.cols.forEach((oldC, idx) => {
            nr[cols[idx].key] = r[oldC.key];
          });
          return nr;
        });
        return { cols, rows: dedupeRows(rows, cols) };
      }

      case 'TIMES': {
        const left = evalAst(node.left, env);
        const right = evalAst(node.right, env);
        return cartesianProduct(left, right);
      }

      case 'JOIN': {
        const left = evalAst(node.left, env);
        const right = evalAst(node.right, env);

        // Theta join: Cartesian product then select
        if (node.condAst) {
          const prod = cartesianProduct(left, right);
          validateConditionColumns(node.condAst, prod.cols);
          const rows = prod.rows.filter((r) => evalConditionAst(node.condAst, r, prod.cols));
          return { cols: prod.cols, rows };
        }

        // Natural join on common attribute names
        const common = [];
        for (const lc of left.cols) {
          const rc = right.cols.find((c) => c.name.toLowerCase() === lc.name.toLowerCase());
          if (rc) common.push({ lc, rc });
        }

        if (common.length === 0) {
          return cartesianProduct(left, right);
        }

        const rightCommonKeys = new Set(common.map((p) => p.rc.key));
        const rightExtraCols = right.cols.filter((c) => !rightCommonKeys.has(c.key));
        const cols = [
          ...left.cols.map((c) => ({ ...c })),
          ...rightExtraCols.map((c) => ({ ...c }))
        ];

        const rows = [];
        for (const lr of left.rows) {
          for (const rr of right.rows) {
            let match = true;
            for (const pair of common) {
              if (!valuesEqual(lr[pair.lc.key], rr[pair.rc.key])) {
                match = false;
                break;
              }
            }
            if (match) {
              const merged = {};
              for (const lc of left.cols) merged[lc.key] = lr[lc.key];
              for (const rc of rightExtraCols) merged[rc.key] = rr[rc.key];
              rows.push(merged);
            }
          }
        }
        return { cols, rows: dedupeRows(rows, cols) };
      }

      case 'UNION':
      case 'INTER':
      case 'DIFF': {
        const left = evalAst(node.left, env);
        const right = evalAst(node.right, env);
        const opLabel = node.type === 'UNION' ? 'hợp (∪)' : node.type === 'INTER' ? 'giao (∩)' : 'trừ (−)';

        if (left.cols.length !== right.cols.length) {
          const lNames = left.cols.map((c) => c.name).join(', ');
          const rNames = right.cols.map((c) => c.name).join(', ');
          throw new Error(
            `Phép ${opLabel} yêu cầu 2 vế khả hợp (cùng số cột)! Vế trái có ${left.cols.length} cột (${lNames}), vế phải có ${right.cols.length} cột (${rNames}).`
          );
        }

        // Normalize keys using left schema
        const cols = left.cols.map((c) => ({ ...c }));
        const mapRightRow = (rr) => {
          const nr = {};
          cols.forEach((lc, idx) => {
            nr[lc.key] = rr[right.cols[idx].key];
          });
          return nr;
        };

        const rightMapped = right.rows.map(mapRightRow);
        const rightKeySet = new Set(rightMapped.map((r) => tupleKey(r, cols)));

        let rows;
        if (node.type === 'UNION') {
          rows = dedupeRows([...left.rows, ...rightMapped], cols);
        } else if (node.type === 'INTER') {
          rows = dedupeRows(
            left.rows.filter((r) => rightKeySet.has(tupleKey(r, cols))),
            cols
          );
        } else {
          rows = dedupeRows(
            left.rows.filter((r) => !rightKeySet.has(tupleKey(r, cols))),
            cols
          );
        }
        return { cols, rows };
      }

      case 'DIV': {
        const dividend = evalAst(node.left, env); // R(X, Y)
        const divisor = evalAst(node.right, env); // S(Y)

        if (divisor.cols.length === 0) {
          throw new Error('Số chia trong phép chia (÷) phải có ít nhất 1 cột.');
        }

        // Every attribute of S must exist in R
        const yPairs = [];
        for (const sc of divisor.cols) {
          const rc = dividend.cols.find((c) => c.name.toLowerCase() === sc.name.toLowerCase());
          if (!rc) {
            const rNames = dividend.cols.map((c) => c.name).join(', ');
            const sNames = divisor.cols.map((c) => c.name).join(', ');
            throw new Error(
              `Lỗi phép chia (÷): Cột "${sc.name}" của số chia (${sNames}) không có trong số bị chia (${rNames}). Tập cột số chia phải là tập con thực sự của số bị chia!`
            );
          }
          yPairs.push({ rc, sc });
        }

        const yKeySet = new Set(yPairs.map((p) => p.rc.key));
        const xCols = dividend.cols.filter((c) => !yKeySet.has(c.key));
        if (xCols.length === 0) {
          throw new Error(
            'Lỗi phép chia (÷): Số bị chia phải có ít nhất 1 cột KHÔNG nằm trong số chia (VD: Π_{MaSV, MaMH}(KQ) ÷ Π_{MaMH}(MON)).'
          );
        }

        const sCols = yPairs.map((p) => p.sc);
        const requiredYKeys = dedupeRows(divisor.rows, sCols).map((sr) => tupleKey(sr, sCols));

        // Group dividend by X -> Set of Y keys
        const xToRow = new Map();
        const xToYSet = new Map();
        const rYCols = yPairs.map((p) => p.rc);

        for (const r of dividend.rows) {
          const xk = tupleKey(r, xCols);
          if (!xToRow.has(xk)) {
            const xObj = {};
            for (const xc of xCols) xObj[xc.key] = r[xc.key];
            xToRow.set(xk, xObj);
            xToYSet.set(xk, new Set());
          }
          xToYSet.get(xk).add(tupleKey(r, rYCols));
        }

        const resultRows = [];
        for (const [xk, ySet] of xToYSet.entries()) {
          if (requiredYKeys.length > 0 && requiredYKeys.every((yk) => ySet.has(yk))) {
            resultRows.push(xToRow.get(xk));
          }
        }

        return { cols: xCols.map((c) => ({ ...c })), rows: resultRows };
      }

      default:
        throw new Error(`Không hỗ trợ nút cú pháp: ${node.type}`);
    }
  }

  function cartesianProduct(left, right) {
    // Disambiguate keys if same key appears on both sides
    const leftKeys = new Set(left.cols.map((c) => c.key));
    const rightCols = right.cols.map((c, idx) => {
      let key = c.key;
      if (leftKeys.has(key)) {
        key = `${c.key}#R${idx}`;
      }
      return { name: c.name, table: c.table, key, origKey: c.key };
    });

    const cols = [
      ...left.cols.map((c) => ({ name: c.name, table: c.table, key: c.key })),
      ...rightCols.map((c) => ({ name: c.name, table: c.table, key: c.key }))
    ];

    const rows = [];
    for (const lr of left.rows) {
      for (const rr of right.rows) {
        const merged = {};
        for (const lc of left.cols) merged[lc.key] = lr[lc.key];
        for (const rc of rightCols) merged[rc.key] = rr[rc.origKey];
        rows.push(merged);
      }
    }
    return { cols, rows: dedupeRows(rows, cols) };
  }

  function evaluate(exprText, tables, dataset) {
    const statements = parseProgram(exprText);
    const env = {};
    for (const t of tables) {
      env[t.name] = buildRelationFromSchema(t, dataset ? dataset[t.name] : []);
    }

    let lastResult = null;
    for (const stmt of statements) {
      if (stmt.type === 'ASSIGN') {
        const res = evalAst(stmt.expr, env);
        env[stmt.target] = res;
        lastResult = res;
      } else {
        lastResult = evalAst(stmt.expr, env);
      }
    }
    return lastResult;
  }

  // ---------------- Semantic Relation Comparison & Grader ----------------

  function compareRelations(actual, expected) {
    const actualNames = actual.cols.map((c) => c.name.toLowerCase());
    const expectedNames = expected.cols.map((c) => c.name.toLowerCase());

    const actualSet = new Set(actualNames);
    const expectedSet = new Set(expectedNames);

    const missingCols = expected.cols
      .filter((c) => !actualSet.has(c.name.toLowerCase()))
      .map((c) => c.name);
    const extraCols = actual.cols
      .filter((c) => !expectedSet.has(c.name.toLowerCase()))
      .map((c) => c.name);

    if (missingCols.length > 0 || extraCols.length > 0 || actual.cols.length !== expected.cols.length) {
      return {
        equal: false,
        reason: 'schema',
        missingCols,
        extraCols
      };
    }

    // Align actual columns to expected column order so Π_{Ten, Ho} and Π_{Ho, Ten} are recognized fairly!
    const alignedActualCols = expected.cols.map((ec) =>
      actual.cols.find((ac) => ac.name.toLowerCase() === ec.name.toLowerCase())
    );

    const actualRowKeys = new Set(actual.rows.map((r) => tupleKey(r, alignedActualCols)));
    const expectedRowKeys = new Set(expected.rows.map((r) => tupleKey(r, expected.cols)));

    let missingRowCount = 0;
    let extraRowCount = 0;
    for (const k of expectedRowKeys) {
      if (!actualRowKeys.has(k)) missingRowCount++;
    }
    for (const k of actualRowKeys) {
      if (!expectedRowKeys.has(k)) extraRowCount++;
    }

    if (missingRowCount === 0 && extraRowCount === 0) {
      return { equal: true };
    }

    return {
      equal: false,
      reason: 'rows',
      missingRowCount,
      extraRowCount
    };
  }

  function gradeExpression(userExpr, problemSet, question) {
    const datasets = problemSet.datasets && problemSet.datasets.length > 0 ? problemSet.datasets : [{}];
    const acceptedList =
      question.acceptedSolutions && question.acceptedSolutions.length > 0
        ? question.acceptedSolutions
        : [question.solution];

    // Evaluate user expression on primary dataset first
    let primaryUserResult;
    try {
      primaryUserResult = evaluate(userExpr, problemSet.tables, datasets[0]);
    } catch (err) {
      return {
        ok: false,
        correct: false,
        error: err.message,
        userResult: null,
        expectedResult: null
      };
    }

    // Evaluate primary expected reference
    const primaryExpected = evaluate(question.solution, problemSet.tables, datasets[0]);

    // Check against EVERY accepted variant across ALL datasets!
    let matchedVariantIndex = -1;
    let bestDiff = null;

    for (let vIdx = 0; vIdx < acceptedList.length; vIdx++) {
      const refExpr = acceptedList[vIdx];
      let allDatasetsMatch = true;
      let firstDiff = null;

      for (let dIdx = 0; dIdx < datasets.length; dIdx++) {
        const uRes = dIdx === 0 ? primaryUserResult : evaluate(userExpr, problemSet.tables, datasets[dIdx]);
        const eRes =
          dIdx === 0 && vIdx === 0
            ? primaryExpected
            : evaluate(refExpr, problemSet.tables, datasets[dIdx]);
        const cmp = compareRelations(uRes, eRes);
        if (!cmp.equal) {
          allDatasetsMatch = false;
          if (!firstDiff) firstDiff = { ...cmp, datasetIndex: dIdx };
          break;
        }
      }

      if (allDatasetsMatch) {
        matchedVariantIndex = vIdx;
        break;
      }
      if (vIdx === 0) bestDiff = firstDiff;
    }

    if (matchedVariantIndex !== -1) {
      return {
        ok: true,
        correct: true,
        matchedVariantIndex,
        userResult: primaryUserResult,
        expectedResult: primaryExpected,
        message:
          matchedVariantIndex === 0
            ? 'Chính xác! Biểu thức của bạn cho kết quả khớp hoàn toàn trên mọi bộ dữ liệu kiểm thử.'
            : 'Chính xác! Biểu thức của bạn khớp hoàn toàn với phương án hợp lệ của đề bài.'
      };
    }

    // Build clear Vietnamese diagnostic message
    let feedback = 'Kết quả chưa khớp với yêu cầu đề bài.';
    if (bestDiff) {
      if (bestDiff.reason === 'schema') {
        const parts = [];
        if (bestDiff.missingCols.length) parts.push(`thiếu cột: ${bestDiff.missingCols.join(', ')}`);
        if (bestDiff.extraCols.length) parts.push(`dư cột: ${bestDiff.extraCols.join(', ')}`);
        feedback = `Sai danh sách thuộc tính đầu ra (${parts.join('; ')}). Kiểm tra lại phép chiếu Π.`;
      } else if (bestDiff.reason === 'rows') {
        if (bestDiff.datasetIndex > 0) {
          feedback =
            'Đúng trên bộ dữ liệu mẫu 1, nhưng chưa tổng quát trên bộ dữ liệu kiểm thử thứ 2! Hãy kiểm tra lại điều kiện lọc, phép nối hoặc phép chia.';
        } else {
          const parts = [];
          if (bestDiff.missingRowCount > 0) parts.push(`thiếu ${bestDiff.missingRowCount} dòng`);
          if (bestDiff.extraRowCount > 0) parts.push(`dư ${bestDiff.extraRowCount} dòng`);
          feedback = `Đúng tên cột nhưng dữ liệu kết quả chưa khớp (${parts.join(', ')}). Xem bảng so sánh bên dưới để kiểm tra điều kiện σ / nối / phép chia.`;
        }
      }
    }

    return {
      ok: true,
      correct: false,
      diff: bestDiff,
      userResult: primaryUserResult,
      expectedResult: primaryExpected,
      message: feedback
    };
  }

  // ---------------- Typeset HTML & Export Formatters ----------------

  function renderConditionFragmentHtml(text, schemaInfo) {
    let html = '';
    let i = 0;
    const attrSet = schemaInfo ? schemaInfo.attrSet : new Set();

    while (i < text.length) {
      const ch = text[i];
      if (/\s/.test(ch)) {
        html += ch;
        i++;
        continue;
      }
      // Quotes
      if (ch === "'" || ch === '"' || ch === '‘' || ch === '“') {
        const closeMap = { "'": "'", '"': '"', '‘': '’', '“': '”' };
        const end = closeMap[ch];
        let j = i + 1;
        while (j < text.length && text[j] !== end && !(end === '’' && text[j] === "'") && !(end === '”' && text[j] === '"')) {
          j++;
        }
        if (j < text.length) j++;
        html += `<span class="m-str">${escapeHtml(text.slice(i, j))}</span>`;
        i = j;
        continue;
      }
      // Two-char comparison
      const two = text.slice(i, i + 2);
      if (['<=', '>=', '!=', '<>', '==', '&&', '||'].includes(two)) {
        const pretty =
          two === '<=' ? '≤' : two === '>=' ? '≥' : two === '==' ? '=' : two === '&&' ? '∧' : two === '||' ? '∨' : '≠';
        html += `<span class="m-logic">${pretty}</span>`;
        i += 2;
        continue;
      }
      if ('∧∨¬^'.includes(ch)) {
        const pretty = ch === '^' ? '∧' : ch;
        html += `<span class="m-logic">${pretty}</span>`;
        i++;
        continue;
      }
      if ('=≠<>≤≥'.includes(ch)) {
        html += `<span class="m-cmp">${ch}</span>`;
        i++;
        continue;
      }
      if (ch === ',' || ch === '.') {
        html += `<span class="m-punct">${ch}</span>`;
        i++;
        continue;
      }
      if (/[0-9]/.test(ch)) {
        let j = i;
        while (j < text.length && /[0-9.]/.test(text[j])) j++;
        html += `<span class="m-num">${escapeHtml(text.slice(i, j))}</span>`;
        i = j;
        continue;
      }
      if (/[\p{L}_]/u.test(ch)) {
        let j = i;
        while (j < text.length && /[\p{L}\p{N}_]/u.test(text[j])) j++;
        const word = text.slice(i, j);
        const upper = word.toUpperCase();
        if (upper === 'AND' || upper === 'OR' || upper === 'NOT') {
          const pretty = upper === 'AND' ? '∧' : upper === 'OR' ? '∨' : '¬';
          html += `<span class="m-logic">${pretty}</span>`;
        } else if (attrSet.has(word.toLowerCase())) {
          html += `<span class="m-attr">${escapeHtml(word)}</span>`;
        } else {
          html += `<span class="m-ident">${escapeHtml(word)}</span>`;
        }
        i = j;
        continue;
      }
      html += escapeHtml(ch);
      i++;
    }
    return html;
  }

  function renderTypesetHtml(expr, tables) {
    const raw = String(expr || '');
    if (!raw.trim()) {
      return '<span class="m-placeholder">Bấm các nút phép toán &amp; bảng bên dưới để dựng biểu thức — công thức toán học sẽ hiển thị trực tiếp tại đây…</span>';
    }

    const tableSet = new Set((tables || []).map((t) => t.name.toLowerCase()));
    const attrSet = new Set();
    for (const t of tables || []) {
      for (const a of t.attrs || []) {
        attrSet.add(a.name.toLowerCase());
      }
    }
    const schemaInfo = { tableSet, attrSet };

    const lines = raw.split(/\r?\n/);
    return lines
      .map((line) => `<div class="m-line">${renderSingleLineHtml(line, schemaInfo)}</div>`)
      .join('');
  }

  function renderSingleLineHtml(line, schemaInfo) {
    let html = '';
    let i = 0;
    let parenDepth = 0;

    while (i < line.length) {
      const ch = line[i];

      if (/\s/.test(ch)) {
        html += ' ';
        i++;
        continue;
      }

      // Operators with subscript: Π, σ, ρ, ⋈
      if (ch === 'Π' || ch === 'π' || ch === 'σ' || ch === 'Σ' || ch === 'ρ' || ch === '⋈') {
        const displayOp = ch === 'π' ? 'Π' : ch === 'Σ' ? 'σ' : ch;
        const opClass = ch === '⋈' ? 'm-binop' : 'm-op';
        let j = i + 1;
        while (j < line.length && line[j] === ' ') j++;

        let subContent = null;
        let nextIdx = i + 1;

        if (line[j] === '_' && line[j + 1] === '{') {
          try {
            const b = readBalanced(line, j + 1, '{', '}');
            subContent = b.content;
            nextIdx = b.nextIndex;
          } catch (_) {
            // Unclosed brace while user is still typing
            subContent = line.slice(j + 2);
            nextIdx = line.length;
          }
        } else if (line[j] === '[') {
          try {
            const b = readBalanced(line, j, '[', ']');
            subContent = b.content;
            nextIdx = b.nextIndex;
          } catch (_) {
            subContent = line.slice(j + 1);
            nextIdx = line.length;
          }
        }

        if (subContent !== null) {
          const innerHtml = subContent.trim()
            ? renderConditionFragmentHtml(subContent, schemaInfo)
            : '<span class="m-slot">…</span>';
          html += `<span class="m-op-wrap"><span class="${opClass}">${displayOp}</span><sub class="m-sub">${innerHtml}</sub></span>`;
          i = nextIdx;
        } else {
          html += `<span class="${opClass}">${displayOp}</span>`;
          i++;
        }
        continue;
      }

      // Standalone subscript _{...}
      if (ch === '_' && line[i + 1] === '{') {
        try {
          const b = readBalanced(line, i + 1, '{', '}');
          const innerHtml = b.content.trim()
            ? renderConditionFragmentHtml(b.content, schemaInfo)
            : '<span class="m-slot">…</span>';
          html += `<sub class="m-sub">${innerHtml}</sub>`;
          i = b.nextIndex;
        } catch (_) {
          html += `<sub class="m-sub">${escapeHtml(line.slice(i + 2))}</sub>`;
          i = line.length;
        }
        continue;
      }

      // Binary operators
      if ('*×÷∩∪−-←'.includes(ch)) {
        const pretty = ch === '-' ? '−' : ch;
        html += `<span class="m-binop">${pretty}</span>`;
        i++;
        continue;
      }

      // Parentheses with depth color
      if (ch === '(') {
        const cls = `m-paren m-d${parenDepth % 3}`;
        parenDepth++;
        html += `<span class="${cls}">(</span>`;
        i++;
        continue;
      }
      if (ch === ')') {
        parenDepth--;
        const cls = parenDepth < 0 ? 'm-paren m-err' : `m-paren m-d${parenDepth % 3}`;
        html += `<span class="${cls}">)</span>`;
        i++;
        continue;
      }

      // Identifiers (Table names vs intermediate relations)
      if (/[\p{L}_]/u.test(ch)) {
        let j = i;
        while (j < line.length && /[\p{L}\p{N}_]/u.test(line[j])) j++;
        const word = line.slice(i, j);
        if (schemaInfo.tableSet.has(word.toLowerCase())) {
          html += `<span class="m-table">${escapeHtml(word)}</span>`;
        } else {
          html += `<span class="m-ident">${escapeHtml(word)}</span>`;
        }
        i = j;
        continue;
      }

      html += escapeHtml(ch);
      i++;
    }

    return html;
  }

  function toLatex(expr) {
    return String(expr || '')
      .replace(/Π_\{([^}]*)\}/g, '\\Pi_{$1}')
      .replace(/σ_\{([^}]*)\}/g, '\\sigma_{$1}')
      .replace(/ρ_\{([^}]*)\}/g, '\\rho_{$1}')
      .replace(/⋈_\{([^}]*)\}/g, '\\bowtie_{$1}')
      .replace(/Π/g, '\\Pi ')
      .replace(/σ/g, '\\sigma ')
      .replace(/ρ/g, '\\rho ')
      .replace(/⋈/g, '\\bowtie ')
      .replace(/×/g, '\\times ')
      .replace(/÷/g, '\\div ')
      .replace(/∩/g, '\\cap ')
      .replace(/∪/g, '\\cup ')
      .replace(/−/g, '- ')
      .replace(/∧/g, '\\land ')
      .replace(/∨/g, '\\lor ')
      .replace(/¬/g, '\\neg ')
      .replace(/≠/g, '\\neq ')
      .replace(/≤/g, '\\le ')
      .replace(/≥/g, '\\ge ')
      .replace(/←/g, '\\leftarrow ');
  }

  function toPrettyUnicode(expr) {
    return String(expr || '')
      .replace(/Π_\{([^}]*)\}/g, 'Π($1)')
      .replace(/σ_\{([^}]*)\}/g, 'σ($1)')
      .replace(/\s+/g, ' ')
      .trim();
  }

  return {
    parseProgram,
    parseCondition,
    evaluate,
    gradeExpression,
    renderTypesetHtml,
    toLatex,
    toPrettyUnicode
  };
});
