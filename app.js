/**
 * Bộ điều khiển giao diện Luyện tập Đại số Quan hệ — Ôn tập CSDL SC6206
 */
(function () {
  'use strict';

  const DATA = window.RA_DATA;
  const ENGINE = window.RA_ENGINE;
  const STORAGE_KEY = 'csdl_ra_studio_v1';

  const DEFAULT_CUSTOM_SCHEMA_TEXT = [
    'NV(MaNV*, HoTen, GioiTinh, Luong, MaPB)',
    'PB(MaPB*, TenPB, DiaDiem)',
    'DA(MaDA*, TenDA, MaPB)',
    'PHANCONG(MaNV*, MaDA*, SoGio)'
  ].join('\n');

  const DEFAULT_CUSTOM_PROMPT =
    'Nhập đề bài của bạn ở cột bên trái, chỉnh lại bảng/thuộc tính nếu cần, rồi dùng toàn bộ nút ký hiệu để luyện viết biểu thức.';

  // ---------------- State ----------------

  let state = {
    activeSetId: 'de-mau',
    activeQuestionId: 'a',
    answers: {}, // key: `${setId}:${qId}` -> string
    status: {}, // key: `${setId}:${qId}` -> 'correct' | 'wrong'
    autoTemplate: true,
    qualifyAttr: false,
    customSchemaText: DEFAULT_CUSTOM_SCHEMA_TEXT,
    customPrompt: DEFAULT_CUSTOM_PROMPT,
    customValuesText: "'Kỹ thuật', 15000000"
  };

  let undoStack = [];
  let revealedHints = 0;
  let solutionVisible = false;
  let exportMode = 'text';
  let liveValidateTimer = null;
  let toastTimer = null;

  // Timer state (15 minutes = 900s, matching SC6206 Câu 1)
  let timerSeconds = 15 * 60;
  let timerInterval = null;

  // ---------------- DOM References ----------------

  const dom = {
    setTabs: document.getElementById('set-tabs'),
    scorePill: document.getElementById('score-pill'),
    scoreText: document.getElementById('score-text'),
    timerBtn: document.getElementById('timer-btn'),
    timerDisplay: document.getElementById('timer-display'),
    btnInspectData: document.getElementById('btn-inspect-data'),
    btnExportAll: document.getElementById('btn-export-all'),

    schemaDbLabel: document.getElementById('schema-db-label'),
    toggleQualify: document.getElementById('toggle-qualify'),
    customSchemaPanel: document.getElementById('custom-schema-panel'),
    customSchemaInput: document.getElementById('custom-schema-input'),
    btnApplyCustomSchema: document.getElementById('btn-apply-custom-schema'),
    schemaTables: document.getElementById('schema-tables'),

    setSubtitleEyebrow: document.getElementById('set-subtitle-eyebrow'),
    btnResetSet: document.getElementById('btn-reset-set'),
    customPromptPanel: document.getElementById('custom-prompt-panel'),
    customPromptInput: document.getElementById('custom-prompt-input'),
    customValuesInput: document.getElementById('custom-values-input'),
    questionList: document.getElementById('question-list'),

    activeQBadge: document.getElementById('active-q-badge'),
    activeQCat: document.getElementById('active-q-cat'),
    activeQPts: document.getElementById('active-q-pts'),
    activeQPrompt: document.getElementById('active-q-prompt'),
    btnPrevQ: document.getElementById('btn-prev-q'),
    btnNextQ: document.getElementById('btn-next-q'),
    quickValuesWrap: document.getElementById('quick-values-wrap'),
    quickValues: document.getElementById('quick-values'),
    studyControls: document.getElementById('study-controls'),
    btnHint: document.getElementById('btn-hint'),
    btnSolution: document.getElementById('btn-solution'),
    hintDrawer: document.getElementById('hint-drawer'),
    solutionDrawer: document.getElementById('solution-drawer'),

    liveSyntaxPill: document.getElementById('live-syntax-pill'),
    btnCopyRaw: document.getElementById('btn-copy-raw'),
    btnCopyLatex: document.getElementById('btn-copy-latex'),
    mathStage: document.getElementById('math-stage'),
    exprInput: document.getElementById('expr-input'),

    btnRun: document.getElementById('btn-run'),
    btnJumpSlot: document.getElementById('btn-jump-slot'),
    toggleAutoTemplate: document.getElementById('toggle-auto-template'),
    btnUndo: document.getElementById('btn-undo'),
    btnBackspace: document.getElementById('btn-backspace'),
    btnClear: document.getElementById('btn-clear'),

    keypadGroups: document.getElementById('keypad-groups'),
    quickTemplates: document.getElementById('quick-templates'),

    resultCard: document.getElementById('result-card'),
    resultBanner: document.getElementById('result-banner'),
    resultBody: document.getElementById('result-body'),

    dataModal: document.getElementById('data-modal'),
    dataModalEyebrow: document.getElementById('data-modal-eyebrow'),
    dataModalTitle: document.getElementById('data-modal-title'),
    dataModalBody: document.getElementById('data-modal-body'),

    exportModal: document.getElementById('export-modal'),
    exportModeText: document.getElementById('export-mode-text'),
    exportModeLatex: document.getElementById('export-mode-latex'),
    exportOutput: document.getElementById('export-output'),
    btnCopyExport: document.getElementById('btn-copy-export'),

    toast: document.getElementById('toast')
  };

  // ---------------- Helpers ----------------

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        state = { ...state, ...saved };
      }
    } catch (_) {
      // Ignore storage errors
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      // Ignore storage errors
    }
  }

  function showToast(msg) {
    dom.toast.textContent = msg;
    dom.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      dom.toast.classList.remove('show');
    }, 2200);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseCustomSchema(text) {
    const lines = String(text || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const tables = [];

    for (const line of lines) {
      const m = line.match(/^([\p{L}_][\p{L}\p{N}_]*)\s*\(([^)]+)\)$/u);
      if (!m) continue;
      const name = m[1].trim();
      const rawAttrs = m[2]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const attrs = rawAttrs.map((a) => {
        const isPk = a.endsWith('*') || a.startsWith('*');
        const cleanName = a.replace(/\*/g, '').trim();
        return { name: cleanName, desc: isPk ? 'khóa chính' : '', pk: isPk };
      });
      if (attrs.length > 0) {
        tables.push({ name, label: 'Bảng tự tạo', attrs });
      }
    }
    return tables;
  }

  function getActiveSet() {
    if (state.activeSetId === 'custom') {
      const tables = parseCustomSchema(state.customSchemaText);
      const quickVals = String(state.customValuesText || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      return {
        id: 'custom',
        shortTitle: '+ Đề tự do',
        title: 'Chế độ tự do — Tự nhập bảng & đề bài',
        subtitle: 'Tự định nghĩa lược đồ và kiểm tra cú pháp biểu thức ĐSQH',
        dbName: 'TỰ TẠO',
        isCustom: true,
        tables: tables.length > 0 ? tables : parseCustomSchema(DEFAULT_CUSTOM_SCHEMA_TEXT),
        datasets: [{}],
        questions: [
          {
            id: 'custom-1',
            points: 0,
            category: 'Tự do · Kiểm tra cú pháp & lược đồ',
            prompt: state.customPrompt || DEFAULT_CUSTOM_PROMPT,
            quickValues: quickVals,
            solution: '',
            hints: []
          }
        ]
      };
    }
    return DATA.PROBLEM_SETS.find((s) => s.id === state.activeSetId) || DATA.PROBLEM_SETS[0];
  }

  function getActiveQuestion() {
    const set = getActiveSet();
    return set.questions.find((q) => q.id === state.activeQuestionId) || set.questions[0];
  }

  function answerKey(setId, qId) {
    return `${setId}:${qId}`;
  }

  // ---------------- Rendering ----------------

  function renderSetTabs() {
    const sets = [...DATA.PROBLEM_SETS, { id: 'custom', shortTitle: '+ Đề tự do', isCustom: true }];
    dom.setTabs.innerHTML = sets
      .map((s) => {
        const active = s.id === state.activeSetId ? 'active' : '';
        let badgeHtml = '';
        if (!s.isCustom) {
          const solved = s.questions.filter((q) => state.status[answerKey(s.id, q.id)] === 'correct').length;
          const total = s.questions.length;
          const cls = solved === total ? 'set-tab-count complete' : 'set-tab-count';
          badgeHtml = `<span class="${cls}">${solved}/${total}</span>`;
        }
        return `<button type="button" class="set-tab ${active}" data-set-id="${s.id}">${escapeHtml(s.shortTitle)}${badgeHtml}</button>`;
      })
      .join('');

    updateScoreDisplay();
  }

  function updateScoreDisplay() {
    const set = getActiveSet();
    if (set.isCustom) {
      dom.scorePill.classList.add('hidden');
      dom.btnInspectData.classList.add('hidden');
      return;
    }
    dom.scorePill.classList.remove('hidden');
    dom.btnInspectData.classList.remove('hidden');
    const solvedCount = set.questions.filter((q) => state.status[answerKey(set.id, q.id)] === 'correct').length;
    const pts = (solvedCount * 0.5).toFixed(1);
    const maxPts = (set.questions.length * 0.5).toFixed(1);
    dom.scoreText.textContent = `${pts} / ${maxPts}đ`;
  }

  function renderSchemaPalette() {
    const set = getActiveSet();
    dom.schemaDbLabel.textContent = `CSDL: ${set.dbName}`;
    dom.toggleQualify.checked = Boolean(state.qualifyAttr);

    if (set.isCustom) {
      dom.customSchemaPanel.classList.remove('hidden');
      dom.customPromptPanel.classList.remove('hidden');
      if (dom.customSchemaInput.value !== state.customSchemaText) {
        dom.customSchemaInput.value = state.customSchemaText;
      }
      if (dom.customPromptInput.value !== state.customPrompt) {
        dom.customPromptInput.value = state.customPrompt;
      }
      if (dom.customValuesInput.value !== state.customValuesText) {
        dom.customValuesInput.value = state.customValuesText;
      }
    } else {
      dom.customSchemaPanel.classList.add('hidden');
      dom.customPromptPanel.classList.add('hidden');
    }

    dom.schemaTables.innerHTML = set.tables
      .map((tbl) => {
        const attrsHtml = tbl.attrs
          .map((a) => {
            const pkCls = a.pk ? 'is-pk' : '';
            const descHtml = a.desc ? `<span class="attr-desc">${escapeHtml(a.desc)}</span>` : '';
            const titleText = `Chèn thuộc tính ${a.name}${a.pk ? ' (Khóa chính)' : ''}${a.desc ? ' — ' + a.desc : ''}. Giữ Shift khi bấm để chèn ${tbl.name}.${a.name}`;
            return `
              <button
                type="button"
                class="attr-btn ${pkCls}"
                data-insert-attr="${escapeHtml(a.name)}"
                data-table-name="${escapeHtml(tbl.name)}"
                title="${escapeHtml(titleText)}"
              >
                <span class="attr-name">${escapeHtml(a.name)}</span>
                ${descHtml}
              </button>
            `;
          })
          .join('');

        return `
          <div class="schema-table-box">
            <div class="schema-table-head">
              <button
                type="button"
                class="table-btn"
                data-insert-table="${escapeHtml(tbl.name)}"
                title="Bấm để chèn tên bảng ${escapeHtml(tbl.name)}"
              >
                <span>${escapeHtml(tbl.name)}</span>
                <span class="table-btn-tag">Bảng</span>
              </button>
              <span class="schema-table-desc">${escapeHtml(tbl.label)}</span>
            </div>
            <div class="attr-grid">${attrsHtml}</div>
          </div>
        `;
      })
      .join('');
  }

  function renderQuestionList() {
    const set = getActiveSet();
    dom.setSubtitleEyebrow.textContent = set.isCustom
      ? 'Chế độ thực hành tự do'
      : `${set.shortTitle} · ${set.questions.length} ý · 3.0 điểm`;

    dom.btnResetSet.classList.toggle('hidden', Boolean(set.isCustom));

    if (set.isCustom) {
      dom.questionList.innerHTML = '';
      return;
    }

    dom.questionList.innerHTML = set.questions
      .map((q) => {
        const key = answerKey(set.id, q.id);
        const isActive = q.id === state.activeQuestionId;
        const st = state.status[key];
        const hasDraft = Boolean((state.answers[key] || '').trim());
        let statusTag = '';
        if (st === 'correct') {
          statusTag = '<span class="q-status-tag correct">✓ Đúng (+0.5đ)</span>';
        } else if (st === 'wrong') {
          statusTag = '<span class="q-status-tag wrong">• Cần sửa</span>';
        } else if (hasDraft) {
          statusTag = '<span class="q-status-tag">Đang soạn</span>';
        } else {
          statusTag = '<span class="q-status-tag">Chưa làm</span>';
        }

        return `
          <li>
            <button
              type="button"
              class="q-item-btn ${isActive ? 'active' : ''} ${st === 'correct' ? 'status-correct' : ''}"
              data-question-id="${q.id}"
            >
              <span class="q-letter">${st === 'correct' ? '✓' : q.id}</span>
              <span class="q-item-content">
                <span class="q-item-text">${escapeHtml(q.prompt)}</span>
                <span class="q-item-meta">
                  <span>${escapeHtml(q.category)}</span>
                  ${statusTag}
                </span>
              </span>
            </button>
          </li>
        `;
      })
      .join('');
  }

  function renderActiveQuestion() {
    const set = getActiveSet();
    const q = getActiveQuestion();
    const key = answerKey(set.id, q.id);

    dom.activeQBadge.textContent = set.isCustom ? 'Tự do' : `Câu 1 · Ý ${q.id}`;
    dom.activeQCat.textContent = q.category;
    dom.activeQPts.textContent = set.isCustom ? 'Sandbox' : `${q.points}đ`;
    dom.activeQPrompt.textContent = q.prompt;

    const qIdx = set.questions.findIndex((item) => item.id === q.id);
    dom.btnPrevQ.disabled = set.isCustom || qIdx <= 0;
    dom.btnNextQ.disabled = set.isCustom || qIdx >= set.questions.length - 1;

    // Quick values
    const vals = q.quickValues || [];
    if (vals.length > 0) {
      dom.quickValuesWrap.classList.remove('hidden');
      dom.quickValues.innerHTML = vals
        .map(
          (v) =>
            `<button type="button" class="val-chip" data-insert-value="${escapeHtml(v)}" title="Bấm để chèn giá trị ${escapeHtml(v)}">${escapeHtml(v)}</button>`
        )
        .join('');
    } else {
      dom.quickValuesWrap.classList.add('hidden');
      dom.quickValues.innerHTML = '';
    }

    // Study controls (hints & solution)
    dom.studyControls.classList.toggle('hidden', Boolean(set.isCustom));
    revealedHints = 0;
    solutionVisible = false;
    renderStudyDrawers();

    // Load saved draft into editor
    const draft = state.answers[key] || '';
    dom.exprInput.value = draft;
    undoStack = [draft];
    renderMathStage();
    scheduleLiveValidation();

    // Hide previous result card when switching questions
    dom.resultCard.classList.add('hidden');
  }

  function renderStudyDrawers() {
    const set = getActiveSet();
    const q = getActiveQuestion();
    const totalHints = (q.hints || []).length;
    dom.btnHint.textContent = `Gợi ý (${revealedHints}/${totalHints})`;
    dom.btnSolution.textContent = solutionVisible ? 'Ẩn đáp án' : 'Xem đáp án';

    if (revealedHints > 0 && totalHints > 0) {
      dom.hintDrawer.classList.remove('hidden');
      const items = q.hints
        .slice(0, revealedHints)
        .map((h) => `<li>${escapeHtml(h)}</li>`)
        .join('');
      dom.hintDrawer.innerHTML = `<ol class="hint-list">${items}</ol>`;
    } else {
      dom.hintDrawer.classList.add('hidden');
    }

    if (solutionVisible && q.solution) {
      dom.solutionDrawer.classList.remove('hidden');
      const renderedSol = ENGINE.renderTypesetHtml(q.solution, set.tables);
      const noteHtml = q.note ? `<p class="solution-note">${escapeHtml(q.note)}</p>` : '';
      dom.solutionDrawer.innerHTML = `
        <div class="solution-preview-row">
          <div class="solution-math">${renderedSol}</div>
          <button type="button" class="btn btn-outline btn-sm" id="btn-apply-solution">Chép vào khung soạn</button>
        </div>
        ${noteHtml}
      `;
      const applyBtn = document.getElementById('btn-apply-solution');
      if (applyBtn) {
        applyBtn.addEventListener('click', () => {
          pushUndoSnapshot();
          dom.exprInput.value = q.solution;
          onEditorInput();
          dom.exprInput.focus();
          showToast('Đã chép đáp án tham khảo vào khung soạn');
        });
      }
    } else {
      dom.solutionDrawer.classList.add('hidden');
    }
  }

  function renderKeypad() {
    dom.keypadGroups.innerHTML = DATA.SYMBOL_GROUPS.map((grp) => {
      const keysHtml = grp.items
        .map((item) => {
          const title = `${item.desc}${item.shortcut ? ' (' + item.shortcut + ')' : ''}`;
          return `
            <button
              type="button"
              class="sym-key kind-${item.kind}"
              data-sym-id="${item.id}"
              title="${escapeHtml(title)}"
            >
              <span class="sym-main">${escapeHtml(item.label)}</span>
              <span class="sym-sub">${escapeHtml(item.sub)}</span>
            </button>
          `;
        })
        .join('');

      return `
        <div class="keypad-group">
          <div class="keypad-group-head">
            <span class="keypad-group-title">${escapeHtml(grp.title)}</span>
            <span class="keypad-group-hint">${escapeHtml(grp.badge)}</span>
          </div>
          <div class="keypad-grid">${keysHtml}</div>
        </div>
      `;
    }).join('');

    dom.quickTemplates.innerHTML = DATA.QUICK_TEMPLATES.map(
      (tpl) => `
        <button type="button" class="tpl-btn" data-tpl-id="${tpl.id}" title="Chèn khung ${escapeHtml(tpl.name)}">
          <span class="tpl-name">${escapeHtml(tpl.name)}</span>
          <span class="tpl-preview">${escapeHtml(tpl.preview)}</span>
        </button>
      `
    ).join('');
  }

  function renderMathStage() {
    const set = getActiveSet();
    dom.mathStage.innerHTML = ENGINE.renderTypesetHtml(dom.exprInput.value, set.tables);
  }

  function renderRelationTableHtml(rel, emptyText) {
    if (!rel) return '';
    const cols = rel.cols || [];
    const rows = rel.rows || [];
    const thHtml = cols.map((c) => `<th>${escapeHtml(c.name)}</th>`).join('');
    let bodyHtml;
    if (rows.length === 0) {
      bodyHtml = `<tr><td colspan="${Math.max(cols.length, 1)}" class="empty-table-msg">${escapeHtml(
        emptyText || 'Không có dòng nào thỏa mãn (tập rỗng ∅).'
      )}</td></tr>`;
    } else {
      bodyHtml = rows
        .map((r) => {
          const tds = cols.map((c) => `<td>${escapeHtml(r[c.key] ?? '')}</td>`).join('');
          return `<tr>${tds}</tr>`;
        })
        .join('');
    }
    return `
      <div class="data-table-wrap">
        <table class="data-table">
          <thead><tr>${thHtml}</tr></thead>
          <tbody>${bodyHtml}</tbody>
        </table>
      </div>
    `;
  }

  // ---------------- Smart Insertion & Editor Ergonomics ----------------

  function pushUndoSnapshot() {
    const val = dom.exprInput.value;
    if (undoStack[undoStack.length - 1] !== val) {
      undoStack.push(val);
      if (undoStack.length > 80) undoStack.shift();
    }
  }

  function performUndo() {
    if (undoStack.length <= 1) {
      showToast('Không còn thao tác để hoàn tác');
      return;
    }
    undoStack.pop();
    const prev = undoStack[undoStack.length - 1] || '';
    dom.exprInput.value = prev;
    onEditorInput(true);
    dom.exprInput.focus();
  }

  function isInsideProjectionSubscript(text, cursorPos) {
    // Scan backwards to find nearest unmatched '{'
    let depth = 0;
    for (let i = cursorPos - 1; i >= 0; i--) {
      const ch = text[i];
      if (ch === '}') depth++;
      else if (ch === '{') {
        if (depth === 0) {
          // Check operator right before '_{'
          const before = text.slice(Math.max(0, i - 4), i).trimEnd();
          return before.endsWith('Π_') || before.endsWith('π_') || before.endsWith('Π');
        }
        depth--;
      }
    }
    return false;
  }

  function insertSnippet(snippet) {
    const el = dom.exprInput;
    pushUndoSnapshot();

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;
    const selected = val.slice(start, end);

    let inserted = snippet;
    let cursorOffset = inserted.length;

    if (snippet.includes('$1') && snippet.includes('$2')) {
      // e.g. Π_{$1}($2): wrap selection into $2 and put cursor at $1!
      const idx1 = snippet.indexOf('$1');
      inserted = snippet.replace('$1', '').replace('$2', selected);
      cursorOffset = idx1;
    } else if (snippet.includes('$1')) {
      const idx1 = snippet.indexOf('$1');
      inserted = snippet.replace('$1', selected);
      cursorOffset = idx1 + selected.length;
    } else {
      // Remove any extra $n placeholders (e.g. multi-slot templates)
      const firstSlot = snippet.indexOf('$1');
      inserted = snippet.replace(/\$\d+/g, '');
      cursorOffset = firstSlot >= 0 ? firstSlot : inserted.length;
    }

    // Also strip any remaining $3, $4... placeholders cleanly
    const cleanMarkerPos = inserted.indexOf('$');
    if (cleanMarkerPos !== -1) {
      const beforeCursor = inserted.slice(0, cursorOffset).replace(/\$\d+/g, '');
      inserted = inserted.replace(/\$\d+/g, '');
      cursorOffset = beforeCursor.length;
    }

    // Avoid double spaces around binary operators
    const beforeText = val.slice(0, start);
    const afterText = val.slice(end);
    if (beforeText.endsWith(' ') && inserted.startsWith(' ')) {
      inserted = inserted.slice(1);
      cursorOffset = Math.max(0, cursorOffset - 1);
    }

    el.value = beforeText + inserted + afterText;
    const newPos = beforeText.length + cursorOffset;
    el.focus();
    el.setSelectionRange(newPos, newPos);
    onEditorInput();
  }

  function insertAttribute(tableName, attrName, forceQualify) {
    const el = dom.exprInput;
    pushUndoSnapshot();

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;
    const before = val.slice(0, start);
    const after = val.slice(end);

    const useQualified = Boolean(forceQualify || state.qualifyAttr);
    let token = useQualified ? `${tableName}.${attrName}` : attrName;

    // Smart comma inside Π_{...} when another attribute precedes cursor
    if (isInsideProjectionSubscript(val, start)) {
      const trimmedBefore = before.trimEnd();
      if (trimmedBefore.length > 0 && /[\p{L}\p{N}_]$/u.test(trimmedBefore)) {
        token = ', ' + token;
      }
    }

    el.value = before + token + after;
    const newPos = before.length + token.length;
    el.focus();
    el.setSelectionRange(newPos, newPos);
    onEditorInput();
  }

  function insertRawToken(token) {
    const el = dom.exprInput;
    pushUndoSnapshot();
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;
    const before = val.slice(0, start);
    const after = val.slice(end);
    el.value = before + token + after;
    const newPos = before.length + token.length;
    el.focus();
    el.setSelectionRange(newPos, newPos);
    onEditorInput();
  }

  function jumpToNextSlot() {
    const el = dom.exprInput;
    const text = el.value;
    const cur = el.selectionStart;

    // Candidate jump targets: empty {}, empty (), empty '', or position right after '}(' or after binary op
    const targets = [];
    for (let i = 0; i < text.length; i++) {
      const pair = text.slice(i, i + 2);
      if (pair === '{}' || pair === '()' || pair === "''") {
        targets.push(i + 1);
      } else if (text[i] === '}' && text[i + 1] === '(') {
        targets.push(i + 2);
      } else if (text[i] === ')' && text[i + 1] !== ')') {
        targets.push(i + 1);
      }
    }

    // Deduplicate & sort
    const sorted = Array.from(new Set(targets)).sort((a, b) => a - b);
    const next = sorted.find((pos) => pos > cur);
    const chosen = next !== undefined ? next : sorted[0];

    el.focus();
    if (chosen !== undefined) {
      el.setSelectionRange(chosen, chosen);
    } else {
      el.setSelectionRange(text.length, text.length);
    }
  }

  function backspaceAtCursor() {
    const el = dom.exprInput;
    pushUndoSnapshot();
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const val = el.value;
    if (start !== end) {
      el.value = val.slice(0, start) + val.slice(end);
      el.setSelectionRange(start, start);
    } else if (start > 0) {
      el.value = val.slice(0, start - 1) + val.slice(start);
      el.setSelectionRange(start - 1, start - 1);
    }
    el.focus();
    onEditorInput();
  }

  // ---------------- Live Validation & Execution ----------------

  function onEditorInput(skipUndoPush) {
    const set = getActiveSet();
    const q = getActiveQuestion();
    const key = answerKey(set.id, q.id);
    state.answers[key] = dom.exprInput.value;
    saveState();

    if (!skipUndoPush) {
      // Lightly track typed snapshots
      if (undoStack.length === 0 || Math.abs(undoStack[undoStack.length - 1].length - dom.exprInput.value.length) >= 6) {
        pushUndoSnapshot();
      }
    }

    renderMathStage();
    renderQuestionList();
    scheduleLiveValidation();
  }

  function scheduleLiveValidation() {
    clearTimeout(liveValidateTimer);
    liveValidateTimer = setTimeout(runLiveSyntaxCheck, 130);
  }

  function runLiveSyntaxCheck() {
    const text = dom.exprInput.value.trim();
    const pill = dom.liveSyntaxPill;
    pill.className = 'syntax-pill';

    if (!text) {
      pill.textContent = 'Sẵn sàng';
      return;
    }

    const set = getActiveSet();
    try {
      const ds = set.datasets && set.datasets[0] ? set.datasets[0] : {};
      ENGINE.evaluate(text, set.tables, ds);
      pill.classList.add('ok');
      pill.textContent = 'Cú pháp & lược đồ hợp lệ';
    } catch (err) {
      pill.classList.add('err');
      pill.textContent = err.message;
    }
  }

  function runAndGrade() {
    const set = getActiveSet();
    const q = getActiveQuestion();
    const expr = dom.exprInput.value.trim();

    dom.resultCard.classList.remove('hidden');

    if (!expr) {
      dom.resultBanner.className = 'result-banner is-error';
      dom.resultBanner.innerHTML = '<span>Bạn chưa nhập biểu thức nào. Hãy bấm các nút phép toán &amp; thuộc tính để bắt đầu.</span>';
      dom.resultBody.innerHTML = '';
      return;
    }

    if (set.isCustom) {
      // Custom sandbox mode: validate syntax & schema columns
      try {
        const res = ENGINE.evaluate(expr, set.tables, {});
        const colNames = res.cols.map((c) => c.name).join(', ');
        dom.resultBanner.className = 'result-banner is-info';
        dom.resultBanner.innerHTML = `<span>✓ Biểu thức hợp lệ! Cú pháp chuẩn và khớp hoàn toàn với lược đồ bảng bạn đã nhập.</span>`;
        dom.resultBody.innerHTML = `
          <p class="table-panel-title"><span>Lược đồ kết quả đầu ra (${res.cols.length} cột):</span></p>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr>${res.cols.map((c) => `<th>${escapeHtml(c.name)}</th>`).join('')}</tr></thead>
              <tbody><tr><td colspan="${Math.max(res.cols.length, 1)}" class="empty-table-msg">Chế độ tự do kiểm tra cú pháp &amp; tên bảng/cột (${escapeHtml(colNames)}).</td></tr></tbody>
            </table>
          </div>
        `;
      } catch (err) {
        dom.resultBanner.className = 'result-banner is-error';
        dom.resultBanner.innerHTML = `<span>✕ Lỗi: ${escapeHtml(err.message)}</span>`;
        dom.resultBody.innerHTML = '';
      }
      dom.resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    // Standard PDF problem set: execute & semantically grade across all datasets
    const res = ENGINE.gradeExpression(expr, set, q);
    const key = answerKey(set.id, q.id);

    if (!res.ok) {
      state.status[key] = 'wrong';
      saveState();
      renderSetTabs();
      renderQuestionList();

      dom.resultBanner.className = 'result-banner is-error';
      dom.resultBanner.innerHTML = `<span>✕ Lỗi cú pháp / lược đồ: ${escapeHtml(res.error)}</span>`;
      dom.resultBody.innerHTML = '';
    } else if (res.correct) {
      state.status[key] = 'correct';
      saveState();
      renderSetTabs();
      renderQuestionList();

      const nextIdx = set.questions.findIndex((item) => item.id === q.id) + 1;
      const nextBtnHtml =
        nextIdx < set.questions.length
          ? `<button type="button" class="btn btn-sm btn-primary" id="btn-result-next">Làm ý ${set.questions[nextIdx].id} →</button>`
          : '';

      dom.resultBanner.className = 'result-banner is-correct';
      dom.resultBanner.innerHTML = `
        <span>✓ ${escapeHtml(res.message)} (+0.5đ)</span>
        ${nextBtnHtml}
      `;
      dom.resultBody.innerHTML = `
        <p class="table-panel-title">
          <span>Bảng kết quả khi chạy biểu thức trên dữ liệu mẫu (${res.userResult.rows.length} dòng)</span>
        </p>
        ${renderRelationTableHtml(res.userResult)}
      `;

      const nextBtn = document.getElementById('btn-result-next');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          selectQuestion(set.questions[nextIdx].id);
        });
      }
    } else {
      state.status[key] = 'wrong';
      saveState();
      renderSetTabs();
      renderQuestionList();

      dom.resultBanner.className = 'result-banner is-wrong';
      dom.resultBanner.innerHTML = `<span>! ${escapeHtml(res.message)}</span>`;
      dom.resultBody.innerHTML = `
        <div class="result-compare-grid">
          <div>
            <p class="table-panel-title">
              <span>Kết quả của bạn</span>
              <span class="mono-num">${res.userResult.rows.length} dòng</span>
            </p>
            ${renderRelationTableHtml(res.userResult)}
          </div>
          <div>
            <p class="table-panel-title">
              <span>Kết quả mong đợi (trên dữ liệu mẫu)</span>
              <span class="mono-num">${res.expectedResult.rows.length} dòng</span>
            </p>
            ${renderRelationTableHtml(res.expectedResult)}
          </div>
        </div>
      `;
    }

    dom.resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ---------------- Modals & Timer ----------------

  function openDataModal() {
    const set = getActiveSet();
    if (set.isCustom) return;
    const ds = set.datasets[0];
    dom.dataModalEyebrow.textContent = `CSDL ${set.dbName} · ${set.shortTitle}`;
    dom.dataModalTitle.textContent = 'Dữ liệu mẫu các bảng (Thể hiện dùng để chạy thử)';

    dom.dataModalBody.innerHTML = set.tables
      .map((tbl) => {
        const rows = ds[tbl.name] || [];
        const rel = {
          cols: tbl.attrs.map((a) => ({ name: a.name + (a.pk ? ' (PK)' : ''), key: a.name })),
          rows
        };
        return `
          <div>
            <p class="table-panel-title">
              <span>Bảng ${escapeHtml(tbl.name)} — ${escapeHtml(tbl.label)}</span>
              <span class="mono-num">${rows.length} dòng</span>
            </p>
            ${renderRelationTableHtml(rel)}
          </div>
        `;
      })
      .join('');

    dom.dataModal.classList.remove('hidden');
  }

  function updateExportText() {
    const set = getActiveSet();
    dom.exportModeText.className = exportMode === 'text' ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-subtle';
    dom.exportModeLatex.className = exportMode === 'latex' ? 'btn btn-sm btn-primary' : 'btn btn-sm btn-subtle';

    const lines = [`=== ${set.title} ===`, ''];
    for (const q of set.questions) {
      const ans = (state.answers[answerKey(set.id, q.id)] || '').trim();
      const formatted = ans
        ? exportMode === 'latex'
          ? ENGINE.toLatex(ans)
          : ans
        : '(Chưa làm)';
      const prefix = set.isCustom ? 'Biểu thức:' : `${q.id}. ${q.prompt}`;
      lines.push(prefix);
      lines.push(`   ${formatted}`);
      lines.push('');
    }
    dom.exportOutput.value = lines.join('\n').trim();
  }

  function openExportModal() {
    updateExportText();
    dom.exportModal.classList.remove('hidden');
  }

  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateTimerUI() {
    dom.timerDisplay.textContent = formatTimer(timerSeconds);
    dom.timerBtn.classList.toggle('running', Boolean(timerInterval));
    dom.timerBtn.classList.toggle('urgent', timerSeconds > 0 && timerSeconds <= 120);
  }

  function toggleTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
      updateTimerUI();
      showToast('Đã tạm dừng đồng hồ thi thử');
      return;
    }
    if (timerSeconds <= 0) timerSeconds = 15 * 60;
    timerInterval = setInterval(() => {
      timerSeconds--;
      updateTimerUI();
      if (timerSeconds <= 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        updateTimerUI();
        showToast('Hết 15 phút làm Câu 1! Hãy kiểm tra lại các ý đã làm.');
      }
    }, 1000);
    updateTimerUI();
    showToast('Bắt đầu tính giờ 15 phút làm Câu 1 (nhấp đúp để đặt lại)');
  }

  function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerSeconds = 15 * 60;
    updateTimerUI();
    showToast('Đã đặt lại đồng hồ về 15:00');
  }

  async function copyToClipboard(text, msg) {
    if (!text) {
      showToast('Chưa có nội dung để sao chép');
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(msg);
    }
  }

  // ---------------- Navigation & Event Wiring ----------------

  function selectSet(setId) {
    state.activeSetId = setId;
    const set = getActiveSet();
    state.activeQuestionId = set.questions[0].id;
    saveState();

    renderSetTabs();
    renderSchemaPalette();
    renderQuestionList();
    renderActiveQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selectQuestion(qId) {
    state.activeQuestionId = qId;
    saveState();
    renderQuestionList();
    renderActiveQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function bindEvents() {
    // Set tabs
    dom.setTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-set-id]');
      if (!btn) return;
      selectSet(btn.dataset.setId);
    });

    // Schema Table & Attribute clicks
    dom.schemaTables.addEventListener('click', (e) => {
      const tblBtn = e.target.closest('[data-insert-table]');
      if (tblBtn) {
        insertRawToken(tblBtn.dataset.insertTable);
        return;
      }
      const attrBtn = e.target.closest('[data-insert-attr]');
      if (attrBtn) {
        insertAttribute(attrBtn.dataset.tableName, attrBtn.dataset.insertAttr, e.shiftKey);
      }
    });

    // Toggle qualify attribute
    dom.toggleQualify.addEventListener('change', () => {
      state.qualifyAttr = dom.toggleQualify.checked;
      saveState();
    });

    // Toggle auto-template
    dom.toggleAutoTemplate.checked = Boolean(state.autoTemplate);
    dom.toggleAutoTemplate.addEventListener('change', () => {
      state.autoTemplate = dom.toggleAutoTemplate.checked;
      saveState();
    });

    // Custom schema & prompt editors
    dom.btnApplyCustomSchema.addEventListener('click', () => {
      const parsed = parseCustomSchema(dom.customSchemaInput.value);
      if (parsed.length === 0) {
        showToast('Cú pháp bảng chưa đúng. VD: SV(MaSV*, Ho, Ten)');
        return;
      }
      state.customSchemaText = dom.customSchemaInput.value;
      saveState();
      renderSchemaPalette();
      renderMathStage();
      scheduleLiveValidation();
      showToast(`Đã cập nhật ${parsed.length} bảng và đầy đủ nút thuộc tính!`);
    });

    dom.customPromptInput.addEventListener('input', () => {
      state.customPrompt = dom.customPromptInput.value;
      dom.activeQPrompt.textContent = state.customPrompt || DEFAULT_CUSTOM_PROMPT;
      saveState();
    });

    dom.customValuesInput.addEventListener('input', () => {
      state.customValuesText = dom.customValuesInput.value;
      saveState();
      renderActiveQuestion();
    });

    // Question list click
    dom.questionList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-question-id]');
      if (!btn) return;
      selectQuestion(btn.dataset.questionId);
    });

    // Prev / Next question
    dom.btnPrevQ.addEventListener('click', () => {
      const set = getActiveSet();
      const idx = set.questions.findIndex((q) => q.id === state.activeQuestionId);
      if (idx > 0) selectQuestion(set.questions[idx - 1].id);
    });

    dom.btnNextQ.addEventListener('click', () => {
      const set = getActiveSet();
      const idx = set.questions.findIndex((q) => q.id === state.activeQuestionId);
      if (idx < set.questions.length - 1) selectQuestion(set.questions[idx + 1].id);
    });

    // Quick value chips
    dom.quickValues.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-insert-value]');
      if (!btn) return;
      insertRawToken(btn.dataset.insertValue);
    });

    // Hints & Solution
    dom.btnHint.addEventListener('click', () => {
      const q = getActiveQuestion();
      const maxH = (q.hints || []).length;
      if (maxH === 0) return;
      revealedHints = revealedHints < maxH ? revealedHints + 1 : 0;
      renderStudyDrawers();
    });

    dom.btnSolution.addEventListener('click', () => {
      solutionVisible = !solutionVisible;
      renderStudyDrawers();
    });

    // Symbol keypad clicks
    const symbolMap = new Map();
    for (const g of DATA.SYMBOL_GROUPS) {
      for (const item of g.items) symbolMap.set(item.id, item);
    }

    dom.keypadGroups.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-sym-id]');
      if (!btn) return;
      const item = symbolMap.get(btn.dataset.symId);
      if (!item) return;
      const snippet = state.autoTemplate ? item.template : item.raw;
      insertSnippet(snippet);
    });

    // Quick templates clicks
    dom.quickTemplates.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tpl-id]');
      if (!btn) return;
      const tpl = DATA.QUICK_TEMPLATES.find((t) => t.id === btn.dataset.tplId);
      if (!tpl) return;
      if (dom.exprInput.value.trim()) {
        insertSnippet(tpl.snippet);
      } else {
        insertSnippet(tpl.snippet);
      }
      showToast(`Đã chèn khung: ${tpl.name}`);
    });

    // Editor input & keyboard shortcuts
    dom.exprInput.addEventListener('input', () => onEditorInput(false));

    dom.exprInput.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runAndGrade();
        return;
      }
      if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        jumpToNextSlot();
        return;
      }
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const map = {
          p: 'proj',
          s: 'sel',
          j: 'bowtie',
          '/': 'div',
          n: 'inter',
          u: 'union',
          '-': 'diff',
          r: 'rename'
        };
        const symId = map[e.key.toLowerCase()];
        if (symId && symbolMap.has(symId)) {
          e.preventDefault();
          const item = symbolMap.get(symId);
          insertSnippet(state.autoTemplate ? item.template : item.raw);
        }
      }
    });

    // Global keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        dom.dataModal.classList.add('hidden');
        dom.exportModal.classList.add('hidden');
      }
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        dom.btnPrevQ.click();
      }
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        dom.btnNextQ.click();
      }
    });

    // Action toolbar buttons
    dom.btnRun.addEventListener('click', runAndGrade);
    dom.btnJumpSlot.addEventListener('click', jumpToNextSlot);
    dom.btnUndo.addEventListener('click', performUndo);
    dom.btnBackspace.addEventListener('click', backspaceAtCursor);
    dom.btnClear.addEventListener('click', () => {
      if (!dom.exprInput.value) return;
      pushUndoSnapshot();
      dom.exprInput.value = '';
      onEditorInput();
      dom.resultCard.classList.add('hidden');
      dom.exprInput.focus();
    });

    // Copy buttons
    dom.btnCopyRaw.addEventListener('click', () => {
      copyToClipboard(dom.exprInput.value.trim(), 'Đã sao chép biểu thức!');
    });
    dom.btnCopyLatex.addEventListener('click', () => {
      copyToClipboard(ENGINE.toLatex(dom.exprInput.value.trim()), 'Đã sao chép mã LaTeX!');
    });

    // Reset entire set
    dom.btnResetSet.addEventListener('click', () => {
      const set = getActiveSet();
      if (set.isCustom) return;
      for (const q of set.questions) {
        const k = answerKey(set.id, q.id);
        delete state.answers[k];
        delete state.status[k];
      }
      saveState();
      renderSetTabs();
      renderQuestionList();
      renderActiveQuestion();
      showToast(`Đã xóa bài làm của ${set.shortTitle} để làm lại từ đầu`);
    });

    // Timer
    dom.timerBtn.addEventListener('click', toggleTimer);
    dom.timerBtn.addEventListener('dblclick', (e) => {
      e.preventDefault();
      resetTimer();
    });

    // Modals
    dom.btnInspectData.addEventListener('click', openDataModal);
    dom.btnExportAll.addEventListener('click', openExportModal);

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.closeModal);
        if (target) target.classList.add('hidden');
      });
    });

    [dom.dataModal, dom.exportModal].forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.add('hidden');
      });
    });

    dom.exportModeText.addEventListener('click', () => {
      exportMode = 'text';
      updateExportText();
    });
    dom.exportModeLatex.addEventListener('click', () => {
      exportMode = 'latex';
      updateExportText();
    });
    dom.btnCopyExport.addEventListener('click', () => {
      copyToClipboard(dom.exportOutput.value, 'Đã sao chép toàn bộ bài làm!');
    });
  }

  // ---------------- Boot ----------------

  function init() {
    loadState();
    renderKeypad();
    renderSetTabs();
    renderSchemaPalette();
    renderQuestionList();
    renderActiveQuestion();
    updateTimerUI();
    bindEvents();
  }

  init();
})();
