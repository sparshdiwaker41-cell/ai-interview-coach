import os
import json

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware

import fitz
from google import genai
from google.genai import types


# --------------------------------------------------
# Load environment variables
# --------------------------------------------------

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY is not configured")


# --------------------------------------------------
# Gemini client
# --------------------------------------------------

client = genai.Client(
    api_key=GEMINI_API_KEY
)


# --------------------------------------------------
# FastAPI app
# --------------------------------------------------

app = FastAPI(
    title="AI Interview Coach API"
)


# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Health check
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "status": "online",
        "message": "AI Interview Coach API is running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }


# --------------------------------------------------
# Generate interview preparation
# --------------------------------------------------

@app.post("/generate")
async def generate_interview_prep(
    resume: UploadFile = File(...),
    target_role: str = Form(...),
    job_description: str = Form(...)
):

    try:

        # ------------------------------------------
        # Read uploaded PDF
        # ------------------------------------------

        pdf_bytes = await resume.read()

        resume_text = ""

        try:

            document = fitz.open(
                stream=pdf_bytes,
                filetype="pdf"
            )

            for page in document:
                resume_text += page.get_text()

            document.close()

        except Exception as pdf_error:

            print(
                "PDF text extraction failed:",
                pdf_error
            )


        # ------------------------------------------
        # Decide whether Gemini needs the PDF
        # directly
        # ------------------------------------------

        resume_is_image_based = (
            len(resume_text.strip()) < 50
        )


        # ------------------------------------------
        # Prompt
        # ------------------------------------------

        prompt = f"""
You are an expert technical interviewer and career coach.

You are helping an Indian engineering student prepare
for a software, AI, machine learning, or computer vision
internship interview.

TARGET ROLE:
{target_role}

JOB DESCRIPTION:
{job_description}

IMPORTANT RULES:

1. Analyze the resume carefully.

2. Do NOT invent skills, projects, technologies,
   achievements, experience, or numbers that are not
   present in the resume.

3. If something is not clearly present in the resume,
   say that it is not clearly shown.

4. Questions must be realistic interview questions
   that could actually be asked for the target role.

5. Do NOT write the student's answer in first person
   as if the student already answered the question.

6. Sample answers should be examples of strong answers
   the student could give.

7. Keep the preparation useful for a student/fresher.

8. Match the questions to BOTH the resume and
   the job description.

9. Return exactly 5 interview questions.

10. Include technical preparation topics.

11. Identify gaps between the resume and the job.

12. Create a practical 7-day preparation plan.

13. Keep answers concise but useful.

Return ONLY valid JSON.

Use exactly this structure:

{{
  "questions": [
    {{
      "question": "...",
      "testing": "...",
      "approach": "...",
      "sample_answer": "...",
      "follow_up": "..."
    }}
  ],

  "technical_topics": {{
    "already_supported": [
      "..."
    ],
    "missing_or_needs_revision": [
      "..."
    ]
  }},

  "resume_job_gaps": [
    {{
      "required_by_job": "...",
      "missing_evidence": "...",
      "what_to_prepare": "..."
    }}
  ],

  "seven_day_plan": [
    {{
      "day": 1,
      "title": "...",
      "description": "...",
      "tasks": [
        "...",
        "..."
      ]
    }},
    {{
      "day": 2,
      "title": "...",
      "description": "...",
      "tasks": [
        "...",
        "..."
      ]
    }},
    {{
      "day": 3,
      "title": "...",
      "description": "...",
      "tasks": [
        "...",
        "..."
      ]
    }},
    {{
      "day": 4,
      "title": "...",
      "description": "...",
      "tasks": [
        "...",
        "..."
      ]
    }},
    {{
      "day": 5,
      "title": "...",
      "description": "...",
      "tasks": [
        "...",
        "..."
      ]
    }},
    {{
      "day": 6,
      "title": "...",
      "description": "...",
      "tasks": [
        "...",
        "..."
      ]
    }},
    {{
      "day": 7,
      "title": "...",
      "description": "...",
      "tasks": [
        "...",
        "..."
      ]
    }}
  ],

  "final_strategy": "..."
}}
"""


        # ------------------------------------------
        # Prepare Gemini request
        # ------------------------------------------

        if resume_is_image_based:

            # The PDF contains little/no extractable text.
            # Send the original PDF directly to Gemini.

            contents = [
                types.Part.from_bytes(
                    data=pdf_bytes,
                    mime_type="application/pdf"
                ),
                prompt
            ]

        else:

            # Normal text-based PDF.

            contents = f"""
{prompt}

RESUME TEXT:
{resume_text}
"""


        # ------------------------------------------
        # Call Gemini
        # ------------------------------------------

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=contents,
            config=types.GenerateContentConfig(
                temperature=0.3,
                response_mime_type="application/json"
            )
        )


        # ------------------------------------------
        # Parse JSON
        # ------------------------------------------

        response_text = response.text.strip()

        try:

            interview_prep = json.loads(
                response_text
            )

        except json.JSONDecodeError:

            # Sometimes the model may accidentally
            # return markdown around the JSON.

            cleaned = response_text

            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]

            if cleaned.startswith("```"):
                cleaned = cleaned[3:]

            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]

            cleaned = cleaned.strip()

            interview_prep = json.loads(
                cleaned
            )


        # ------------------------------------------
        # Return result
        # ------------------------------------------

        return {
            "target_role": target_role,
            "resume_filename": resume.filename,
            "interview_prep": interview_prep
        }


    except Exception as error:

        print(
            "Generation error:",
            repr(error)
        )

        return {
            "error": str(error)
        }