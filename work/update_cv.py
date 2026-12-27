from pathlib import Path
import os
import sys

sys.path.insert(0, str(Path(__file__).parent / "pdf-libs"))
from docx import Document

source = Path(r"D:\DNTU\CV_Do_Minh_Nhat_Backend_Fullstack_Intern.docx")
document = Document(source)

summary = (
    "Final-year IT student at Dong Nai Technology University with experience in Node.js/Express, MongoDB/Mongoose, "
    "and PostgreSQL/Prisma. Built HarveyBook, a full-stack digital reading platform using React, TypeScript, and Vite, "
    "with authentication, entitlement-based content access, and admin workflows. Familiar with Docker, Postman, and Render."
)
document.paragraphs[4].runs[0].text = summary

# Remove the location accidentally appended to the first internship bullet.
document.paragraphs[11].runs[3].text = "."
document.paragraphs[11].runs[4].text = ""
document.paragraphs[11].runs[5].text = ""

project_heading = document.paragraphs[20]
project_heading.runs[0].text = "HarveyBook - Digital Reading Platform"
if len(project_heading.runs) > 1:
    project_heading.runs[1].text = ""

project_bullets = [
    "Built a full-stack digital reading platform with a React/TypeScript/Vite reader and admin web, a Node.js/Express 5 REST API, and MongoDB/Mongoose.",
    "Implemented JWT authentication, email OTP verification, ADMIN/USER access control, and Free/Premium/VIP reading entitlements.",
    "Developed searchable book and chapter catalogs, reading progress and history, bookmarks, comments, and reader notifications.",
    "Built admin workflows for books, chapters, users, subscriptions, reports, and dashboard analytics; secured private PDF streaming with entitlement checks.",
]

for index, text in zip(range(21, 25), project_bullets):
    paragraph = document.paragraphs[index]
    paragraph.text = text
    paragraph.style = "List Paragraph"
    for run in paragraph.runs:
        run.font.size = document.paragraphs[21].runs[0].font.size

frontend_label, frontend_value = document.tables[0].rows[3].cells
frontend_label.text = "Frontend:"
frontend_value.text = "React, React Native (Expo), Vite, HTML5, CSS3, Tailwind CSS"

document.save(source)
print(source)
