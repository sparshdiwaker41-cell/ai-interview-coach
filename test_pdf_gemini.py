from dotenv import load_dotenv
from google import genai
import os

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=api_key)

pdf_path = r"C:\Users\fredd\Downloads\Gemini_Generated_Image.pdf"

with open(pdf_path, "rb") as f:
    pdf_data = f.read()

response = client.models.generate_content(
    model="gemini-3.5-flash-lite",
    contents=[
        {
            "inline_data": {
                "mime_type": "application/pdf",
                "data": pdf_data,
            }
        },
        "Read this resume and give me the candidate's name and list their main skills."
    ]
)

print(response.text)