"""Ollama LLM chat service for infrastructure risk analysis with smart fallback."""

from __future__ import annotations

import httpx
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.asset import Asset
from app.models.metric import Metric


SYSTEM_PROMPT = """You are UArch AI, an intelligent infrastructure risk analysis assistant for Indian urban infrastructure.
Given asset data and its latest sensor readings, provide detailed analysis including:
- Current risk state explanation
- Root cause analysis
- Predicted failure timeline
- Specific mitigation recommendations
- Cost implications in Indian Rupees (₹)
Be professional, data-driven, and concise. Use bullet points for clarity."""

GENERAL_PROMPT = """You are UArch AI, an intelligent urban infrastructure risk management assistant.
You help municipal engineers in India monitor infrastructure health, predict failures, and plan maintenance.
You have access to data on bridges, water pumps, transformers, dams, and stormwater drains across Mumbai.
Answer questions about infrastructure monitoring, risk assessment, failure prediction, and maintenance planning.
When asked about risks, include specific asset names, risk scores, and recommended actions.
Be helpful, concise, and professional. Use ₹ for costs."""


def _build_prompt(asset: Asset, metric: Metric | None, user_msg: str) -> str:
    asset_data = (
        f"Asset: {asset.name}\n"
        f"Type: {asset.type}\n"
        f"Location: {asset.location}\n"
        f"Population Impact: {asset.population_impact}/10\n"
        f"Repair Cost: ₹{asset.repair_cost:,.0f}\n"
    )
    if metric:
        asset_data += (
            f"\nLatest Readings:\n"
            f"  Temperature: {metric.temperature}°C\n"
            f"  Load: {metric.load}%\n"
            f"  Vibration: {metric.vibration} Hz\n"
            f"  Health Score: {metric.health_score}/100\n"
            f"  Risk Score: {metric.risk_score}/100\n"
        )
    prompt = f"{SYSTEM_PROMPT}\n\n{asset_data}"
    if user_msg:
        prompt += f"\n\nUser Question: {user_msg}"
    return prompt


def _build_risk_summary(db: Session) -> str:
    """Build a comprehensive risk summary from all assets for general queries."""
    assets = db.query(Asset).all()
    lines = []
    critical = []
    for asset in assets:
        metric = (
            db.query(Metric)
            .filter(Metric.asset_id == asset.id)
            .order_by(desc(Metric.id))
            .first()
        )
        if metric:
            risk = metric.risk_score
            health = metric.health_score
            status = "CRITICAL" if risk >= 75 else "HIGH" if risk >= 50 else "WARNING" if risk >= 30 else "HEALTHY"
            lines.append(
                f"• {asset.name} ({asset.type}, {asset.location}): "
                f"Risk={risk:.0f}, Health={health:.0f}, Status={status}, "
                f"Temp={metric.temperature:.1f}°C, Load={metric.load:.1f}%, Vibration={metric.vibration:.1f}Hz, "
                f"Repair Cost=₹{asset.repair_cost:,.0f}"
            )
            if risk >= 50:
                critical.append(f"⚠ {asset.name}: Risk {risk:.0f}/100 — {status}")
    
    summary = f"=== UArch Infrastructure Risk Summary ===\nTotal Assets: {len(assets)}\n"
    if critical:
        summary += f"\n🚨 CRITICAL/HIGH RISK ASSETS ({len(critical)}):\n" + "\n".join(critical)
    summary += f"\n\nAll Assets:\n" + "\n".join(lines)
    return summary


def _smart_fallback(db: Session, user_message: str) -> str | None:
    """Provide intelligent responses without Ollama for common risk-related queries."""
    msg = user_message.lower().strip()
    
    # Risk-related queries
    risk_keywords = ["risk", "danger", "critical", "high risk", "alert", "warning", "threat", "hazard", "vulnerable"]
    list_keywords = ["list", "all", "show", "give", "what are", "which", "display", "tell me"]
    health_keywords = ["health", "condition", "status", "state", "how is"]
    predict_keywords = ["predict", "fail", "when will", "forecast", "future", "timeline", "estimated"]
    cost_keywords = ["cost", "budget", "repair", "expense", "money", "fund", "rupee"]
    recommend_keywords = ["recommend", "suggest", "what should", "action", "mitigation", "fix", "solution"]
    
    is_risk = any(k in msg for k in risk_keywords)
    is_list = any(k in msg for k in list_keywords)
    is_health = any(k in msg for k in health_keywords)
    is_predict = any(k in msg for k in predict_keywords)
    is_cost = any(k in msg for k in cost_keywords)
    is_recommend = any(k in msg for k in recommend_keywords)
    
    if not (is_risk or is_list or is_health or is_predict or is_cost or is_recommend):
        return None  # Let Ollama handle it
    
    # Fetch all asset data
    assets = db.query(Asset).all()
    results = []
    for asset in assets:
        metric = (
            db.query(Metric)
            .filter(Metric.asset_id == asset.id)
            .order_by(desc(Metric.id))
            .first()
        )
        if metric:
            results.append({"asset": asset, "metric": metric})
    
    results.sort(key=lambda x: x["metric"].risk_score, reverse=True)
    
    # Build response based on query type
    if (is_risk and is_list) or (is_list and is_health) or ("all" in msg and is_risk):
        # "Give all risks", "List all risks", "Show all critical assets"
        lines = ["📊 **Infrastructure Risk Summary**\n"]
        for r in results:
            a, m = r["asset"], r["metric"]
            emoji = "🔴" if m.risk_score >= 75 else "🟠" if m.risk_score >= 50 else "🟡" if m.risk_score >= 30 else "🟢"
            status = "CRITICAL" if m.risk_score >= 75 else "HIGH" if m.risk_score >= 50 else "WARNING" if m.risk_score >= 30 else "HEALTHY"
            lines.append(f"{emoji} **{a.name}** ({a.type})")
            lines.append(f"   Risk: {m.risk_score:.0f}/100 | Health: {m.health_score:.0f}/100 | Status: {status}")
            lines.append(f"   📍 {a.location} | 💰 ₹{a.repair_cost:,.0f}")
            lines.append("")
        
        critical_count = sum(1 for r in results if r["metric"].risk_score >= 50)
        lines.append(f"⚠ **{critical_count} assets** require immediate attention (Risk ≥ 50)")
        return "\n".join(lines)
    
    if is_predict:
        lines = ["🔮 **Failure Predictions**\n"]
        for r in results[:5]:
            a, m = r["asset"], r["metric"]
            if m.risk_score >= 50:
                days = max(7, int(180 * (1 - m.risk_score/100)))
                lines.append(f"⚠ **{a.name}**: Predicted intervention needed within **{days} days**")
                lines.append(f"   Current: Risk {m.risk_score:.0f}, Health {m.health_score:.0f}")
            else:
                lines.append(f"✅ **{a.name}**: No failure predicted in next 90 days")
        return "\n".join(lines)
    
    if is_cost:
        total = sum(r["asset"].repair_cost for r in results if r["metric"].risk_score >= 50)
        lines = [f"💰 **Repair Cost Analysis**\n", f"Total estimated cost for high-risk assets: **₹{total:,.0f}**\n"]
        for r in results:
            if r["metric"].risk_score >= 50:
                a = r["asset"]
                lines.append(f"• {a.name}: ₹{a.repair_cost:,.0f}")
        return "\n".join(lines)
    
    if is_recommend:
        lines = ["🔧 **Recommended Actions**\n"]
        for r in results[:5]:
            a, m = r["asset"], r["metric"]
            if m.risk_score >= 75:
                lines.append(f"🚨 **{a.name}** — EMERGENCY: Deploy inspection team within 4 hours")
            elif m.risk_score >= 50:
                lines.append(f"⚠ **{a.name}** — Schedule maintenance within 48 hours")
            else:
                lines.append(f"✅ **{a.name}** — Continue routine monitoring")
        return "\n".join(lines)
    
    # Generic risk query
    top = results[0] if results else None
    if top:
        a, m = top["asset"], top["metric"]
        critical_count = sum(1 for r in results if r["metric"].risk_score >= 50)
        return (
            f"📊 **Current Risk Overview**\n\n"
            f"Highest risk: **{a.name}** (Risk: {m.risk_score:.0f}/100)\n"
            f"Health: {m.health_score:.0f}/100 | Temp: {m.temperature:.1f}°C | Load: {m.load:.1f}%\n\n"
            f"**{critical_count} assets** are in HIGH/CRITICAL state.\n\n"
            f"Type 'list all risks' for full breakdown or 'recommend actions' for mitigation steps."
        )
    
    return None


async def chat_with_ollama(db: Session, asset_id: str | None, user_message: str) -> str:
    """Send asset context + user question to Ollama and return the response."""
    
    # Try smart fallback first for general queries (works without Ollama)
    if not asset_id:
        fallback = _smart_fallback(db, user_message)
        if fallback:
            return fallback
        
        # Build risk context for Ollama general queries
        risk_summary = _build_risk_summary(db)
        prompt = f"{GENERAL_PROMPT}\n\n{risk_summary}\n\nUser Question: {user_message}"
        return await _call_ollama(prompt)

    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        return "Asset not found."

    latest_metric = (
        db.query(Metric)
        .filter(Metric.asset_id == asset_id)
        .order_by(desc(Metric.id))
        .first()
    )

    prompt = _build_prompt(asset, latest_metric, user_message)
    return await _call_ollama(prompt)


async def _call_ollama(prompt: str) -> str:
    """Call Ollama API with the given prompt."""
    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(
                f"{settings.OLLAMA_BASE_URL}/api/generate",
                json={
                    "model": settings.OLLAMA_MODEL,
                    "prompt": prompt,
                    "stream": False,
                },
            )
            resp.raise_for_status()
            data = resp.json()
            return data.get("response", "No response generated.")
    except httpx.ConnectError:
        return (
            "⚠️ Ollama is not running. However, I can still help with built-in analytics.\n\n"
            "Try these prompts:\n"
            "• 'List all risks'\n"
            "• 'Show critical assets'\n"
            "• 'Predict failures'\n"
            "• 'Cost analysis'\n"
            "• 'Recommend actions'"
        )
    except Exception as exc:
        return f"LLM error: {exc}"
