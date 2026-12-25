/**
 * Dữ liệu đề bài Câu 1 (Đại số quan hệ) — Ôn tập CSDL SC6206
 * Bao gồm đầy đủ: Đề mẫu, Bài 1, Bài 2, Bài 3 và cấu hình bàn phím ký hiệu.
 */

window.RA_DATA = (function () {
  const SYMBOL_GROUPS = [
    {
      id: 'operators',
      title: 'Phép toán Đại số quan hệ',
      badge: 'Cốt lõi',
      items: [
        {
          id: 'proj',
          label: 'Π',
          sub: 'Chiếu',
          template: 'Π_{$1}($2)',
          raw: 'Π',
          shortcut: 'Alt+P',
          desc: 'Phép chiếu (Projection): chọn ra các thuộc tính cần hiển thị. VD: Π_{Ho, Ten}(SV)',
          kind: 'op'
        },
        {
          id: 'sel',
          label: 'σ',
          sub: 'Chọn',
          template: 'σ_{$1}($2)',
          raw: 'σ',
          shortcut: 'Alt+S',
          desc: 'Phép chọn (Selection): lọc các bộ (dòng) thỏa mãn điều kiện. VD: σ_{Diem < 4}(KQ)',
          kind: 'op'
        },
        {
          id: 'njoin',
          label: '*',
          sub: 'Kết tự nhiên',
          template: ' * ',
          raw: ' * ',
          shortcut: 'Alt+*',
          desc: 'Kết nối tự nhiên (Natural Join) theo ký hiệu chuẩn đề thi SC6206. VD: SV * KQ * MON',
          kind: 'op'
        },
        {
          id: 'bowtie',
          label: '⋈',
          sub: 'Kết (Join)',
          template: ' ⋈ ',
          raw: ' ⋈ ',
          shortcut: 'Alt+J',
          desc: 'Phép kết nối tự nhiên ⋈ hoặc kết nối có điều kiện ⋈_{điều_kiện}',
          kind: 'op'
        },
        {
          id: 'tjoin',
          label: '⋈_{ }',
          sub: 'Kết θ',
          template: ' ⋈_{$1} ',
          raw: '⋈_{}',
          shortcut: '',
          desc: 'Phép kết nối Theta (Theta-Join) kèm điều kiện kết nối',
          kind: 'op'
        },
        {
          id: 'div',
          label: '÷',
          sub: 'Chia',
          template: ' ÷ ',
          raw: ' ÷ ',
          shortcut: 'Alt+/',
          desc: 'Phép chia (Division) — dùng cho câu hỏi "tất cả / đều". VD: Π_{MaSV, MaMH}(KQ) ÷ Π_{MaMH}(MON)',
          kind: 'op'
        },
        {
          id: 'inter',
          label: '∩',
          sub: 'Giao',
          template: ' ∩ ',
          raw: ' ∩ ',
          shortcut: 'Alt+N',
          desc: 'Phép giao (Intersection) — dùng cho "cả hai / đồng thời". VD: A ∩ B',
          kind: 'op'
        },
        {
          id: 'union',
          label: '∪',
          sub: 'Hợp',
          template: ' ∪ ',
          raw: ' ∪ ',
          shortcut: 'Alt+U',
          desc: 'Phép hợp (Union) — gộp kết quả từ 2 quan hệ khả hợp ("hoặc"). VD: A ∪ B',
          kind: 'op'
        },
        {
          id: 'diff',
          label: '−',
          sub: 'Trừ',
          template: ' − ',
          raw: ' − ',
          shortcut: 'Alt+-',
          desc: 'Phép trừ (Set Difference) — dùng cho "không / chưa". VD: Π_{MaGV}(GV) − Π_{MaGV}(...)',
          kind: 'op'
        },
        {
          id: 'times',
          label: '×',
          sub: 'Đề-các',
          template: ' × ',
          raw: ' × ',
          shortcut: '',
          desc: 'Tích Descartes (Cartesian Product) giữa hai quan hệ',
          kind: 'op'
        },
        {
          id: 'rename',
          label: 'ρ',
          sub: 'Đổi tên',
          template: 'ρ_{$1}($2)',
          raw: 'ρ',
          shortcut: 'Alt+R',
          desc: 'Phép đổi tên (Rename) quan hệ hoặc thuộc tính. VD: ρ_{SV2}(SV)',
          kind: 'op'
        }
      ]
    },
    {
      id: 'logic',
      title: 'Logic & So sánh (dùng trong σ)',
      badge: 'Điều kiện',
      items: [
        { id: 'and', label: '∧', sub: 'Và', template: ' ∧ ', raw: ' ∧ ', desc: 'Phép VÀ (AND) — kết hợp nhiều điều kiện cùng đúng (hỗ trợ cả ^)', kind: 'logic' },
        { id: 'or', label: '∨', sub: 'Hoặc', template: ' ∨ ', raw: ' ∨ ', desc: 'Phép HOẶC (OR) — một trong các điều kiện đúng', kind: 'logic' },
        { id: 'not', label: '¬', sub: 'Phủ định', template: '¬($1)', raw: '¬', desc: 'Phép phủ định (NOT)', kind: 'logic' },
        { id: 'eq', label: '=', sub: 'Bằng', template: ' = ', raw: ' = ', desc: 'So sánh bằng', kind: 'cmp' },
        { id: 'neq', label: '≠', sub: 'Khác', template: ' ≠ ', raw: ' ≠ ', desc: 'So sánh khác (hỗ trợ cả != hoặc <>)', kind: 'cmp' },
        { id: 'lt', label: '<', sub: 'Nhỏ hơn', template: ' < ', raw: ' < ', desc: 'Nhỏ hơn (dưới)', kind: 'cmp' },
        { id: 'gt', label: '>', sub: 'Lớn hơn', template: ' > ', raw: ' > ', desc: 'Lớn hơn (trên)', kind: 'cmp' },
        { id: 'lte', label: '≤', sub: 'Nhỏ/bằng', template: ' ≤ ', raw: ' ≤ ', desc: 'Nhỏ hơn hoặc bằng (tối đa / trở xuống)', kind: 'cmp' },
        { id: 'gte', label: '≥', sub: 'Lớn/bằng', template: ' ≥ ', raw: ' ≥ ', desc: 'Lớn hơn hoặc bằng (từ ... trở lên)', kind: 'cmp' }
      ]
    },
    {
      id: 'syntax',
      title: 'Ngoặc, Chỉ số & Cú pháp',
      badge: 'Hỗ trợ',
      items: [
        { id: 'parens', label: '( )', sub: 'Cặp ngoặc', template: '($1)', raw: '()', desc: 'Bọc vùng đang chọn hoặc mở cặp ngoặc tròn', kind: 'syntax' },
        { id: 'lparen', label: '(', sub: 'Mở ngoặc', template: '(', raw: '(', desc: 'Chèn dấu mở ngoặc tròn', kind: 'syntax' },
        { id: 'rparen', label: ')', sub: 'Đóng ngoặc', template: ')', raw: ')', desc: 'Chèn dấu đóng ngoặc tròn', kind: 'syntax' },
        { id: 'sub', label: '_{ }', sub: 'Chỉ số dưới', template: '_{$1}', raw: '_{}', desc: 'Chèn cặp chỉ số dưới dùng sau Π, σ, ρ, ⋈', kind: 'syntax' },
        { id: 'quote', label: "' '", sub: 'Chuỗi', template: "'$1'", raw: "''", desc: "Bọc hằng chuỗi văn bản, VD: 'CNTT1'", kind: 'syntax' },
        { id: 'comma', label: ',', sub: 'Phẩy', template: ', ', raw: ', ', desc: 'Phân tách các thuộc tính trong phép chiếu Π', kind: 'syntax' },
        { id: 'dot', label: '.', sub: 'Chấm', template: '.', raw: '.', desc: 'Chỉ rõ bảng chứa thuộc tính, VD: SV.MaSV', kind: 'syntax' },
        { id: 'assign', label: '←', sub: 'Gán bước', template: ' ← ', raw: ' ← ', desc: 'Gán kết quả trung gian cho phép viết nhiều dòng (VD: R1 ← ...)', kind: 'syntax' }
      ]
    }
  ];

  const QUICK_TEMPLATES = [
    {
      id: 'tpl-1',
      name: 'Ý 1 · 1 bảng, 1 ĐK',
      snippet: 'Π_{$1}(σ_{$2}($3))',
      preview: 'Π_{...}(σ_{...}(R))'
    },
    {
      id: 'tpl-2',
      name: 'Ý 2 · 1 bảng, 2 ĐK',
      snippet: 'Π_{$1}(σ_{$2 ∧ $3}($4))',
      preview: 'Π_{...}(σ_{... ∧ ...}(R))'
    },
    {
      id: 'tpl-3',
      name: 'Ý 3-4 · Nối bảng',
      snippet: 'Π_{$1}(σ_{$2}($3 * $4))',
      preview: 'Π_{...}(σ_{...}(R * S))'
    },
    {
      id: 'tpl-5-inter',
      name: 'Ý 5 · Giao (cả 2)',
      snippet: 'Π_{$1}(σ_{$2}($3)) ∩ Π_{$4}(σ_{$5}($6))',
      preview: 'Π(...) ∩ Π(...)'
    },
    {
      id: 'tpl-5-diff',
      name: 'Ý 5 · Trừ (không)',
      snippet: '(Π_{$1}($2) − Π_{$3}(σ_{$4}($5))) * $6',
      preview: '(Π(R) − Π(σ(S))) * R'
    },
    {
      id: 'tpl-6',
      name: 'Ý 6 · Phép chia (tất cả)',
      snippet: 'Π_{$1}((Π_{$2}($3) ÷ Π_{$4}($5)) * $6)',
      preview: 'Π((Π ÷ Π) * R)'
    }
  ];

  const PROBLEM_SETS = [
    {
      id: 'de-mau',
      shortTitle: 'Đề mẫu',
      title: 'Đề mẫu — Câu 1 (CĐR L1 · 3 điểm)',
      subtitle: 'CSDL Quản lý học tập (QLHT) · Có đáp án chuẩn trong tài liệu SC6206',
      dbName: 'QLHT',
      tables: [
        {
          name: 'SV',
          label: 'Sinh viên',
          attrs: [
            { name: 'MaSV', desc: 'mã sinh viên', pk: true },
            { name: 'Ho', desc: 'Họ', pk: false },
            { name: 'Ten', desc: 'tên', pk: false },
            { name: 'TenLop', desc: 'tên lớp', pk: false }
          ]
        },
        {
          name: 'MON',
          label: 'Môn học',
          attrs: [
            { name: 'MaMH', desc: 'mã môn học', pk: true },
            { name: 'TenMH', desc: 'tên môn học', pk: false },
            { name: 'SoTC', desc: 'số tín chỉ', pk: false }
          ]
        },
        {
          name: 'KQ',
          label: 'Kết quả',
          attrs: [
            { name: 'MaSV', desc: 'mã sinh viên', pk: true },
            { name: 'MaMH', desc: 'mã môn học', pk: true },
            { name: 'Diem', desc: 'điểm', pk: false }
          ]
        }
      ],
      datasets: [
        {
          SV: [
            { MaSV: 'SV01', Ho: 'Lê', Ten: 'An', TenLop: 'CNTT1' },
            { MaSV: 'SV02', Ho: 'Nguyễn', Ten: 'Bình', TenLop: 'CNTT1' },
            { MaSV: 'SV03', Ho: 'Lê', Ten: 'Chi', TenLop: 'CNTT' },
            { MaSV: 'SV04', Ho: 'Trần', Ten: 'Dũng', TenLop: 'CN05' },
            { MaSV: 'SV05', Ho: 'Phạm', Ten: 'Em', TenLop: 'CN05' },
            { MaSV: 'SV06', Ho: 'Hoàng', Ten: 'Giang', TenLop: 'HTTT2' }
          ],
          MON: [
            { MaMH: 'IT6006', TenMH: 'Cơ sở dữ liệu', SoTC: 3 },
            { MaMH: 'IT5004', TenMH: 'Cấu trúc dữ liệu', SoTC: 3 },
            { MaMH: 'IT3001', TenMH: 'Mạng máy tính', SoTC: 2 }
          ],
          KQ: [
            { MaSV: 'SV01', MaMH: 'IT6006', Diem: 8.5 },
            { MaSV: 'SV01', MaMH: 'IT5004', Diem: 7.0 },
            { MaSV: 'SV01', MaMH: 'IT3001', Diem: 9.0 },
            { MaSV: 'SV02', MaMH: 'IT6006', Diem: 3.5 },
            { MaSV: 'SV02', MaMH: 'IT5004', Diem: 6.0 },
            { MaSV: 'SV03', MaMH: 'IT6006', Diem: 2.5 },
            { MaSV: 'SV04', MaMH: 'IT6006', Diem: 6.5 },
            { MaSV: 'SV04', MaMH: 'IT3001', Diem: 4.0 },
            { MaSV: 'SV05', MaMH: 'IT5004', Diem: 3.0 },
            { MaSV: 'SV05', MaMH: 'IT3001', Diem: 5.0 }
          ]
        },
        {
          SV: [
            { MaSV: 'S1', Ho: 'Lê', Ten: 'Hùng', TenLop: 'CNTT1' },
            { MaSV: 'S2', Ho: 'Lê', Ten: 'Lan', TenLop: 'CNTT' },
            { MaSV: 'S3', Ho: 'Đặng', Ten: 'Minh', TenLop: 'CN05' },
            { MaSV: 'S4', Ho: 'Vũ', Ten: 'Nga', TenLop: 'CN05' }
          ],
          MON: [
            { MaMH: 'IT6006', TenMH: 'CSDL', SoTC: 3 },
            { MaMH: 'IT5004', TenMH: 'CTDL', SoTC: 3 }
          ],
          KQ: [
            { MaSV: 'S1', MaMH: 'IT6006', Diem: 3.0 },
            { MaSV: 'S2', MaMH: 'IT6006', Diem: 9.0 },
            { MaSV: 'S2', MaMH: 'IT5004', Diem: 8.0 },
            { MaSV: 'S3', MaMH: 'IT6006', Diem: 5.5 },
            { MaSV: 'S4', MaMH: 'IT5004', Diem: 4.5 }
          ]
        }
      ],
      questions: [
        {
          id: 'a',
          points: 0.5,
          category: 'Ý 1 · 1 bảng, 1 ĐK',
          prompt: "Lấy ra họ và tên sinh viên lớp ‘CNTT1’.",
          quickValues: ["'CNTT1'"],
          solution: "Π_{Ho, Ten}(σ_{TenLop = 'CNTT1'}(SV))",
          acceptedSolutions: [
            "Π_{Ho, Ten}(σ_{TenLop = 'CNTT1'}(SV))"
          ],
          hints: [
            'Chỉ cần dùng duy nhất 1 bảng: SV.',
            'Lọc các sinh viên có TenLop = \'CNTT1\' bằng phép chọn σ, sau đó chiếu lấy 2 thuộc tính Ho, Ten bằng Π.',
            'Khung: Π_{Ho, Ten}(σ_{...}(SV))'
          ]
        },
        {
          id: 'b',
          points: 0.5,
          category: 'Ý 2 · 1 bảng, ≥2 ĐK',
          prompt: "Lấy ra họ và tên sinh viên lớp ‘CNTT’ có họ là ‘Lê’.",
          quickValues: ["'CNTT'", "'CNTT1'", "'Lê'"],
          solution: "Π_{Ho, Ten}(σ_{TenLop = 'CNTT' ∧ Ho = 'Lê'}(SV))",
          acceptedSolutions: [
            "Π_{Ho, Ten}(σ_{TenLop = 'CNTT' ∧ Ho = 'Lê'}(SV))",
            "Π_{Ho, Ten}(σ_{TenLop = 'CNTT1' ∧ Ho = 'Lê'}(SV))"
          ],
          note: "Lưu ý tài liệu PDF: đề bài ghi lớp 'CNTT', còn bảng đáp án in 'CNTT1'. Hệ thống chấp nhận cả hai cách viết đúng!",
          hints: [
            'Chỉ cần dùng bảng SV vì cả TenLop và Ho đều nằm trong SV.',
            'Kết hợp 2 điều kiện TenLop = \'CNTT\' và Ho = \'Lê\' bằng toán tử ∧ (Và) bên trong σ.',
            'Khung: Π_{Ho, Ten}(σ_{TenLop = ... ∧ Ho = ...}(SV))'
          ]
        },
        {
          id: 'c',
          points: 0.5,
          category: 'Ý 3 · ≥2 bảng, 1 ĐK',
          prompt: 'Lấy ra tên sinh viên và tên các môn học mà sinh viên đã thi bị trượt (Diem<4).',
          quickValues: ['4'],
          solution: 'Π_{Ten, TenMH}(σ_{Diem < 4}(SV * KQ * MON))',
          acceptedSolutions: [
            'Π_{Ten, TenMH}(σ_{Diem < 4}(SV * KQ * MON))'
          ],
          hints: [
            'Cần 3 bảng: SV (lấy Ten), KQ (lấy Diem & nối), MON (lấy TenMH).',
            'Kết nối tự nhiên SV * KQ * MON, chọn những dòng có Diem < 4 rồi chiếu lấy Ten, TenMH.',
            'Khung: Π_{Ten, TenMH}(σ_{Diem < 4}(SV * KQ * MON))'
          ]
        },
        {
          id: 'd',
          points: 0.5,
          category: 'Ý 4 · ≥2 bảng, ≥2 ĐK',
          prompt: "Lấy ra mã, tên sinh viên, tên lớp các sinh viên học lớp ‘CN05’ đạt điểm trên 5.",
          quickValues: ["'CN05'", '5'],
          solution: "Π_{MaSV, Ten, TenLop}(σ_{TenLop = 'CN05' ∧ Diem > 5}(SV * KQ))",
          acceptedSolutions: [
            "Π_{MaSV, Ten, TenLop}(σ_{TenLop = 'CN05' ∧ Diem > 5}(SV * KQ))",
            "Π_{MaSV, Ten}(σ_{TenLop = 'CN05' ∧ Diem > 5}(SV * KQ))"
          ],
          note: "Lưu ý tài liệu PDF: đề yêu cầu mã, tên sinh viên, tên lớp (MaSV, Ten, TenLop), đáp án PDF viết rút gọn MaSV, Ten. Hệ thống chấp nhận cả hai!",
          hints: [
            'Cần 2 bảng: SV (chứa MaSV, Ten, TenLop) và KQ (chứa Diem).',
            'Nối SV * KQ, lọc điều kiện TenLop = \'CN05\' ∧ Diem > 5 (chú ý "trên 5" là > 5, không phải ≥ 5).',
            'Khung: Π_{MaSV, Ten, TenLop}(σ_{TenLop = \'CN05\' ∧ Diem > 5}(SV * KQ))'
          ]
        },
        {
          id: 'e',
          points: 0.5,
          category: 'Ý 5 · Giao / Hợp / Trừ',
          prompt: 'Lấy ra mã sinh viên đã thi cả 2 môn có mã là “IT6006” và “IT5004”.',
          quickValues: ["'IT6006'", "'IT5004'"],
          solution: "Π_{MaSV}(σ_{MaMH = 'IT6006'}(KQ)) ∩ Π_{MaSV}(σ_{MaMH = 'IT5004'}(KQ))",
          acceptedSolutions: [
            "Π_{MaSV}(σ_{MaMH = 'IT6006'}(KQ)) ∩ Π_{MaSV}(σ_{MaMH = 'IT5004'}(KQ))"
          ],
          hints: [
            'Cẩn thận lỗi kinh điển: KHÔNG được viết σ_{MaMH = \'IT6006\' ∧ MaMH = \'IT5004\'}(KQ) vì một dòng trong KQ không thể cùng lúc có 2 mã môn!',
            'Tìm tập MaSV đã thi IT6006 và tập MaSV đã thi IT5004, rồi lấy phép giao (∩) hai tập đó.',
            'Khung: Π_{MaSV}(σ_{MaMH = \'IT6006\'}(KQ)) ∩ Π_{MaSV}(σ_{MaMH = \'IT5004\'}(KQ))'
          ]
        },
        {
          id: 'f',
          points: 0.5,
          category: 'Ý 6 · Phép chia',
          prompt: 'Lấy ra tên sinh viên đã thi tất cả các môn.',
          quickValues: [],
          solution: 'Π_{Ten}((Π_{MaSV, MaMH}(KQ) ÷ Π_{MaMH}(MON)) * SV)',
          acceptedSolutions: [
            'Π_{Ten}((Π_{MaSV, MaMH}(KQ) ÷ Π_{MaMH}(MON)) * SV)'
          ],
          hints: [
            'Từ khóa "tất cả các môn" báo hiệu dùng Phép chia (÷).',
            'Số bị chia là cặp (MaSV, MaMH) từ KQ; số chia là tất cả MaMH từ MON. Kết quả phép chia cho ra các MaSV thỏa mãn.',
            'Nối kết quả phép chia với SV bằng * rồi chiếu lấy Ten: Π_{Ten}((Π_{MaSV, MaMH}(KQ) ÷ Π_{MaMH}(MON)) * SV)'
          ]
        }
      ]
    },
    {
      id: 'bai-1',
      shortTitle: 'Bài 1',
      title: 'Bài 1 — Câu 1 (CSDL Quản lý học tập mở rộng)',
      subtitle: 'Tài liệu ôn tập trang 5 · Có thêm thuộc tính Que và tên cột MaMon, TenMon',
      dbName: 'QLHT',
      tables: [
        {
          name: 'SV',
          label: 'Sinh viên',
          attrs: [
            { name: 'MaSV', desc: 'mã sinh viên', pk: true },
            { name: 'Ho', desc: 'Họ', pk: false },
            { name: 'Ten', desc: 'tên', pk: false },
            { name: 'Que', desc: 'quê quán', pk: false },
            { name: 'TenLop', desc: 'tên lớp', pk: false }
          ]
        },
        {
          name: 'MON',
          label: 'Môn học',
          attrs: [
            { name: 'MaMon', desc: 'mã môn học', pk: true },
            { name: 'TenMon', desc: 'tên môn học', pk: false },
            { name: 'SoTC', desc: 'số tín chỉ', pk: false }
          ]
        },
        {
          name: 'KQ',
          label: 'Kết quả',
          attrs: [
            { name: 'MaSV', desc: 'mã sinh viên', pk: true },
            { name: 'MaMon', desc: 'mã môn học', pk: true },
            { name: 'Diem', desc: 'điểm', pk: false }
          ]
        }
      ],
      datasets: [
        {
          SV: [
            { MaSV: 'SV01', Ho: 'Nguyễn', Ten: 'Hải', Que: 'Hà nội', TenLop: 'CNTT5' },
            { MaSV: 'SV02', Ho: 'Đỗ', Ten: 'Khang', Que: 'Ninh Bình', TenLop: 'CNTT5' },
            { MaSV: 'SV03', Ho: 'Trần', Ten: 'Linh', Que: 'Ninh Bình', TenLop: 'CN05' },
            { MaSV: 'SV04', Ho: 'Lê', Ten: 'Mai', Que: 'Hà nội', TenLop: 'CN05' },
            { MaSV: 'SV05', Ho: 'Đỗ', Ten: 'Nam', Que: 'Thái Bình', TenLop: 'CNTT5' }
          ],
          MON: [
            { MaMon: 'SC6206', TenMon: 'Cơ sở dữ liệu', SoTC: 3 },
            { MaMon: 'SC6212', TenMon: 'Hệ điều hành', SoTC: 3 },
            { MaMon: 'SC6218', TenMon: 'Lập trình Web', SoTC: 3 }
          ],
          KQ: [
            { MaSV: 'SV01', MaMon: 'SC6206', Diem: 8.5 },
            { MaSV: 'SV01', MaMon: 'SC6212', Diem: 7.0 },
            { MaSV: 'SV02', MaMon: 'SC6206', Diem: 6.5 },
            { MaSV: 'SV02', MaMon: 'SC6212', Diem: 9.0 },
            { MaSV: 'SV05', MaMon: 'SC6206', Diem: 7.5 },
            { MaSV: 'SV03', MaMon: 'SC6218', Diem: 8.5 },
            { MaSV: 'SV04', MaMon: 'SC6206', Diem: 8.0 },
            { MaSV: 'SV04', MaMon: 'SC6212', Diem: 9.2 }
          ]
        },
        {
          SV: [
            { MaSV: 'A1', Ho: 'Đỗ', Ten: 'An', Que: 'Ninh Bình', TenLop: 'CNTT5' },
            { MaSV: 'A2', Ho: 'Lý', Ten: 'Bình', Que: 'Hà nội', TenLop: 'CNTT5' },
            { MaSV: 'A3', Ho: 'Đỗ', Ten: 'Cường', Que: 'Hà nội', TenLop: 'CN05' }
          ],
          MON: [
            { MaMon: 'SC6206', TenMon: 'CSDL', SoTC: 3 },
            { MaMon: 'SC6212', TenMon: 'HDH', SoTC: 3 }
          ],
          KQ: [
            { MaSV: 'A1', MaMon: 'SC6206', Diem: 7.0 },
            { MaSV: 'A1', MaMon: 'SC6212', Diem: 6.0 },
            { MaSV: 'A2', MaMon: 'SC6212', Diem: 9.0 },
            { MaSV: 'A3', MaMon: 'SC6206', Diem: 8.5 },
            { MaSV: 'A3', MaMon: 'SC6212', Diem: 9.5 }
          ]
        }
      ],
      questions: [
        {
          id: 'a',
          points: 0.5,
          category: 'Ý 1 · 1 bảng, 1 ĐK',
          prompt: 'Lấy ra họ và tên sinh viên quê Hà nội.',
          quickValues: ["'Hà nội'"],
          solution: "Π_{Ho, Ten}(σ_{Que = 'Hà nội'}(SV))",
          acceptedSolutions: [
            "Π_{Ho, Ten}(σ_{Que = 'Hà nội'}(SV))"
          ],
          hints: [
            'Chỉ cần bảng SV.',
            'Lọc sinh viên có Que = \'Hà nội\' rồi chiếu Ho, Ten.',
            'Khung: Π_{Ho, Ten}(σ_{Que = \'Hà nội\'}(SV))'
          ]
        },
        {
          id: 'b',
          points: 0.5,
          category: 'Ý 2 · 1 bảng, ≥2 ĐK',
          prompt: "Lấy ra họ và tên sinh viên quê Ninh Bình có họ là ‘Đỗ’.",
          quickValues: ["'Ninh Bình'", "'Đỗ'"],
          solution: "Π_{Ho, Ten}(σ_{Que = 'Ninh Bình' ∧ Ho = 'Đỗ'}(SV))",
          acceptedSolutions: [
            "Π_{Ho, Ten}(σ_{Que = 'Ninh Bình' ∧ Ho = 'Đỗ'}(SV))"
          ],
          hints: [
            'Chỉ dùng bảng SV với 2 điều kiện lọc.',
            'Kết hợp Que = \'Ninh Bình\' ∧ Ho = \'Đỗ\' trong σ.',
            'Khung: Π_{Ho, Ten}(σ_{Que = \'Ninh Bình\' ∧ Ho = \'Đỗ\'}(SV))'
          ]
        },
        {
          id: 'c',
          points: 0.5,
          category: 'Ý 3 · ≥2 bảng, 1 ĐK',
          prompt: 'Lấy ra tên sinh viên và tên các môn học mà sinh viên đã thi đạt điểm khá trở lên (từ 7 trở lên).',
          quickValues: ['7'],
          solution: 'Π_{Ten, TenMon}(σ_{Diem ≥ 7}(SV * KQ * MON))',
          acceptedSolutions: [
            'Π_{Ten, TenMon}(σ_{Diem ≥ 7}(SV * KQ * MON))'
          ],
          hints: [
            'Chú ý tên thuộc tính ở Bài 1 là TenMon (không phải TenMH!).',
            'Từ 7 trở lên nghĩa là Diem ≥ 7. Cần nối 3 bảng SV * KQ * MON.',
            'Khung: Π_{Ten, TenMon}(σ_{Diem ≥ 7}(SV * KQ * MON))'
          ]
        },
        {
          id: 'd',
          points: 0.5,
          category: 'Ý 4 · ≥2 bảng, ≥2 ĐK',
          prompt: "Lấy ra mã, tên sinh viên, tên lớp các sinh viên học lớp ‘CN05’ đạt điểm trên 8.",
          quickValues: ["'CN05'", '8'],
          solution: "Π_{MaSV, Ten, TenLop}(σ_{TenLop = 'CN05' ∧ Diem > 8}(SV * KQ))",
          acceptedSolutions: [
            "Π_{MaSV, Ten, TenLop}(σ_{TenLop = 'CN05' ∧ Diem > 8}(SV * KQ))"
          ],
          hints: [
            'Cần nối SV * KQ để có đủ TenLop và Diem.',
            '"Trên 8" là Diem > 8 (không lấy dấu bằng). Chiếu lấy MaSV, Ten, TenLop.',
            'Khung: Π_{MaSV, Ten, TenLop}(σ_{TenLop = \'CN05\' ∧ Diem > 8}(SV * KQ))'
          ]
        },
        {
          id: 'e',
          points: 0.5,
          category: 'Ý 5 · Giao / Hợp / Trừ',
          prompt: 'Lấy ra mã sinh viên đã thi cả 2 môn có mã là “SC6206” và “SC6212”.',
          quickValues: ["'SC6206'", "'SC6212'"],
          solution: "Π_{MaSV}(σ_{MaMon = 'SC6206'}(KQ)) ∩ Π_{MaSV}(σ_{MaMon = 'SC6212'}(KQ))",
          acceptedSolutions: [
            "Π_{MaSV}(σ_{MaMon = 'SC6206'}(KQ)) ∩ Π_{MaSV}(σ_{MaMon = 'SC6212'}(KQ))"
          ],
          hints: [
            'Dùng phép giao (∩) giữa tập MaSV thi SC6206 và tập MaSV thi SC6212.',
            'Chú ý tên cột ở Bài 1 là MaMon (trong bảng KQ).',
            'Khung: Π_{MaSV}(σ_{MaMon = \'SC6206\'}(KQ)) ∩ Π_{MaSV}(σ_{MaMon = \'SC6212\'}(KQ))'
          ]
        },
        {
          id: 'f',
          points: 0.5,
          category: 'Ý 6 · Phép chia',
          prompt: 'Lấy ra tên môn học có tất cả các sinh viên lớp CNTT5 đều thi.',
          quickValues: ["'CNTT5'"],
          solution: "Π_{TenMon}((Π_{MaMon, MaSV}(KQ) ÷ Π_{MaSV}(σ_{TenLop = 'CNTT5'}(SV))) * MON)",
          acceptedSolutions: [
            "Π_{TenMon}((Π_{MaMon, MaSV}(KQ) ÷ Π_{MaSV}(σ_{TenLop = 'CNTT5'}(SV))) * MON)"
          ],
          hints: [
            'Chiều phép chia ngược với Đề mẫu! Ta cần tìm MÔN HỌC (MaMon) ứng với TẤT CẢ SINH VIÊN (MaSV) lớp CNTT5.',
            'Số chia là tập MaSV của lớp CNTT5: Π_{MaSV}(σ_{TenLop = \'CNTT5\'}(SV)). Số bị chia là Π_{MaMon, MaSV}(KQ).',
            'Kết quả phép chia cho ra MaMon → nối với MON rồi chiếu TenMon.'
          ]
        }
      ]
    },
    {
      id: 'bai-2',
      shortTitle: 'Bài 2',
      title: 'Bài 2 — Câu 1 (CSDL Giảng viên & Giảng dạy)',
      subtitle: 'Tài liệu ôn tập trang 6 · Quan hệ GV, DV, GD (có phép trừ và phép chia theo tháng)',
      dbName: 'QLGD',
      tables: [
        {
          name: 'GV',
          label: 'Giảng viên',
          attrs: [
            { name: 'MaGV', desc: 'Mã giảng viên', pk: true },
            { name: 'TenGV', desc: 'Tên giảng viên', pk: false },
            { name: 'MaDV', desc: 'Mã đơn vị', pk: false },
            { name: 'Que', desc: 'quê', pk: false }
          ]
        },
        {
          name: 'DV',
          label: 'Đơn vị',
          attrs: [
            { name: 'MaDV', desc: 'Mã đơn vị', pk: true },
            { name: 'TenDV', desc: 'Tên đơn vị', pk: false },
            { name: 'DT', desc: 'điện thoại', pk: false }
          ]
        },
        {
          name: 'GD',
          label: 'Giảng dạy',
          attrs: [
            { name: 'Thang', desc: 'tháng giảng dạy', pk: true },
            { name: 'Nam', desc: 'năm giảng dạy', pk: true },
            { name: 'MaGV', desc: 'Mã giảng viên', pk: true },
            { name: 'Sotiet', desc: 'số tiết giảng dạy', pk: false }
          ]
        }
      ],
      datasets: [
        {
          GV: [
            { MaGV: 'GV01', TenGV: 'Nguyễn Minh', MaDV: 'CNTT', Que: 'Hà nội' },
            { MaGV: 'GV02', TenGV: 'Trần Lan', MaDV: 'BDT', Que: 'Phú Thọ' },
            { MaGV: 'GV03', TenGV: 'Lê Hùng', MaDV: 'CNTT', Que: 'Phú Thọ' },
            { MaGV: 'GV04', TenGV: 'Phạm Thảo', MaDV: 'KT', Que: 'Hà nội' }
          ],
          DV: [
            { MaDV: 'CNTT', TenDV: 'Khoa CNTT', DT: '024111' },
            { MaDV: 'BDT', TenDV: 'Ban đào tạo', DT: '024222' },
            { MaDV: 'KT', TenDV: 'Khoa Kinh tế', DT: '024333' }
          ],
          GD: [
            { Thang: 1, Nam: 2025, MaGV: 'GV01', Sotiet: 20 },
            { Thang: 2, Nam: 2025, MaGV: 'GV01', Sotiet: 25 },
            { Thang: 3, Nam: 2025, MaGV: 'GV01', Sotiet: 18 },
            { Thang: 1, Nam: 2025, MaGV: 'GV02', Sotiet: 20 },
            { Thang: 2, Nam: 2025, MaGV: 'GV02', Sotiet: 35 },
            { Thang: 3, Nam: 2025, MaGV: 'GV02', Sotiet: 22 },
            { Thang: 1, Nam: 2025, MaGV: 'GV03', Sotiet: 15 },
            { Thang: 2, Nam: 2025, MaGV: 'GV03', Sotiet: 20 },
            { Thang: 9, Nam: 2026, MaGV: 'GV01', Sotiet: 40 },
            { Thang: 9, Nam: 2026, MaGV: 'GV03', Sotiet: 30 },
            { Thang: 10, Nam: 2026, MaGV: 'GV02', Sotiet: 45 },
            { Thang: 10, Nam: 2026, MaGV: 'GV04', Sotiet: 28 }
          ]
        },
        {
          GV: [
            { MaGV: 'G1', TenGV: 'An', MaDV: 'CNTT', Que: 'Hà nội' },
            { MaGV: 'G2', TenGV: 'Bình', MaDV: 'D2', Que: 'Phú Thọ' },
            { MaGV: 'G3', TenGV: 'Chi', MaDV: 'CNTT', Que: 'Nam Định' }
          ],
          DV: [
            { MaDV: 'CNTT', TenDV: 'CNTT', DT: '111' },
            { MaDV: 'D2', TenDV: 'Ban đào tạo', DT: '222' }
          ],
          GD: [
            { Thang: 1, Nam: 2025, MaGV: 'G2', Sotiet: 12 },
            { Thang: 2, Nam: 2025, MaGV: 'G2', Sotiet: 29 },
            { Thang: 1, Nam: 2025, MaGV: 'G1', Sotiet: 30 },
            { Thang: 2, Nam: 2025, MaGV: 'G1', Sotiet: 10 },
            { Thang: 9, Nam: 2026, MaGV: 'G1', Sotiet: 20 },
            { Thang: 10, Nam: 2026, MaGV: 'G3', Sotiet: 50 }
          ]
        }
      ],
      questions: [
        {
          id: 'a',
          points: 0.5,
          category: 'Ý 1 · 1 bảng, 1 ĐK',
          prompt: 'Đưa ra các thông tin Tên giảng viên quê Hà nội.',
          quickValues: ["'Hà nội'"],
          solution: "Π_{TenGV}(σ_{Que = 'Hà nội'}(GV))",
          acceptedSolutions: [
            "Π_{TenGV}(σ_{Que = 'Hà nội'}(GV))"
          ],
          hints: [
            'Chỉ dùng bảng GV.',
            'Lọc Que = \'Hà nội\' rồi chiếu TenGV.',
            'Khung: Π_{TenGV}(σ_{Que = \'Hà nội\'}(GV))'
          ]
        },
        {
          id: 'b',
          points: 0.5,
          category: 'Ý 1-2 · 1 bảng, 1 ĐK',
          prompt: 'Đưa ra danh sách giảng viên ở đơn vị có mã “CNTT”.',
          quickValues: ["'CNTT'"],
          solution: "σ_{MaDV = 'CNTT'}(GV)",
          acceptedSolutions: [
            "σ_{MaDV = 'CNTT'}(GV)",
            "Π_{MaGV, TenGV}(σ_{MaDV = 'CNTT'}(GV))",
            "Π_{TenGV}(σ_{MaDV = 'CNTT'}(GV))"
          ],
          note: '"Danh sách giảng viên" chuẩn nhất là lấy toàn bộ thông tin σ_{MaDV = \'CNTT\'}(GV). Hệ thống cũng chấp nhận nếu bạn chiếu thêm MaGV, TenGV hoặc TenGV.',
          hints: [
            'Mã đơn vị MaDV đã có sẵn ngay trong bảng GV — không cần nối bảng DV!',
            'Dùng phép chọn σ_{MaDV = \'CNTT\'}(GV) để lấy toàn bộ danh sách giảng viên.',
            'Khung: σ_{MaDV = \'CNTT\'}(GV)'
          ]
        },
        {
          id: 'c',
          points: 0.5,
          category: 'Ý 3-4 · ≥2 bảng, 2 ĐK',
          prompt: 'Lấy ra tên giảng viên quê ở Phú Thọ làm việc tại đơn vị có tên là “Ban đào tạo”.',
          quickValues: ["'Phú Thọ'", "'Ban đào tạo'"],
          solution: "Π_{TenGV}(σ_{Que = 'Phú Thọ' ∧ TenDV = 'Ban đào tạo'}(GV * DV))",
          acceptedSolutions: [
            "Π_{TenGV}(σ_{Que = 'Phú Thọ' ∧ TenDV = 'Ban đào tạo'}(GV * DV))"
          ],
          hints: [
            'Cần 2 bảng: GV (chứa TenGV, Que) và DV (chứa TenDV).',
            'Nối GV * DV theo MaDV, lọc Que = \'Phú Thọ\' ∧ TenDV = \'Ban đào tạo\', chiếu TenGV.',
            'Khung: Π_{TenGV}(σ_{Que = \'Phú Thọ\' ∧ TenDV = \'Ban đào tạo\'}(GV * DV))'
          ]
        },
        {
          id: 'd',
          points: 0.5,
          category: 'Ý 4 · ≥2 bảng, 2 ĐK',
          prompt: 'Lấy ra tên giảng viên, Tên đơn vị, số tiết giảng dạy vào tháng 10 năm 2026.',
          quickValues: ['10', '2026'],
          solution: 'Π_{TenGV, TenDV, Sotiet}(σ_{Thang = 10 ∧ Nam = 2026}(GV * DV * GD))',
          acceptedSolutions: [
            'Π_{TenGV, TenDV, Sotiet}(σ_{Thang = 10 ∧ Nam = 2026}(GV * DV * GD))'
          ],
          hints: [
            'Cần cả 3 bảng: GV (TenGV), DV (TenDV), GD (Thang, Nam, Sotiet).',
            'Thang và Nam là số nguyên nên không cần dấu nháy đơn: Thang = 10 ∧ Nam = 2026.',
            'Khung: Π_{TenGV, TenDV, Sotiet}(σ_{Thang = 10 ∧ Nam = 2026}(GV * DV * GD))'
          ]
        },
        {
          id: 'e',
          points: 0.5,
          category: 'Ý 5 · Phép trừ',
          prompt: 'Đưa ra danh sách giảng viên không giảng dạy tiết nào trong tháng 9 năm 2026.',
          quickValues: ['9', '2026'],
          solution: '(Π_{MaGV}(GV) − Π_{MaGV}(σ_{Thang = 9 ∧ Nam = 2026}(GD))) * GV',
          acceptedSolutions: [
            '(Π_{MaGV}(GV) − Π_{MaGV}(σ_{Thang = 9 ∧ Nam = 2026}(GD))) * GV',
            'Π_{MaGV, TenGV}(GV) − Π_{MaGV, TenGV}(σ_{Thang = 9 ∧ Nam = 2026}(GV * GD))',
            'Π_{MaGV}(GV) − Π_{MaGV}(σ_{Thang = 9 ∧ Nam = 2026}(GD))',
            'Π_{TenGV}((Π_{MaGV}(GV) − Π_{MaGV}(σ_{Thang = 9 ∧ Nam = 2026}(GD))) * GV)'
          ],
          note: 'Lấy tất cả MaGV trong GV trừ đi ( − ) tập MaGV có dạy trong tháng 9/2026, sau đó kết nối lại với GV để hiện đầy đủ danh sách.',
          hints: [
            'Từ khóa "không giảng dạy tiết nào" dùng Phép trừ (−): Tất cả GV trừ đi những GV CÓ dạy tháng 9 năm 2026.',
            'Hai vế của phép trừ phải cùng cấu trúc cột (cùng chiếu về MaGV): Π_{MaGV}(GV) − Π_{MaGV}(σ_{Thang = 9 ∧ Nam = 2026}(GD)).',
            'Để hiện đủ thông tin giảng viên, kết nối kết quả phép trừ với bảng GV: (...) * GV.'
          ]
        },
        {
          id: 'f',
          points: 0.5,
          category: 'Ý 6 · Phép chia',
          prompt: 'Đưa ra tên giảng viên hàng tháng trong năm 2025 đều có số tiết dưới 30.',
          quickValues: ['2025', '30'],
          solution: 'Π_{TenGV}((Π_{MaGV, Thang}(σ_{Nam = 2025 ∧ Sotiet < 30}(GD)) ÷ Π_{Thang}(σ_{Nam = 2025}(GD))) * GV)',
          acceptedSolutions: [
            'Π_{TenGV}((Π_{MaGV, Thang}(σ_{Nam = 2025 ∧ Sotiet < 30}(GD)) ÷ Π_{Thang}(σ_{Nam = 2025}(GD))) * GV)'
          ],
          hints: [
            'Từ khóa "hàng tháng ... đều" tương đương "với mọi tháng trong năm 2025" → dùng Phép chia (÷)!',
            'Số bị chia: các cặp (MaGV, Thang) trong năm 2025 có Sotiet < 30. Số chia: tất cả các Thang trong năm 2025 của GD.',
            'Khung: Π_{TenGV}((Π_{MaGV, Thang}(σ_{Nam = 2025 ∧ Sotiet < 30}(GD)) ÷ Π_{Thang}(σ_{Nam = 2025}(GD))) * GV)'
          ]
        }
      ]
    },
    {
      id: 'bai-3',
      shortTitle: 'Bài 3',
      title: 'Bài 3 — Câu 1 (CSDL Quản lý Nhập hàng)',
      subtitle: 'Tài liệu ôn tập trang 7 · Quan hệ HANG, PHIEUNHAP, HANGNHAP (có phép hợp / OR, khoảng giá, giao, chia)',
      dbName: 'QLNH',
      tables: [
        {
          name: 'HANG',
          label: 'Mặt hàng',
          attrs: [
            { name: 'Mah', desc: 'mã hàng', pk: true },
            { name: 'Tenh', desc: 'tên hàng', pk: false },
            { name: 'Mau', desc: 'màu sắc', pk: false },
            { name: 'Slco', desc: 'số lượng có', pk: false }
          ]
        },
        {
          name: 'PHIEUNHAP',
          label: 'Phiếu nhập',
          attrs: [
            { name: 'SoPN', desc: 'số phiếu nhập', pk: true },
            { name: 'Ngay', desc: 'ngày nhập', pk: false },
            { name: 'TenNcc', desc: 'Tên nhà cung cấp', pk: false }
          ]
        },
        {
          name: 'HANGNHAP',
          label: 'Hàng nhập',
          attrs: [
            { name: 'SoPN', desc: 'số phiếu nhập', pk: true },
            { name: 'Mah', desc: 'mã hàng', pk: true },
            { name: 'Sl', desc: 'số lượng', pk: false },
            { name: 'Gia', desc: 'giá', pk: false }
          ]
        }
      ],
      datasets: [
        {
          HANG: [
            { Mah: 'H01', Tenh: 'Áo sơ mi', Mau: 'đỏ', Slco: 500 },
            { Mah: 'H03', Tenh: 'Quần jean', Mau: 'xanh', Slco: 1500 },
            { Mah: 'H05', Tenh: 'Áo khoác', Mau: 'xanh', Slco: 800 },
            { Mah: 'H07', Tenh: 'Mũ lưỡi trai', Mau: 'vàng', Slco: 200 }
          ],
          PHIEUNHAP: [
            { SoPN: 'PN01', Ngay: '20/05/2025', TenNcc: 'Công ty Bắc Việt' },
            { SoPN: 'PN02', Ngay: '15/06/2025', TenNcc: 'Công ty Nam Á' },
            { SoPN: 'PN03', Ngay: '01/07/2025', TenNcc: 'Công ty Bắc Việt' }
          ],
          HANGNHAP: [
            { SoPN: 'PN01', Mah: 'H01', Sl: 50, Gia: 600 },
            { SoPN: 'PN01', Mah: 'H03', Sl: 100, Gia: 1200 },
            { SoPN: 'PN01', Mah: 'H05', Sl: 80, Gia: 1500 },
            { SoPN: 'PN03', Mah: 'H07', Sl: 40, Gia: 300 },
            { SoPN: 'PN02', Mah: 'H03', Sl: 60, Gia: 2000 },
            { SoPN: 'PN02', Mah: 'H07', Sl: 30, Gia: 450 }
          ]
        },
        {
          HANG: [
            { Mah: 'H03', Tenh: 'Bút bi', Mau: 'đỏ', Slco: 1200 },
            { Mah: 'H05', Tenh: 'Sổ tay', Mau: 'xanh', Slco: 2500 },
            { Mah: 'H09', Tenh: 'Thước kẻ', Mau: 'trắng', Slco: 300 }
          ],
          PHIEUNHAP: [
            { SoPN: 'P1', Ngay: '20/05/2025', TenNcc: 'NCC Minh Khai' },
            { SoPN: 'P2', Ngay: '10/08/2025', TenNcc: 'NCC Hòa Bình' }
          ],
          HANGNHAP: [
            { SoPN: 'P1', Mah: 'H03', Sl: 10, Gia: 500 },
            { SoPN: 'P1', Mah: 'H05', Sl: 20, Gia: 900 },
            { SoPN: 'P2', Mah: 'H03', Sl: 15, Gia: 1800 },
            { SoPN: 'P2', Mah: 'H05', Sl: 15, Gia: 1600 },
            { SoPN: 'P2', Mah: 'H09', Sl: 15, Gia: 1700 }
          ]
        }
      ],
      questions: [
        {
          id: 'a',
          points: 0.5,
          category: 'Ý 1 · 1 bảng, 1 ĐK',
          prompt: 'Đưa ra các thông tin về hàng có màu đỏ.',
          quickValues: ["'đỏ'"],
          solution: "σ_{Mau = 'đỏ'}(HANG)",
          acceptedSolutions: [
            "σ_{Mau = 'đỏ'}(HANG)"
          ],
          hints: [
            'Lấy "các thông tin về hàng" nghĩa là giữ nguyên mọi cột của bảng HANG (chỉ cần phép chọn σ).',
            'Điều kiện lọc là Mau = \'đỏ\'.',
            'Khung: σ_{Mau = \'đỏ\'}(HANG)'
          ]
        },
        {
          id: 'b',
          points: 0.5,
          category: 'Ý 2 · 1 bảng, 2 ĐK',
          prompt: 'Đưa ra danh sách hàng màu xanh có số lượng có trên 1 nghìn.',
          quickValues: ["'xanh'", '1000'],
          solution: "σ_{Mau = 'xanh' ∧ Slco > 1000}(HANG)",
          acceptedSolutions: [
            "σ_{Mau = 'xanh' ∧ Slco > 1000}(HANG)",
            "Π_{Mah, Tenh}(σ_{Mau = 'xanh' ∧ Slco > 1000}(HANG))"
          ],
          hints: [
            'Chỉ cần dùng bảng HANG với 2 điều kiện: Mau = \'xanh\' và Slco > 1000.',
            '"Trên 1 nghìn" viết là Slco > 1000.',
            'Khung: σ_{Mau = \'xanh\' ∧ Slco > 1000}(HANG)'
          ]
        },
        {
          id: 'c',
          points: 0.5,
          category: 'Ý 3-5 · Phép hợp / OR',
          prompt: 'Đưa ra tên mặt hàng màu đỏ hoặc được nhập vào ngày “20/05/2025”.',
          quickValues: ["'đỏ'", "'20/05/2025'"],
          solution: "Π_{Tenh}(σ_{Mau = 'đỏ'}(HANG)) ∪ Π_{Tenh}(σ_{Ngay = '20/05/2025'}(HANG * HANGNHAP * PHIEUNHAP))",
          acceptedSolutions: [
            "Π_{Tenh}(σ_{Mau = 'đỏ'}(HANG)) ∪ Π_{Tenh}(σ_{Ngay = '20/05/2025'}(HANG * HANGNHAP * PHIEUNHAP))",
            "Π_{Tenh}(σ_{Mau = 'đỏ' ∨ Ngay = '20/05/2025'}(HANG * HANGNHAP * PHIEUNHAP))"
          ],
          note: 'Cách dùng phép hợp (∪) chặt chẽ hơn vì vẫn lấy được mặt hàng màu đỏ dù chưa từng nhập lần nào. Hệ thống chấp nhận cả cách viết nối 3 bảng với phép hoặc (∨).',
          hints: [
            'Từ khóa "hoặc" có thể viết bằng phép hợp (∪) hai tập Tenh hoặc phép ∨ sau khi nối 3 bảng.',
            'Tập 1: tên hàng màu đỏ trong HANG. Tập 2: tên hàng nhập ngày \'20/05/2025\' từ HANG * HANGNHAP * PHIEUNHAP.',
            'Khung chuẩn: Π_{Tenh}(σ_{Mau = \'đỏ\'}(HANG)) ∪ Π_{Tenh}(σ_{Ngay = \'20/05/2025\'}(HANG * HANGNHAP * PHIEUNHAP))'
          ]
        },
        {
          id: 'd',
          points: 0.5,
          category: 'Ý 4 · ≥2 bảng, 2 ĐK',
          prompt: 'Đưa ra Tên nhà cung cấp đã cung cấp các mặt hàng có giá từ 500 đến 1500.',
          quickValues: ['500', '1500'],
          solution: 'Π_{TenNcc}(σ_{Gia ≥ 500 ∧ Gia ≤ 1500}(PHIEUNHAP * HANGNHAP))',
          acceptedSolutions: [
            'Π_{TenNcc}(σ_{Gia ≥ 500 ∧ Gia ≤ 1500}(PHIEUNHAP * HANGNHAP))'
          ],
          hints: [
            'Cần 2 bảng: PHIEUNHAP (lấy TenNcc) và HANGNHAP (lấy Gia), nối theo SoPN.',
            '"Từ 500 đến 1500" viết bằng 2 điều kiện ghép bởi ∧: Gia ≥ 500 ∧ Gia ≤ 1500.',
            'Khung: Π_{TenNcc}(σ_{Gia ≥ 500 ∧ Gia ≤ 1500}(PHIEUNHAP * HANGNHAP))'
          ]
        },
        {
          id: 'e',
          points: 0.5,
          category: 'Ý 5 · Phép giao',
          prompt: "Đưa ra số phiếu nhập cung cấp cả 2 mặt hàng có mã là ‘H03’ và ‘H05’.",
          quickValues: ["'H03'", "'H05'"],
          solution: "Π_{SoPN}(σ_{Mah = 'H03'}(HANGNHAP)) ∩ Π_{SoPN}(σ_{Mah = 'H05'}(HANGNHAP))",
          acceptedSolutions: [
            "Π_{SoPN}(σ_{Mah = 'H03'}(HANGNHAP)) ∩ Π_{SoPN}(σ_{Mah = 'H05'}(HANGNHAP))"
          ],
          hints: [
            'Chỉ cần bảng HANGNHAP vì có sẵn cả SoPN và Mah.',
            'Dùng phép giao (∩) giữa tập SoPN có Mah = \'H03\' và tập SoPN có Mah = \'H05\'.',
            'Khung: Π_{SoPN}(σ_{Mah = \'H03\'}(HANGNHAP)) ∩ Π_{SoPN}(σ_{Mah = \'H05\'}(HANGNHAP))'
          ]
        },
        {
          id: 'f',
          points: 0.5,
          category: 'Ý 6 · Phép chia',
          prompt: 'Đưa ra tên nhà cung cấp đã cung cấp tất cả các mặt hàng.',
          quickValues: [],
          solution: 'Π_{TenNcc, Mah}(PHIEUNHAP * HANGNHAP) ÷ Π_{Mah}(HANG)',
          acceptedSolutions: [
            'Π_{TenNcc, Mah}(PHIEUNHAP * HANGNHAP) ÷ Π_{Mah}(HANG)',
            'Π_{TenNcc}(Π_{TenNcc, Mah}(PHIEUNHAP * HANGNHAP) ÷ Π_{Mah}(HANG))'
          ],
          hints: [
            'Từ khóa "tất cả các mặt hàng" → dùng Phép chia (÷)!',
            'Một nhà cung cấp có thể cung cấp đủ các mặt hàng qua nhiều phiếu nhập khác nhau, nên số bị chia phải là cặp (TenNcc, Mah) từ PHIEUNHAP * HANGNHAP.',
            'Số chia là toàn bộ mã hàng Π_{Mah}(HANG). Kết quả phép chia trực tiếp cho ra TenNcc!'
          ]
        }
      ]
    }
  ];

  return {
    SYMBOL_GROUPS,
    QUICK_TEMPLATES,
    PROBLEM_SETS
  };
})();
