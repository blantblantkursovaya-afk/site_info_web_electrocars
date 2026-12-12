# Сборка ПЗ в .docx из Markdown-глав по требованиям к оформлению:
# поля 2 см, Times New Roman 14, интервал 1,5, по ширине, отступ 1 см.
import re, sys, glob, os
from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'PZ.docx')
FONT = 'Times New Roman'

doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Cm(21), Cm(29.7)
for side in ('left_margin', 'right_margin', 'top_margin', 'bottom_margin'):
    setattr(sec, side, Cm(2))
sec.different_first_page_header_footer = True  # на титульном листе номера нет

st = doc.styles['Normal']
st.font.name = FONT; st.font.size = Pt(14)
st.element.rPr.rFonts.set(qn('w:eastAsia'), FONT)
pf = st.paragraph_format
pf.space_before = pf.space_after = Pt(0); pf.line_spacing = 1.5

def set_font(run, size=None, bold=None, italic=None, name=FONT, spacing=None):
    run.font.name = name
    run._element.rPr.rFonts.set(qn('w:eastAsia'), name)
    if size: run.font.size = Pt(size)
    if bold is not None: run.bold = bold
    if italic is not None: run.italic = italic
    if spacing is not None:
        sp = OxmlElement('w:spacing'); sp.set(qn('w:val'), str(spacing * 20)); run._element.rPr.append(sp)

def add_inline(p, text, size=14, bold=False):
    for part in re.split(r'(\*\*.+?\*\*|`.+?`)', text):
        if not part: continue
        if part.startswith('**'):
            set_font(p.add_run(part[2:-2]), size, True)
        elif part.startswith('`'):
            set_font(p.add_run(part[1:-1]), size - 1 if size > 11 else size, bold, name='Courier New')
        else:
            set_font(p.add_run(part), size, bold)

def para(text, indent=True, align=WD_ALIGN_PARAGRAPH.JUSTIFY, size=14, bold=False, left=0, hanging=0, keep_next=False):
    p = doc.add_paragraph(); p.alignment = align
    f = p.paragraph_format
    if indent: f.first_line_indent = Cm(1)
    if left: f.left_indent = Cm(left)
    if hanging: f.first_line_indent = Cm(-hanging)
    f.keep_with_next = keep_next
    add_inline(p, text, size, bold)
    return p

def heading(text, level):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    f = p.paragraph_format
    f.first_line_indent = Cm(1); f.space_before = f.space_after = Pt(21); f.keep_with_next = True
    f.page_break_before = (level == 1)
    p.style = doc.styles['Normal']
    run = p.add_run(text.upper() if level == 1 else text)
    set_font(run, 16 if level == 1 else 14, True)
    # уровень структуры для оглавления
    pPr = p._p.get_or_add_pPr(); ol = OxmlElement('w:outlineLvl'); ol.set(qn('w:val'), str(level - 1)); pPr.append(ol)

def shade_borders(table):
    tbl = table._tbl; tblPr = tbl.tblPr
    b = OxmlElement('w:tblBorders')
    for e in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        x = OxmlElement(f'w:{e}'); x.set(qn('w:val'), 'single'); x.set(qn('w:sz'), '4'); x.set(qn('w:color'), '000000'); b.append(x)
    tblPr.append(b)

def add_table(rows):
    cols = len(rows[0])
    t = doc.add_table(rows=0, cols=cols); shade_borders(t)
    for i, r in enumerate(rows):
        cells = t.add_row().cells
        for j, c in enumerate(r):
            p = cells[j].paragraphs[0]; p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.line_spacing = 1.0; p.paragraph_format.first_line_indent = Cm(0)
            add_inline(p, c.strip(), 11, bold=(i == 0))
        if i == 0:
            trPr = t.rows[0]._tr.get_or_add_trPr(); h = OxmlElement('w:tblHeader'); h.set(qn('w:val'), 'true'); trPr.append(h)
    doc.add_paragraph().paragraph_format.line_spacing = 1.0

def footer_pagenum():
    fp = sec.footer.paragraphs[0]; fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = fp.add_run(); set_font(r, 12)
    for t, txt in (('begin', None), (None, 'PAGE'), ('end', None)):
        if t:
            el = OxmlElement('w:fldChar'); el.set(qn('w:fldCharType'), t)
        else:
            el = OxmlElement('w:instrText'); el.set(qn('xml:space'), 'preserve'); el.text = txt
        r._r.append(el)
footer_pagenum()

# ---- титульный лист и содержание (заглушки) ----
for line in ('[НУЖНО: титульный лист по образцу кафедры]',):
    para(line, indent=False, align=WD_ALIGN_PARAGRAPH.CENTER)
doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)
p = para('СОДЕРЖАНИЕ', indent=False, align=WD_ALIGN_PARAGRAPH.CENTER, size=16, bold=True)
p = doc.add_paragraph(); r = p.add_run()
for t, txt in (('begin', None), (None, 'TOC \\o "1-2" \\h \\z \\u'), ('separate', None), ('end', None)):
    if t:
        el = OxmlElement('w:fldChar'); el.set(qn('w:fldCharType'), t)
    else:
        el = OxmlElement('w:instrText'); el.set(qn('xml:space'), 'preserve'); el.text = txt
    r._r.append(el)
set_font(r, 14)
para('[Содержание обновляется в Word: ПКМ → «Обновить поле»]', indent=False)

# ---- главы ----
def render(md):
    lines = md.split('\n'); i = 0
    in_code = False; table = []
    def flush():
        nonlocal table
        if table:
            rows = [[c for c in re.split(r'(?<!\\)\|', ln.strip().strip('|'))] for ln in table if not re.match(r'^\|[-| :]+\|$', ln.strip())]
            add_table(rows); table = []
    while i < len(lines):
        ln = lines[i]
        if ln.startswith('```'):
            flush(); in_code = not in_code; i += 1; continue
        if in_code:
            p = para(ln if ln else ' ', indent=False, align=WD_ALIGN_PARAGRAPH.LEFT, size=11); p.paragraph_format.line_spacing = 1.0
            for r in p.runs: set_font(r, 11, name='Courier New')
            i += 1; continue
        if ln.startswith('|'):
            table.append(ln); i += 1; continue
        flush()
        if not ln.strip(): i += 1; continue
        m = re.match(r'^!\[(.*)\]\((.*)\)\s*$', ln)
        if m:
            p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.keep_with_next = True; p.paragraph_format.line_spacing = 1.0
            p.add_run().add_picture(os.path.join(HERE, 'chapters', m.group(2)), width=Cm(13 if 'mindmap' in m.group(2) else 8.5))
            c = doc.add_paragraph(); c.alignment = WD_ALIGN_PARAGRAPH.CENTER; c.paragraph_format.line_spacing = 1.0
            set_font(c.add_run(m.group(1)), 14, italic=True)
            i += 1; continue
        m = re.match(r'^(#{1,2}) (.*)', ln)
        if m: heading(m.group(2), len(m.group(1))); i += 1; continue
        if re.match(r'^\*\*(Таблица|Листинг)[^*]*\*\*', ln) and ln.count('**') == 2:
            # Таблица N — справа, разреженно; следующая строка-название — по центру жирным
            txt = ln.strip('*')
            if txt.startswith('Таблица'):
                p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.RIGHT; p.paragraph_format.keep_with_next = True; p.paragraph_format.line_spacing = 1.0
                set_font(p.add_run(txt), 14, False, spacing=2)
                j = i + 1
                while j < len(lines) and not lines[j].strip(): j += 1
                p2 = doc.add_paragraph(); p2.alignment = WD_ALIGN_PARAGRAPH.CENTER; p2.paragraph_format.keep_with_next = True; p2.paragraph_format.line_spacing = 1.0
                set_font(p2.add_run(lines[j].strip('*')), 14, True)
                i = j + 1; continue
        if re.match(r'^\*\*Листинг', ln):
            p = para(ln, indent=False, align=WD_ALIGN_PARAGRAPH.LEFT, keep_next=True); i += 1; continue
        m = re.match(r'^(\s*)- (.*)', ln)
        if m:
            lvl = len(m.group(1)) // 2
            para('– ' + m.group(2), indent=False, left=1.0 + 0.8 * lvl + 0.6, hanging=0.6); i += 1; continue
        m = re.match(r'^(\d+)\. (.*)', ln)
        if m:
            para(f'{m.group(1)}) ' + m.group(2), indent=False, left=1.6, hanging=0.6); i += 1; continue
        para(ln); i += 1
    flush()

for f in sorted(glob.glob(os.path.join(HERE, 'chapters', '*.md'))):
    render(open(f, encoding='utf-8').read())
doc.save(OUT); print('saved', OUT)
