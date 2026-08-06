/**
 * AURA Mind AI — Front-End Application Logic
 * Standard Vanilla JS (ES6+) with Robust Error Handling
 */

document.addEventListener('DOMContentLoaded', () => {
  initSliderSync();
  initFormHandling();
  initTypewriterEffect();
  initRippleEffects();
});

/* ==========================================================================
   1. REAL-TIME SLIDER VALUE SYNCHRONIZATION
   ========================================================================== */
function initSliderSync() {
  const sliders = [
    { id: 'avg_daily_usage_hours', displayId: 'usage_hours_val', unit: ' hrs' },
    { id: 'study_hours', displayId: 'study_hours_val', unit: ' hrs' },
    { id: 'physical_activity_hours', displayId: 'activity_hours_val', unit: ' hrs' },
    { id: 'sleep_hours_per_night', displayId: 'sleep_hours_val', unit: ' hrs' }
  ];

  sliders.forEach(slider => {
    const input = document.getElementById(slider.id);
    const display = document.getElementById(slider.displayId);

    if (input && display) {
      input.addEventListener('input', (e) => {
        const val = parseFloat(e.target.value).toFixed(1);
        display.textContent = `${val}${slider.unit}`;
      });
    }
  });
}

/* ==========================================================================
   2. TYPEWRITER EFFECT
   ========================================================================== */
function initTypewriterEffect() {
  const target = document.getElementById('typewriter-text');
  if (!target) return;

  const phrases = [
    "AI Precision.",
    "Predictive Science.",
    "Data Intelligence.",
    "Neural Insights."
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typeSpeed = 100;

  function type() {
    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      target.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
      typeSpeed = 50;
    } else {
      target.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
      typeSpeed = 100;
    }

    if (!isDeleting && charIndex === currentPhrase.length) {
      isDeleting = true;
      typeSpeed = 2000;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      typeSpeed = 500;
    }

    setTimeout(type, typeSpeed);
  }

  type();
}

/* ==========================================================================
   3. FORM SUBMISSION & FASTAPI INTEGRATION
   ========================================================================== */
function initFormHandling() {
  const form = document.getElementById('prediction-form');
  const btnReset = document.getElementById('btn-reset');
  const btnPredict = document.getElementById('btn-predict');

  const placeholderCard = document.getElementById('placeholder-card');
  const loadingCard = document.getElementById('loading-card');
  const resultCard = document.getElementById('result-card');

  const loadingStepText = document.getElementById('loading-step-text');
  const progressBar = document.getElementById('loading-progress-bar');

  // Handle Form Reset
  btnReset.addEventListener('click', () => {
    form.reset();
    
    document.getElementById('usage_hours_val').textContent = '5.0 hrs';
    document.getElementById('study_hours_val').textContent = '4.0 hrs';
    document.getElementById('activity_hours_val').textContent = '1.0 hrs';
    document.getElementById('sleep_hours_val').textContent = '7.0 hrs';

    resetPlaceholderCard();
    placeholderCard.classList.remove('hidden');
    loadingCard.classList.add('hidden');
    resultCard.classList.add('hidden');
  });

  // Handle Submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    // Strict formatting to match main.py schema
    const formData = {
      age: parseInt(document.getElementById('age').value, 10),
      gender: document.getElementById('gender').value,
      country: document.getElementById('country').value || "India",
      academic_level: document.getElementById('academic_level').value,
      most_used_platform: document.getElementById('most_used_platform').value,
      purpose_of_use: document.getElementById('purpose_of_use').value,
      avg_daily_usage_hours: parseFloat(document.getElementById('avg_daily_usage_hours').value),
      daily_unlocks: parseInt(document.getElementById('daily_unlocks').value, 10),
      study_hours: parseFloat(document.getElementById('study_hours').value),
      physical_activity_hours: parseFloat(document.getElementById('physical_activity_hours').value),
      sleep_hours_per_night: parseFloat(document.getElementById('sleep_hours_per_night').value),
      stress_level: document.getElementById('stress_level').value
    };

    toggleButtonLoading(btnPredict, true);
    placeholderCard.classList.add('hidden');
    resultCard.classList.add('hidden');
    loadingCard.classList.remove('hidden');

    await runLoadingAnimation(loadingStepText, progressBar);

    try {
      const response = await fetch("https://mental-health-score-predictor-j4c0.onrender.com/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        const errorDetail = await response.json();
        console.error("FastAPI Validation Detail:", errorDetail);
        throw new Error(`HTTP Error ${response.status}: Validation Failed.`);
      }

      const data = await response.json();
      
      if (data && typeof data.predicted_mental_health_score === 'number') {
        renderPredictionResult(data.predicted_mental_health_score);
      } else {
        throw new Error("Invalid payload format received from backend server.");
      }

    } catch (error) {
      console.error("FastAPI Call Error:", error);
      loadingCard.classList.add('hidden');
      
      showErrorCard(
        "Backend Connection Error",
        `Could not reach FastAPI model on <code>https://mental-health-score-predictor-j4c0.onrender.com/predict</code>.<br/><br/>
         Verify that uvicorn is running and there are no schema mismatch issues.`
      );
    } finally {
      toggleButtonLoading(btnPredict, false);
    }
  });
}

/* ==========================================================================
   4. FORM VALIDATION LOGIC
   ========================================================================== */
function validateForm() {
  let isValid = true;
  const ageInput = document.getElementById('age');
  const ageError = ageInput.nextElementSibling.nextElementSibling;

  if (ageInput.value < 10 || ageInput.value > 100) {
    ageInput.style.borderColor = 'var(--danger)';
    if (ageError) ageError.style.display = 'block';
    isValid = false;
  } else {
    ageInput.style.borderColor = 'var(--input-border)';
    if (ageError) ageError.style.display = 'none';
  }

  return isValid;
}

/* ==========================================================================
   5. ANIMATED LOADING PROGRESSION
   ========================================================================== */
function runLoadingAnimation(textElement, progressBar) {
  return new Promise((resolve) => {
    const steps = [
      { text: "Collecting Data...", progress: "25%" },
      { text: "Analyzing Lifestyle...", progress: "50%" },
      { text: "Running AI Model...", progress: "75%" },
      { text: "Generating Prediction...", progress: "100%" }
    ];

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        textElement.textContent = steps[currentStep].text;
        progressBar.style.width = steps[currentStep].progress;
        currentStep++;
      } else {
        clearInterval(interval);
        setTimeout(resolve, 300);
      }
    }, 350);
  });
}

/* ==========================================================================
   6. RESULT RENDERER & INTERPRETATION LOGIC
   ========================================================================== */
function renderPredictionResult(score) {
  const loadingCard = document.getElementById('loading-card');
  const resultCard = document.getElementById('result-card');

  const badge = document.getElementById('score-category-badge');
  const headline = document.getElementById('score-headline');
  const description = document.getElementById('score-description');
  const recsList = document.getElementById('recommendations-list');
  const gaugeFill = document.getElementById('gauge-progress');
  const scoreCounter = document.getElementById('score-counter');

  loadingCard.classList.add('hidden');
  resultCard.classList.remove('hidden');

  const circumference = 326.72;
  const scorePercent = Math.min(Math.max(score / 10, 0), 1);
  const offset = circumference - (scorePercent * circumference);

  gaugeFill.style.strokeDashoffset = offset;

  let category = '';
  let badgeClass = '';
  let colorHex = '';
  let headlineText = '';
  let descText = '';
  let recommendations = [];

  if (score >= 8.0) {
    category = 'Excellent';
    badgeClass = 'badge-excellent';
    colorHex = 'var(--accent)';
    headlineText = 'Optimum Well-Being State';
    descText = 'Your parameters reflect a robust, highly balanced lifestyle with optimal sleep and manageable stress metrics.';
    recommendations = [
      'Maintain your structured sleep and study routine.',
      'Continue engaging in regular daily physical exercise.',
      'Share your healthy digital habits with peers.'
    ];
  } else if (score >= 6.0) {
    category = 'Good';
    badgeClass = 'badge-good';
    colorHex = 'var(--secondary)';
    headlineText = 'Stable Mental Health Indicator';
    descText = 'Your routines are mostly sustainable, though slight digital consumption tweaks could further enhance focus.';
    recommendations = [
      'Limit late-night social media browsing before sleep.',
      'Incorporate short 5-minute active stretch breaks while studying.',
      'Monitor daily phone pickup triggers.'
    ];
  } else if (score >= 4.0) {
    category = 'Needs Attention';
    badgeClass = 'badge-warning';
    colorHex = 'var(--warning)';
    headlineText = 'Elevated Risk Indicators';
    descText = 'Telemetry indicates high digital screen engagement or unbalanced rest/study hours triggering stress elevation.';
    recommendations = [
      'Set strict screen-time caps on high-usage platforms.',
      'Prioritize obtaining at least 7.5 hours of sleep daily.',
      'Implement structured mindfulness or deep-breathing sessions.'
    ];
  } else {
    category = 'High Risk';
    badgeClass = 'badge-danger';
    colorHex = 'var(--danger)';
    headlineText = 'Critical Stress Vector Detected';
    descText = 'Your profile shows severe imbalance across sleep, phone unlocks, or reported stress metrics requiring intervention.';
    recommendations = [
      'Consider speaking with a campus counselor or wellness advisor.',
      'Enforce digital detox windows during academic hours.',
      'Radically prioritize physical recovery and sleep duration.'
    ];
  }

  badge.textContent = category;
  badge.className = `result-badge ${badgeClass}`;
  gaugeFill.style.stroke = colorHex;

  headline.textContent = headlineText;
  description.textContent = descText;

  recsList.innerHTML = '';
  recommendations.forEach(rec => {
    const li = document.createElement('li');
    li.textContent = rec;
    recsList.appendChild(li);
  });

  animateCounter(scoreCounter, score);
}

/* ==========================================================================
   7. HELPER FUNCTIONS
   ========================================================================== */
function showErrorCard(title, message) {
  const placeholderCard = document.getElementById('placeholder-card');
  const icon = document.getElementById('status-icon');
  const titleEl = document.getElementById('status-title');
  const msgEl = document.getElementById('status-message');

  icon.textContent = "⚠️";
  icon.style.color = "var(--danger)";
  titleEl.textContent = title;
  titleEl.style.color = "var(--danger)";
  msgEl.innerHTML = message;

  placeholderCard.classList.remove('hidden');
}

function resetPlaceholderCard() {
  const icon = document.getElementById('status-icon');
  const titleEl = document.getElementById('status-title');
  const msgEl = document.getElementById('status-message');

  icon.textContent = "🔮";
  icon.style.color = "inherit";
  titleEl.textContent = "Awaiting Input Parameters";
  titleEl.style.color = "inherit";
  msgEl.textContent = "Fill in the form on the left and click Compute Score to run the model.";
}

function toggleButtonLoading(button, isLoading) {
  const btnText = document.getElementById('btn-text');
  const btnIcon = document.getElementById('btn-icon');

  if (isLoading) {
    button.disabled = true;
    button.style.opacity = '0.7';
    btnText.textContent = 'Processing...';
    btnIcon.style.display = 'none';
  } else {
    button.disabled = false;
    button.style.opacity = '1';
    btnText.textContent = 'Compute Score';
    btnIcon.style.display = 'inline-block';
  }
}

function animateCounter(element, targetVal) {
  let startVal = 0;
  const duration = 1200;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easedProgress = progress * (2 - progress);
    const currentScore = (easedProgress * targetVal).toFixed(2);

    element.textContent = currentScore;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = targetVal.toFixed(2);
    }
  }

  requestAnimationFrame(update);
}

function initRippleEffects() {
  const buttons = document.querySelectorAll('.ripple-btn');

  buttons.forEach(button => {
    button.addEventListener('click', function (e) {
      // 1. Remove ALL existing ripples immediately so they don't accumulate and stretch the button
      const oldRipples = this.querySelectorAll('.ripple');
      oldRipples.forEach(r => r.remove());

      // 2. Create the new ripple circle
      const circle = document.createElement('span');
      const diameter = Math.max(this.clientWidth, this.clientHeight);
      const radius = diameter / 2;

      const rect = this.getBoundingClientRect();
      circle.style.width = `${diameter}px`;
      circle.style.height = `${diameter}px`;
      circle.style.left = `${e.clientX - rect.left - radius}px`;
      circle.style.top = `${e.clientY - rect.top - radius}px`;
      circle.classList.add('ripple');

      this.appendChild(circle);

      // 3. Auto-delete ripple element after animation finishes (600ms)
      setTimeout(() => {
        circle.remove();
      }, 600);
    });
  });
}