const form = document.getElementById("interview-form");
const resultSection = document.getElementById("result");
const resultContent = document.getElementById("result-content");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const button = document.querySelector(".generate-button");

    const resumeInput = document.getElementById("resume");
    const roleInput = document.getElementById("target-role");
    const jobDescriptionInput = document.getElementById("job-description");

    if (!resumeInput.files.length) {
        alert("Please upload your resume PDF.");
        return;
    }

    if (!roleInput.value.trim()) {
        alert("Please enter your target role.");
        return;
    }

    if (!jobDescriptionInput.value.trim()) {
        alert("Please paste the job description.");
        return;
    }

    const formData = new FormData();

    formData.append("resume", resumeInput.files[0]);
    formData.append("target_role", roleInput.value);
    formData.append("job_description", jobDescriptionInput.value);

    button.disabled = true;

    button.innerHTML = `
        <span>⏳</span>
        <span>Analyzing your resume...</span>
    `;

    resultSection.style.display = "none";
    resultContent.innerHTML = "";

    try {
        const response = await fetch(
            "https://ai-interview-coach-updh.onrender.com/generate",
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok || data.error) {
            throw new Error(
                data.error || "Something went wrong."
            );
        }

        displayResults(data.interview_prep);

        resultSection.style.display = "block";

        resultSection.scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.error(error);

        alert(
            "Something went wrong while generating your interview preparation.\n\n" +
            error.message
        );

    } finally {
        button.disabled = false;

        button.innerHTML = `
            <span>✦</span>
            <span>Generate My Interview Prep</span>
            <span>→</span>
        `;
    }
});


function displayResults(prep) {

    let html = "";

    html += `
        <div class="result-header">
            <div>
                <span class="result-label">YOUR PERSONALIZED PREP</span>
                <h2>Interview Preparation</h2>
            </div>
        </div>
    `;


    /* QUESTIONS */

    if (prep.questions && prep.questions.length) {

        html += `
            <section class="result-block">
                <div class="section-heading">
                    <span>🎯</span>
                    <div>
                        <h3>Likely Interview Questions</h3>
                        <p>Questions tailored to your resume and target role.</p>
                    </div>
                </div>
        `;

        prep.questions.forEach((item, index) => {

            html += `
                <div class="question-card">

                    <div class="question-number">
                        ${index + 1}
                    </div>

                    <div class="question-content">

                        <h4>
                            ${escapeHtml(item.question)}
                        </h4>

                        <div class="answer-detail">
                            <strong>What they're testing</strong>
                            <p>
                                ${escapeHtml(item.testing)}
                            </p>
                        </div>

                        <div class="answer-detail">
                            <strong>How to approach it</strong>
                            <p>
                                ${escapeHtml(item.approach)}
                            </p>
                        </div>

                        <div class="sample-answer">
                            <span class="answer-label">
                                STRONG SAMPLE ANSWER
                            </span>

                            <p>
                                ${escapeHtml(item.sample_answer)}
                            </p>
                        </div>

                        <div class="follow-up">
                            <strong>Likely follow-up</strong>
                            <p>
                                ${escapeHtml(item.follow_up)}
                            </p>
                        </div>

                    </div>

                </div>
            `;
        });

        html += `
            </section>
        `;
    }


    /* TECHNICAL TOPICS */

    if (prep.technical_topics) {

        html += `
            <section class="result-block">

                <div class="section-heading">
                    <span>🧠</span>

                    <div>
                        <h3>Technical Preparation</h3>
                        <p>What you already support and what needs revision.</p>
                    </div>
                </div>

                <div class="topics-grid">
        `;


        if (
            prep.technical_topics.already_supported &&
            prep.technical_topics.already_supported.length
        ) {

            html += `
                <div class="topic-card">

                    <span class="topic-badge supported">
                        ✓ ALREADY SUPPORTED
                    </span>

                    <ul>
            `;

            prep.technical_topics.already_supported.forEach(topic => {

                html += `
                    <li>${escapeHtml(topic)}</li>
                `;

            });

            html += `
                    </ul>
                </div>
            `;
        }


        if (
            prep.technical_topics.missing_or_needs_revision &&
            prep.technical_topics.missing_or_needs_revision.length
        ) {

            html += `
                <div class="topic-card">

                    <span class="topic-badge revision">
                        ↗ NEEDS REVISION
                    </span>

                    <ul>
            `;

            prep.technical_topics.missing_or_needs_revision.forEach(topic => {

                html += `
                    <li>${escapeHtml(topic)}</li>
                `;

            });

            html += `
                    </ul>
                </div>
            `;
        }


        html += `
                </div>
            </section>
        `;
    }


    /* RESUME / JOB GAPS */

    if (
        prep.resume_job_gaps &&
        prep.resume_job_gaps.length
    ) {

        html += `
            <section class="result-block">

                <div class="section-heading">
                    <span>🔍</span>

                    <div>
                        <h3>Resume → Job Gaps</h3>
                        <p>Areas where you should strengthen your preparation.</p>
                    </div>
                </div>

                <div class="gap-list">
        `;

        prep.resume_job_gaps.forEach(gap => {

            html += `
                <div class="gap-card">

                    <h4>
                        ${escapeHtml(gap.required_by_job)}
                    </h4>

                    <p>
                        <strong>Missing evidence:</strong>
                        ${escapeHtml(gap.missing_evidence)}
                    </p>

                    <p>
                        <strong>What to prepare:</strong>
                        ${escapeHtml(gap.what_to_prepare)}
                    </p>

                </div>
            `;

        });

        html += `
                </div>
            </section>
        `;
    }


    /* 7 DAY PLAN */

    if (
        prep.seven_day_plan &&
        prep.seven_day_plan.length
    ) {

        html += `
            <section class="result-block">

                <div class="section-heading">
                    <span>📅</span>

                    <div>
                        <h3>Your 7-Day Preparation Plan</h3>
                        <p>A practical roadmap for interview preparation.</p>
                    </div>

                </div>

                <div class="roadmap">
        `;


        prep.seven_day_plan.forEach(day => {

            html += `
                <div class="day-card">

                    <div class="day-number">
                        ${escapeHtml(day.day)}
                    </div>

                    <div class="day-content">

                        <h4>
                            ${escapeHtml(day.title)}
                        </h4>

                        <p>
                            ${escapeHtml(day.description)}
                        </p>

                        <ul>
            `;


            if (day.tasks) {

                day.tasks.forEach(task => {

                    html += `
                        <li>
                            ${escapeHtml(task)}
                        </li>
                    `;

                });

            }


            html += `
                        </ul>

                    </div>

                </div>
            `;

        });


        html += `
                </div>
            </section>
        `;
    }


    /* FINAL STRATEGY */

    if (prep.final_strategy) {

        html += `
            <section class="final-strategy">

                <div class="strategy-icon">
                    ✦
                </div>

                <div>
                    <span class="result-label">
                        FINAL STRATEGY
                    </span>

                    <h3>
                        Your Interview Game Plan
                    </h3>

                    <p>
                        ${escapeHtml(prep.final_strategy)}
                    </p>
                </div>

            </section>
        `;
    }


    resultContent.innerHTML = html;
}


/*
    Prevent HTML from being inserted directly into the page.
*/

function escapeHtml(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}