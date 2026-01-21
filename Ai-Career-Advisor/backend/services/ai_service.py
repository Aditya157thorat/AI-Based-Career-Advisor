import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini AI
GOOGLE_API_KEY = os.getenv('GOOGLE_API_KEY')
if GOOGLE_API_KEY:
    genai.configure(api_key=GOOGLE_API_KEY)

def generate_career_advice(prompt_text):
    """
    Generates career advice using Google Gemini API.
    Uses the latest Gemini 2.0 Flash model for better performance and reliability.
    """
    if not GOOGLE_API_KEY:
        return "Error: Google API Key is not configured in the backend."

    try:
        # Use gemini-2.0-flash which is the latest and most efficient model
        model = genai.GenerativeModel('gemini-2.0-flash')
        response = model.generate_content(prompt_text)
        return response.text
    except Exception as e:
        return f"Error generating advice: {str(e)}"

