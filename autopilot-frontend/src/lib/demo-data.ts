// Mock data shown in demo mode (no API calls needed)
import { AnalysisResult } from './types';

export const DEMO_ANALYSES: AnalysisResult[] = [
  {
    analysis_id: 'demo-001',
    risk_score: 72,
    risk_level: 'HIGH',
    compliance_summary:
      'This sample policy exhibits a high risk profile. Key gaps include missing human oversight protocols and inadequate AI impact assessment procedures mandated by EU AI Act Art. 9.',
    detected_gaps: [
      {
        gap_id: 'G001',
        title: 'Missing Human Oversight Framework',
        severity: 'HIGH',
        framework: 'EU AI Act',
        description: 'No explicit human-in-the-loop protocol for high-impact AI decisions.',
        article_reference: 'EU AI Act Art. 14',
      },
      {
        gap_id: 'G003',
        title: 'Deficient AI Risk & Impact Assessments',
        severity: 'CRITICAL',
        framework: 'NIST AI RMF',
        description: 'No formal pre-deployment risk assessment template adopted.',
        article_reference: 'NIST AI RMF GOVERN 1.1',
      },
    ],
    recommendations: [
      {
        rec_id: 'R001',
        title: 'Establish Human Oversight Protocols',
        priority: 'IMMEDIATE',
        action: 'Implement HITL procedures for all high-risk model decisions.',
        addresses_gap: 'G001',
      },
      {
        rec_id: 'R003',
        title: 'Mandate AI Impact Assessments',
        priority: 'IMMEDIATE',
        action: 'Adopt a formal AIIA template before any new model enters production.',
        addresses_gap: 'G003',
      },
    ],
    framework_scores: { iso_42001: 38, eu_ai_act: 28, nist_ai_rmf: 32 },
    policy_hash: 'demo0000000000000000000000000001',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    raw_ai_response: '[Demo mode — login to run real analysis]',
  },
  {
    analysis_id: 'demo-002',
    risk_score: 34,
    risk_level: 'MEDIUM',
    compliance_summary:
      'Policy demonstrates moderate compliance. Transparency controls are present but bias monitoring and logging are insufficient.',
    detected_gaps: [
      {
        gap_id: 'G004',
        title: 'Inadequate Record-Keeping',
        severity: 'MEDIUM',
        framework: 'EU AI Act',
        description: 'No automated log retention policy for model decisions.',
        article_reference: 'EU AI Act Art. 12',
      },
    ],
    recommendations: [
      {
        rec_id: 'R004',
        title: 'Implement Centralized AI Event Logging',
        priority: 'SHORT_TERM',
        action: 'Set up automated tamper-evident event logging for all models.',
        addresses_gap: 'G004',
      },
    ],
    framework_scores: { iso_42001: 68, eu_ai_act: 55, nist_ai_rmf: 61 },
    policy_hash: 'demo0000000000000000000000000002',
    created_at: new Date(Date.now() - 3600000 * 3).toISOString(),
    raw_ai_response: '[Demo mode — login to run real analysis]',
  },
  {
    analysis_id: 'demo-003',
    risk_score: 18,
    risk_level: 'LOW',
    compliance_summary:
      'Excellent compliance posture. Only minor gaps in bias documentation remain.',
    detected_gaps: [],
    recommendations: [],
    framework_scores: { iso_42001: 85, eu_ai_act: 80, nist_ai_rmf: 83 },
    policy_hash: 'demo0000000000000000000000000003',
    created_at: new Date(Date.now() - 3600000 * 8).toISOString(),
    raw_ai_response: '[Demo mode — login to run real analysis]',
  },
];
