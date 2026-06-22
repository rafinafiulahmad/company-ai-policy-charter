import sys
import os
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel

# Appends the root workspace path so it can import grc_engine
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../..")))
from grc_engine import GlobalGRCEngine

router = APIRouter()
grc_engine = GlobalGRCEngine()

class PolicyPayload(BaseModel):
    policy_name: str
    content: str

@router.post("/evaluate")
async def evaluate_policy(payload: PolicyPayload):
    if not payload.content.strip():
        raise HTTPException(status_code=400, detail="Policy text content cannot be empty.")
    
    try:
        report = grc_engine.analyze_policy_text(payload.content)
        return {
            "status": "success",
            "policy_name": payload.policy_name,
            "compliance_report": report
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"GRC Analysis failed: {str(e)}")
