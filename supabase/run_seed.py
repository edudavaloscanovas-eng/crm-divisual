#!/usr/bin/env python3
"""Ejecuta el seed de CRM Aurum via Supabase REST API (PostgREST)."""

import uuid, json, sys
import urllib.request, urllib.error
from datetime import datetime, timezone, timedelta

BASE = "https://bablpridffojdqqzbazo.supabase.co/rest/v1"
KEY  = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJhYmxwcmlkZmZvamRxcXpiYXpvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3ODQyODY3MCwiZXhwIjoyMDk0MDA0NjcwfQ.zlEP8FJPAPb_y73X8XoCZLqFmRFVfUqjHUNrnr9nvOA"
UID  = "d4059184-d09d-42ab-b930-1e914ec4bc92"

def ts(delta_days=0):
    dt = datetime.now(timezone.utc) + timedelta(days=delta_days)
    return dt.strftime("%Y-%m-%dT%H:%M:%SZ")

def post(table, data, upsert=False):
    headers = {
        "Authorization": f"Bearer {KEY}",
        "apikey": KEY,
        "Content-Type": "application/json",
        "Prefer": "resolution=merge-duplicates,return=minimal" if upsert else "return=minimal",
    }
    body = json.dumps(data, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(f"{BASE}/{table}", data=body, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req) as r:
            count = len(data) if isinstance(data, list) else 1
            print(f"  ✓  {table:<12}  {count} fila(s)  [{r.status}]")
    except urllib.error.HTTPError as e:
        err = e.read().decode()
        print(f"  ✗  {table:<12}  {e.code}  →  {err}")
        sys.exit(1)

# ── UUIDs ─────────────────────────────────────────────────────────────────────
c_nexus, c_iberian, c_aurelia, c_futuamed = [str(uuid.uuid4()) for _ in range(4)]
c_alcantara, c_vela, c_pulso, c_terrafor  = [str(uuid.uuid4()) for _ in range(4)]
ct = [str(uuid.uuid4()) for _ in range(15)]   # ct[0]..ct[14]  → ct1..ct15
d  = [str(uuid.uuid4()) for _ in range(12)]   # d[0]..d[11]   → d1..d12

# ── PERFIL ────────────────────────────────────────────────────────────────────
print("── Perfil ────────────────────────────────────────────────────────────")
post("profiles",
     {"id": UID, "name": "Alejandro Ruiz", "role": "Sales Manager", "initials": "AR"},
     upsert=True)

# ── COMPAÑÍAS ─────────────────────────────────────────────────────────────────
print("── Compañías ─────────────────────────────────────────────────────────")
post("companies", [
    {"id": c_nexus,     "name": "Nexus Digital SL",         "industry": "Tecnología",        "website": "nexusdigital.es",       "user_id": UID},
    {"id": c_iberian,   "name": "Grupo Iberian Capital",     "industry": "Finanzas",          "website": "iberiancapital.com",    "user_id": UID},
    {"id": c_aurelia,   "name": "Aurelia Wellness",          "industry": "Salud & Bienestar", "website": "aureliawellness.com",   "user_id": UID},
    {"id": c_futuamed,  "name": "FuturaMed España",          "industry": "Salud",             "website": "futuramed.es",          "user_id": UID},
    {"id": c_alcantara, "name": "Constructora Alcántara",    "industry": "Construcción",      "website": "alcantaraconstruye.es", "user_id": UID},
    {"id": c_vela,      "name": "Vela Ventures",             "industry": "Inversión",         "website": "velaventures.io",       "user_id": UID},
    {"id": c_pulso,     "name": "PulsoMedia",                "industry": "Media & Publicidad","website": "pulsomedia.es",         "user_id": UID},
    {"id": c_terrafor,  "name": "Terraforma Agri",           "industry": "Agricultura",       "website": "terraforma.es",         "user_id": UID},
])

# ── CONTACTOS ─────────────────────────────────────────────────────────────────
print("── Contactos ─────────────────────────────────────────────────────────")
post("contacts", [
    # customers
    {"id": ct[0],  "name": "Marta Sánchez Vega",     "title": "CEO",                "company_id": c_nexus,     "company": "Nexus Digital SL",       "status": "customer", "email": "marta.sanchez@nexusdigital.es",        "phone": "+34 611 234 567", "value": 42000, "owner_id": UID, "source": "Referido",      "industry": "Tecnología",        "last_activity": ts(-1),  "tags": ["vip","tech"],          "user_id": UID},
    {"id": ct[1],  "name": "Carlos Peinado Roca",    "title": "CTO",                "company_id": c_nexus,     "company": "Nexus Digital SL",       "status": "customer", "email": "carlos.peinado@nexusdigital.es",       "phone": "+34 622 345 678", "value": 18500, "owner_id": UID, "source": "LinkedIn",       "industry": "Tecnología",        "last_activity": ts(-3),  "tags": ["tech"],                "user_id": UID},
    {"id": ct[2],  "name": "Isabel Fuentes Mora",    "title": "Directora General",  "company_id": c_iberian,   "company": "Grupo Iberian Capital",  "status": "customer", "email": "isabel.fuentes@iberiancapital.com",    "phone": "+34 633 456 789", "value": 95000, "owner_id": UID, "source": "Evento",         "industry": "Finanzas",          "last_activity": ts(-2),  "tags": ["vip","finance"],       "user_id": UID},
    # prospects
    {"id": ct[3],  "name": "Rodrigo Vargas León",    "title": "CFO",                "company_id": c_iberian,   "company": "Grupo Iberian Capital",  "status": "prospect", "email": "rodrigo.vargas@iberiancapital.com",    "phone": "+34 644 567 890", "value": 67000, "owner_id": UID, "source": "Referido",      "industry": "Finanzas",          "last_activity": ts(-5),  "tags": ["finance"],             "user_id": UID},
    {"id": ct[4],  "name": "Laura Almodóvar Gil",    "title": "Head of Marketing",  "company_id": c_pulso,     "company": "PulsoMedia",             "status": "prospect", "email": "laura.almodovar@pulsomedia.es",        "phone": "+34 655 678 901", "value": 24500, "owner_id": UID, "source": "Web",            "industry": "Media & Publicidad","last_activity": ts(-7),  "tags": ["marketing"],           "user_id": UID},
    {"id": ct[5],  "name": "Tomás Herrero Bravo",    "title": "Director Comercial", "company_id": c_alcantara, "company": "Constructora Alcántara", "status": "prospect", "email": "tomas.herrero@alcantaraconstruye.es",  "phone": "+34 666 789 012", "value": 38000, "owner_id": UID, "source": "LinkedIn",       "industry": "Construcción",      "last_activity": ts(-10), "tags": ["construction"],        "user_id": UID},
    {"id": ct[6],  "name": "Nuria Campos Blanco",    "title": "Co-fundadora",       "company_id": c_vela,      "company": "Vela Ventures",          "status": "prospect", "email": "nuria.campos@velaventures.io",         "phone": "+34 677 890 123", "value": 52000, "owner_id": UID, "source": "Evento",         "industry": "Inversión",         "last_activity": ts(-4),  "tags": ["investor"],            "user_id": UID},
    {"id": ct[7],  "name": "Javier Montoya Cruz",    "title": "CEO",                "company_id": c_aurelia,   "company": "Aurelia Wellness",       "status": "prospect", "email": "javier.montoya@aureliawellness.com",   "phone": "+34 688 901 234", "value": 29000, "owner_id": UID, "source": "Web",            "industry": "Salud & Bienestar", "last_activity": ts(-6),  "tags": ["health"],              "user_id": UID},
    # leads
    {"id": ct[8],  "name": "Sara Delgado Prieto",    "title": "CMO",                "company_id": c_futuamed,  "company": "FuturaMed España",       "status": "lead",     "email": "sara.delgado@futuramed.es",            "phone": "+34 699 012 345", "value": 15000, "owner_id": UID, "source": "Cold Outreach", "industry": "Salud",             "last_activity": ts(-14), "tags": ["health","pharma"],     "user_id": UID},
    {"id": ct[9],  "name": "Adrián Romero Castillo", "title": "Product Manager",    "company_id": c_futuamed,  "company": "FuturaMed España",       "status": "lead",     "email": "adrian.romero@futuramed.es",           "phone": "+34 600 123 456", "value": 11000, "owner_id": UID, "source": "LinkedIn",       "industry": "Salud",             "last_activity": ts(-20), "tags": ["health"],              "user_id": UID},
    {"id": ct[10], "name": "Elena Navarro Peña",     "title": "Directora de IT",    "company_id": c_terrafor,  "company": "Terraforma Agri",        "status": "lead",     "email": "elena.navarro@terraforma.es",          "phone": "+34 611 234 568", "value": 8500,  "owner_id": UID, "source": "Cold Outreach", "industry": "Agricultura",       "last_activity": ts(-18), "tags": ["agri","tech"],         "user_id": UID},
    {"id": ct[11], "name": "Pablo Guerrero Muñoz",   "title": "CEO",                "company_id": c_terrafor,  "company": "Terraforma Agri",        "status": "lead",     "email": "pablo.guerrero@terraforma.es",         "phone": "+34 622 345 679", "value": 21000, "owner_id": UID, "source": "Referido",      "industry": "Agricultura",       "last_activity": ts(-12), "tags": ["agri"],                "user_id": UID},
    {"id": ct[12], "name": "Cristina Lozano Rubio",  "title": "Socia Fundadora",    "company_id": c_vela,      "company": "Vela Ventures",          "status": "lead",     "email": "cristina.lozano@velaventures.io",      "phone": "+34 633 456 780", "value": 40000, "owner_id": UID, "source": "Evento",         "industry": "Inversión",         "last_activity": ts(-9),  "tags": ["investor"],            "user_id": UID},
    {"id": ct[13], "name": "Miguel Ángel Torres",    "title": "Director Técnico",   "company_id": c_alcantara, "company": "Constructora Alcántara", "status": "lead",     "email": "miguel.torres@alcantaraconstruye.es",  "phone": "+34 644 567 891", "value": 17000, "owner_id": UID, "source": "LinkedIn",       "industry": "Construcción",      "last_activity": ts(-22), "tags": ["construction"],        "user_id": UID},
    {"id": ct[14], "name": "Patricia Jiménez Ruiz",  "title": "Brand Manager",      "company_id": c_pulso,     "company": "PulsoMedia",             "status": "lead",     "email": "patricia.jimenez@pulsomedia.es",       "phone": "+34 655 678 902", "value": 9500,  "owner_id": UID, "source": "Web",            "industry": "Media & Publicidad","last_activity": ts(-30), "tags": ["marketing","media"],   "user_id": UID},
])

# ── DEALS ─────────────────────────────────────────────────────────────────────
print("── Deals ─────────────────────────────────────────────────────────────")
post("deals", [
    # won
    {"id": d[0],  "title": "Suite CRM Enterprise – Nexus",    "contact_id": ct[0],  "company_id": c_nexus,     "company": "Nexus Digital SL",       "value": 42000, "stage": "won",         "close_date": "2026-04-15", "owner_id": UID, "service": "CRM Enterprise",     "probability": 100, "days_in_stage": 0,  "notes": "Contrato firmado. Onboarding completado en 3 sesiones.",            "user_id": UID},
    {"id": d[1],  "title": "Consultoría Financiera Q1",       "contact_id": ct[2],  "company_id": c_iberian,   "company": "Grupo Iberian Capital",  "value": 95000, "stage": "won",         "close_date": "2026-03-30", "owner_id": UID, "service": "Consultoría",         "probability": 100, "days_in_stage": 0,  "notes": "Proyecto de 6 meses. Alta satisfacción del cliente.",               "user_id": UID},
    # negotiation
    {"id": d[2],  "title": "Plataforma Analytics – Iberian",  "contact_id": ct[3],  "company_id": c_iberian,   "company": "Grupo Iberian Capital",  "value": 67000, "stage": "negotiation", "close_date": "2026-06-30", "owner_id": UID, "service": "Analytics Pro",       "probability": 75,  "days_in_stage": 8,  "notes": "Negociando descuento por volumen. Decisión esta semana.",           "user_id": UID},
    {"id": d[3],  "title": "Expansión CRM – Nexus Fase 2",    "contact_id": ct[1],  "company_id": c_nexus,     "company": "Nexus Digital SL",       "value": 18500, "stage": "negotiation", "close_date": "2026-05-31", "owner_id": UID, "service": "CRM Add-ons",         "probability": 70,  "days_in_stage": 5,  "notes": "Ampliación de licencias para el equipo de soporte.",                "user_id": UID},
    # proposal
    {"id": d[4],  "title": "App Salud Digital – Aurelia",     "contact_id": ct[7],  "company_id": c_aurelia,   "company": "Aurelia Wellness",       "value": 29000, "stage": "proposal",    "close_date": "2026-07-15", "owner_id": UID, "service": "Desarrollo App",      "probability": 55,  "days_in_stage": 12, "notes": "Propuesta enviada el 05/05. Esperando revisión del board.",         "user_id": UID},
    {"id": d[5],  "title": "Campaña Digital 360 – Pulso",     "contact_id": ct[4],  "company_id": c_pulso,     "company": "PulsoMedia",             "value": 24500, "stage": "proposal",    "close_date": "2026-06-01", "owner_id": UID, "service": "Marketing Digital",   "probability": 50,  "days_in_stage": 7,  "notes": "Incluye SEO, SEM y gestión RRSS por 12 meses.",                    "user_id": UID},
    # discovery
    {"id": d[6],  "title": "Software Gestión de Obras",       "contact_id": ct[5],  "company_id": c_alcantara, "company": "Constructora Alcántara", "value": 38000, "stage": "discovery",   "close_date": "2026-08-01", "owner_id": UID, "service": "SaaS Construcción",   "probability": 30,  "days_in_stage": 15, "notes": "Demo realizada. Necesitan integración con SAP.",                    "user_id": UID},
    {"id": d[7],  "title": "Fondo Inversión Tecnológico",     "contact_id": ct[6],  "company_id": c_vela,      "company": "Vela Ventures",          "value": 52000, "stage": "discovery",   "close_date": "2026-09-30", "owner_id": UID, "service": "Asesoría Inversión",  "probability": 35,  "days_in_stage": 9,  "notes": "Interés en startups de IA. Reunión con los 3 socios pendiente.",   "user_id": UID},
    # qualified
    {"id": d[8],  "title": "CRM Sector Salud – FuturaMed",    "contact_id": ct[8],  "company_id": c_futuamed,  "company": "FuturaMed España",       "value": 15000, "stage": "qualified",   "close_date": "2026-08-30", "owner_id": UID, "service": "CRM Salud",           "probability": 20,  "days_in_stage": 18, "notes": "Cualificado tras webinar. Decisor confirmado: Sara Delgado.",       "user_id": UID},
    {"id": d[9],  "title": "Digitalización Agrícola 2026",    "contact_id": ct[11], "company_id": c_terrafor,  "company": "Terraforma Agri",        "value": 21000, "stage": "qualified",   "close_date": "2026-10-01", "owner_id": UID, "service": "IoT & Analytics",     "probability": 25,  "days_in_stage": 11, "notes": "Interés en sensores IoT + panel de datos en tiempo real.",         "user_id": UID},
    # lead
    {"id": d[10], "title": "Plataforma Inversores – Vela",    "contact_id": ct[12], "company_id": c_vela,      "company": "Vela Ventures",          "value": 40000, "stage": "lead",        "close_date": "2026-11-30", "owner_id": UID, "service": "Portal Inversores",   "probability": 10,  "days_in_stage": 9,  "notes": "Primer contacto tras evento BizDay Madrid.",                        "user_id": UID},
    {"id": d[11], "title": "Suite Multimedia – PulsoMedia",   "contact_id": ct[14], "company_id": c_pulso,     "company": "PulsoMedia",             "value": 9500,  "stage": "lead",        "close_date": "2026-12-31", "owner_id": UID, "service": "Media Suite",         "probability": 10,  "days_in_stage": 30, "notes": "Inbound desde la web. Respuesta pendiente.",                        "user_id": UID},
])

# ── ACTIVITIES ────────────────────────────────────────────────────────────────
print("── Activities ────────────────────────────────────────────────────────")
post("activities", [
    {"type": "call",      "contact_id": ct[0],  "deal_id": d[0],   "title": "Llamada de cierre",                    "body": "Confirmación verbal del contrato. Marta muy satisfecha con la demo.",                        "scheduled_at": ts(-26), "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "email_out", "contact_id": ct[0],  "deal_id": d[0],   "title": "Envío contrato firmado",               "body": "Contrato firmado adjunto. Bienvenida al equipo Nexus Digital.",                              "scheduled_at": ts(-25), "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "meet",      "contact_id": ct[2],  "deal_id": d[1],   "title": "Reunión kick-off consultoría",         "body": "Reunión presencial en Madrid. Definición de hitos y equipo asignado.",                        "scheduled_at": ts(-40), "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "note",      "contact_id": ct[2],  "deal_id": d[1],   "title": "Feedback final del proyecto",          "body": "Isabel ha valorado positivamente la entrega. Pide propuesta de renovación.",                  "scheduled_at": ts(-5),  "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "call",      "contact_id": ct[3],  "deal_id": d[2],   "title": "Llamada negociación descuento",        "body": "Rodrigo pide 10% descuento adicional por volumen. Escalar a dirección.",                      "scheduled_at": ts(-8),  "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "email_in",  "contact_id": ct[3],  "deal_id": d[2],   "title": "Respuesta propuesta económica",        "body": "Han recibido la propuesta. Junta directiva decide el viernes.",                              "scheduled_at": ts(-2),  "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "task",      "contact_id": ct[3],  "deal_id": d[2],   "title": "Preparar contrapropuesta",             "body": "Incluir opción de pago anual con 8% dto. Enviar antes del jueves.",                          "scheduled_at": ts(2),   "done": False, "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "meet",      "contact_id": ct[7],  "deal_id": d[4],   "title": "Demo App Salud Digital",               "body": "Demo de 90 min con el equipo técnico de Aurelia. Buen feedback general.",                    "scheduled_at": ts(-15), "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "email_out", "contact_id": ct[7],  "deal_id": d[4],   "title": "Envío propuesta formal",               "body": "Propuesta detallada de 28 páginas enviada. Precio final: 29.000€.",                          "scheduled_at": ts(-6),  "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "task",      "contact_id": ct[7],  "deal_id": d[4],   "title": "Seguimiento propuesta Aurelia",        "body": "Llamar a Javier el lunes para saber si el board ha revisado la propuesta.",                  "scheduled_at": ts(3),   "done": False, "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "call",      "contact_id": ct[4],  "deal_id": d[5],   "title": "Llamada descubrimiento Pulso",         "body": "Laura explica necesidades: SEO técnico + 3 campañas de pago al mes.",                        "scheduled_at": ts(-20), "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "email_out", "contact_id": ct[4],  "deal_id": d[5],   "title": "Propuesta campaña 360",                "body": "Enviada propuesta con tres planes. Recomendamos Plan Profesional.",                          "scheduled_at": ts(-8),  "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "meet",      "contact_id": ct[5],  "deal_id": d[6],   "title": "Demo Software de Obras",               "body": "Visita presencial a oficinas de Alcántara en Sevilla. Muy interesados en módulo de partes.", "scheduled_at": ts(-14), "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "note",      "contact_id": ct[5],  "deal_id": d[6],   "title": "Requisito integración SAP",            "body": "Necesitan integración nativa con SAP S/4HANA. Consultar con equipo técnico.",                "scheduled_at": ts(-13), "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "task",      "contact_id": ct[5],  "deal_id": d[6],   "title": "Consultar viabilidad integración SAP", "body": "Hablar con el equipo de desarrollo sobre el conector SAP antes del 20/05.",                "scheduled_at": ts(9),   "done": False, "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "call",      "contact_id": ct[6],  "deal_id": d[7],   "title": "Primera llamada cualificación",        "body": "Nuria confirma presupuesto disponible y plazo de decisión: septiembre.",                    "scheduled_at": ts(-9),  "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "email_in",  "contact_id": ct[8],  "deal_id": d[8],   "title": "Solicitud información adicional",      "body": "Sara pide casos de éxito en sector salud y referencias de clientes.",                      "scheduled_at": ts(-10), "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "email_out", "contact_id": ct[8],  "deal_id": d[8],   "title": "Casos de éxito sector salud",          "body": "Enviados 3 casos de éxito y contacto de referencia en FuturaClinics.",                      "scheduled_at": ts(-7),  "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "task",      "contact_id": ct[11], "deal_id": d[9],   "title": "Agendar demo plataforma IoT",          "body": "Pablo quiere ver el panel en tiempo real con datos reales de su finca.",                    "scheduled_at": ts(5),   "done": False, "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "note",      "contact_id": ct[12], "deal_id": d[10],  "title": "Contacto inicial evento BizDay",       "body": "Cristina muy interesada en el módulo de gestión de cartera. Prometido follow-up.",           "scheduled_at": ts(-9),  "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "email_in",  "contact_id": ct[1],  "deal_id": None,   "title": "Consulta ampliación módulos",          "body": "Carlos pregunta si existe integración con Jira y GitHub para el equipo de desarrollo.",      "scheduled_at": ts(-3),  "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "call",      "contact_id": ct[13], "deal_id": None,   "title": "Primera toma de contacto",             "body": "Miguel buscando alternativa a su software actual. Presupuesto aproximado: 15-20k.",          "scheduled_at": ts(-22), "done": True,  "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
    {"type": "task",      "contact_id": ct[14], "deal_id": None,   "title": "Enviar dossier comercial",             "body": "Patricia ha descargado el whitepaper. Enviar dossier personalizado para agencias.",          "scheduled_at": ts(1),   "done": False, "created_by_id": UID, "created_by_name": "Alejandro Ruiz", "user_id": UID},
])

print("\n✅  Seed completado — 1 perfil · 8 compañías · 15 contactos · 12 deals · 23 actividades")
