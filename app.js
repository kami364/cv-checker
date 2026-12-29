const form = document.querySelector("#review-form");
const submitButton = document.querySelector("#submit-button");
const statusElement = document.querySelector("#status");
const resultCard = document.querySelector("#result-card");
const resultElement = document.querySelector("#result");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const cv = document.querySelector("#cv").value.trim();
  const job = document.querySelector("#job").value.trim();
  if (!cv || !job) {
    statusElement.textContent = "Both CV text and job description are required.";
    return;
  }

  submitButton.disabled = true;
  statusElement.textContent = "Reviewing...";
  resultCard.hidden = true;

  try {
    const response = await fetch("/.netlify/functions/cv-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cv, job })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Could not complete the review.");
    }

    resultElement.textContent = data.content;
    resultCard.hidden = false;
    statusElement.textContent = "Review complete.";
  } catch (error) {
    statusElement.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});
