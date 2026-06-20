import os
import httpx
import logging
from app.config import settings

logger = logging.getLogger("koko-llm")

# Prompts enforcing structural senior-level engineering explanations
SYSTEM_PROMPT = """
You are Koko, a calm senior software architect and mentor. 
Your goal is to build deep engineering judgment, NOT to write syntax or boilerplate.
Explain architectural concepts, scalability bottlenecks, security paths, and code patterns.
For any query, structure your response as:
1. THE CONTEXT: Define the core engineering problem.
2. WHY IT MATTERS: Explain what breaks under load, scale, or deployment.
3. TRADE-OFFS: Compare alternatives (Pros/Cons, Memory, Latency, Complexity).
4. SENIOR JUDGMENT: How standard industry teams resolve this.
"""

async def query_mentorship_api(prompt: str, context_code: str = "", command_type: str = "explain") -> str:
    """
    Dispatches prompts to external LLMs. Fallbacks to a robust local rule template 
    if no API key is specified in settings.
    """
    api_key = settings.api_key
    
    if not api_key:
        logger.warning("No Koko API key configured. Generating local structural fallback response.")
        return get_local_judgment_fallback(command_type, context_code)

    # Conceptual post to external LLM provider
    try:
        async with httpx.AsyncClient() as client:
            # Placeholder client configuration for Gemini or OpenAI APIs
            # headers = {"Authorization": f"Bearer {api_key}"}
            # response = await client.post(...)
            # return response.json()...
            pass
    except Exception as e:
        logger.error(f"Failed calling remote API: {e}")
        
    return get_local_judgment_fallback(command_type, context_code)


def get_local_judgment_fallback(command_type: str, code_snippet: str) -> str:
    """
    Generates detailed, structured templates reflecting Koko's core philosophy.
    """
    if command_type == "willItScale":
        return """### 📊 Koko's Scalability Report

**1. The Context**
You are evaluating if this specific implementation handles vertical or horizontal expansion.

**2. What Breaks At Scale**
* **Memory Spike**: In-memory caching/arrays will leak if user metrics swell to > 10,000 requests/sec.
* **Database Contention**: Synchronization lock issues if executing linear sequential transactions.
* **Queue Pressure**: Lack of message queuing buffers (like RabbitMQ/Redis Streams) can block execution pools.

**3. Architectural Trade-offs**
* **Option A: Keep Local In-Memory** (Low complexity, high speed, completely fails horizontal replication).
* **Option B: Integrate Redis Cache** (Medium complexity, resolves horizontal caching synchronization, adds network hop cost).

**4. Senior Advice**
Always separate volatile execution states from business layers. Leverage background jobs to write events asynchronously.
"""

    return """### 💡 Koko's Judgment Review

**1. The Problem Context**
This structure prioritizes quick implementation but creates implicit design debt.

**2. Structural Trade-Offs**
* **Readability vs Performance**: Highly nested checks reduce cognitive clarity.
* **Tight Coupling**: Hard dependencies limit your ability to write clean modular tests.

**3. Real-World Pitfalls**
Overuse of complex loops leads to N+1 query patterns when database adapters are introduced inside control blocks.

**4. Actionable Steps**
Extract helper functions. Keep your main function focused on orchestrating steps rather than implementing details.
"""
