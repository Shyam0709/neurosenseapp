from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from datetime import datetime
from io import BytesIO
from typing import Dict, Optional

MAIN_DISORDERS = ["insomnia", "sleep_apnea", "narcolepsy", "alzheimer"]

def _extract_severity_map(disorders: Dict) -> Dict[str, float]:
    """
    Accept either:
    - flat map: { insomnia: 0.2, ... }
    - hierarchical map: { insomnia: { severity: 0.2, subtopics: {...}, active: true }, ... }
    """
    out = {k: 0.0 for k in MAIN_DISORDERS}
    if not isinstance(disorders, dict):
        return out

    # flat
    if all(isinstance(v, (int, float)) for v in disorders.values()):
        for k in MAIN_DISORDERS:
            try:
                out[k] = float(disorders.get(k, 0.0))
            except Exception:
                out[k] = 0.0
        return out

    # hierarchical
    for k in MAIN_DISORDERS:
        try:
            v = disorders.get(k, {})
            if isinstance(v, dict):
                out[k] = float(v.get("severity", 0.0))
            elif isinstance(v, (int, float)):
                out[k] = float(v)
        except Exception:
            out[k] = 0.0
    return out

def generate_personal_report(
    patient_name: str,
    electrode_count: int,
    sleep_stages: Dict[str, float],
    disorders: Dict[str, float],
    sleep_score: float,
    timestamp: str
) -> BytesIO:
    """Generate PDF report for personal users"""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    story = []
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#2C5F8D'),
        spaceAfter=30,
        alignment=TA_CENTER
    )
    
    # Title
    story.append(Paragraph("EEG Sleep Monitoring Report", title_style))
    story.append(Spacer(1, 0.3*inch))
    
    # Patient Info
    info_data = [
        ['Patient Name:', patient_name],
        ['Electrode Count:', str(electrode_count)],
        ['Report Date:', timestamp]
    ]
    info_table = Table(info_data, colWidths=[2*inch, 4*inch])
    info_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#E8F4F8')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 11),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey)
    ]))
    story.append(info_table)
    story.append(Spacer(1, 0.4*inch))
    
    # Sleep Stages
    story.append(Paragraph("Sleep Stage Breakdown", styles['Heading2']))
    stage_data = [
        ['Stage', 'Percentage'],
        ['REM Sleep', f"{sleep_stages['rem']}%"],
        ['Deep Sleep', f"{sleep_stages['deep']}%"],
        ['Light Sleep', f"{sleep_stages['light']}%"]
    ]
    stage_table = Table(stage_data, colWidths=[3*inch, 3*inch])
    stage_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2C5F8D')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey)
    ]))
    story.append(stage_table)
    story.append(Spacer(1, 0.4*inch))
    
    # Disorders
    story.append(Paragraph("Sleep Disorder Levels", styles['Heading2']))
    sev = _extract_severity_map(disorders)
    disorder_data = [
        ['Disorder', 'Level (0-1)'],
        ['Insomnia', f"{sev['insomnia']:.3f}"],
        ['Sleep Apnea', f"{sev['sleep_apnea']:.3f}"],
        ['Narcolepsy', f"{sev['narcolepsy']:.3f}"],
        ['Alzheimer', f"{sev['alzheimer']:.3f}"],
    ]
    disorder_table = Table(disorder_data, colWidths=[3*inch, 3*inch])
    disorder_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2C5F8D')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey)
    ]))
    story.append(disorder_table)
    story.append(Spacer(1, 0.4*inch))
    
    # Sleep Quality Score
    story.append(Paragraph("Sleep Quality Score", styles['Heading2']))
    score_text = f"Overall Score: {sleep_score:.2f}/100"
    story.append(Paragraph(score_text, styles['Normal']))
    
    doc.build(story)
    buffer.seek(0)
    return buffer

def generate_hospital_report(
    patient_name: str,
    electrode_count: int,
    disorders: Dict[str, float],
    band_strengths: Dict[str, float],
    timestamp: str
) -> BytesIO:
    """Generate PDF report for hospital users"""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4)
    story = []
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#2C5F8D'),
        spaceAfter=30,
        alignment=TA_CENTER
    )
    
    # Title
    story.append(Paragraph("Medical EEG Analysis Report", title_style))
    story.append(Spacer(1, 0.3*inch))
    
    # Patient Info
    info_data = [
        ['Patient Name:', patient_name],
        ['Electrode Count:', str(electrode_count)],
        ['Report Date:', timestamp]
    ]
    info_table = Table(info_data, colWidths=[2*inch, 4*inch])
    info_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#E8F4F8')),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 0), (-1, -1), 11),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 12),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey)
    ]))
    story.append(info_table)
    story.append(Spacer(1, 0.4*inch))
    
    # Disorders
    story.append(Paragraph("Sleep Disorder Levels", styles['Heading2']))
    sev = _extract_severity_map(disorders)
    disorder_data = [
        ['Disorder', 'Level (0-1)'],
        ['Insomnia', f"{sev['insomnia']:.3f}"],
        ['Sleep Apnea', f"{sev['sleep_apnea']:.3f}"],
        ['Narcolepsy', f"{sev['narcolepsy']:.3f}"],
        ['Alzheimer', f"{sev['alzheimer']:.3f}"],
    ]
    disorder_table = Table(disorder_data, colWidths=[3*inch, 3*inch])
    disorder_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2C5F8D')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey)
    ]))
    story.append(disorder_table)
    story.append(Spacer(1, 0.4*inch))
    
    # Band Strengths
    story.append(Paragraph("EEG Band Strengths", styles['Heading2']))
    band_data = [
        ['Band', 'Strength (0-1)'],
        ['Delta (0.5-4 Hz)', f"{band_strengths['delta']:.3f}"],
        ['Theta (4-8 Hz)', f"{band_strengths['theta']:.3f}"],
        ['Alpha (8-13 Hz)', f"{band_strengths['alpha']:.3f}"],
        ['Beta (13-30 Hz)', f"{band_strengths['beta']:.3f}"]
    ]
    band_table = Table(band_data, colWidths=[3*inch, 3*inch])
    band_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#2C5F8D')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 12),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.grey)
    ]))
    story.append(band_table)
    
    doc.build(story)
    buffer.seek(0)
    return buffer
