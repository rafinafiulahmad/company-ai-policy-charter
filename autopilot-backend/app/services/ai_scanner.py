import hashlib
import json
import asyncio
import logging
from typing import Optional
from openai import AsyncOpenAI, APITimeoutError, APIConnectionError, APIStatusError
from app.core.config import settings

logger = logging.getLogger(__name__)

# ── Prompt Templates ───────────────────────────────────────────────────────────
SYSTEM_PROMPT = """You are an enterprise AI Compliance Auditor specialized in analyzing corporate AI policies.
You evaluate policy documents against these frameworks:
- ISO/IEC 42001 (AI Management System)
- EU AI Act (High-Risk Classification, Articles 6–16)
- NIST AI RMF 1.0 (GOVERN, MAP, MEASURE, MANAGE)

Your analysis must be precise, evidence-based, and non-hallucinated.
Always respond ONLY with valid JSON matching the exact schema specified.
Tone: professional, authoritative, board-level."""

ANALYSIS_PROMPT_TEMPLATE = """Analyze the following AI policy document and return a structured compliance audit.

POLICY DOCUMENT:
\"\"\"
{policy_text}
\"\"\"

Return ONLY this JSON object (no markdown, no explanation, pure JSON):
{{
  "risk_score": <integer 0-100, where 100 = maximum risk/non-compliance>,
  "risk_level": "<one of: LOW | MEDIUM | HIGH | CRITICAL>",
  "compliance_summary": "<2-3 sentence summary of overall compliance posture>",
  "detected_gaps": [
    {{
      "gap_id": "G001",
      "title": "<short gap title>",
      "severity": "<CRITICAL | HIGH | MEDIUM | LOW>",
      "framework": "<ISO 42001 | EU AI Act | NIST AI RMF>",
      "description": "<precise description of the gap>",
      "article_reference": "<specific article or section violated, e.g. EU AI Act Art. 10>"
    }}
  ],
  "recommendations": [
    {{
      "rec_id": "R001",
      "title": "<short recommendation title>",
      "priority": "<IMMEDIATE | SHORT_TERM | LONG_TERM>",
      "action": "<specific, actionable recommendation>",
      "addresses_gap": "<gap_id this recommendation resolves>"
    }}
  ],
  "framework_scores": {{
    "iso_42001": <integer 0-100>,
    "eu_ai_act": <integer 0-100>,
    "nist_ai_rmf": <integer 0-100>
  }}
}}"""


# ── AI Scanner Service ────────────────────────────────────────────────────────
class AIScannerService:
    """
    Stateless AI scanner service.
    Calls OpenAI GPT-4o to analyze policy text and returns structured compliance output.
    Falls back to a heuristic compliance scanner if the OpenAI API is unavailable.
    """

    def __init__(self):
        self._client: Optional[AsyncOpenAI] = None

    def _get_client(self) -> AsyncOpenAI:
        if self._client is None:
            self._client = AsyncOpenAI(
                api_key=settings.OPENAI_API_KEY,
                timeout=30.0,
            )
        return self._client

    @staticmethod
    def hash_policy(text: str) -> str:
        """Returns SHA-256 hex digest of the policy text."""
        return hashlib.sha256(text.encode("utf-8")).hexdigest()

    def _fallback_analyze(self, policy_text: str, reason: str) -> dict:
        """
        Fallback analysis performed when the OpenAI API call fails or is unconfigured.
        Uses advanced heuristics to detect compliance gaps and compute scores.
        """
        logger.warning("Using heuristic fallback compliance analysis. Reason: %s", reason)
        
        # Analyze policy text using keywords
        text_lower = policy_text.lower()
        
        # Define keyword checks
        has_human_oversight = any(w in text_lower for w in ["human oversight", "human-in-the-loop", "human intervention", "human control", "human review"])
        has_transparency = any(w in text_lower for w in ["transparency", "explainability", "explainable", "interpretability", "disclosure"])
        has_bias = any(w in text_lower for w in ["bias", "fairness", "discrimination", "equity", "disparate"])
        has_risk_assessment = any(w in text_lower for w in ["risk assessment", "impact assessment", "risk management", "evaluate risk"])
        has_logging = any(w in text_lower for w in ["logging", "record-keeping", "traceability", "audit trail", "monitor"])
        has_security = any(w in text_lower for w in ["security", "robustness", "cybersecurity", "vulnerability", "encryption"])
        has_data_gov = any(w in text_lower for w in ["data governance", "privacy", "gdpr", "consent", "personal data"])
        has_watermark = any(w in text_lower for w in ["watermark", "watermarking", "c2pa", "iptc", "synthetic content", "marking synthetic"])
        has_deepfake = any(w in text_lower for w in ["deepfake", "deep fake", "artificially generated", "manipulated video", "manipulated audio"])
        
        # Privacy granular checks
        has_consent = any(w in text_lower for w in ["consent", "opt-in", "lawful basis", "unambiguous"])
        has_erasure = any(w in text_lower for w in ["erasure", "forgotten", "delete data", "purge", "unlearning"])
        has_opt_out = any(w in text_lower for w in ["do not sell", "opt-out", "sale", "share info", "privacy link", "do-not-sell"])

        # Calculate compliance score (start at 100 risk, subtract for alignments)
        risk_score = 100
        if has_data_gov: risk_score -= 5
        if has_security: risk_score -= 5
        if has_human_oversight: risk_score -= 15
        if has_transparency: risk_score -= 15
        if has_risk_assessment: risk_score -= 15
        if has_logging: risk_score -= 10
        if has_bias: risk_score -= 10
        if has_watermark: risk_score -= 10
        if has_deepfake: risk_score -= 5
        if has_consent: risk_score -= 5
        if has_erasure: risk_score -= 5
        if has_opt_out: risk_score -= 5
        
        risk_score = max(10, risk_score)
        
        # Determine risk level
        if risk_score >= 75:
            risk_level = "CRITICAL"
        elif risk_score >= 50:
            risk_level = "HIGH"
        elif risk_score >= 25:
            risk_level = "MEDIUM"
        else:
            risk_level = "LOW"

        # Generate compliance gaps
        detected_gaps = []
        recommendations = []
        
        if not has_human_oversight:
            detected_gaps.append({
                "gap_id": "G001",
                "title": "Missing Human Oversight Framework",
                "severity": "HIGH",
                "framework": "EU AI Act",
                "description": "The policy lacks explicit controls for human-in-the-loop oversight, which is a key requirement for high-risk systems.",
                "article_reference": "EU AI Act Art. 14"
            })
            recommendations.append({
                "rec_id": "R001",
                "title": "Establish Human Oversight Protocols",
                "priority": "IMMEDIATE",
                "action": "Implement standard human-in-the-loop (HITL) procedures and designate qualified personnel for model override decisions.",
                "addresses_gap": "G001"
            })

        if not has_transparency:
            detected_gaps.append({
                "gap_id": "G002",
                "title": "Lack of Explainability & Transparency Controls",
                "severity": "HIGH",
                "framework": "ISO 42001",
                "description": "No documentation requirements or communication mechanisms are defined to explain AI system behavior to users.",
                "article_reference": "ISO/IEC 42001 Annex A.8"
            })
            recommendations.append({
                "rec_id": "R002",
                "title": "Define Model Explainability Standards",
                "priority": "SHORT_TERM",
                "action": "Draft and adopt an AI transparency framework specifying when and how model decisions must be explained to end-users.",
                "addresses_gap": "G002"
            })

        if not has_risk_assessment:
            detected_gaps.append({
                "gap_id": "G003",
                "title": "Deficient AI Risk & Impact Assessments",
                "severity": "CRITICAL",
                "framework": "NIST AI RMF",
                "description": "The policy does not mandate systematic pre-deployment or post-deployment risk assessments for AI use cases.",
                "article_reference": "NIST AI RMF GOVERN 1.1"
            })
            recommendations.append({
                "rec_id": "R003",
                "title": "Mandate AI Impact Assessments (AIIA)",
                "priority": "IMMEDIATE",
                "action": "Adopt a formal AI Impact Assessment template that must be completed before any new model enters production.",
                "addresses_gap": "G003"
            })

        if not has_logging:
            detected_gaps.append({
                "gap_id": "G004",
                "title": "Inadequate Record-Keeping and Event Logging",
                "severity": "MEDIUM",
                "framework": "EU AI Act",
                "description": "The policy does not define rules for automatic generation and retention of model logs during operation.",
                "article_reference": "EU AI Act Art. 12"
            })
            recommendations.append({
                "rec_id": "R004",
                "title": "Implement Centralized AI Event Logging",
                "priority": "SHORT_TERM",
                "action": "Set up automated logging for all model inputs, outputs, and performance metrics in a tamper-evident centralized store.",
                "addresses_gap": "G004"
            })

        if not has_bias:
            detected_gaps.append({
                "gap_id": "G005",
                "title": "Lack of Fairness & Bias Monitoring",
                "severity": "HIGH",
                "framework": "ISO 42001",
                "description": "There is no mechanism outlined to check training data or production models for bias or disparate impact.",
                "article_reference": "ISO/IEC 42001 Annex A.10.4"
            })
            recommendations.append({
                "rec_id": "R005",
                "title": "Adopt Bias Detection & Mitigation Tools",
                "priority": "IMMEDIATE",
                "action": "Deploy open-source or proprietary fairness toolkits (e.g., Fairlearn) to run regular checks against dataset bias.",
                "addresses_gap": "G005"
            })

        if not has_watermark:
            detected_gaps.append({
                "gap_id": "G006",
                "title": "Missing Synthetic Content Watermarking",
                "severity": "HIGH",
                "framework": "EU AI Act",
                "description": "The policy does not mandate machine-readable watermarking (e.g. C2PA, IPTC) for artificially generated or manipulated audio, image, video or text content.",
                "article_reference": "EU AI Act Art. 50(2)"
            })
            recommendations.append({
                "rec_id": "R006",
                "title": "Implement Synthetic Content Watermarking",
                "priority": "SHORT_TERM",
                "action": "Require all generative AI pipelines to embed machine-readable metadata standards like C2PA or IPTC to identify content as artificially generated.",
                "addresses_gap": "G006"
            })

        if not has_deepfake:
            detected_gaps.append({
                "gap_id": "G007",
                "title": "Inadequate Deepfake Labeling Safeguards",
                "severity": "HIGH",
                "framework": "EU AI Act",
                "description": "No explicit disclosure requirements are defined for deployers of AI systems that generate or manipulate image, audio, or video content constituting a deepfake.",
                "article_reference": "EU AI Act Art. 50(4)"
            })
            recommendations.append({
                "rec_id": "R007",
                "title": "Establish Deepfake Disclosure Guidelines",
                "priority": "IMMEDIATE",
                "action": "Ensure any user-facing systems generating synthetic media prominently display a clear, persistent disclosure that the content has been artificially generated or manipulated.",
                "addresses_gap": "G007"
            })

        if not has_consent:
            detected_gaps.append({
                "gap_id": "G008",
                "title": "Missing Explicit Consent Mechanisms",
                "severity": "CRITICAL",
                "framework": "GDPR",
                "description": "No clear process is specified for obtaining explicit, documented consent from users prior to utilizing their personal data for AI model training or profiling.",
                "article_reference": "GDPR Art. 6 & 7"
            })
            recommendations.append({
                "rec_id": "R008",
                "title": "Implement Granular Opt-in Consent Workflows",
                "priority": "IMMEDIATE",
                "action": "Deploy explicit opt-in checkboxes and consent management prompts before training models on user data.",
                "addresses_gap": "G008"
            })

        if not has_erasure:
            detected_gaps.append({
                "gap_id": "G009",
                "title": "No Data Erasure or Machine Unlearning Protocol",
                "severity": "CRITICAL",
                "framework": "GDPR",
                "description": "The policy fails to establish procedures to honor data deletion requests (Right to be Forgotten) once data has been ingested into model training pools or indexes.",
                "article_reference": "GDPR Art. 17"
            })
            recommendations.append({
                "rec_id": "R009",
                "title": "Develop Machine Unlearning & Retraining Pipelines",
                "priority": "IMMEDIATE",
                "action": "Establish data tracking pipelines and schedule regular model retraining runs to completely eliminate deleted users' influence on output parameters.",
                "addresses_gap": "G009"
            })

        if not has_opt_out:
            detected_gaps.append({
                "gap_id": "G010",
                "title": "Absence of CCPA Do-Not-Sell or Share Disclosures",
                "severity": "HIGH",
                "framework": "CCPA",
                "description": "The platform does not provide a clear mechanism (e.g., 'Do Not Sell or Share My Personal Information' links) to honor California user opt-outs for data commercialization.",
                "article_reference": "CCPA Sec. 1798.120"
            })
            recommendations.append({
                "rec_id": "R010",
                "title": "Add Global Privacy Control (GPC) and Opt-Out Links",
                "priority": "SHORT_TERM",
                "action": "Embed clear footer links and configure backend endpoints to detect and respect Global Privacy Control browser header signals.",
                "addresses_gap": "G010"
            })

        # Framework alignment scores (higher = more compliant)
        iso_score = 100 - risk_score
        eu_score = 100 - risk_score
        nist_score = 100 - risk_score
        gdpr_ccpa_score = 100 - risk_score
        
        # Apply small adjustments based on specific framework coverage
        if has_human_oversight and has_logging: eu_score = min(100, eu_score + 5)
        if has_watermark and has_deepfake: eu_score = min(100, eu_score + 10)
        if has_security and has_data_gov: nist_score = min(100, nist_score + 10)
        if has_transparency and has_bias: iso_score = min(100, iso_score + 10)
        if has_consent and has_erasure and has_opt_out: gdpr_ccpa_score = min(100, gdpr_ccpa_score + 15)

        compliance_summary = (
            f"Heuristic scanning has analyzed the policy document. The organization exhibits a {risk_level.lower()} "
            f"risk profile with an compliance score of {100 - risk_score}%. Key areas analyzed include "
            f"human oversight, risk management, and transparency."
        )

        return {
            "risk_score": risk_score,
            "risk_level": risk_level,
            "compliance_summary": compliance_summary,
            "detected_gaps": detected_gaps,
            "recommendations": recommendations,
            "framework_scores": {
                "iso_42001": max(10, iso_score),
                "eu_ai_act": max(10, eu_score),
                "nist_ai_rmf": max(10, nist_score),
                "gdpr_ccpa": max(10, gdpr_ccpa_score)
            },
            "raw_ai_response": f"Fallback Heuristic Engine (Reason: {reason})"
        }

    async def analyze(self, policy_text: str) -> dict:
        """
        Sends policy text to GPT-4o and returns parsed compliance analysis.
        Falls back to heuristic analysis if OpenAI is unconfigured or fails.
        """
        if not settings.OPENAI_API_KEY:
            return self._fallback_analyze(policy_text, "OPENAI_API_KEY is not configured")

        try:
            client = self._get_client()
            prompt = ANALYSIS_PROMPT_TEMPLATE.format(policy_text=policy_text[:12000])  # Hard cap
            
            response = await client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.1,          # Near-deterministic for compliance analysis
                max_tokens=2048,
                response_format={"type": "json_object"},  # Enforced JSON mode
            )
            raw_content = response.choices[0].message.content.strip()
            result = json.loads(raw_content)
            
            # Validate required keys
            required_keys = {"risk_score", "risk_level", "detected_gaps", "recommendations"}
            missing = required_keys - set(result.keys())
            if missing:
                logger.error("AI response missing required fields: %s", missing)
                return self._fallback_analyze(policy_text, f"AI response missing required fields: {missing}")

            # Clamp risk_score to valid range
            result["risk_score"] = max(0, min(100, int(result["risk_score"])))
            result["raw_ai_response"] = raw_content
            return result

        except Exception as e:
            logger.error("OpenAI API call failed: %s", str(e))
            return self._fallback_analyze(policy_text, f"OpenAI error: {str(e)}")


# Singleton instance (stateless — safe to share)
ai_scanner = AIScannerService()
