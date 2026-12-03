const today = new Date();
const daysAgo = (n) => {
  const d = new Date(today.getTime() - n * 86400000);
  return d.toISOString().split('T')[0];
};
const daysAhead = (n) => {
  const d = new Date(today.getTime() + n * 86400000);
  return d.toISOString().split('T')[0];
};

export const DEMO_DATA = {
  asha_workers: [
    { id: '1', name: 'Sunita Devi', contact: '9876501101', assigned_villages: ['Rampur', 'Sitapur'] },
    { id: '2', name: 'Meena Kumari', contact: '9876501102', assigned_villages: ['Devipur', 'Kalyanpur'] },
    { id: '3', name: 'Kavita Sharma', contact: '9876501103', assigned_villages: ['Madhopur', 'Sundarpur'] },
  ],
  patients: [
    { id: 'p1', patient_code: 'JS-1001', name: 'Ramesh Yadav', age: 34, gender: 'Male', village: 'Rampur', household_no: 'H-12', mobile: '9811223344', symptoms: ['Diarrhea', 'Fever', 'Dehydration'], reported_date: daysAgo(1), asha_worker: 'Sunita Devi', status: 'Active' },
    { id: 'p2', patient_code: 'JS-1002', name: 'Sita Devi', age: 28, gender: 'Female', village: 'Rampur', household_no: 'H-14', mobile: '9811223345', symptoms: ['Diarrhea', 'Vomiting'], reported_date: daysAgo(1), asha_worker: 'Sunita Devi', status: 'Active' },
    { id: 'p3', patient_code: 'JS-1003', name: 'Mohan Lal', age: 45, gender: 'Male', village: 'Rampur', household_no: 'H-19', mobile: '9811223346', symptoms: ['Abdominal Pain', 'Diarrhea'], reported_date: daysAgo(0), asha_worker: 'Sunita Devi', status: 'Active' },
    { id: 'p4', patient_code: 'JS-1004', name: 'Anita Verma', age: 8, gender: 'Female', village: 'Devipur', household_no: 'H-04', mobile: '9811223347', symptoms: ['Fever', 'Vomiting', 'Dehydration'], reported_date: daysAgo(2), asha_worker: 'Meena Kumari', status: 'Active' },
    { id: 'p5', patient_code: 'JS-1005', name: 'Kiran Singh', age: 52, gender: 'Female', village: 'Sitapur', household_no: 'H-22', mobile: '9811223348', symptoms: ['Fever'], reported_date: daysAgo(3), asha_worker: 'Sunita Devi', status: 'Recovering' },
    { id: 'p6', patient_code: 'JS-1006', name: 'Vikram Patel', age: 19, gender: 'Male', village: 'Kalyanpur', household_no: 'H-07', mobile: '9811223349', symptoms: ['Diarrhea', 'Abdominal Pain'], reported_date: daysAgo(4), asha_worker: 'Meena Kumari', status: 'Recovered' },
    { id: 'p7', patient_code: 'JS-1007', name: 'Geeta Rani', age: 31, gender: 'Female', village: 'Madhopur', household_no: 'H-11', mobile: '9811223350', symptoms: ['Fever', 'Abdominal Pain'], reported_date: daysAgo(5), asha_worker: 'Kavita Sharma', status: 'Recovered' },
    { id: 'p8', patient_code: 'JS-1008', name: 'Arjun Das', age: 12, gender: 'Male', village: 'Rampur', household_no: 'H-25', mobile: '9811223351', symptoms: ['Vomiting', 'Diarrhea'], reported_date: daysAgo(0), asha_worker: 'Sunita Devi', status: 'Active' },
  ],
  symptoms: [
    { id: 's1', patient_name: 'Ramesh Yadav', village: 'Rampur', fever: true, diarrhea: true, vomiting: false, abdominal_pain: false, dehydration: true, risk_level: 'High', recommendation: 'Immediate ORS and PHC referral recommended due to dehydration + diarrhea.', checked_at: new Date().toISOString() },
    { id: 's2', patient_name: 'Kiran Singh', village: 'Sitapur', fever: true, diarrhea: false, vomiting: false, abdominal_pain: false, dehydration: false, risk_level: 'Low', recommendation: 'Monitor temperature, ensure boiled drinking water, rest.', checked_at: new Date(today.getTime() - 86400000).toISOString() },
  ],
  community_reports: [
    { id: 'cr1', village: 'Rampur', symptoms: ['Diarrhea', 'Vomiting'], people_affected: 4, water_source: 'hand pump', notes: 'Water looks cloudy near East Ward hand pump after rain.', reported_at: new Date(today.getTime() - 86400000).toISOString() },
    { id: 'cr2', village: 'Devipur', symptoms: ['Fever', 'Abdominal Pain'], people_affected: 2, water_source: 'well', notes: 'Open well near temple needs chlorination.', reported_at: new Date(today.getTime() - 2 * 86400000).toISOString() },
    { id: 'cr3', village: 'Sundarpur', symptoms: ['Diarrhea'], people_affected: 1, water_source: 'river', notes: 'Mild stomach upset reported near river bank.', reported_at: new Date(today.getTime() - 4 * 86400000).toISOString() },
  ],
  water_sources: [
    { id: 'ws1', source_code: 'WS-RMP-01', source_type: 'Hand Pump', village: 'Rampur', condition: 'Unsafe', last_tested: daysAgo(1), restricted: true, latitude: 26.8467, longitude: 80.9462 },
    { id: 'ws2', source_code: 'WS-RMP-02', source_type: 'Tap', village: 'Rampur', condition: 'Good', last_tested: daysAgo(3), restricted: false, latitude: 26.851, longitude: 80.952 },
    { id: 'ws3', source_code: 'WS-DVP-01', source_type: 'Well', village: 'Devipur', condition: 'Needs Attention', last_tested: daysAgo(2), restricted: false, latitude: 26.862, longitude: 80.931 },
    { id: 'ws4', source_code: 'WS-STP-01', source_type: 'Hand Pump', village: 'Sitapur', condition: 'Good', last_tested: daysAgo(4), restricted: false, latitude: 26.834, longitude: 80.968 },
    { id: 'ws5', source_code: 'WS-KLP-01', source_type: 'Well', village: 'Kalyanpur', condition: 'Needs Attention', last_tested: daysAgo(5), restricted: false, latitude: 26.875, longitude: 80.959 },
    { id: 'ws6', source_code: 'WS-MDP-01', source_type: 'Tap', village: 'Madhopur', condition: 'Good', last_tested: daysAgo(2), restricted: false, latitude: 26.829, longitude: 80.922 },
    { id: 'ws7', source_code: 'WS-SDP-01', source_type: 'River', village: 'Sundarpur', condition: 'Unsafe', last_tested: daysAgo(1), restricted: true, latitude: 26.859, longitude: 80.981 },
  ],
  water_tests: [
    { id: 'wt1', source_id: 'WS-RMP-01', village: 'Rampur', test_date: daysAgo(1), ph: 6.1, turbidity: 8.4, tds: 680, residual_chlorine: 0.05, bacterial_result: 'Positive', classification: 'UNSAFE', reasons: ['Bacterial contamination detected (Positive)', 'Turbidity 8.4 NTU exceeds permissible limit (5 NTU)'] },
    { id: 'wt2', source_id: 'WS-DVP-01', village: 'Devipur', test_date: daysAgo(2), ph: 7.1, turbidity: 3.2, tds: 540, residual_chlorine: 0.12, bacterial_result: 'Negative', classification: 'NEEDS ATTENTION', reasons: ['Turbidity 3.2 NTU is above acceptable limit (1 NTU)', 'Residual chlorine 0.12 mg/L is below minimum disinfection level (0.2 mg/L)'] },
    { id: 'wt3', source_id: 'WS-STP-01', village: 'Sitapur', test_date: daysAgo(4), ph: 7.3, turbidity: 0.8, tds: 320, residual_chlorine: 0.35, bacterial_result: 'Negative', classification: 'WITHIN SCREENING LIMITS', reasons: ['All tested parameters within BIS/WHO screening limits'] },
    { id: 'wt4', source_id: 'WS-RMP-02', village: 'Rampur', test_date: daysAgo(3), ph: 7.2, turbidity: 0.9, tds: 290, residual_chlorine: 0.4, bacterial_result: 'Negative', classification: 'WITHIN SCREENING LIMITS', reasons: ['All tested parameters within BIS/WHO screening limits'] },
    { id: 'wt5', source_id: 'WS-KLP-01', village: 'Kalyanpur', test_date: daysAgo(5), ph: 7.4, turbidity: 2.5, tds: 480, residual_chlorine: 0.18, bacterial_result: 'Not tested', classification: 'NEEDS ATTENTION', reasons: ['Bacterial test not performed (missing verification)'] },
    { id: 'wt6', source_id: 'WS-MDP-01', village: 'Madhopur', test_date: daysAgo(2), ph: 7.1, turbidity: 0.6, tds: 260, residual_chlorine: 0.3, bacterial_result: 'Negative', classification: 'WITHIN SCREENING LIMITS', reasons: ['All tested parameters within BIS/WHO screening limits'] },
    { id: 'wt7', source_id: 'WS-SDP-01', village: 'Sundarpur', test_date: daysAgo(1), ph: 8.7, turbidity: 11.2, tds: 950, residual_chlorine: 0, bacterial_result: 'Positive', classification: 'UNSAFE', reasons: ['Bacterial contamination detected (Positive)', 'Turbidity 11.2 NTU exceeds permissible limit (5 NTU)'] },
    { id: 'wt8', source_id: 'WS-RMP-01', village: 'Rampur', test_date: daysAgo(35), ph: 7.0, turbidity: 2.1, tds: 450, residual_chlorine: 0.22, bacterial_result: 'Negative', classification: 'NEEDS ATTENTION', reasons: ['Turbidity above 1 NTU'] },
    { id: 'wt9', source_id: 'WS-DVP-01', village: 'Devipur', test_date: daysAgo(65), ph: 7.2, turbidity: 1.4, tds: 390, residual_chlorine: 0.28, bacterial_result: 'Negative', classification: 'WITHIN SCREENING LIMITS', reasons: ['All tested parameters within BIS/WHO screening limits'] },
  ],
  outbreak_alerts: [
    { id: 'oa1', village: 'Rampur', trigger_reason: '4 cases reported within 3 days AND Unsafe water source WS-RMP-01 (Bacterial Positive)', severity: 'Critical', status: 'NEW', case_count: 4, created_at: new Date().toISOString() },
    { id: 'oa2', village: 'Sundarpur', trigger_reason: 'Unsafe water test linked to village (WS-SDP-01: Bacterial Positive, High Turbidity)', severity: 'High', status: 'UNDER REVIEW', case_count: 1, created_at: new Date(today.getTime() - 86400000).toISOString() },
    { id: 'oa3', village: 'Devipur', trigger_reason: 'Water source WS-DVP-01 needs chlorination + 2 community cases', severity: 'Moderate', status: 'ACTION TAKEN', case_count: 2, created_at: new Date(today.getTime() - 2 * 86400000).toISOString() },
  ],
  followups: [
    { id: 'f1', patient_name: 'Ramesh Yadav', village: 'Rampur', asha_worker: 'Sunita Devi', next_followup_date: daysAhead(1), notes: 'Check hydration and ORS intake', status: 'Upcoming' },
    { id: 'f2', patient_name: 'Sita Devi', village: 'Rampur', asha_worker: 'Sunita Devi', next_followup_date: daysAgo(1), notes: 'Verify vomiting stopped and stool frequency', status: 'Upcoming' },
    { id: 'f3', patient_name: 'Anita Verma', village: 'Devipur', asha_worker: 'Meena Kumari', next_followup_date: daysAhead(2), notes: 'Pediatric follow-up after PHC visit', status: 'Upcoming' },
    { id: 'f4', patient_name: 'Vikram Patel', village: 'Kalyanpur', asha_worker: 'Meena Kumari', next_followup_date: daysAgo(2), notes: 'Patient fully recovered, advised boiled water', status: 'Completed' },
  ],
  emergency_contacts: [
    { id: 'ec1', category: 'PHC', name: 'Rampur Primary Health Centre', village_or_area: 'Rampur Block', phone: '0522-2451100', available_hours: '8:00 AM - 8:00 PM' },
    { id: 'ec2', category: 'CHC', name: 'Mohanlalganj Community Health Centre', village_or_area: 'District Sub-Division', phone: '0522-2452200', available_hours: '24x7' },
    { id: 'ec3', category: 'District Hospital', name: 'District Civil Hospital (Emergency Ward)', village_or_area: 'District HQ', phone: '0522-2209900', available_hours: '24x7' },
    { id: 'ec4', category: 'ASHA Worker', name: 'Sunita Devi (ASHA - Rampur & Sitapur)', village_or_area: 'Rampur / Sitapur', phone: '9876501101', available_hours: '24x7 On-Call' },
    { id: 'ec5', category: 'ASHA Worker', name: 'Meena Kumari (ASHA - Devipur & Kalyanpur)', village_or_area: 'Devipur / Kalyanpur', phone: '9876501102', available_hours: '24x7 On-Call' },
    { id: 'ec6', category: 'Ambulance', name: 'National Emergency Ambulance (108)', village_or_area: 'All Villages', phone: '108', available_hours: '24x7' },
    { id: 'ec7', category: 'Ambulance', name: 'Janani & Maternal Health Ambulance (102)', village_or_area: 'All Villages', phone: '102', available_hours: '24x7' },
  ],
};
