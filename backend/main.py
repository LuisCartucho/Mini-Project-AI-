from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import json

app = FastAPI()

# ----------------------------
# CORS (for React frontend)
# ----------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # development only
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------------------
# Request Model
# ----------------------------
class ConvertRequest(BaseModel):
    text: str
    tool: str
    model: str = "gemma3:4b"


# ----------------------------
# Conversion Tools
# ----------------------------
def kg_to_lb(value: float):
    return {"ok": True, "value": round(value * 2.20462, 4), "unit": "lb"}

def lb_to_kg(value: float):
    return {"ok": True, "value": round(value / 2.20462, 4), "unit": "kg"}

def meters_to_feet(value: float):
    return {"ok": True, "value": round(value * 3.28084, 4), "unit": "ft"}

def feet_to_meters(value: float):
    return {"ok": True, "value": round(value / 3.28084, 4), "unit": "m"}

def f_to_c(value: float):
    return {"ok": True, "value": round((value - 32) * 5 / 9, 4), "unit": "°C"}

def c_to_f(value: float):
    return {"ok": True, "value": round((value * 9 / 5) + 32, 4), "unit": "°F"}

def mph_to_kmh(value: float):
    return {"ok": True, "value": round(value * 1.60934, 4), "unit": "km/h"}

def kmh_to_mph(value: float):
    return {"ok": True, "value": round(value / 1.60934, 4), "unit": "mph"}

def liters_to_gallons(value: float): # US liquid gallon
    return {"ok": True, "value": round(value / 3.78541, 4), "unit": "gal"}

def gallons_to_liters(value: float):# US liquid gallon
    return {"ok": True, "value": round(value * 3.78541, 4), "unit": "L"}


TOOL_REGISTRY = {
    "kg_to_lb": kg_to_lb,
    "lb_to_kg": lb_to_kg,
    "meters_to_feet": meters_to_feet,
    "feet_to_meters": feet_to_meters,
    "f_to_c": f_to_c,
    "c_to_f": c_to_f,
    "mph_to_kmh": mph_to_kmh,
    "kmh_to_mph": kmh_to_mph,
    "liters_to_gallons": liters_to_gallons,
    "gallons_to_liters": gallons_to_liters,
}

# ----------------------------
# Health Check
# ----------------------------
@app.get("/health")
def health():
    return {"status": "ok"}


# ----------------------------
# Agent Endpoint
# ----------------------------
@app.post("/convert")
async def convert(request: ConvertRequest):

    system_prompt = """
You are a unit conversion agent.

You must respond ONLY in valid JSON.
No explanations.

Format:
{
  "tool": "tool_name",
  "args": { "value": number }
}

Available tools:
- kg_to_lb
- lb_to_kg
- meters_to_feet
- feet_to_meters
- f_to_c
- c_to_f
- mph_to_kmh
- kmh_to_mph
- liters_to_gallons
- gallons_to_liters
"""

    payload = {
        "model": request.model,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": request.text}
        ],
        "stream": False,
        "options": {"temperature": 0}
    }

    # Call Ollama
    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            "http://localhost:11434/api/chat",
            json=payload
        )
        response.raise_for_status()
        data = response.json()
        llm_output = data["message"]["content"]

    # Parse JSON from LLM
    try:
        first = llm_output.find("{")
        last = llm_output.rfind("}") + 1
        tool_call = json.loads(llm_output[first:last])

        tool_name = request.tool
        value = float(tool_call["args"]["value"])

        if tool_name not in TOOL_REGISTRY:
            return {"error": "Unknown tool selected"}

        result = TOOL_REGISTRY[tool_name](value)

        return {
            "input": request.text,
            "parsed": tool_call,
            "result": result
        }

    except Exception:
        return {
            "error": "Failed to parse LLM output",
            "llm_output": llm_output
        }