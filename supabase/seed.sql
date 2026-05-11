-- ============================================================
-- CRM Aurum – Datos de muestra
--
-- ANTES DE EJECUTAR:
--   1. Crea una cuenta en tu CRM (registro normal)
--   2. Ve a Authentication > Users en el dashboard de Supabase
--   3. Copia tu UUID de usuario
--   4. Reemplaza el valor de user_id_var más abajo con ese UUID
--
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================

do $$
declare
  -- ► CAMBIA ESTE UUID por el tuyo (Authentication > Users)
  uid uuid := 'd4059184-d09d-42ab-b930-1e914ec4bc92';

  -- IDs de compañías
  c_nexus     uuid := gen_random_uuid();
  c_iberian   uuid := gen_random_uuid();
  c_aurelia   uuid := gen_random_uuid();
  c_futuamed  uuid := gen_random_uuid();
  c_alcantara uuid := gen_random_uuid();
  c_vela      uuid := gen_random_uuid();
  c_pulso     uuid := gen_random_uuid();
  c_terrafor  uuid := gen_random_uuid();

  -- IDs de contactos
  ct1  uuid := gen_random_uuid();
  ct2  uuid := gen_random_uuid();
  ct3  uuid := gen_random_uuid();
  ct4  uuid := gen_random_uuid();
  ct5  uuid := gen_random_uuid();
  ct6  uuid := gen_random_uuid();
  ct7  uuid := gen_random_uuid();
  ct8  uuid := gen_random_uuid();
  ct9  uuid := gen_random_uuid();
  ct10 uuid := gen_random_uuid();
  ct11 uuid := gen_random_uuid();
  ct12 uuid := gen_random_uuid();
  ct13 uuid := gen_random_uuid();
  ct14 uuid := gen_random_uuid();
  ct15 uuid := gen_random_uuid();

  -- IDs de deals
  d1  uuid := gen_random_uuid();
  d2  uuid := gen_random_uuid();
  d3  uuid := gen_random_uuid();
  d4  uuid := gen_random_uuid();
  d5  uuid := gen_random_uuid();
  d6  uuid := gen_random_uuid();
  d7  uuid := gen_random_uuid();
  d8  uuid := gen_random_uuid();
  d9  uuid := gen_random_uuid();
  d10 uuid := gen_random_uuid();
  d11 uuid := gen_random_uuid();
  d12 uuid := gen_random_uuid();

begin

  -- ──────────────────────────────────────────────────────────
  -- PERFIL
  -- ──────────────────────────────────────────────────────────
  insert into profiles (id, name, role, initials)
  values (uid, 'Alejandro Ruiz', 'Sales Manager', 'AR')
  on conflict (id) do update
    set name = excluded.name, role = excluded.role, initials = excluded.initials;

  -- ──────────────────────────────────────────────────────────
  -- COMPAÑÍAS
  -- ──────────────────────────────────────────────────────────
  insert into companies (id, name, industry, website, user_id) values
    (c_nexus,     'Nexus Digital SL',          'Tecnología',       'nexusdigital.es',       uid),
    (c_iberian,   'Grupo Iberian Capital',      'Finanzas',         'iberiancapital.com',    uid),
    (c_aurelia,   'Aurelia Wellness',           'Salud & Bienestar','aureliawellness.com',   uid),
    (c_futuamed,  'FuturaMed España',           'Salud',            'futuramed.es',          uid),
    (c_alcantara, 'Constructora Alcántara',     'Construcción',     'alcantaraconstruye.es', uid),
    (c_vela,      'Vela Ventures',              'Inversión',        'velaventures.io',       uid),
    (c_pulso,     'PulsoMedia',                 'Media & Publicidad','pulsomedia.es',        uid),
    (c_terrafor,  'Terraforma Agri',            'Agricultura',      'terraforma.es',         uid);

  -- ──────────────────────────────────────────────────────────
  -- CONTACTOS
  -- ──────────────────────────────────────────────────────────
  insert into contacts
    (id, name, title, company_id, company, status, email, phone,
     value, owner_id, source, industry, last_activity, tags, user_id)
  values
    -- Customers
    (ct1,  'Marta Sánchez Vega',    'CEO',              c_nexus,     'Nexus Digital SL',      'customer',
     'marta.sanchez@nexusdigital.es',    '+34 611 234 567', 42000, uid, 'Referido',       'Tecnología',
     now() - interval '1 day',    array['vip','tech'],        uid),

    (ct2,  'Carlos Peinado Roca',   'CTO',              c_nexus,     'Nexus Digital SL',      'customer',
     'carlos.peinado@nexusdigital.es',   '+34 622 345 678', 18500, uid, 'LinkedIn',       'Tecnología',
     now() - interval '3 days',   array['tech'],              uid),

    (ct3,  'Isabel Fuentes Mora',   'Directora General',c_iberian,   'Grupo Iberian Capital', 'customer',
     'isabel.fuentes@iberiancapital.com','+34 633 456 789', 95000, uid, 'Evento',         'Finanzas',
     now() - interval '2 days',   array['vip','finance'],     uid),

    -- Prospects
    (ct4,  'Rodrigo Vargas León',   'CFO',              c_iberian,   'Grupo Iberian Capital', 'prospect',
     'rodrigo.vargas@iberiancapital.com','+34 644 567 890', 67000, uid, 'Referido',       'Finanzas',
     now() - interval '5 days',   array['finance'],           uid),

    (ct5,  'Laura Almodóvar Gil',   'Head of Marketing',c_pulso,     'PulsoMedia',            'prospect',
     'laura.almodovar@pulsomedia.es',    '+34 655 678 901', 24500, uid, 'Web',            'Media & Publicidad',
     now() - interval '7 days',   array['marketing'],         uid),

    (ct6,  'Tomás Herrero Bravo',   'Director Comercial',c_alcantara,'Constructora Alcántara','prospect',
     'tomas.herrero@alcantaraconstruye.es','+34 666 789 012',38000, uid, 'LinkedIn',      'Construcción',
     now() - interval '10 days',  array['construction'],      uid),

    (ct7,  'Nuria Campos Blanco',   'Co-fundadora',     c_vela,      'Vela Ventures',         'prospect',
     'nuria.campos@velaventures.io',     '+34 677 890 123', 52000, uid, 'Evento',         'Inversión',
     now() - interval '4 days',   array['investor'],          uid),

    (ct8,  'Javier Montoya Cruz',   'CEO',              c_aurelia,   'Aurelia Wellness',      'prospect',
     'javier.montoya@aureliawellness.com','+34 688 901 234',29000, uid, 'Web',            'Salud & Bienestar',
     now() - interval '6 days',   array['health'],            uid),

    -- Leads
    (ct9,  'Sara Delgado Prieto',   'CMO',              c_futuamed,  'FuturaMed España',      'lead',
     'sara.delgado@futuramed.es',        '+34 699 012 345', 15000, uid, 'Cold Outreach',  'Salud',
     now() - interval '14 days',  array['health','pharma'],   uid),

    (ct10, 'Adrián Romero Castillo','Product Manager',  c_futuamed,  'FuturaMed España',      'lead',
     'adrian.romero@futuramed.es',       '+34 600 123 456', 11000, uid, 'LinkedIn',       'Salud',
     now() - interval '20 days',  array['health'],            uid),

    (ct11, 'Elena Navarro Peña',    'Directora de IT',  c_terrafor,  'Terraforma Agri',       'lead',
     'elena.navarro@terraforma.es',      '+34 611 234 568', 8500,  uid, 'Cold Outreach',  'Agricultura',
     now() - interval '18 days',  array['agri','tech'],       uid),

    (ct12, 'Pablo Guerrero Muñoz',  'CEO',              c_terrafor,  'Terraforma Agri',       'lead',
     'pablo.guerrero@terraforma.es',     '+34 622 345 679', 21000, uid, 'Referido',       'Agricultura',
     now() - interval '12 days',  array['agri'],              uid),

    (ct13, 'Cristina Lozano Rubio', 'Socia Fundadora',  c_vela,      'Vela Ventures',         'lead',
     'cristina.lozano@velaventures.io',  '+34 633 456 780', 40000, uid, 'Evento',         'Inversión',
     now() - interval '9 days',   array['investor'],          uid),

    (ct14, 'Miguel Ángel Torres',   'Director Técnico', c_alcantara, 'Constructora Alcántara','lead',
     'miguel.torres@alcantaraconstruye.es','+34 644 567 891',17000, uid,'LinkedIn',       'Construcción',
     now() - interval '22 days',  array['construction'],      uid),

    (ct15, 'Patricia Jiménez Ruiz', 'Brand Manager',    c_pulso,     'PulsoMedia',            'lead',
     'patricia.jimenez@pulsomedia.es',   '+34 655 678 902', 9500,  uid, 'Web',            'Media & Publicidad',
     now() - interval '30 days',  array['marketing','media'], uid);

  -- ──────────────────────────────────────────────────────────
  -- DEALS
  -- ──────────────────────────────────────────────────────────
  insert into deals
    (id, title, contact_id, company_id, company, value, stage,
     close_date, owner_id, service, probability, days_in_stage, notes, user_id)
  values
    -- WON
    (d1,  'Suite CRM Enterprise – Nexus',    ct1,  c_nexus,     'Nexus Digital SL',
     42000, 'won',         '2026-04-15', uid, 'CRM Enterprise',   100, 0,
     'Contrato firmado. Onboarding completado en 3 sesiones.', uid),

    (d2,  'Consultoría Financiera Q1',       ct3,  c_iberian,   'Grupo Iberian Capital',
     95000, 'won',         '2026-03-30', uid, 'Consultoría',      100, 0,
     'Proyecto de 6 meses. Alta satisfacción del cliente.', uid),

    -- NEGOTIATION
    (d3,  'Plataforma Analytics – Iberian',  ct4,  c_iberian,   'Grupo Iberian Capital',
     67000, 'negotiation', '2026-06-30', uid, 'Analytics Pro',     75, 8,
     'Negociando descuento por volumen. Decisión esta semana.', uid),

    (d4,  'Expansión CRM – Nexus Fase 2',    ct2,  c_nexus,     'Nexus Digital SL',
     18500, 'negotiation', '2026-05-31', uid, 'CRM Add-ons',       70, 5,
     'Ampliación de licencias para el equipo de soporte.', uid),

    -- PROPOSAL
    (d5,  'App Salud Digital – Aurelia',     ct8,  c_aurelia,   'Aurelia Wellness',
     29000, 'proposal',    '2026-07-15', uid, 'Desarrollo App',    55, 12,
     'Propuesta enviada el 05/05. Esperando revisión del board.', uid),

    (d6,  'Campaña Digital 360 – Pulso',     ct5,  c_pulso,     'PulsoMedia',
     24500, 'proposal',    '2026-06-01', uid, 'Marketing Digital', 50, 7,
     'Incluye SEO, SEM y gestión RRSS por 12 meses.', uid),

    -- DISCOVERY
    (d7,  'Software Gestión de Obras',       ct6,  c_alcantara, 'Constructora Alcántara',
     38000, 'discovery',   '2026-08-01', uid, 'SaaS Construcción', 30, 15,
     'Demo realizada. Necesitan integración con SAP.', uid),

    (d8,  'Fondo Inversión Tecnológico',     ct7,  c_vela,      'Vela Ventures',
     52000, 'discovery',   '2026-09-30', uid, 'Asesoría Inversión',35, 9,
     'Interés en startups de IA. Reunión con los 3 socios pendiente.', uid),

    -- QUALIFIED
    (d9,  'CRM Sector Salud – FuturaMed',    ct9,  c_futuamed,  'FuturaMed España',
     15000, 'qualified',   '2026-08-30', uid, 'CRM Salud',         20, 18,
     'Cualificado tras webinar. Decisor confirmado: Sara Delgado.', uid),

    (d10, 'Digitalización Agricola 2026',    ct12, c_terrafor,  'Terraforma Agri',
     21000, 'qualified',   '2026-10-01', uid, 'IoT & Analytics',   25, 11,
     'Interés en sensores IoT + panel de datos en tiempo real.', uid),

    -- LEAD
    (d11, 'Plataforma Inversores – Vela',    ct13, c_vela,      'Vela Ventures',
     40000, 'lead',        '2026-11-30', uid, 'Portal Inversores', 10, 9,
     'Primer contacto tras evento BizDay Madrid.', uid),

    (d12, 'Suite Multimedia – PulsoMedia',   ct15, c_pulso,     'PulsoMedia',
     9500,  'lead',        '2026-12-31', uid, 'Media Suite',       10, 30,
     'Inbound desde la web. Respuesta pendiente.', uid);

  -- ──────────────────────────────────────────────────────────
  -- ACTIVITIES
  -- ──────────────────────────────────────────────────────────
  insert into activities
    (type, contact_id, deal_id, title, body, scheduled_at, done, created_by_id, created_by_name, user_id)
  values
    -- Actividades de deals cerrados (won)
    ('call',     ct1,  d1,   'Llamada de cierre',
     'Confirmación verbal del contrato. Marta muy satisfecha con la demo.',
     now() - interval '26 days', true,  uid, 'Alejandro Ruiz', uid),

    ('email_out',ct1,  d1,   'Envío contrato firmado',
     'Contrato firmado adjunto. Bienvenida al equipo Nexus Digital.',
     now() - interval '25 days', true,  uid, 'Alejandro Ruiz', uid),

    ('meet',     ct3,  d2,   'Reunión kick-off consultoría',
     'Reunión presencial en Madrid. Definición de hitos y equipo asignado.',
     now() - interval '40 days', true,  uid, 'Alejandro Ruiz', uid),

    ('note',     ct3,  d2,   'Feedback final del proyecto',
     'Isabel ha valorado positivamente la entrega. Pide propuesta de renovación.',
     now() - interval '5 days',  true,  uid, 'Alejandro Ruiz', uid),

    -- Actividades deals activos
    ('call',     ct4,  d3,   'Llamada negociación descuento',
     'Rodrigo pide 10% descuento adicional por volumen. Escalar a dirección.',
     now() - interval '8 days',  true,  uid, 'Alejandro Ruiz', uid),

    ('email_in', ct4,  d3,   'Respuesta propuesta económica',
     'Han recibido la propuesta. Junta directiva decide el viernes.',
     now() - interval '2 days',  true,  uid, 'Alejandro Ruiz', uid),

    ('task',     ct4,  d3,   'Preparar contrapropuesta',
     'Incluir opción de pago anual con 8% dto. Enviar antes del jueves.',
     now() + interval '2 days',  false, uid, 'Alejandro Ruiz', uid),

    ('meet',     ct8,  d5,   'Demo App Salud Digital',
     'Demo de 90 min con el equipo técnico de Aurelia. Buen feedback general.',
     now() - interval '15 days', true,  uid, 'Alejandro Ruiz', uid),

    ('email_out',ct8,  d5,   'Envío propuesta formal',
     'Propuesta detallada de 28 páginas enviada. Precio final: 29.000€.',
     now() - interval '6 days',  true,  uid, 'Alejandro Ruiz', uid),

    ('task',     ct8,  d5,   'Seguimiento propuesta Aurelia',
     'Llamar a Javier el lunes para saber si el board ha revisado la propuesta.',
     now() + interval '3 days',  false, uid, 'Alejandro Ruiz', uid),

    ('call',     ct5,  d6,   'Llamada descubrimiento Pulso',
     'Laura explica necesidades: SEO técnico + 3 campañas de pago al mes.',
     now() - interval '20 days', true,  uid, 'Alejandro Ruiz', uid),

    ('email_out',ct5,  d6,   'Propuesta campaña 360',
     'Enviada propuesta con tres planes. Recomendamos Plan Profesional.',
     now() - interval '8 days',  true,  uid, 'Alejandro Ruiz', uid),

    ('meet',     ct6,  d7,   'Demo Software de Obras',
     'Visita presencial a oficinas de Alcántara en Sevilla. Muy interesados en módulo de partes.',
     now() - interval '14 days', true,  uid, 'Alejandro Ruiz', uid),

    ('note',     ct6,  d7,   'Requisito integración SAP',
     'Necesitan integración nativa con SAP S/4HANA. Consultar con equipo técnico.',
     now() - interval '13 days', true,  uid, 'Alejandro Ruiz', uid),

    ('task',     ct6,  d7,   'Consultar viabilidad integración SAP',
     'Hablar con el equipo de desarrollo sobre el conector SAP antes del 20/05.',
     now() + interval '9 days',  false, uid, 'Alejandro Ruiz', uid),

    ('call',     ct7,  d8,   'Primera llamada cualificación',
     'Nuria confirma presupuesto disponible y plazo de decisión: septiembre.',
     now() - interval '9 days',  true,  uid, 'Alejandro Ruiz', uid),

    ('email_in', ct9,  d9,   'Solicitud información adicional',
     'Sara pide casos de éxito en sector salud y referencias de clientes.',
     now() - interval '10 days', true,  uid, 'Alejandro Ruiz', uid),

    ('email_out',ct9,  d9,   'Casos de éxito sector salud',
     'Enviados 3 casos de éxito y contacto de referencia en FuturaClinics.',
     now() - interval '7 days',  true,  uid, 'Alejandro Ruiz', uid),

    ('task',     ct12, d10,  'Agendar demo plataforma IoT',
     'Pablo quiere ver el panel en tiempo real con datos reales de su finca.',
     now() + interval '5 days',  false, uid, 'Alejandro Ruiz', uid),

    ('note',     ct13, d11,  'Contacto inicial evento BizDay',
     'Cristina muy interesada en el módulo de gestión de cartera. Prometido follow-up.',
     now() - interval '9 days',  true,  uid, 'Alejandro Ruiz', uid),

    -- Actividades de contacto sin deal asociado
    ('email_in', ct2,  null, 'Consulta ampliación módulos',
     'Carlos pregunta si existe integración con Jira y GitHub para el equipo de desarrollo.',
     now() - interval '3 days',  true,  uid, 'Alejandro Ruiz', uid),

    ('call',     ct14, null, 'Primera toma de contacto',
     'Miguel buscando alternativa a su software actual. Presupuesto aproximado: 15-20k.',
     now() - interval '22 days', true,  uid, 'Alejandro Ruiz', uid),

    ('task',     ct15, null, 'Enviar dossier comercial',
     'Patricia ha descargado el whitepaper. Enviar dossier personalizado para agencias.',
     now() + interval '1 day',   false, uid, 'Alejandro Ruiz', uid);

end $$;
