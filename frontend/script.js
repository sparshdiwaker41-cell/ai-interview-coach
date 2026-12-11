const form = document.getElementById("interviewForm");

const result = document.getElementById("result");
const resultText = document.getElementById("resultText");

const generateButton =
    form.querySelector(".generate-button");


/* =====================================================
   FORM SUBMISSION
   ===================================================== */

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const resume =
        document.getElementById("resume").files[0];

    const targetRole =
        document.getElementById("targetRole").value;

    const jobDescription =
        document.getElementById("jobDescription").value;


    if (!resume) {

        result.classList.remove("hidden");

        resultText.innerHTML = `
            <div class="error">
                Please upload your resume.
            </div>
        `;

        return;
    }


    const formData = new FormData();

    formData.append(
        "resume",
        resume
    );

    formData.append(
        "target_role",
        targetRole
    );

    formData.append(
        "job_description",
        jobDescription
    );


    /* =================================================
       BEAUTIFUL GENERATING STATE
       ================================================= */

    result.classList.remove("hidden");


    resultText.innerHTML = `

        <div class="generating-screen">

            <div class="generating-orb">

                <div class="generating-orb-inner">
                    ✦
                </div>

            </div>


            <h3>
                Building your interview prep
            </h3>


            <p>
                We're analyzing your resume and
                matching it with the job.
            </p>


            <div class="generation-steps">

                <div class="generation-step active">
                    <span>✓</span>
                    Reading your resume
                </div>

                <div class="generation-step active">
                    <span class="loading-dot"></span>
                    Matching job requirements
                </div>

                <div class="generation-step">
                    <span>○</span>
                    Creating interview questions
                </div>

                <div class="generation-step">
                    <span>○</span>
                    Building your preparation plan
                </div>

            </div>

        </div>

    `;


    /* =================================================
       CHANGE BUTTON
       ================================================= */

    setGeneratingState(true);


    try {

        const response = await fetch(
            "http://127.0.0.1:8000/generate",
            {
                method: "POST",
                body: formData
            }
        );


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Something went wrong."
            );

        }


        if (data.error) {

            resultText.innerHTML = `

                <div class="error">

                    ❌
                    ${escapeHtml(data.error)}

                </div>

            `;

            return;
        }


        displayInterviewPrep(
            data.interview_prep
        );


        /* Scroll to results */

        setTimeout(() => {

            result.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        }, 100);


    } catch (error) {

        console.error(error);


        resultText.innerHTML = `

            <div class="error">

                ❌
                Something went wrong.

                <br><br>

                Make sure the FastAPI backend
                is running.

                <br><br>

                <small>
                    ${escapeHtml(error.message)}
                </small>

            </div>

        `;

    } finally {

        setGeneratingState(false);

    }

});



/* =====================================================
   GENERATING BUTTON
   ===================================================== */

function setGeneratingState(isGenerating) {

    if (!generateButton) {
        return;
    }


    if (isGenerating) {

        generateButton.disabled = true;

        generateButton.classList.add(
            "is-generating"
        );


        generateButton.innerHTML = `

            <span class="button-spinner"></span>

            <span>
                Generating your prep...
            </span>

        `;

    } else {

        generateButton.disabled = false;

        generateButton.classList.remove(
            "is-generating"
        );


        generateButton.innerHTML = `

            <span>
                ✦
            </span>

            <span>
                Generate My Interview Prep
            </span>

            <span>
                →
            </span>

        `;

    }

}



/* =====================================================
   MAIN RESULT RENDERER
   ===================================================== */

function displayInterviewPrep(data) {

    if (!data) {

        resultText.innerHTML = `

            <div class="error">
                ❌ No interview preparation was generated.
            </div>

        `;

        return;
    }


    let html = "";


    /* =================================================
       INTRO
       ================================================= */

    html += `

        <div class="prep-intro-new">

            <div class="results-badge">
                ✦ YOUR PERSONALIZED PREP
            </div>

            <h2>
                Your interview game plan
            </h2>

            <p>
                Built specifically around your resume,
                target role, and the job requirements.
            </p>

        </div>

    `;



    /* =================================================
       QUESTIONS
       ================================================= */

    if (
        data.questions &&
        Array.isArray(data.questions)
    ) {

        html += `

            <div class="results-section-heading">

                <span>
                    01
                </span>

                <div>
                    <small>INTERVIEW PRACTICE</small>
                    <h3>
                        Questions you should expect
                    </h3>
                </div>

            </div>

        `;


        data.questions.forEach(
            (item, index) => {

                html += `

                    <div class="question-card">

                        <div class="question-top">

                            <div class="question-number">
                                QUESTION ${String(index + 1).padStart(2, "0")}
                            </div>

                            <div class="question-type">
                                AI GENERATED
                            </div>

                        </div>


                        <h3>
                            ${formatText(
                                item.question
                            )}
                        </h3>


                        <div class="answer-section">

                            <div class="section-title">
                                🎯 What the interviewer is testing
                            </div>

                            <div class="section-content">
                                ${formatText(
                                    item.testing
                                )}
                            </div>

                        </div>


                        <div class="answer-section">

                            <div class="section-title">
                                💡 How you should approach it
                            </div>

                            <div class="section-content">
                                ${formatText(
                                    item.approach
                                )}
                            </div>

                        </div>


                        <div class="answer-section">

                            <div class="section-title">
                                ⭐ Strong sample answer
                            </div>

                            <div class="sample-answer">
                                ${formatText(
                                    item.sample_answer
                                )}
                            </div>

                        </div>


                        <div class="followup">

                            <div class="section-title">
                                🔄 Possible follow-up
                            </div>

                            <div class="section-content">
                                ${formatText(
                                    item.follow_up
                                )}
                            </div>

                        </div>

                    </div>

                `;

            }
        );

    }



    /* =================================================
       TECHNICAL TOPICS
       ================================================= */

    if (data.technical_topics) {

        html += `

            <div class="results-section-heading">

                <span>
                    02
                </span>

                <div>
                    <small>TECHNICAL PREPARATION</small>
                    <h3>
                        What you should revise
                    </h3>
                </div>

            </div>


            <div class="topic-grid">

        `;


        if (
            data.technical_topics.already_supported &&
            data.technical_topics.already_supported.length
        ) {

            html += `

                <div class="topic-card supported">

                    <div class="topic-icon">
                        ✓
                    </div>

                    <h4>
                        Already on your resume
                    </h4>

                    <div class="topic-list">

            `;


            data.technical_topics.already_supported
                .forEach(topic => {

                    html += `

                        <div class="topic-item">
                            <span>✓</span>
                            ${formatText(topic)}
                        </div>

                    `;

                });


            html += `

                    </div>

                </div>

            `;

        }



        if (
            data.technical_topics.missing_or_needs_revision &&
            data.technical_topics.missing_or_needs_revision.length
        ) {

            html += `

                <div class="topic-card revise">

                    <div class="topic-icon">
                        !
                    </div>

                    <h4>
                        Needs revision
                    </h4>

                    <div class="topic-list">

            `;


            data.technical_topics.missing_or_needs_revision
                .forEach(topic => {

                    html += `

                        <div class="topic-item">
                            <span>→</span>
                            ${formatText(topic)}
                        </div>

                    `;

                });


            html += `

                    </div>

                </div>

            `;

        }


        html += `
            </div>
        `;

    }



    /* =================================================
       RESUME VS JOB GAPS
       ================================================= */

    if (
        data.resume_job_gaps &&
        Array.isArray(data.resume_job_gaps)
    ) {

        html += `

            <div class="results-section-heading">

                <span>
                    03
                </span>

                <div>
                    <small>RESUME ANALYSIS</small>
                    <h3>
                        Your skill gaps
                    </h3>
                </div>

            </div>

            <div class="gap-list">

        `;


        data.resume_job_gaps.forEach(
            (gap, index) => {

                html += `

                    <div class="gap-card">

                        <div class="gap-number">
                            ${String(index + 1).padStart(2, "0")}
                        </div>

                        <div class="gap-content">

                            <h4>
                                ${formatText(
                                    gap.required_by_job
                                )}
                            </h4>

                            <div class="gap-row">

                                <div>

                                    <small>
                                        MISSING EVIDENCE
                                    </small>

                                    <p>
                                        ${formatText(
                                            gap.missing_evidence
                                        )}
                                    </p>

                                </div>


                                <div>

                                    <small>
                                        WHAT TO PREPARE
                                    </small>

                                    <p>
                                        ${formatText(
                                            gap.what_to_prepare
                                        )}
                                    </p>

                                </div>

                            </div>

                        </div>

                    </div>

                `;

            }
        );


        html += `
            </div>
        `;

    }



    /* =================================================
       7 DAY PLAN
       ================================================= */

    const sevenDayPlan =
        data.seven_day_plan ||
        data.seven_day_preparation ||
        data.seven_day_prep ||
        data.preparation_plan ||
        data.weekly_plan ||
        data["7_day_plan"];


    if (sevenDayPlan) {

        html += renderSevenDayPlan(
            sevenDayPlan
        );

    }



    /* =================================================
       FINAL STRATEGY
       ================================================= */

    if (data.final_strategy) {

        html += `

            <div class="strategy-card">

                <div class="strategy-glow"></div>

                <div class="strategy-content">

                    <div class="strategy-badge">
                        ✦ FINAL STRATEGY
                    </div>

                    <h3>
                        Walk into the interview prepared.
                    </h3>

                    <p>
                        ${formatText(
                            data.final_strategy
                        )}
                    </p>

                </div>

            </div>

        `;

    }


    resultText.innerHTML = html;

}



/* =====================================================
   7 DAY PLAN RENDERER
   ===================================================== */

function renderSevenDayPlan(plan) {

    let days = [];


    /*
       Handle different possible Gemini formats.
    */

    if (Array.isArray(plan)) {

        days = plan;

    } else if (
        plan.days &&
        Array.isArray(plan.days)
    ) {

        days = plan.days;

    } else if (
        plan.plan &&
        Array.isArray(plan.plan)
    ) {

        days = plan.plan;

    } else if (typeof plan === "string") {

        return renderSevenDayText(plan);

    }


    if (!days.length) {

        return "";

    }


    let html = `

        <div class="seven-day-section">


            <div class="results-section-heading">

                <span>
                    04
                </span>

                <div>
                    <small>YOUR ROADMAP</small>

                    <h3>
                        Your 7-Day Interview Plan
                    </h3>

                </div>

            </div>


            <div class="roadmap-intro">

                <div class="roadmap-icon">
                    ✦
                </div>

                <div>

                    <strong>
                        One week. One focused goal.
                    </strong>

                    <p>
                        A practical preparation path based on
                        your target role, resume, and skill gaps.
                    </p>

                </div>

            </div>


            <div class="roadmap">

    `;


    days.slice(0, 7).forEach(
        (day, index) => {

            const dayNumber =
                day.day ||
                day.day_number ||
                index + 1;


            const title =
                day.title ||
                day.topic ||
                day.name ||
                `Day ${dayNumber}`;


            const description =
                day.description ||
                day.goal ||
                day.focus ||
                "";


            let tasks =
                day.tasks ||
                day.activities ||
                day.todo ||
                [];


            if (!Array.isArray(tasks)) {

                tasks = [
                    tasks
                ];

            }


            html += `

                <div class="roadmap-day">

                    <div class="roadmap-line">

                        <div class="roadmap-dot">

                            ${dayNumber}

                        </div>

                    </div>


                    <div class="day-card">

                        <div class="day-card-top">

                            <div>

                                <div class="day-label">
                                    DAY ${dayNumber}
                                </div>

                                <h4>
                                    ${formatText(title)}
                                </h4>

                            </div>


                            <div class="day-badge">
                                ${index === 0
                                    ? "START HERE"
                                    : `DAY ${dayNumber}`
                                }
                            </div>

                        </div>


                        ${
                            description
                            ?
                            `
                                <p class="day-description">
                                    ${formatText(
                                        description
                                    )}
                                </p>
                            `
                            :
                            ""
                        }


                        ${
                            tasks.length
                            ?
                            `
                                <div class="day-tasks">

                                    <div class="tasks-label">
                                        TODAY'S FOCUS
                                    </div>

                                    ${tasks.map(
                                        task => `

                                            <div class="day-task">

                                                <span class="task-check">
                                                    ✓
                                                </span>

                                                <span>
                                                    ${formatText(
                                                        task
                                                    )}
                                                </span>

                                            </div>

                                        `
                                    ).join("")}

                                </div>
                            `
                            :
                            ""
                        }

                    </div>

                </div>

            `;

        }
    );


    html += `

            </div>

        </div>

    `;


    return html;

}



/* =====================================================
   FALLBACK FOR TEXT-BASED 7 DAY PLAN
   ===================================================== */

function renderSevenDayText(text) {

    const lines =
        String(text)
            .split("\n")
            .map(line => line.trim())
            .filter(Boolean);


    let days = [];

    let currentDay = null;


    lines.forEach(line => {

        const match =
            line.match(
                /(?:DAY|Day)\s*(\d)/i
            );


        if (match) {

            currentDay = {

                day: match[1],

                title: line
                    .replace(
                        /(?:DAY|Day)\s*\d[:.\-]?\s*/i,
                        ""
                    )
                    .trim(),

                tasks: []

            };


            days.push(
                currentDay
            );


            return;

        }


        if (currentDay) {

            const cleanLine =
                line
                    .replace(
                        /^[-•✓✔]\s*/,
                        ""
                    )
                    .replace(
                        /^\d+[.)]\s*/,
                        ""
                    );


            if (
                cleanLine.length > 5
            ) {

                currentDay.tasks.push(
                    cleanLine
                );

            }

        }

    });


    if (!days.length) {

        return `

            <div class="seven-day-section">

                <div class="results-section-heading">

                    <span>
                        04
                    </span>

                    <div>
                        <small>YOUR ROADMAP</small>

                        <h3>
                            Your 7-Day Interview Plan
                        </h3>

                    </div>

                </div>


                <div class="roadmap-text-fallback">

                    ${formatText(text)}

                </div>

            </div>

        `;

    }


    return renderSevenDayPlan(days);

}



/* =====================================================
   TEXT FORMATTING
   ===================================================== */

function formatText(text) {

    if (
        text === undefined ||
        text === null ||
        text === ""
    ) {

        return `
            <span class="empty-text">
                No information provided.
            </span>
        `;

    }


    return escapeHtml(
        String(text)
    )
    .replace(
        /\n/g,
        "<br>"
    );

}



/* =====================================================
   HTML ESCAPING
   ===================================================== */

function escapeHtml(text) {

    return String(text)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}