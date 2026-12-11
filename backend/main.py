from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from google import genai
from google.genai import types
import fitz
import os
import json


load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY was not found in .env")


client = genai.Client(api_key=api_key)

app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():

    return {
        "message": "AI Interview Coach backend is running!"
    }


@app.post("/generate")
async def generate(
    resume: UploadFile = File(...),
    job_description: str = Form(...),
    target_role: str = Form(...)
):

    # --------------------------------------------------
    # STEP 1: READ RESUME PDF
    # --------------------------------------------------

    resume_bytes = await resume.read()

    try:

        pdf = fitz.open(
            stream=resume_bytes,
            filetype="pdf"
        )

        resume_text = ""

        for page in pdf:

            resume_text += page.get_text("text")

        pdf.close()

    except Exception as error:

        print("PDF extraction error:")
        print(error)

        resume_text = ""


    # --------------------------------------------------
    # STEP 2: IF TEXT EXTRACTION FAILS,
    #         ASK GEMINI TO READ THE PDF
    # --------------------------------------------------

    if len(resume_text.strip()) < 50:

        print("Normal PDF extraction failed.")
        print("Sending PDF directly to Gemini...")

        try:

            response = client.models.generate_content(

                model="gemini-3.5-flash-lite",

                contents=[

                    types.Part.from_bytes(
                        data=resume_bytes,
                        mime_type="application/pdf"
                    ),

                    """
                    Read this resume carefully.

                    Extract ONLY information that is actually
                    present in the resume.

                    Return:

                    Name
                    Education
                    Skills
                    Projects
                    Work experience
                    Certifications
                    Achievements

                    Do NOT invent information.
                    Do NOT infer experience that is not explicitly
                    present.
                    """
                ]
            )

            resume_text = response.text

        except Exception as error:

            print("Gemini PDF reading failed:")
            print(error)

            return {
                "error": "I couldn't read this resume PDF."
            }


    if not resume_text.strip():

        return {
            "error": "I couldn't extract any information from this resume."
        }


    # --------------------------------------------------
    # STEP 3: CREATE INTERVIEW PREPARATION
    # --------------------------------------------------

    prompt = f"""
You are an expert technical interviewer and career coach.

Create personalized interview preparation for a college student
applying for an internship.

TARGET ROLE:
{target_role}

JOB DESCRIPTION:
{job_description}

STUDENT RESUME:
{resume_text}


IMPORTANT RULES:

1. NEVER invent experience, projects, technologies, achievements,
responsibilities, results, percentages, numbers, or work history.

2. Only claim that the student has experience with something if it is
explicitly supported by the resume.

3. If the job requires a skill that is NOT present in the resume,
identify it as a GAP.

4. Do NOT pretend the student already knows a missing skill.

5. Every interview question must be an actual question an interviewer
could ask.

6. Questions must be concise and realistic.

7. Sample answers must ONLY use information supported by the resume.

8. If the resume does not contain enough information for a strong
answer, tell the student to answer honestly.

9. Do not make the student sound like an experienced professional.

10. The student is a B.Tech AIML student and may be a fresher.

11. Questions must be personalized to BOTH the resume and job
description.

12. Avoid generic questions when a resume-specific question is possible.

13. Keep sample answers between approximately 50 and 100 words.

14. Do not write essays.

15. Be honest about missing skills.

16. Do not use Markdown.

17. Create a practical 7-day preparation plan.

18. The 7-day plan must focus on the actual job description and
the student's gaps.

19. Do not tell the student to learn everything.

20. Each day should contain 2 to 4 specific tasks.

21. Tasks should be realistic for a college student.

22. Include revision, practice questions, project preparation,
and mock interview practice.

23. The final day should focus on interview simulation and revision.

24. Do not invent a project that the student does not have.


RETURN ONLY VALID JSON.

Do not include ```json.
Do not include explanations before or after the JSON.


RETURN EXACTLY THIS STRUCTURE:

{{
    "questions": [
        {{
            "question": "Actual interview question",
            "testing": "What the interviewer is testing",
            "approach": "How the student should approach the answer",
            "sample_answer": "A strong sample answer based only on the resume",
            "follow_up": "One realistic follow-up question"
        }},
        {{
            "question": "Actual interview question",
            "testing": "What the interviewer is testing",
            "approach": "How the student should approach the answer",
            "sample_answer": "A strong sample answer based only on the resume",
            "follow_up": "One realistic follow-up question"
        }},
        {{
            "question": "Actual interview question",
            "testing": "What the interviewer is testing",
            "approach": "How the student should approach the answer",
            "sample_answer": "A strong sample answer based only on the resume",
            "follow_up": "One realistic follow-up question"
        }},
        {{
            "question": "Actual interview question",
            "testing": "What the interviewer is testing",
            "approach": "How the student should approach the answer",
            "sample_answer": "A strong sample answer based only on the resume",
            "follow_up": "One realistic follow-up question"
        }},
        {{
            "question": "Actual interview question",
            "testing": "What the interviewer is testing",
            "approach": "How the student should approach the answer",
            "sample_answer": "A strong sample answer based only on the resume",
            "follow_up": "One realistic follow-up question"
        }}
    ],

    "technical_topics": {{
        "already_supported": [
            "Topic supported by resume"
        ],
        "missing_or_needs_revision": [
            "Important topic from job description that is missing or weak"
        ]
    }},

    "resume_job_gaps": [
        {{
            "required_by_job": "Skill required by the job",
            "missing_evidence": "What is missing from the resume",
            "what_to_prepare": "What the student should learn or prepare"
        }},
        {{
            "required_by_job": "Skill required by the job",
            "missing_evidence": "What is missing from the resume",
            "what_to_prepare": "What the student should learn or prepare"
        }},
        {{
            "required_by_job": "Skill required by the job",
            "missing_evidence": "What is missing from the resume",
            "what_to_prepare": "What the student should learn or prepare"
        }}
    ],

    "seven_day_plan": [
        {{
            "day": 1,
            "title": "Day title",
            "focus": "Main focus for the day",
            "tasks": [
                "Specific task",
                "Specific task",
                "Specific task"
            ]
        }},
        {{
            "day": 2,
            "title": "Day title",
            "focus": "Main focus for the day",
            "tasks": [
                "Specific task",
                "Specific task",
                "Specific task"
            ]
        }},
        {{
            "day": 3,
            "title": "Day title",
            "focus": "Main focus for the day",
            "tasks": [
                "Specific task",
                "Specific task",
                "Specific task"
            ]
        }},
        {{
            "day": 4,
            "title": "Day title",
            "focus": "Main focus for the day",
            "tasks": [
                "Specific task",
                "Specific task",
                "Specific task"
            ]
        }},
        {{
            "day": 5,
            "title": "Day title",
            "focus": "Main focus for the day",
            "tasks": [
                "Specific task",
                "Specific task",
                "Specific task"
            ]
        }},
        {{
            "day": 6,
            "title": "Day title",
            "focus": "Main focus for the day",
            "tasks": [
                "Specific task",
                "Specific task",
                "Specific task"
            ]
        }},
        {{
            "day": 7,
            "title": "Day title",
            "focus": "Main focus for the day",
            "tasks": [
                "Specific task",
                "Specific task",
                "Specific task"
            ]
        }}
    ],

    "final_strategy": "Short practical interview preparation strategy"
}}


FINAL QUALITY CHECK:

Before returning JSON verify:

- Exactly 5 interview questions.
- Every question is an actual interview question.
- No experience was invented.
- Sample answers are supported by the resume.
- Missing job skills are clearly identified.
- Exactly 7 preparation days are included.
- Every day contains 2 to 4 practical tasks.
- The plan is personalized to the job description.
- The plan addresses important resume gaps.
- The final day includes mock interview practice.
- The student sounds like a college student/fresher.
- The response is valid JSON.
"""


    # --------------------------------------------------
    # STEP 4: ASK GEMINI
    # --------------------------------------------------

    try:

        response = client.models.generate_content(

            model="gemini-3.5-flash-lite",

            contents=prompt,

            config=types.GenerateContentConfig(
                response_mime_type="application/json"
            )
        )

    except Exception as error:

        print("Gemini generation failed:")
        print(error)

        return {
            "error": "Gemini could not generate the interview preparation."
        }


    # --------------------------------------------------
    # STEP 5: PARSE JSON
    # --------------------------------------------------

    try:

        interview_prep = json.loads(response.text)

    except json.JSONDecodeError as error:

        print("JSON parsing failed:")
        print(error)

        print("Gemini returned:")
        print(response.text)

        return {
            "error": "The AI returned an invalid response. Please try again."
        }


    # --------------------------------------------------
    # STEP 6: BASIC VALIDATION
    # --------------------------------------------------

    if "questions" not in interview_prep:

        return {
            "error": "The AI response did not contain interview questions."
        }


    if "seven_day_plan" not in interview_prep:

        return {
            "error": "The AI response did not contain the 7-day plan."
        }


    return {

        "target_role": target_role,

        "resume_filename": resume.filename,

        "interview_prep": interview_prep
    }