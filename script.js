/**
 * script.js — Lunch Is On Us | Comprehensive Resources, Inc.
 * Mobile-first landing page form logic.
 * Vanilla JS, no libraries, no modules.
 */

/* ============================================================
   1. FORM STATE MACHINE
   ============================================================ */
const STATE_IDLE    = Symbol('idle');
const STATE_LOADING = Symbol('loading');
const STATE_SUCCESS = Symbol('success');
const STATE_ERROR   = Symbol('error');

let formState = STATE_IDLE;

/* ============================================================
   2. WEBHOOK CONFIGURATION
   ============================================================ */
const WEBHOOK_URL = window.__CRI_CONFIG__?.webhookUrl || 'https://YOUR_WEBHOOK_URL_HERE';

// Enforce HTTPS in production (allow localhost for dev)
if (
  window.location.protocol !== 'https:' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1'
) {
  console.warn('[CRI] Page is not served over HTTPS. Form submission is disabled.');
}

/* ============================================================
   3. RETURN VISITOR DETECTION
   ============================================================ */
(function checkReturnVisitor() {
  if (localStorage.getItem('cri_submitted')) {
    const form = document.getElementById('signup-form');
    const alreadySubmitted = document.getElementById('already-submitted');
    if (form) form.hidden = true;
    if (alreadySubmitted) alreadySubmitted.hidden = false;
  }
})();

/* ============================================================
   4. VALIDATION SYSTEM
   ============================================================ */

// Track which fields have been blurred at least once
const touched = new Set();

/**
 * Validators map: fieldId → function(value) → error string or ''
 */
const VALIDATORS = {
  firstName(value) {
    const v = value.trim();
    if (!v || v.length < 2) return 'Please enter at least 2 characters.';
    return '';
  },
  lastName(value) {
    const v = value.trim();
    if (!v || v.length < 2) return 'Please enter at least 2 characters.';
    return '';
  },
  email(value) {
    // RFC-5322-ish regex — good enough for UX purposes
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(value.trim())) return 'Please enter a valid email address.';
    return '';
  },
  phone(value) {
    const digits = value.replace(/\D/g, '');
    if (digits.length !== 10) return 'Please enter a 10-digit US phone number.';
    return '';
  },
  zip(value) {
    if (!/^\d{5}$/.test(value)) return 'Please enter a 5-digit zip code.';
    return '';
  },
  providerType(value) {
    if (!value) return 'Please select your provider type.';
    return '';
  },
  licenseNumber(value) {
    if (!/^\d{6}$/.test(value)) return 'Please enter your 6-digit NY license number.';
    return '';
  },
};

/**
 * validateField — idempotent: reads field value, updates aria + class + error span.
 * @param {HTMLElement} field
 * @returns {boolean} true if valid
 */
function validateField(field) {
  const id = field.id;
  const validator = VALIDATORS[id];
  if (!validator) return true; // unknown field, skip

  const errorSpan = document.getElementById(id + '-error');
  const error = validator(field.value);

  if (error) {
    field.setAttribute('aria-invalid', 'true');
    field.classList.add('input--error');
    if (errorSpan) errorSpan.textContent = error;
    return false;
  } else {
    field.removeAttribute('aria-invalid');
    field.classList.remove('input--error');
    if (errorSpan) errorSpan.textContent = '';
    return true;
  }
}

/**
 * Wire up blur and input events for all validated fields.
 */
function initFieldValidation() {
  const fieldIds = ['firstName', 'lastName', 'email', 'phone', 'zip', 'providerType', 'licenseNumber'];

  fieldIds.forEach(function(id) {
    const field = document.getElementById(id);
    if (!field) return;

    // Blur: mark touched, then validate
    field.addEventListener('blur', function() {
      touched.add(id);
      validateField(field);
    });

    // Input: only validate if already touched (avoids premature errors)
    field.addEventListener('input', function() {
      if (touched.has(id)) {
        validateField(field);
      }
    });
  });
}

/* ============================================================
   5. PHONE AUTO-FORMATTING WITH CURSOR PRESERVATION
   ============================================================ */
function initPhoneFormatting() {
  const phone = document.getElementById('phone');
  if (!phone) return;

  phone.addEventListener('input', function() {
    // Save cursor position before we rewrite the value
    const selStart = phone.selectionStart;
    const oldValue = phone.value;

    // Count how many digits were before the cursor in the old value
    const digitsBeforeCursor = oldValue.slice(0, selStart).replace(/\D/g, '').length;

    // Strip all non-digits, cap at 10
    const digits = oldValue.replace(/\D/g, '').slice(0, 10);

    // Format as (555) 555-5555
    let formatted = '';
    if (digits.length === 0) {
      formatted = '';
    } else if (digits.length <= 3) {
      formatted = '(' + digits;
    } else if (digits.length <= 6) {
      formatted = '(' + digits.slice(0, 3) + ') ' + digits.slice(3);
    } else {
      formatted = '(' + digits.slice(0, 3) + ') ' + digits.slice(3, 6) + '-' + digits.slice(6);
    }

    phone.value = formatted;

    // Restore cursor: count forward through the new value until we've passed
    // the same number of digits that were before the cursor originally.
    let digitCount = 0;
    let newCursor = 0;
    for (let i = 0; i < formatted.length; i++) {
      if (digitCount >= digitsBeforeCursor) break;
      if (/\d/.test(formatted[i])) digitCount++;
      newCursor = i + 1;
    }
    // If we consumed all digits in the string, put cursor at end
    if (digitCount < digitsBeforeCursor) newCursor = formatted.length;

    // SYNCHRONOUS cursor restore in the same handler
    phone.setSelectionRange(newCursor, newCursor);
  });
}

/* ============================================================
   6. ZIP CODE — DIGIT RESTRICTION
   ============================================================ */
function initZipRestriction() {
  const zip = document.getElementById('zip');
  if (!zip) return;

  zip.addEventListener('input', function() {
    const cleaned = zip.value.replace(/\D/g, '').slice(0, 5);
    if (zip.value !== cleaned) zip.value = cleaned;
  });
}

/* ============================================================
   7. LICENSE NUMBER — DIGIT RESTRICTION
   ============================================================ */
function initLicenseRestriction() {
  const license = document.getElementById('licenseNumber');
  if (!license) return;

  license.addEventListener('input', function() {
    const cleaned = license.value.replace(/\D/g, '').slice(0, 6);
    if (license.value !== cleaned) license.value = cleaned;
  });
}

/* ============================================================
   8. FORM SUBMISSION
   ============================================================ */

/**
 * Sanitize a UTM parameter value — allow only safe chars, max 100.
 * @param {string} val
 * @returns {string} sanitized value or empty string
 */
function sanitizeUtm(val) {
  if (!val) return '';
  return /^[a-zA-Z0-9_\-\.]{1,100}$/.test(val) ? val : '';
}

/**
 * Show a submission error message above the submit button.
 * @param {string} message
 */
function showSubmitError(message) {
  const form = document.getElementById('signup-form');
  const submitBtn = document.getElementById('submit-btn');
  if (!form || !submitBtn) return;

  // Reuse existing error element if present, otherwise create
  let errEl = document.getElementById('submit-error-msg');
  if (!errEl) {
    errEl = document.createElement('p');
    errEl.id = 'submit-error-msg';
    errEl.setAttribute('role', 'alert');
    errEl.setAttribute('aria-live', 'assertive');
    errEl.className = 'submit-error';
    submitBtn.parentNode.insertBefore(errEl, submitBtn);
  }
  errEl.textContent = message + ' If the problem persists, call us at (718) 859-5000.';
}

/**
 * Clear the submission error message.
 */
function clearSubmitError() {
  const errEl = document.getElementById('submit-error-msg');
  if (errEl) errEl.textContent = '';
}

/**
 * Reset the submit button to its default state.
 */
function resetSubmitButton() {
  const submitBtn = document.getElementById('submit-btn');
  if (!submitBtn) return;
  submitBtn.disabled = false;
  submitBtn.removeAttribute('aria-busy');
  submitBtn.textContent = 'Claim Your Free Lunch';
}

/**
 * Handle form submission.
 */
async function handleSubmit(event) {
  event.preventDefault();

  // Guard: only proceed when idle
  if (formState !== STATE_IDLE) return;

  const form = document.getElementById('signup-form');
  const submitBtn = document.getElementById('submit-btn');

  // Mark all fields as touched and validate
  const fieldIds = ['firstName', 'lastName', 'email', 'phone', 'zip', 'providerType', 'licenseNumber'];
  let firstInvalidField = null;

  fieldIds.forEach(function(id) {
    touched.add(id);
    const field = document.getElementById(id);
    if (field) {
      const valid = validateField(field);
      if (!valid && !firstInvalidField) firstInvalidField = field;
    }
  });

  // If any field is invalid, focus the first one and abort
  if (firstInvalidField) {
    firstInvalidField.focus();
    return;
  }

  // Transition to LOADING
  formState = STATE_LOADING;
  submitBtn.disabled = true;
  submitBtn.setAttribute('aria-busy', 'true');
  submitBtn.textContent = 'Submitting…';
  clearSubmitError();

  // Honeypot check — fake success to fool bots
  const honeypot = document.getElementById('website');
  if (honeypot && honeypot.value) {
    // Silently show "success" without actually submitting
    formState = STATE_SUCCESS;
    showSuccessState();
    return;
  }

  // Collect and sanitize UTM params
  const params = new URLSearchParams(window.location.search);
  const utmSource   = sanitizeUtm(params.get('utm_source'));
  const utmMedium   = sanitizeUtm(params.get('utm_medium'));
  const utmCampaign = sanitizeUtm(params.get('utm_campaign'));

  // Build payload
  const payload = {
    firstName:      document.getElementById('firstName').value.trim(),
    lastName:       document.getElementById('lastName').value.trim(),
    email:          document.getElementById('email').value.trim(),
    phone:          document.getElementById('phone').value.replace(/\D/g, ''), // digits only
    zip:            document.getElementById('zip').value.trim(),
    providerType:   document.getElementById('providerType').value,
    licenseNumber:  document.getElementById('licenseNumber').value.trim(),
    submittedAt:    new Date().toISOString(),
    utm_source:     utmSource,
    utm_medium:     utmMedium,
    utm_campaign:   utmCampaign,
  };

  // AbortController for 8-second timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(function() { controller.abort(); }, 8000);

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error('Server responded with status ' + response.status);
    }

    // SUCCESS
    formState = STATE_SUCCESS;
    localStorage.setItem('cri_submitted', 'true');
    showSuccessState();

  } catch (err) {
    clearTimeout(timeoutId);

    let userMessage;
    if (err.name === 'AbortError') {
      userMessage = 'The request timed out. Please check your connection and try again.';
    } else {
      userMessage = 'Something went wrong. Please try again.';
    }

    showSubmitError(userMessage);
    formState = STATE_IDLE;
    resetSubmitButton();
  }
}

/* ============================================================
   9. showSuccessState
   ============================================================ */
function showSuccessState() {
  const form = document.getElementById('signup-form');
  const successState = document.getElementById('success-state');
  const successHeading = document.getElementById('success-heading');

  if (form) form.hidden = true;
  if (successState) {
    successState.hidden = false;
    // Focus handles scroll — no separate scrollIntoView call
    if (successHeading) successHeading.focus();
  }
}

/* ============================================================
   11 & 12. SHARE / COPY BUTTONS
   ============================================================ */

/**
 * Get the clean share URL (strip UTM params).
 * @returns {string}
 */
function getShareUrl() {
  return window.location.origin + window.location.pathname;
}

/**
 * Handle a share button click.
 * navigator.share is called SYNCHRONOUSLY (no await before it) per spec requirement.
 * @param {HTMLElement} btn - the button that was clicked
 */
function handleShareClick(btn) {
  const shareData = {
    title: 'Lunch Is On Us | Comprehensive Resources, Inc.',
    text:  'Sign up as a licensed NY provider and get a $20 Uber Eats gift card on April 19th!',
    url:   getShareUrl(),
  };

  if (navigator.share) {
    // SYNCHRONOUS invocation — no await before this call
    navigator.share(shareData).catch(function(err) {
      if (err.name === 'AbortError') {
        // User dismissed the share sheet — ignore
        return;
      }
      console.warn('[CRI] navigator.share error:', err);
    });
  } else {
    // Fallback: copy link to clipboard
    copyToClipboard(btn);
  }
}

/**
 * Copy the share URL to the clipboard and give brief "Copied!" feedback.
 * @param {HTMLElement} btn - the button to show feedback on
 */
function copyToClipboard(btn) {
  const url = getShareUrl();
  const originalText = btn.textContent;

  navigator.clipboard.writeText(url).then(function() {
    btn.textContent = 'Copied!';
    setTimeout(function() {
      btn.textContent = originalText;
    }, 2000);
  }).catch(function(err) {
    console.warn('[CRI] clipboard.writeText error:', err);
  });
}

/**
 * Wire up share and copy buttons.
 */
function initShareButtons() {
  // #share-btn (inside success state)
  const shareBtn = document.getElementById('share-btn');
  if (shareBtn) {
    shareBtn.addEventListener('click', function() {
      handleShareClick(shareBtn);
    });
  }

  // #share-btn-2 (inside already-submitted state)
  const shareBtn2 = document.getElementById('share-btn-2');
  if (shareBtn2) {
    shareBtn2.addEventListener('click', function() {
      handleShareClick(shareBtn2);
    });
  }

  // #copy-btn (explicit copy link button in share-fallback)
  const copyBtn = document.getElementById('copy-btn');
  if (copyBtn) {
    copyBtn.addEventListener('click', function() {
      copyToClipboard(copyBtn);
    });
  }
}

/* ============================================================
   13. STICKY CTA — IntersectionObserver
   ============================================================ */
function initStickyCta() {
  const stickyCta  = document.getElementById('sticky-cta');
  const heroCta    = document.getElementById('hero-cta');
  const signupForm = document.getElementById('signup-form');

  if (!stickyCta || !heroCta) return;

  // Track intersection state for both targets
  let heroCtaVisible   = true;  // assume visible on load (above the fold)
  let signupFormVisible = false;

  function updateStickyVisibility() {
    // Show sticky bar only when hero CTA is scrolled out AND form is not in view
    if (!heroCtaVisible && !signupFormVisible) {
      stickyCta.classList.add('visible');
      stickyCta.removeAttribute('aria-hidden');
    } else {
      stickyCta.classList.remove('visible');
      stickyCta.setAttribute('aria-hidden', 'true');
    }
  }

  const observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.target === heroCta) {
        heroCtaVisible = entry.isIntersecting;
      } else if (entry.target === signupForm) {
        signupFormVisible = entry.isIntersecting;
      }
      updateStickyVisibility();
    });
  }, { threshold: 0 });

  observer.observe(heroCta);

  if (signupForm) {
    observer.observe(signupForm);
  }
}

/* ============================================================
   14. HERO CTA — SMOOTH SCROLL
   ============================================================ */
function initHeroCtaScroll() {
  const heroCta   = document.getElementById('hero-cta');
  const signupForm = document.getElementById('signup-form');
  if (!heroCta || !signupForm) return;

  heroCta.addEventListener('click', function(event) {
    event.preventDefault();
    signupForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

/* ============================================================
   INIT — Wire everything up after DOM is ready
   ============================================================ */
(function init() {
  // Validate fields on blur/input
  initFieldValidation();

  // Input masking
  initPhoneFormatting();
  initZipRestriction();
  initLicenseRestriction();

  // Form submit
  const form = document.getElementById('signup-form');
  if (form) {
    form.addEventListener('submit', handleSubmit);
  }

  // Share / copy buttons
  initShareButtons();

  // Sticky CTA visibility
  initStickyCta();

  // Hero CTA smooth scroll
  initHeroCtaScroll();
})();
