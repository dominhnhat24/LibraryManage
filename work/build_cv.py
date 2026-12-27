from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "pdf-libs"))

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_RIGHT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
import fitz

out_dir = Path(r"D:\DNTU")
docx_path = out_dir / "CV_Do_Minh_Nhat_Backend_Fullstack_Intern_Updated.docx"
pdf_path = out_dir / "DoMinhNHat.pdf"
backup_dir = ROOT / "cv-backup"
backup_dir.mkdir(exist_ok=True)
if pdf_path.exists():
    (backup_dir / "DoMinhNHat.before-update.pdf").write_bytes(pdf_path.read_bytes())
if docx_path.exists():
    (backup_dir / "CV_Do_Minh_Nhat_Backend_Fullstack_Intern_Updated.before-update.docx").write_bytes(docx_path.read_bytes())

summary = (
    "Final-year IT student at Dong Nai Technology University with hands-on experience building Node.js/Express "
    "REST APIs and MongoDB/Mongoose applications. Developed HarveyBook with React, TypeScript, and Vite; currently "
    "learning Java and Spring Boot to transition toward Java backend development. Familiar with PostgreSQL/Prisma, "
    "Docker, Postman, and Render."
)
work = [
    "Developed and debugged backend features with Node.js/Express; tested APIs using Postman and handled logging and errors.",
    "Designed PostgreSQL and MongoDB schemas and used Prisma ORM for data access.",
    "Implemented JWT authentication and role-based access control; integrated APIs with React Native (Expo) clients.",
    "Integrated Cloudinary for media uploads and managed deployment configuration with Docker and environment variables.",
    "Contributed to Agile/Scrum planning, code reviews, and task estimation.",
]
harveybook = [
    "Built a full-stack digital reading platform with a React/TypeScript/Vite reader and admin web, Node.js/Express 5 REST API, and MongoDB/Mongoose.",
    "Implemented JWT authentication, email OTP verification, ADMIN/USER access control, and Free/Premium/VIP reading entitlements.",
    "Developed searchable book and chapter catalogs, reading progress/history, bookmarks, comments, notifications, and admin dashboard workflows.",
    "Secured private PDF storage and streaming with backend entitlement checks.",
]
clozer = [
    "Designing a privacy-focused social platform for real-time interactions and multimedia sharing.",
    "Designing a unified image/video feed with recommendations, reactions, comments, reposts, and content sharing.",
    "Designing Clozer Tags for users to share activities and connect, plus Shared Moments for collaborative photo/video collections.",
    "Defining privacy, account relationships, content visibility, and access-control requirements; designing system and database requirements with a Modular Monolith approach.",
    "Current progress: requirements analysis and system design. Planned stack: Java, Spring Boot, PostgreSQL, React, and TypeScript.",
]
skills = [
    ("Programming", "Java (OOP, Collections, Exceptions, Generics, basic Lambdas); JavaScript (ES6+), TypeScript, SQL"),
    ("Backend", "Node.js, Express, REST APIs, JWT, bcrypt; Spring Boot fundamentals (IoC, DI, Beans, constructor injection, basic annotations), Maven, Lombok"),
    ("Databases", "MongoDB/Mongoose, PostgreSQL (basic), PostGIS (spatial SQL, basic), Prisma, SQL CRUD"),
    ("Frontend", "React, React Native (Expo), Vite, HTML5, CSS3, Tailwind CSS"),
    ("Tools", "Git, Docker, Postman, Cloudinary, Render, VS Code, Agile/Scrum"),
    ("Soft Skills", "Problem solving, teamwork, communication, time management, self-learning"),
]
harveybook_url = "https://github.com/dominhnhat24/LibraryManage"
clozer_url = "https://github.com/dominhnhat24/social_media_news"

# Editable Word CV.
doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Inches(8.27), Inches(11.69)
sec.left_margin = sec.right_margin = Inches(0.5)
sec.top_margin, sec.bottom_margin = Inches(0.34), Inches(0.32)
normal = doc.styles["Normal"]
normal.font.name, normal.font.size = "Times New Roman", Pt(9.8)
normal.paragraph_format.space_after, normal.paragraph_format.line_spacing = Pt(1.0), 1.0

def add_section(label):
    p = doc.add_paragraph()
    p.paragraph_format.space_before, p.paragraph_format.space_after = Pt(4), Pt(1.5)
    r = p.add_run(label.upper())
    r.bold, r.font.size, r.font.color.rgb = True, Pt(10), RGBColor(23, 54, 93)
    ppr = p._p.get_or_add_pPr()
    from docx.oxml import OxmlElement
    from docx.oxml.ns import qn
    borders = ppr.find(qn("w:pBdr"))
    if borders is None:
        borders = OxmlElement("w:pBdr")
        ppr.append(borders)
    bottom = OxmlElement("w:bottom")
    for key, value in (("val", "single"), ("sz", "5"), ("space", "1"), ("color", "17365D")):
        bottom.set(qn("w:" + key), value)
    borders.append(bottom)

def add_bullets(items):
    for item in items:
        p = doc.add_paragraph(style="List Bullet")
        p.paragraph_format.left_indent, p.paragraph_format.first_line_indent = Inches(0.13), Inches(-0.09)
        p.paragraph_format.space_after, p.paragraph_format.line_spacing = Pt(0.5), 1.0
        r = p.add_run(item)
        r.font.name, r.font.size = "Times New Roman", Pt(9.3)

def add_link(paragraph, text, url):
    relation_id = doc.part.relate_to(url, RT.HYPERLINK, is_external=True)
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), relation_id)
    run = OxmlElement("w:r")
    properties = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), "17365D")
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    properties.append(color)
    properties.append(underline)
    run.append(properties)
    text_node = OxmlElement("w:t")
    text_node.text = text
    run.append(text_node)
    hyperlink.append(run)
    paragraph._p.append(hyperlink)

def add_job(left, right="", url=None):
    table = doc.add_table(rows=1, cols=2)
    table.autofit = False
    table.columns[0].width, table.columns[1].width = Inches(5.55), Inches(1.72)
    for cell in table.rows[0].cells:
        for p in cell.paragraphs:
            p.paragraph_format.space_after = Pt(0)
    run = table.cell(0, 0).paragraphs[0].add_run(left)
    run.bold, run.font.size = True, Pt(9.5)
    if right:
        p = table.cell(0, 1).paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        if url:
            add_link(p, right, url)
        else:
            p.add_run(right).font.size = Pt(8.5)

p = doc.add_paragraph()
p.alignment, p.paragraph_format.space_after = WD_ALIGN_PARAGRAPH.CENTER, Pt(0)
r = p.add_run("DO MINH NHAT")
r.bold, r.font.name, r.font.size, r.font.color.rgb = True, "Times New Roman", Pt(19), RGBColor(23, 54, 93)
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
p.paragraph_format.space_after = Pt(0)
r = p.add_run("Backend / Full-stack Developer Intern")
r.bold, r.font.size = True, Pt(9.7)
p = doc.add_paragraph("nhatdo02042005@gmail.com | 0799272474 | Long Khanh, Dong Nai, Vietnam")
p.alignment, p.paragraph_format.space_after = WD_ALIGN_PARAGRAPH.CENTER, Pt(2)
p.runs[0].font.size = Pt(8.2)

add_section("Professional Summary")
doc.add_paragraph(summary)
add_section("Education")
add_job("Dong Nai Technology University, Vietnam", "Sep 2022 - Expected Jun 2026")
p = doc.add_paragraph("Bachelor of Information Technology")
p.runs[0].italic = True
p.paragraph_format.space_after = Pt(0)
p = doc.add_paragraph("Relevant Coursework: Data Structures & Algorithms, Database Systems, Web Development, Software Engineering, Computer Networks, Operating Systems.")
p.paragraph_format.left_indent, p.paragraph_format.space_after = Inches(0.13), Pt(0.5)
add_section("Work Experience")
add_job("Backend Developer Intern - VietProDev", "Apr 2025 - Jun 2025")
add_bullets(work)
add_section("Projects")
add_job("HarveyBook - Digital Reading Platform", "GitHub", harveybook_url)
add_bullets(harveybook)
add_job("CLOZER - Social Networking Platform", "GitHub", clozer_url)
p = doc.add_paragraph("Personal Project | IN PROGRESS | 2026 - Present")
p.paragraph_format.space_after = Pt(0)
p.runs[0].italic, p.runs[0].font.size = True, Pt(8.1)
add_bullets(clozer)
add_section("Technical Skills")
tbl = doc.add_table(rows=0, cols=2)
tbl.autofit = False
tbl.columns[0].width, tbl.columns[1].width = Inches(0.9), Inches(6.37)
for label, value in skills:
    cells = tbl.add_row().cells
    p0, p1 = cells[0].paragraphs[0], cells[1].paragraphs[0]
    p0.paragraph_format.space_after = p1.paragraph_format.space_after = Pt(0)
    r0 = p0.add_run(label + ":")
    r0.bold, r0.font.size = True, Pt(8.1)
    p1.add_run(value).font.size = Pt(8.1)
doc.save(docx_path)

# Matching one-page PDF.
navy = colors.HexColor("#17365D")
dark = colors.HexColor("#20252B")
muted = colors.HexColor("#4C5561")
base = getSampleStyleSheet()["Normal"]
body = ParagraphStyle("body", parent=base, fontName="Times-Roman", fontSize=10.4, leading=11.8, textColor=dark, spaceAfter=1.1)
bullet_style = ParagraphStyle("bullet", parent=body, fontSize=10.1, leading=11.5, leftIndent=11, firstLineIndent=-8, spaceAfter=1.0)
section_style = ParagraphStyle("section", parent=body, fontName="Times-Bold", fontSize=10.9, leading=11.9, textColor=navy, spaceBefore=4.8, spaceAfter=1)
heading_style = ParagraphStyle("heading", parent=body, fontName="Times-Bold", fontSize=9.8, leading=10.6, spaceAfter=0)
small = ParagraphStyle("small", parent=body, fontSize=8.8, leading=9.6, textColor=muted, alignment=TA_RIGHT)
title_style = ParagraphStyle("title", parent=body, fontName="Times-Bold", fontSize=18.5, leading=20, alignment=TA_CENTER, textColor=navy)
role_style = ParagraphStyle("role", parent=body, fontName="Times-Bold", fontSize=9.5, leading=10.5, alignment=TA_CENTER)
contact_style = ParagraphStyle("contact", parent=body, fontSize=8.8, leading=9.7, alignment=TA_CENTER, spaceAfter=1.8)
status_style = ParagraphStyle("status", parent=body, fontName="Times-Italic", fontSize=8.7, leading=9.5, textColor=muted, spaceAfter=0.5)
skill_style = ParagraphStyle("skill", parent=body, fontSize=9.0, leading=10.0, spaceAfter=0.25)
story = [Paragraph("DO MINH NHAT", title_style), Paragraph("Backend / Full-stack Developer Intern", role_style), Paragraph("nhatdo02042005@gmail.com | 0799272474 | Long Khanh, Dong Nai, Vietnam", contact_style)]

def sec_heading(text):
    story.append(Paragraph(text.upper(), section_style))
    story.append(HRFlowable(width="100%", thickness=0.5, color=navy, spaceBefore=0, spaceAfter=1.2))

def job_heading(left, right=""):
    cells = [[Paragraph(left, heading_style), Paragraph(right, small)]]
    table = Table(cells, colWidths=[135 * mm, 54 * mm])
    table.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "MIDDLE"), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]))
    story.append(table)

def add_pdf_bullets(items):
    for item in items:
        story.append(Paragraph("&#8226;&nbsp; " + item, bullet_style))

sec_heading("Professional Summary")
story.append(Paragraph(summary, body))
sec_heading("Education")
job_heading("Dong Nai Technology University, Vietnam", "Sep 2022 - Expected Jun 2026")
story.append(Paragraph("<i>Bachelor of Information Technology</i>", body))
story.append(Paragraph("Relevant Coursework: Data Structures &amp; Algorithms, Database Systems, Web Development, Software Engineering, Computer Networks, Operating Systems.", body))
sec_heading("Work Experience")
job_heading("Backend Developer Intern - VietProDev", "Apr 2025 - Jun 2025")
add_pdf_bullets(work)
sec_heading("Projects")
job_heading("HarveyBook - Digital Reading Platform", f'<link href="{harveybook_url}"><u><font color="#17365D">GitHub</font></u></link>')
add_pdf_bullets(harveybook)
job_heading("CLOZER - Social Networking Platform", f'<link href="{clozer_url}"><u><font color="#17365D">GitHub</font></u></link>')
story.append(Paragraph("Personal Project | IN PROGRESS | 2026 - Present", status_style))
add_pdf_bullets(clozer)
sec_heading("Technical Skills")
skill_rows = [[Paragraph(f"<b>{label}:</b>", skill_style), Paragraph(value, skill_style)] for label, value in skills]
skill_table = Table(skill_rows, colWidths=[24 * mm, 165 * mm])
skill_table.setStyle(TableStyle([("VALIGN", (0, 0), (-1, -1), "TOP"), ("LEFTPADDING", (0, 0), (-1, -1), 0), ("RIGHTPADDING", (0, 0), (-1, -1), 3), ("TOPPADDING", (0, 0), (-1, -1), 0), ("BOTTOMPADDING", (0, 0), (-1, -1), 0)]))
story.append(skill_table)

SimpleDocTemplate(str(pdf_path), pagesize=A4, leftMargin=10.5 * mm, rightMargin=10.5 * mm, topMargin=7.5 * mm, bottomMargin=7.5 * mm, title="Do Minh Nhat - CV", author="Do Minh Nhat").build(story)
pdf = fitz.open(pdf_path)
if len(pdf) != 1:
    raise SystemExit(f"PDF must be one page; generated {len(pdf)} pages")
text = pdf[0].get_text().lower()
for required in ("harveybook", "clozer", "spring boot", "current progress", "planned stack", "technical skills"):
    if required not in text:
        raise SystemExit(f"Missing from PDF: {required}")
pdf[0].get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False).save(str(ROOT / "cv_final_preview.png"))
print(f"Updated {docx_path}")
print(f"Updated {pdf_path} with {len(pdf)} page")
