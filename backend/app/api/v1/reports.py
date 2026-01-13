"""
Routes pour la génération de rapports
"""
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import io
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
import openpyxl
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.chart import LineChart, Reference

from app.core.database import get_db

router = APIRouter()


# ==========================================
# SCHEMAS
# ==========================================

class ReportGenerateRequest(BaseModel):
    periode_type: str  # mensuel, trimestriel, annuel, personnalise
    modules: List[str]  # Liste des modules à inclure
    format: str  # pdf, word, excel
    langue: str = 'fr'  # fr, en
    periode: Optional[str] = None  # Mois (YYYY-MM), Trimestre (YYYY-QX), Année (YYYY), ou dict pour personnalisé


# ==========================================
# GÉNÉRATION RAPPORTS
# ==========================================

@router.post("/generate")
async def generate_report(
    request: ReportGenerateRequest,
    db: Session = Depends(get_db)
):
    """Générer un rapport selon les paramètres"""
    
    try:
        if request.format == 'pdf':
            return await generate_pdf_report(request, db)
        elif request.format == 'word':
            return await generate_word_report(request, db)
        elif request.format == 'excel':
            return await generate_excel_report(request, db)
        else:
            raise HTTPException(status_code=400, detail="Format non supporté")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur génération rapport: {str(e)}")


async def generate_pdf_report(request: ReportGenerateRequest, db: Session):
    """Générer rapport PDF"""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    story = []
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#00A87D'),
        spaceAfter=30,
        alignment=1  # Center
    )
    
    # Titre
    story.append(Paragraph("Rapport Virunga Dashboard", title_style))
    story.append(Spacer(1, 0.2*inch))
    
    # Informations période
    periode_text = f"Période: {request.periode_type} - {request.periode or 'Non spécifiée'}"
    story.append(Paragraph(periode_text, styles['Normal']))
    story.append(Spacer(1, 0.1*inch))
    
    # Modules inclus
    modules_text = f"Modules: {', '.join(request.modules)}"
    story.append(Paragraph(modules_text, styles['Normal']))
    story.append(Spacer(1, 0.3*inch))
    
    # Section pour chaque module
    for module in request.modules:
        story.append(Paragraph(f"<b>{module.upper()}</b>", styles['Heading2']))
        story.append(Paragraph("Données du module (à implémenter avec vraies données)", styles['Normal']))
        story.append(Spacer(1, 0.2*inch))
    
    # Footer
    story.append(Spacer(1, 0.5*inch))
    story.append(Paragraph(f"Généré le {datetime.now().strftime('%d/%m/%Y %H:%M')}", styles['Normal']))
    
    doc.build(story)
    buffer.seek(0)
    
    from fastapi.responses import Response
    return Response(
        content=buffer.read(),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=rapport_virunga_{datetime.now().strftime('%Y%m%d')}.pdf"}
    )


async def generate_word_report(request: ReportGenerateRequest, db: Session):
    """Générer rapport Word"""
    doc = Document()
    
    # Titre
    title = doc.add_heading('Rapport Virunga Dashboard', 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    # Informations
    doc.add_paragraph(f"Période: {request.periode_type} - {request.periode or 'Non spécifiée'}")
    doc.add_paragraph(f"Modules: {', '.join(request.modules)}")
    doc.add_paragraph(f"Format: Word")
    doc.add_paragraph(f"Langue: {request.langue}")
    
    doc.add_paragraph()  # Ligne vide
    
    # Sections modules
    for module in request.modules:
        doc.add_heading(module.upper(), level=1)
        doc.add_paragraph("Données du module (à implémenter avec vraies données)")
        doc.add_paragraph()
    
    # Footer
    doc.add_paragraph(f"Généré le {datetime.now().strftime('%d/%m/%Y %H:%M')}")
    
    buffer = io.BytesIO()
    doc.save(buffer)
    buffer.seek(0)
    
    from fastapi.responses import Response
    return Response(
        content=buffer.read(),
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers={"Content-Disposition": f"attachment; filename=rapport_virunga_{datetime.now().strftime('%Y%m%d')}.docx"}
    )


async def generate_excel_report(request: ReportGenerateRequest, db: Session):
    """Générer rapport Excel"""
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Rapport Virunga"
    
    # En-tête
    ws['A1'] = "Rapport Virunga Dashboard"
    ws['A1'].font = Font(size=16, bold=True, color="00A87D")
    ws['A2'] = f"Période: {request.periode_type} - {request.periode or 'Non spécifiée'}"
    ws['A3'] = f"Modules: {', '.join(request.modules)}"
    ws['A4'] = f"Généré le: {datetime.now().strftime('%d/%m/%Y %H:%M')}"
    
    # Sections modules
    row = 6
    for module in request.modules:
        ws[f'A{row}'] = module.upper()
        ws[f'A{row}'].font = Font(size=14, bold=True)
        row += 1
        ws[f'A{row}'] = "Données du module (à implémenter avec vraies données)"
        row += 2
    
    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    
    from fastapi.responses import Response
    return Response(
        content=buffer.read(),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename=rapport_virunga_{datetime.now().strftime('%Y%m%d')}.xlsx"}
    )


@router.get("/templates")
async def get_report_templates():
    """Liste des templates disponibles"""
    return {
        "templates": [
            {
                "id": "mensuel_standard",
                "name": "Rapport Mensuel Standard",
                "description": "Rapport mensuel avec tous les modules"
            },
            {
                "id": "trimestriel_executif",
                "name": "Rapport Trimestriel Exécutif",
                "description": "Rapport trimestriel pour direction"
            },
            {
                "id": "annuel_complet",
                "name": "Rapport Annuel Complet",
                "description": "Rapport annuel avec toutes les données"
            }
        ]
    }
