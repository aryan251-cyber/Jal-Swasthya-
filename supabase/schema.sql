-- Jal Swasthya (SIH25001) - Supabase Postgres Schema & Seed Data
-- Run this entire file in the Supabase SQL Editor.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. ASHA Workers
CREATE TABLE IF NOT EXISTS asha_workers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  contact text NOT NULL,
  assigned_villages text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Patients
CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_code text UNIQUE NOT NULL,
  name text NOT NULL,
  age int NOT NULL CHECK (age >= 0 AND age <= 120),
  gender text NOT NULL,
  village text NOT NULL,
  household_no text,
  mobile text,
  symptoms text[] NOT NULL DEFAULT '{}',
  reported_date date NOT NULL DEFAULT CURRENT_DATE,
  asha_worker text,
  status text NOT NULL DEFAULT 'Active',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Symptom Checker Logs
CREATE TABLE IF NOT EXISTS symptoms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name text,
  village text,
  fever boolean NOT NULL DEFAULT false,
  diarrhea boolean NOT NULL DEFAULT false,
  vomiting boolean NOT NULL DEFAULT false,
  abdominal_pain boolean NOT NULL DEFAULT false,
  dehydration boolean NOT NULL DEFAULT false,
  risk_level text NOT NULL,
  recommendation text,
  checked_at timestamptz NOT NULL DEFAULT now()
);

-- 4. Community Reports
CREATE TABLE IF NOT EXISTS community_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  village text NOT NULL,
  symptoms text[] NOT NULL DEFAULT '{}',
  people_affected int NOT NULL DEFAULT 1 CHECK (people_affected >= 1),
  water_source text NOT NULL,
  notes text,
  reported_at timestamptz NOT NULL DEFAULT now()
);

-- 5. Water Sources
CREATE TABLE IF NOT EXISTS water_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_code text UNIQUE NOT NULL,
  source_type text NOT NULL,
  village text NOT NULL,
  condition text NOT NULL DEFAULT 'Good',
  last_tested date,
  restricted boolean NOT NULL DEFAULT false,
  latitude double precision,
  longitude double precision,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 6. Water Tests
CREATE TABLE IF NOT EXISTS water_tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id text NOT NULL,
  village text NOT NULL,
  test_date date NOT NULL DEFAULT CURRENT_DATE,
  ph numeric(4,2),
  turbidity numeric(6,2),
  tds numeric(8,2),
  residual_chlorine numeric(5,2),
  bacterial_result text NOT NULL DEFAULT 'Not tested',
  classification text NOT NULL,
  reasons text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 7. Outbreak Alerts
CREATE TABLE IF NOT EXISTS outbreak_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  village text NOT NULL,
  trigger_reason text NOT NULL,
  severity text NOT NULL DEFAULT 'High',
  status text NOT NULL DEFAULT 'NEW',
  case_count int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 8. Follow-ups
CREATE TABLE IF NOT EXISTS followups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name text NOT NULL,
  village text NOT NULL,
  asha_worker text NOT NULL,
  next_followup_date date NOT NULL,
  notes text,
  status text NOT NULL DEFAULT 'Upcoming',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 9. Emergency Contacts
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  name text NOT NULL,
  village_or_area text NOT NULL,
  phone text NOT NULL,
  available_hours text NOT NULL DEFAULT '24x7',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Demo open policies enabled below.
-- IMPORTANT: Tighten these RLS policies with proper auth/roles
-- before deploying to production!
-- ============================================================

ALTER TABLE asha_workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE symptoms ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE water_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE outbreak_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE followups ENABLE ROW LEVEL SECURITY;
ALTER TABLE emergency_contacts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Demo open access" ON asha_workers;
CREATE POLICY "Demo open access" ON asha_workers FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Demo open access" ON patients;
CREATE POLICY "Demo open access" ON patients FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Demo open access" ON symptoms;
CREATE POLICY "Demo open access" ON symptoms FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Demo open access" ON community_reports;
CREATE POLICY "Demo open access" ON community_reports FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Demo open access" ON water_sources;
CREATE POLICY "Demo open access" ON water_sources FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Demo open access" ON water_tests;
CREATE POLICY "Demo open access" ON water_tests FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Demo open access" ON outbreak_alerts;
CREATE POLICY "Demo open access" ON outbreak_alerts FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Demo open access" ON followups;
CREATE POLICY "Demo open access" ON followups FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Demo open access" ON emergency_contacts;
CREATE POLICY "Demo open access" ON emergency_contacts FOR ALL USING (true) WITH CHECK (true);

-- ============================================================
-- SEED DATA
-- ============================================================

INSERT INTO asha_workers (name, contact, assigned_villages) VALUES
  ('Sunita Devi', '9876501101', ARRAY['Rampur', 'Sitapur']),
  ('Meena Kumari', '9876501102', ARRAY['Devipur', 'Kalyanpur']),
  ('Kavita Sharma', '9876501103', ARRAY['Madhopur', 'Sundarpur'])
ON CONFLICT DO NOTHING;

INSERT INTO patients (patient_code, name, age, gender, village, household_no, mobile, symptoms, reported_date, asha_worker, status) VALUES
  ('JS-1001', 'Ramesh Yadav', 34, 'Male', 'Rampur', 'H-12', '9811223344', ARRAY['Diarrhea', 'Fever', 'Dehydration'], CURRENT_DATE - INTERVAL '1 day', 'Sunita Devi', 'Active'),
  ('JS-1002', 'Sita Devi', 28, 'Female', 'Rampur', 'H-14', '9811223345', ARRAY['Diarrhea', 'Vomiting'], CURRENT_DATE - INTERVAL '1 day', 'Sunita Devi', 'Active'),
  ('JS-1003', 'Mohan Lal', 45, 'Male', 'Rampur', 'H-19', '9811223346', ARRAY['Abdominal Pain', 'Diarrhea'], CURRENT_DATE, 'Sunita Devi', 'Active'),
  ('JS-1004', 'Anita Verma', 8, 'Female', 'Devipur', 'H-04', '9811223347', ARRAY['Fever', 'Vomiting', 'Dehydration'], CURRENT_DATE - INTERVAL '2 days', 'Meena Kumari', 'Active'),
  ('JS-1005', 'Kiran Singh', 52, 'Female', 'Sitapur', 'H-22', '9811223348', ARRAY['Fever'], CURRENT_DATE - INTERVAL '3 days', 'Sunita Devi', 'Recovering'),
  ('JS-1006', 'Vikram Patel', 19, 'Male', 'Kalyanpur', 'H-07', '9811223349', ARRAY['Diarrhea', 'Abdominal Pain'], CURRENT_DATE - INTERVAL '4 days', 'Meena Kumari', 'Recovered'),
  ('JS-1007', 'Geeta Rani', 31, 'Female', 'Madhopur', 'H-11', '9811223350', ARRAY['Fever', 'Abdominal Pain'], CURRENT_DATE - INTERVAL '5 days', 'Kavita Sharma', 'Recovered'),
  ('JS-1008', 'Arjun Das', 12, 'Male', 'Rampur', 'H-25', '9811223351', ARRAY['Vomiting', 'Diarrhea'], CURRENT_DATE, 'Sunita Devi', 'Active')
ON CONFLICT (patient_code) DO NOTHING;

INSERT INTO symptoms (patient_name, village, fever, diarrhea, vomiting, abdominal_pain, dehydration, risk_level, recommendation) VALUES
  ('Ramesh Yadav', 'Rampur', true, true, false, false, true, 'High', 'Immediate ORS and PHC referral recommended due to dehydration + diarrhea.'),
  ('Kiran Singh', 'Sitapur', true, false, false, false, false, 'Low', 'Monitor temperature, ensure boiled drinking water, rest.'),
  ('Anita Verma', 'Devipur', true, false, true, false, true, 'High', 'Seek urgent medical care at nearest PHC/CHC.')
ON CONFLICT DO NOTHING;

INSERT INTO community_reports (village, symptoms, people_affected, water_source, notes, reported_at) VALUES
  ('Rampur', ARRAY['Diarrhea', 'Vomiting'], 4, 'hand pump', 'Water looks cloudy near East Ward hand pump after rain.', now() - INTERVAL '1 day'),
  ('Devipur', ARRAY['Fever', 'Abdominal Pain'], 2, 'well', 'Open well near temple needs chlorination.', now() - INTERVAL '2 days'),
  ('Sundarpur', ARRAY['Diarrhea'], 1, 'river', 'Mild stomach upset reported near river bank.', now() - INTERVAL '4 days')
ON CONFLICT DO NOTHING;

INSERT INTO water_sources (source_code, source_type, village, condition, last_tested, restricted, latitude, longitude) VALUES
  ('WS-RMP-01', 'Hand Pump', 'Rampur', 'Unsafe', CURRENT_DATE - INTERVAL '1 day', true, 26.8467, 80.9462),
  ('WS-RMP-02', 'Tap', 'Rampur', 'Good', CURRENT_DATE - INTERVAL '3 days', false, 26.8510, 80.9520),
  ('WS-DVP-01', 'Well', 'Devipur', 'Needs Attention', CURRENT_DATE - INTERVAL '2 days', false, 26.8620, 80.9310),
  ('WS-STP-01', 'Hand Pump', 'Sitapur', 'Good', CURRENT_DATE - INTERVAL '4 days', false, 26.8340, 80.9680),
  ('WS-KLP-01', 'Well', 'Kalyanpur', 'Needs Attention', CURRENT_DATE - INTERVAL '5 days', false, 26.8750, 80.9590),
  ('WS-MDP-01', 'Tap', 'Madhopur', 'Good', CURRENT_DATE - INTERVAL '2 days', false, 26.8290, 80.9220),
  ('WS-SDP-01', 'River', 'Sundarpur', 'Unsafe', CURRENT_DATE - INTERVAL '1 day', true, 26.8590, 80.9810)
ON CONFLICT (source_code) DO NOTHING;

INSERT INTO water_tests (source_id, village, test_date, ph, turbidity, tds, residual_chlorine, bacterial_result, classification, reasons) VALUES
  ('WS-RMP-01', 'Rampur', CURRENT_DATE - INTERVAL '1 day', 6.1, 8.4, 680, 0.05, 'Positive', 'UNSAFE', ARRAY['Bacterial contamination detected (Positive)', 'Turbidity above 5 NTU', 'pH below 6.5', 'Residual chlorine below 0.2 mg/L']),
  ('WS-DVP-01', 'Devipur', CURRENT_DATE - INTERVAL '2 days', 7.1, 3.2, 540, 0.12, 'Negative', 'NEEDS ATTENTION', ARRAY['Turbidity between 1 and 5 NTU', 'TDS above 500 mg/L', 'Residual chlorine below 0.2 mg/L']),
  ('WS-STP-01', 'Sitapur', CURRENT_DATE - INTERVAL '4 days', 7.3, 0.8, 320, 0.35, 'Negative', 'WITHIN SCREENING LIMITS', ARRAY['All tested parameters within BIS/WHO screening limits']),
  ('WS-RMP-02', 'Rampur', CURRENT_DATE - INTERVAL '3 days', 7.2, 0.9, 290, 0.40, 'Negative', 'WITHIN SCREENING LIMITS', ARRAY['All tested parameters within BIS/WHO screening limits']),
  ('WS-KLP-01', 'Kalyanpur', CURRENT_DATE - INTERVAL '5 days', 7.4, 2.5, 480, 0.18, 'Not tested', 'NEEDS ATTENTION', ARRAY['Bacterial test not performed', 'Turbidity between 1 and 5 NTU', 'Residual chlorine below 0.2 mg/L']),
  ('WS-MDP-01', 'Madhopur', CURRENT_DATE - INTERVAL '2 days', 7.1, 0.6, 260, 0.30, 'Negative', 'WITHIN SCREENING LIMITS', ARRAY['All tested parameters within BIS/WHO screening limits']),
  ('WS-SDP-01', 'Sundarpur', CURRENT_DATE - INTERVAL '1 day', 8.7, 11.2, 950, 0.00, 'Positive', 'UNSAFE', ARRAY['Bacterial contamination detected (Positive)', 'Turbidity above 5 NTU', 'pH above 8.5', 'Residual chlorine below 0.2 mg/L']),
  ('WS-RMP-01', 'Rampur', CURRENT_DATE - INTERVAL '35 days', 7.0, 2.1, 450, 0.22, 'Negative', 'NEEDS ATTENTION', ARRAY['Turbidity between 1 and 5 NTU']),
  ('WS-DVP-01', 'Devipur', CURRENT_DATE - INTERVAL '65 days', 7.2, 1.4, 390, 0.28, 'Negative', 'WITHIN SCREENING LIMITS', ARRAY['All tested parameters within BIS/WHO screening limits'])
ON CONFLICT DO NOTHING;

INSERT INTO outbreak_alerts (village, trigger_reason, severity, status, case_count) VALUES
  ('Rampur', '4 cases reported within 3 days AND Unsafe water source WS-RMP-01 (Bacterial Positive)', 'Critical', 'NEW', 4),
  ('Sundarpur', 'Unsafe water test linked to village (WS-SDP-01: Bacterial Positive, High Turbidity)', 'High', 'UNDER REVIEW', 1),
  ('Devipur', 'Water source WS-DVP-01 needs chlorination + 2 community cases', 'Moderate', 'ACTION TAKEN', 2)
ON CONFLICT DO NOTHING;

INSERT INTO followups (patient_name, village, asha_worker, next_followup_date, notes, status) VALUES
  ('Ramesh Yadav', 'Rampur', 'Sunita Devi', CURRENT_DATE + INTERVAL '1 day', 'Check hydration and ORS intake', 'Upcoming'),
  ('Sita Devi', 'Rampur', 'Sunita Devi', CURRENT_DATE - INTERVAL '1 day', 'Verify vomiting stopped and stool frequency', 'Upcoming'),
  ('Anita Verma', 'Devipur', 'Meena Kumari', CURRENT_DATE + INTERVAL '2 days', 'Pediatric follow-up after PHC visit', 'Upcoming'),
  ('Vikram Patel', 'Kalyanpur', 'Meena Kumari', CURRENT_DATE - INTERVAL '2 days', 'Patient fully recovered, advised boiled water', 'Completed')
ON CONFLICT DO NOTHING;

INSERT INTO emergency_contacts (category, name, village_or_area, phone, available_hours) VALUES
  ('PHC', 'Rampur Primary Health Centre', 'Rampur Block', '0522-2451100', '8:00 AM - 8:00 PM'),
  ('CHC', 'Mohanlalganj Community Health Centre', 'District Sub-Division', '0522-2452200', '24x7'),
  ('District Hospital', 'District Civil Hospital (Emergency Ward)', 'District HQ', '0522-2209900', '24x7'),
  ('ASHA Worker', 'Sunita Devi (ASHA - Rampur & Sitapur)', 'Rampur / Sitapur', '9876501101', '24x7 On-Call'),
  ('ASHA Worker', 'Meena Kumari (ASHA - Devipur & Kalyanpur)', 'Devipur / Kalyanpur', '9876501102', '24x7 On-Call'),
  ('Ambulance', 'National Emergency Ambulance (108)', 'All Villages', '108', '24x7'),
  ('Ambulance', 'Janani & Maternal Health Ambulance (102)', 'All Villages', '102', '24x7')
ON CONFLICT DO NOTHING;
