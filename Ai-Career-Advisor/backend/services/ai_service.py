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
    """
    if not GOOGLE_API_KEY:
        return "Error: Google API Key is not configured in the backend."

    try:
        model = genai.GenerativeModel('gemini-pro')
        response = model.generate_content(prompt_text)
        return response.text
    except Exception as e:
        return f"Error generating advice: {str(e)}"
