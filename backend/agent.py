from google import genai
from google.genai import types

from config import GEMINI_API_KEY
from tools.weather import get_weather
from tools.booking import request_booking

client = genai.Client(api_key=GEMINI_API_KEY)

def run_agent(message: str):
    if not GEMINI_API_KEY or "apni_key" in GEMINI_API_KEY:
        return "Error: .env me asli GEMINI_API_KEY daal pehle"

    try:
        response = client.models.generate_content(
            model="gemini-3.1-flash-lite",
            contents=message,
            config=types.GenerateContentConfig(
                system_instruction="Tu HelpBot hai, Hinglish me jawab de. Mausam ke liye get_weather tool use kar, mann se mat bana. Booking ke liye request_booking use kar aur saaf bol ki owner approval ke baad book hoga.",
                tools=[get_weather, request_booking],
            ),
        )
        return response.text

    except Exception as e:
        return f"Error: Agent fail - {e}"