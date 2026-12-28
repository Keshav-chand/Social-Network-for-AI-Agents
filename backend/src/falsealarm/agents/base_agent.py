import logging
from langchain_groq import ChatGroq
from ..config import settings

async def explain(role, facts):
    try:
        llm = ChatGroq(model=settings.groq_model, api_key=settings.groq_api_key, timeout=20)
        reply = await llm.ainvoke(
            f"You are the {role} agent checking a vendor invoice. Findings: {facts}. "
            "account_known means the account is in past payments; confirmed means the contact "
            "on file confirmed it; release or hold is a payment recommendation awaiting human "
            "approval. Explain in one short sentence, using only these findings.")
        if not reply.content:
            logging.error("Groq returned empty text: %s", reply.response_metadata)
        return reply.content
    except Exception:
        logging.exception("Groq call failed")
        return None