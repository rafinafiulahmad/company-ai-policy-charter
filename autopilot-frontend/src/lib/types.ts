export interface GapItem {
  gap_id: string;
  title: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  framework: string;
  description: string;
  article_reference: string;
}

export interface RecommendationItem {
  rec_id: string;
  title: string;
  priority: 'IMMEDIATE' | 'SHORT_TERM' | 'LONG_TERM';
  action: string;
  addresses_gap: string;
}

export interface FrameworkScores {
  iso_42001: number;
  eu_ai_act: number;
  nist_ai_rmf: number;
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface AnalysisResult {
  analysis_id: string;
  risk_score: number;
  risk_level: RiskLevel;
  compliance_summary?: string;
  detected_gaps: GapItem[];
  recommendations: RecommendationItem[];
  framework_scores?: FrameworkScores;
  policy_hash: string;
  created_at: string;
  raw_ai_response?: string;
}

export type PricingTier = 'FREE' | 'STARTUP' | 'GROWTH' | 'ENTERPRISE';

export interface PricingPlan {
  tier: PricingTier;
  name: string;
  price: number;
  analyses_per_month: number;
  features: string[];
  highlighted?: boolean;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    tier: 'FREE',
    name: 'Free',
    price: 0,
    analyses_per_month: 5,
    features: ['5 policy analyses/month', 'Basic risk scoring', 'EU AI Act checks', 'Email support'],
  },
  {
    tier: 'STARTUP',
    name: 'Startup',
    price: 49,
    analyses_per_month: 50,
    features: ['50 policy analyses/month', 'Full gap detection', 'ISO 42001 + NIST', 'Priority support', 'API access'],
  },
  {
    tier: 'GROWTH',
    name: 'Growth',
    price: 149,
    analyses_per_month: 250,
    features: ['250 policy analyses/month', 'Custom frameworks', 'Audit-ready reports', 'Slack integration', 'SLA guarantee'],
    highlighted: true,
  },
  {
    tier: 'ENTERPRISE',
    name: 'Enterprise',
    price: 0,
    analyses_per_month: -1,
    features: ['Unlimited analyses', 'On-prem deployment', 'Custom AI models', 'Dedicated CSM', 'SOC 2 compliant'],
  },
];
