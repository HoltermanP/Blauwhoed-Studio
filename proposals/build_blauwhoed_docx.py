from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_ALIGN_VERTICAL
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "proposals" / "blauwhoed-aanbiedingsdocument-v5.docx"

INK = RGBColor(16, 24, 32)
BLUE = RGBColor(0, 82, 165)
CYAN = RGBColor(0, 163, 215)
MUTED = RGBColor(89, 103, 116)
LIGHT = "F3F7FB"
PANEL = "FFFFFF"
INK_HEX = "101820"
BLUE_HEX = "0052A5"
CYAN_HEX = "00A3D7"
LIGHT_HEX = "F3F7FB"


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn("w:shd"))
    if shd is None:
        shd = OxmlElement("w:shd")
        tc_pr.append(shd)
    shd.set(qn("w:fill"), fill)


def set_cell_text(cell, text, bold=False, color=INK, size=9.5):
    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    r = p.add_run(text)
    r.bold = bold
    r.font.name = "Arial"
    r.font.size = Pt(size)
    r.font.color.rgb = color


def set_cell_margins(cell, top=90, start=120, bottom=90, end=120):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    tc_mar = tc_pr.first_child_found_in("w:tcMar")
    if tc_mar is None:
        tc_mar = OxmlElement("w:tcMar")
        tc_pr.append(tc_mar)
    for m, v in (("top", top), ("start", start), ("bottom", bottom), ("end", end)):
        node = tc_mar.find(qn(f"w:{m}"))
        if node is None:
            node = OxmlElement(f"w:{m}")
            tc_mar.append(node)
        node.set(qn("w:w"), str(v))
        node.set(qn("w:type"), "dxa")


def set_table_borders(table, color="D7DDE5", size="6"):
    tbl_pr = table._tbl.tblPr
    borders = tbl_pr.first_child_found_in("w:tblBorders")
    if borders is None:
        borders = OxmlElement("w:tblBorders")
        tbl_pr.append(borders)
    for edge in ("top", "left", "bottom", "right", "insideH", "insideV"):
        tag = f"w:{edge}"
        element = borders.find(qn(tag))
        if element is None:
            element = OxmlElement(tag)
            borders.append(element)
        element.set(qn("w:val"), "single")
        element.set(qn("w:sz"), size)
        element.set(qn("w:space"), "0")
        element.set(qn("w:color"), color)


def set_run(run, size=None, color=None, bold=None, italic=None):
    run.font.name = "Arial"
    run._element.rPr.rFonts.set(qn("w:ascii"), "Arial")
    run._element.rPr.rFonts.set(qn("w:hAnsi"), "Arial")
    if size is not None:
        run.font.size = Pt(size)
    if color is not None:
        run.font.color.rgb = color
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def add_kicker(doc, text):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(text.upper())
    set_run(r, size=8.5, color=BLUE, bold=True)
    return p


def add_heading(doc, text, level=1):
    p = doc.add_paragraph()
    p.style = f"Heading {min(level, 3)}"
    p.paragraph_format.space_before = Pt(10 if level == 1 else 6)
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(text)
    set_run(r, size={1: 22, 2: 15, 3: 12}.get(level, 12), color=INK if level == 1 else BLUE, bold=True)
    return p


def add_body(doc, text, after=7):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.15
    r = p.add_run(text)
    set_run(r, size=10.5, color=INK)
    return p


def add_muted(doc, text, after=6):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.line_spacing = 1.12
    r = p.add_run(text)
    set_run(r, size=9.5, color=MUTED)
    return p


def add_page_break(doc):
    doc.add_page_break()


def setup_doc():
    doc = Document()
    section = doc.sections[0]
    section.page_width = Cm(21)
    section.page_height = Cm(29.7)
    section.top_margin = Cm(1.8)
    section.bottom_margin = Cm(1.8)
    section.left_margin = Cm(1.8)
    section.right_margin = Cm(1.8)

    styles = doc.styles
    styles["Normal"].font.name = "Arial"
    styles["Normal"].font.size = Pt(10.5)
    styles["Normal"].font.color.rgb = INK
    for name, size, color in (
        ("Title", 28, INK),
        ("Heading 1", 22, INK),
        ("Heading 2", 15, BLUE),
        ("Heading 3", 12, BLUE),
    ):
        style = styles[name]
        style.font.name = "Arial"
        style.font.size = Pt(size)
        style.font.color.rgb = color
        style.font.bold = True
    return doc


def add_image(doc, path, width):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(6)
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run()
    run.add_picture(str(ROOT / path), width=width)


def add_two_col_image_table(doc, left_path, left_caption, right_path, right_caption):
    table = doc.add_table(rows=2, cols=2)
    table.autofit = False
    set_table_borders(table)
    for row in table.rows:
        for cell in row.cells:
            set_cell_margins(cell)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.TOP
    for i, w in enumerate((Cm(8.2), Cm(8.2))):
        for cell in table.columns[i].cells:
            cell.width = w
    table.cell(0, 0).paragraphs[0].add_run().add_picture(str(ROOT / left_path), width=Cm(7.7))
    table.cell(0, 1).paragraphs[0].add_run().add_picture(str(ROOT / right_path), width=Cm(7.7))
    set_cell_text(table.cell(1, 0), left_caption, color=MUTED, size=8.5)
    set_cell_text(table.cell(1, 1), right_caption, color=MUTED, size=8.5)
    doc.add_paragraph()


def add_cost_table(doc):
    rows = [
        ("Fase 0\nProcesanalyse", "Compact pilotplan, outputdefinitie, inputchecklist, risico's en besluitmomenten.", "€ 3.500"),
        ("Fase 1\nPilot", "Werkende pilot voor één project, inclusief beeldgeneratie en eerste outputformats.", "€ 12.500"),
        ("Fase 2\nTemplatebibliotheek", "Brochure-, presentatie- en websiteformats met herbruikbare prompt- en stijlbibliotheek.", "€ 18.500"),
        ("Fase 3\nImplementatie", "Training, rollen, kwaliteitscontrole, korte documentatie en overdracht.", "€ 9.500"),
        ("Fase 4\nOpschaling", "Uitrol naar extra projecten en procesoptimalisatie op basis van pilotdata.", "vanaf € 7.500"),
    ]
    table = doc.add_table(rows=1, cols=3)
    table.autofit = False
    widths = (Cm(4.2), Cm(9.6), Cm(3.2))
    hdr = table.rows[0].cells
    for i, h in enumerate(("Onderdeel", "Resultaat", "Investering")):
        set_cell_text(hdr[i], h.upper(), bold=True, color=BLUE, size=8.5)
        set_cell_shading(hdr[i], LIGHT_HEX)
    for row in rows:
        cells = table.add_row().cells
        for i, val in enumerate(row):
            set_cell_text(cells[i], val, bold=(i in (0, 2)), size=9.2)
    for row in table.rows:
        for i, cell in enumerate(row.cells):
            cell.width = widths[i]
            set_cell_margins(cell)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    set_table_borders(table)


def add_manage_table(doc):
    rows = [
        ("Basis", "Hosting, monitoring, kleine updates, promptbeheer en 3 supporturen.", "€ 950"),
        ("Groei", "Alles uit Basis plus maandelijkse optimalisatie, 8 supporturen en template-updates.", "€ 1.750"),
        ("Enterprise", "Alles uit Groei plus SLA-light, kwartaalroadmap, governancecheck en 16 supporturen.", "€ 3.250"),
    ]
    table = doc.add_table(rows=1, cols=3)
    table.autofit = False
    hdr = table.rows[0].cells
    for i, h in enumerate(("Beheerpakket", "Inbegrepen", "Per maand")):
        set_cell_text(hdr[i], h.upper(), bold=True, color=BLUE, size=8.5)
        set_cell_shading(hdr[i], LIGHT_HEX)
    for row in rows:
        cells = table.add_row().cells
        for i, val in enumerate(row):
            set_cell_text(cells[i], val, bold=(i in (0, 2)), size=9.2)
    widths = (Cm(4.2), Cm(9.6), Cm(3.2))
    for row in table.rows:
        for i, cell in enumerate(row.cells):
            cell.width = widths[i]
            set_cell_margins(cell)
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    set_table_borders(table)


def add_bullet_list(doc, items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.space_after = Pt(3)
        r = p.add_run(item)
        set_run(r, size=10, color=INK)


def build():
    doc = setup_doc()

    add_kicker(doc, "AI-Group x Blauwhoed")
    title = doc.add_paragraph()
    title.style = "Title"
    title.paragraph_format.space_after = Pt(8)
    r = title.add_run("Van Forma-tekening naar verkoopklaar verhaal")
    set_run(r, size=28, color=INK, bold=True)
    add_body(
        doc,
        "Voorstel voor een AI-gedreven workflow waarmee Blauwhoed tekeningen, massa's en programma uit Autodesk Forma omzet naar sfeerbeelden, plattegronden, verkoopbrochures, presentaties en projectwebsites.",
    )
    add_image(doc, "proposals/assets/ai-output-ochtendnevel.png", Cm(16.8))
    add_muted(doc, "1 pilotproject | 102 woningen als voorbeeld | 8 weken van intake tot pilotoutput")

    add_page_break(doc)
    add_kicker(doc, "Context")
    add_heading(doc, "De vraag: hoe wordt vroege Forma-input overtuigend presentatiemateriaal?")
    add_body(
        doc,
        "Blauwhoed wil onderzoeken wat AI kan betekenen in de stap van ontwerp- en haalbaarheidsmateriaal naar overtuigende communicatie. Niet als losse beeldgenerator, maar als beheersbare workflow waarin medewerkers richting geven aan sfeer, doelgroep, bouwstijl en verkoopverhaal.",
    )
    add_body(
        doc,
        "Ten opzichte van traditioneel creatief bureauwerk verschuift de investering van losse productie per project naar een herbruikbare applicatie. Daardoor worden varianten, updates en nieuwe projecten aantoonbaar goedkoper, terwijl Blauwhoed zelf meer regie houdt.",
    )
    add_two_col_image_table(
        doc,
        "proposals/assets/forma-input-spuitzones.png",
        "Forma-input: ruimtelijke randvoorwaarden en stedenbouwkundige logica.",
        "proposals/assets/ai-output-ochtendnevel.png",
        "AI-output: sfeerbeeld dat het verhaal verkoopbaar maakt.",
    )

    add_page_break(doc)
    add_kicker(doc, "Werkwijze")
    add_heading(doc, "Een gecontroleerde keten van bronmateriaal naar communicatiedragers")
    add_body(
        doc,
        "De waarde zit in herhaalbaarheid. Dezelfde Forma-bron kan meerdere verhaallijnen krijgen: een groene familiewijk, een jongere doelgroep, senioren, landelijk wonen of een stedelijke uitstraling.",
    )
    add_bullet_list(
        doc,
        [
            "Input inventariseren: Forma-views, programma, woningtypes, omgeving en randvoorwaarden.",
            "Stijlen definiëren: doelgroep, sfeer, bouwstijl, materialisatie en tone of voice.",
            "Beelden genereren: sfeerimpressies, vogelvluchten, gevelbeelden, interieurs en plattegronden.",
            "Output samenstellen: verkoopbrochure, interne presentatie, externe presentatie en projectwebsite.",
            "Controleren en leren: medewerkers beoordelen, prompts aanscherpen en kwaliteit borgen.",
        ],
    )
    add_image(doc, "proposals/assets/forma-input-functies.png", Cm(16.8))

    add_page_break(doc)
    add_kicker(doc, "Fasering")
    add_heading(doc, "Van compacte analyse naar betaalbare pilot, opschaling en beheer")
    add_cost_table(doc)
    add_muted(
        doc,
        "Alle bedragen zijn indicatief, exclusief btw en externe AI-rendercredits. De prijsstelling is bewust lager dan een volledig creatief-bureauproductietraject, omdat de applicatie veel repeterend ontwerp-, beeld- en opmaakwerk herbruikbaar maakt.",
    )

    add_page_break(doc)
    add_kicker(doc, "Pilotoutput")
    add_heading(doc, "De pilot levert direct bruikbaar presentatiemateriaal op")
    add_body(
        doc,
        "Het pilotproject bewijst de kwaliteit van de workflow met concrete output die Blauwhoed intern kan beoordelen en extern kan laten zien.",
    )
    add_bullet_list(
        doc,
        [
            "Verkoopbrochure: cover, spreads, projectverhaal, sfeerbeelden en plattegronden.",
            "Interne presentatie: proces, keuzes, varianten en besluitvormingsslides.",
            "Externe presentatie: stakeholderverhaal en visuele onderbouwing.",
            "Projectwebsite: responsieve preview met hero, woningtypes, omgeving en beeldmodules.",
            "AI-beeldbibliotheek: vogelvlucht, straatniveau, interieur, leefstijl en reviewstatus.",
            "Werkproces: inputchecklist, reviewflow, kwaliteitscriteria en beheerafspraken.",
        ],
    )
    add_two_col_image_table(
        doc,
        "proposals/assets/forma-input-alzijdig.png",
        "Forma-input: alzijdige blokken en ruimtelijke uitgangspunten.",
        "proposals/assets/ai-output-binnenring.png",
        "AI-output: leefwereld en dagelijkse beleving in het project.",
    )

    add_page_break(doc)
    add_kicker(doc, "Investering")
    add_heading(doc, "Goedkoper dan maatwerkproductie, waardevol door hergebruik")
    add_cost_table(doc)
    add_heading(doc, "Maandelijkse beheeropties", 2)
    add_manage_table(doc)
    add_body(
        doc,
        "Advies: start met Fase 0 en Fase 1 als compacte pilot voor € 16.000. Daarmee krijgt Blauwhoed een werkend bewijs en concrete output, tegen een niveau dat duidelijk onder een traditioneel creatief-bureauproductietraject ligt.",
    )

    add_page_break(doc)
    add_kicker(doc, "Transformatie")
    add_heading(doc, "Van Forma-tekeningen naar AI-sfeerbeelden")
    add_body(
        doc,
        "De applicatie gebruikt de Forma-tekeningen als inhoudelijke input: massa, functies, randvoorwaarden en ruimtelijke logica. De output is geen nieuwe Forma-tekening, maar verkoopbaar presentatiemateriaal: sfeerbeelden die beleving, doelgroep en verhaal zichtbaar maken.",
    )
    add_heading(doc, "Forma-tekeningen als input", 2)
    for path, caption in (
        ("proposals/assets/forma-input-alzijdig.png", "Input 01: alzijdige blokken"),
        ("proposals/assets/forma-input-functies.png", "Input 02: functies"),
        ("proposals/assets/forma-input-spuitzones.png", "Input 03: randvoorwaarden"),
    ):
        add_image(doc, path, Cm(15.8))
        add_muted(doc, caption, after=3)
    add_heading(doc, "AI-sfeerbeelden als output", 2)
    for path, caption in (
        ("proposals/assets/ai-output-ochtendnevel.png", "Output 01: vogelvlucht en projectbeleving"),
        ("proposals/assets/ai-output-binnenring.png", "Output 02: leefwereld en doelgroep"),
    ):
        add_image(doc, path, Cm(15.8))
        add_muted(doc, caption, after=3)

    add_page_break(doc)
    add_kicker(doc, "Routekaart")
    add_heading(doc, "Planning: acht weken tot gevalideerde pilot")
    plan = [
        ("Week 1", "Input, scope en projectkeuzes scherpstellen."),
        ("Week 2-4", "Pilot bouwen en eerste beeldsets genereren."),
        ("Week 5-7", "Brochure, presentatie en websitepreview uitwerken."),
        ("Week 8", "Review, overdracht en besluit over opschaling."),
    ]
    table = doc.add_table(rows=1, cols=2)
    table.autofit = False
    set_table_borders(table)
    set_cell_text(table.cell(0, 0), "Periode", bold=True, color=BLUE, size=8.5)
    set_cell_text(table.cell(0, 1), "Activiteit", bold=True, color=BLUE, size=8.5)
    set_cell_shading(table.cell(0, 0), LIGHT_HEX)
    set_cell_shading(table.cell(0, 1), LIGHT_HEX)
    for week, activity in plan:
        cells = table.add_row().cells
        set_cell_text(cells[0], week, bold=True)
        set_cell_text(cells[1], activity)
    for row in table.rows:
        row.cells[0].width = Cm(3.5)
        row.cells[1].width = Cm(13.5)
        for cell in row.cells:
            set_cell_margins(cell)
    add_heading(doc, "Voorgestelde eerste stap", 2)
    add_body(
        doc,
        "Start met Fase 0 en Fase 1. De pilot maakt zichtbaar hoe Forma-input kan uitgroeien tot een verkoopbaar verhaal: van tekeningen en massa's naar beelden, plattegronden, presentaties, brochures en websites.",
    )

    for section in doc.sections:
        footer = section.footer.paragraphs[0]
        footer.text = "Voorstel Blauwhoed | AI-Group"
        footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        for run in footer.runs:
            set_run(run, size=8, color=MUTED)

    doc.save(OUT)
    print(OUT)


if __name__ == "__main__":
    build()
