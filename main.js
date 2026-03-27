const MAX_TASKS = 10;
const MIN_TASKS = 1;
const LANGUAGE_STORAGE_KEY = "dailyTasksMailer.language";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STRINGS = {
  en: {
    direction: "ltr",
    locale: "en-US",
    toggleLabel: "AR",
    toggleAria: "Switch language to Arabic",
    eyebrow: "Today, neatly organized",
    title: "Daily Tasks Mailer",
    subtitle:
      "Send yourself a polished summary of today's tasks with a calendar file ready to import.",
    emailLabel: "Email address",
    emailPlaceholder: "name@example.com",
    tasksHeading: "Today's tasks",
    tasksHint: "Add between 1 and 10 tasks. Each task needs a title and a valid time range.",
    addTask: "Add task",
    submit: "Send email",
    sending: "Sending...",
    sendSuccess: "Your task summary and calendar file were sent successfully.",
    genericError: "We couldn't send the email right now. Please try again.",
    task: "Task",
    removeTask: "Remove",
    removeTaskAria: "Remove this task",
    titleLabel: "Title",
    titlePlaceholder: "Morning planning",
    descriptionLabel: "Description",
    descriptionPlaceholder: "Optional notes for this task",
    startLabel: "Start time",
    endLabel: "End time",
    requiredError: "This field is required.",
    invalidEmail: "Enter a valid email address.",
    timeOrderError: "End time must be after start time.",
    minTasksError: "Add at least one task.",
    maxTasksError: "You can add up to 10 tasks only.",
    taskTitleError: "Each task needs a title.",
  },
  ar: {
    direction: "rtl",
    locale: "ar",
    toggleLabel: "EN",
    toggleAria: "تبديل اللغة إلى الإنجليزية",
    eyebrow: "تنظيم يومك بسهولة",
    title: "مرسل مهام اليوم",
    subtitle: "أرسل لنفسك ملخصًا مرتبًا لمهام اليوم مع ملف تقويم جاهز للاستيراد.",
    emailLabel: "البريد الإلكتروني",
    emailPlaceholder: "name@example.com",
    tasksHeading: "مهام اليوم",
    tasksHint: "أضف من مهمة واحدة إلى 10 مهام. كل مهمة تحتاج عنوانًا ووقتًا صحيحًا.",
    addTask: "إضافة مهمة",
    submit: "إرسال البريد",
    sending: "جارٍ الإرسال...",
    sendSuccess: "تم إرسال ملخص المهام وملف التقويم بنجاح.",
    genericError: "تعذر إرسال البريد الآن. حاول مرة أخرى.",
    task: "المهمة",
    removeTask: "حذف",
    removeTaskAria: "حذف هذه المهمة",
    titleLabel: "العنوان",
    titlePlaceholder: "تخطيط الصباح",
    descriptionLabel: "الوصف",
    descriptionPlaceholder: "ملاحظات اختيارية لهذه المهمة",
    startLabel: "وقت البدء",
    endLabel: "وقت الانتهاء",
    requiredError: "هذا الحقل مطلوب.",
    invalidEmail: "أدخل بريدًا إلكترونيًا صحيحًا.",
    timeOrderError: "يجب أن يكون وقت الانتهاء بعد وقت البدء.",
    minTasksError: "أضف مهمة واحدة على الأقل.",
    maxTasksError: "يمكنك إضافة 10 مهام كحد أقصى.",
    taskTitleError: "كل مهمة تحتاج إلى عنوان.",
  },
};

const elements = {
  html: document.documentElement,
  languageToggle: document.getElementById("languageToggle"),
  heroEyebrow: document.getElementById("heroEyebrow"),
  heroTitle: document.getElementById("heroTitle"),
  heroSubtitle: document.getElementById("heroSubtitle"),
  form: document.getElementById("taskForm"),
  emailGroup: document.getElementById("emailGroup"),
  email: document.getElementById("email"),
  emailLabel: document.getElementById("emailLabel"),
  emailError: document.getElementById("emailError"),
  tasksHeading: document.getElementById("tasksHeading"),
  tasksHint: document.getElementById("tasksHint"),
  tasksError: document.getElementById("tasksError"),
  addTaskButton: document.getElementById("addTaskButton"),
  tasksContainer: document.getElementById("tasksContainer"),
  submitButton: document.getElementById("submitButton"),
  statusMessage: document.getElementById("statusMessage"),
};

let currentLanguage = getInitialLanguage();
let taskSequence = 0;
let isSubmitting = false;

initializeApp();

function initializeApp() {
  bindEvents();
  resetTasks();
  applyLanguage();
}

function bindEvents() {
  elements.languageToggle.addEventListener("click", handleLanguageToggle);
  elements.addTaskButton.addEventListener("click", addTaskCard);
  elements.tasksContainer.addEventListener("click", handleTaskActionClick);
  elements.form.addEventListener("submit", handleSubmit);
  elements.form.addEventListener("input", handleFieldInput);
}

function handleLanguageToggle() {
  currentLanguage = currentLanguage === "ar" ? "en" : "ar";
  persistLanguage(currentLanguage);
  applyLanguage();
}

function applyLanguage() {
  const ui = getUi();

  elements.html.lang = currentLanguage;
  elements.html.dir = ui.direction;
  document.title = ui.title;

  elements.languageToggle.textContent = ui.toggleLabel;
  elements.languageToggle.setAttribute("aria-label", ui.toggleAria);
  elements.heroEyebrow.textContent = ui.eyebrow;
  elements.heroTitle.textContent = ui.title;
  elements.heroSubtitle.textContent = ui.subtitle;
  elements.emailLabel.textContent = ui.emailLabel;
  elements.email.placeholder = ui.emailPlaceholder;
  elements.tasksHeading.textContent = ui.tasksHeading;
  elements.tasksHint.textContent = ui.tasksHint;
  elements.addTaskButton.textContent = ui.addTask;
  elements.submitButton.textContent = isSubmitting ? ui.sending : ui.submit;

  updateTaskCardsLanguage();
  refreshTranslatedErrors();
  refreshStatusMessage();
  updateTaskControls();
}

function refreshTranslatedErrors() {
  translateErrorElement(elements.emailError);
  translateErrorElement(elements.tasksError);

  getTaskCards().forEach((card) => {
    ["title", "description", "start", "end"].forEach((field) => {
      translateErrorElement(card.querySelector(`.task-${field}-error`));
    });
  });
}

function translateErrorElement(errorElement) {
  const errorKey = errorElement?.dataset.errorKey;

  if (!errorKey) {
    return;
  }

  errorElement.textContent = getUi()[errorKey];
}

function refreshStatusMessage() {
  const key = elements.statusMessage.dataset.messageKey;
  const custom = elements.statusMessage.dataset.customMessage;

  if (custom) {
    elements.statusMessage.textContent = custom;
    return;
  }

  if (key) {
    elements.statusMessage.textContent = getUi()[key];
  }
}

function resetTasks() {
  elements.tasksContainer.innerHTML = "";
  appendTaskCard();
  clearTasksError();
  updateTaskControls();
}

function addTaskCard() {
  clearStatusMessage();

  if (getTaskCards().length >= MAX_TASKS) {
    showTasksError("maxTasksError");
    return;
  }

  clearTasksError();
  appendTaskCard();
  updateTaskControls();
}

function appendTaskCard(taskData = {}) {
  const ui = getUi();
  const taskId = taskSequence++;
  const card = document.createElement("article");

  card.className = "task-card";
  card.dataset.taskId = String(taskId);

  card.innerHTML = `
    <div class="task-card-header">
      <h3 class="task-card-title"></h3>
      <button type="button" class="ghost-button task-remove-button"></button>
    </div>
    <div class="task-grid">
      <div class="field-group field-span-full" data-field="title">
        <label class="task-title-label" for="task-title-${taskId}"></label>
        <input
          type="text"
          id="task-title-${taskId}"
          class="task-title-input"
          maxlength="120"
          value="${escapeAttribute(taskData.title || "")}"
        />
        <p class="field-error task-title-error" aria-live="polite"></p>
      </div>
      <div class="field-group field-span-full" data-field="description">
        <label class="task-description-label" for="task-description-${taskId}"></label>
        <textarea
          id="task-description-${taskId}"
          class="task-description-input"
          rows="4"
          maxlength="1000"
        >${escapeTextarea(taskData.description || "")}</textarea>
        <p class="field-error task-description-error" aria-live="polite"></p>
      </div>
      <div class="field-group" data-field="start">
        <label class="task-start-label" for="task-start-${taskId}"></label>
        <input
          type="time"
          id="task-start-${taskId}"
          class="task-start-input"
          value="${escapeAttribute(taskData.startTime || "")}"
        />
        <p class="field-error task-start-error" aria-live="polite"></p>
      </div>
      <div class="field-group" data-field="end">
        <label class="task-end-label" for="task-end-${taskId}"></label>
        <input
          type="time"
          id="task-end-${taskId}"
          class="task-end-input"
          value="${escapeAttribute(taskData.endTime || "")}"
        />
        <p class="field-error task-end-error" aria-live="polite"></p>
      </div>
    </div>
  `;

  elements.tasksContainer.appendChild(card);
  updateSingleTaskCardLanguage(card, elements.tasksContainer.children.length - 1, ui);
}

function updateTaskCardsLanguage() {
  const ui = getUi();

  getTaskCards().forEach((card, index) => {
    updateSingleTaskCardLanguage(card, index, ui);
  });
}

function updateSingleTaskCardLanguage(card, index, ui) {
  const removeButton = card.querySelector(".task-remove-button");
  const titleInput = card.querySelector(".task-title-input");
  const descriptionInput = card.querySelector(".task-description-input");

  card.querySelector(".task-card-title").textContent = `${ui.task} ${index + 1}`;
  card.querySelector(".task-title-label").textContent = ui.titleLabel;
  card.querySelector(".task-description-label").textContent = ui.descriptionLabel;
  card.querySelector(".task-start-label").textContent = ui.startLabel;
  card.querySelector(".task-end-label").textContent = ui.endLabel;

  titleInput.placeholder = ui.titlePlaceholder;
  descriptionInput.placeholder = ui.descriptionPlaceholder;
  removeButton.textContent = ui.removeTask;
  removeButton.setAttribute("aria-label", `${ui.removeTaskAria} ${index + 1}`);
}

function handleTaskActionClick(event) {
  const removeButton = event.target.closest(".task-remove-button");

  if (!removeButton) {
    return;
  }

  clearStatusMessage();

  if (getTaskCards().length <= MIN_TASKS) {
    showTasksError("minTasksError");
    return;
  }

  removeButton.closest(".task-card")?.remove();
  clearTasksError();
  updateTaskControls();
  updateTaskCardsLanguage();
}

function handleFieldInput(event) {
  const target = event.target;
  const fieldGroup = target.closest(".field-group");

  if (fieldGroup) {
    clearFieldError(fieldGroup);
  }

  if (target === elements.email) {
    clearElementError(elements.emailGroup, elements.emailError);
  }

  if (target.closest(".task-card")) {
    clearTasksError();
  }

  clearStatusMessage();
}

function updateTaskControls() {
  const cards = getTaskCards();
  const removeDisabled = cards.length <= MIN_TASKS;

  elements.addTaskButton.disabled = cards.length >= MAX_TASKS || isSubmitting;

  cards.forEach((card) => {
    const removeButton = card.querySelector(".task-remove-button");
    removeButton.disabled = removeDisabled || isSubmitting;
  });
}

async function handleSubmit(event) {
  event.preventDefault();

  if (!validateForm()) {
    return;
  }

  const payload = {
    email: elements.email.value.trim(),
    language: currentLanguage,
    tasks: getTaskCards().map((card) => ({
      title: card.querySelector(".task-title-input").value.trim(),
      description: card.querySelector(".task-description-input").value.trim(),
      startTime: card.querySelector(".task-start-input").value,
      endTime: card.querySelector(".task-end-input").value,
    })),
  };

  setSubmitting(true);
  clearStatusMessage();

  try {
    const response = await fetch("/api/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await parseJson(response);

    if (!response.ok) {
      throw new Error(result.error || getUi().genericError);
    }

    elements.form.reset();
    resetTasks();
    showStatus("success", "sendSuccess");
  } catch (error) {
    showStatus("error", null, error.message || getUi().genericError);
  } finally {
    setSubmitting(false);
  }
}

function validateForm() {
  clearAllErrors();

  let isValid = true;
  let hasTitle = false;

  if (!EMAIL_REGEX.test(elements.email.value.trim())) {
    showElementError(elements.emailGroup, elements.emailError, "invalidEmail");
    isValid = false;
  }

  const taskCards = getTaskCards();

  if (taskCards.length < MIN_TASKS) {
    showTasksError("minTasksError");
    return false;
  }

  if (taskCards.length > MAX_TASKS) {
    showTasksError("maxTasksError");
    return false;
  }

  taskCards.forEach((card) => {
    const titleInput = card.querySelector(".task-title-input");
    const startInput = card.querySelector(".task-start-input");
    const endInput = card.querySelector(".task-end-input");

    if (titleInput.value.trim()) {
      hasTitle = true;
    } else {
      showTaskFieldError(card, "title", "requiredError");
      isValid = false;
    }

    if (!startInput.value) {
      showTaskFieldError(card, "start", "requiredError");
      isValid = false;
    }

    if (!endInput.value) {
      showTaskFieldError(card, "end", "requiredError");
      isValid = false;
    }

    if (
      startInput.value &&
      endInput.value &&
      timeToMinutes(endInput.value) <= timeToMinutes(startInput.value)
    ) {
      showTaskFieldError(card, "end", "timeOrderError");
      isValid = false;
    }
  });

  if (!hasTitle) {
    showTasksError("taskTitleError");
  }

  return isValid && hasTitle;
}

function clearAllErrors() {
  clearElementError(elements.emailGroup, elements.emailError);
  clearTasksError();

  getTaskCards().forEach((card) => {
    ["title", "description", "start", "end"].forEach((field) => {
      clearFieldError(card.querySelector(`[data-field="${field}"]`));
    });
  });
}

function showTaskFieldError(card, field, errorKey) {
  const fieldGroup = card.querySelector(`[data-field="${field}"]`);
  const errorElement = card.querySelector(`.task-${field}-error`);

  showElementError(fieldGroup, errorElement, errorKey);
}

function showTasksError(errorKey) {
  elements.tasksError.textContent = getUi()[errorKey];
  elements.tasksError.dataset.errorKey = errorKey;
}

function clearTasksError() {
  elements.tasksError.textContent = "";
  delete elements.tasksError.dataset.errorKey;
}

function clearFieldError(fieldGroup) {
  if (!fieldGroup) {
    return;
  }

  const errorElement = fieldGroup.querySelector(".field-error");
  clearElementError(fieldGroup, errorElement);
}

function showElementError(fieldGroup, errorElement, errorKey) {
  fieldGroup.classList.add("has-error");
  errorElement.textContent = getUi()[errorKey];
  errorElement.dataset.errorKey = errorKey;
}

function clearElementError(fieldGroup, errorElement) {
  fieldGroup.classList.remove("has-error");
  errorElement.textContent = "";
  delete errorElement.dataset.errorKey;
}

function showStatus(type, messageKey, customMessage) {
  const message = customMessage || (messageKey ? getUi()[messageKey] : "");

  elements.statusMessage.className = `status-message is-visible is-${type}`;
  elements.statusMessage.textContent = message;

  if (messageKey) {
    elements.statusMessage.dataset.messageKey = messageKey;
  } else {
    delete elements.statusMessage.dataset.messageKey;
  }

  if (customMessage) {
    elements.statusMessage.dataset.customMessage = customMessage;
  } else {
    delete elements.statusMessage.dataset.customMessage;
  }
}

function clearStatusMessage() {
  elements.statusMessage.className = "status-message";
  elements.statusMessage.textContent = "";
  delete elements.statusMessage.dataset.messageKey;
  delete elements.statusMessage.dataset.customMessage;
}

function setSubmitting(submitting) {
  isSubmitting = submitting;
  elements.submitButton.disabled = submitting;
  elements.languageToggle.disabled = submitting;
  applyLanguage();
}

function getTaskCards() {
  return Array.from(elements.tasksContainer.querySelectorAll(".task-card"));
}

function getUi() {
  return STRINGS[currentLanguage];
}

function getInitialLanguage() {
  const storedLanguage = getStoredLanguage();

  if (storedLanguage) {
    return storedLanguage;
  }

  const browserLanguage =
    (navigator.languages && navigator.languages[0]) || navigator.language || "en";

  return browserLanguage.toLowerCase().startsWith("ar") ? "ar" : "en";
}

function getStoredLanguage() {
  try {
    const value = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return value === "ar" || value === "en" ? value : null;
  } catch (error) {
    return null;
  }
}

function persistLanguage(language) {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch (error) {
    return;
  }
}

function timeToMinutes(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return (hours * 60) + minutes;
}

async function parseJson(response) {
  try {
    return await response.json();
  } catch (error) {
    return {};
  }
}

function escapeAttribute(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeTextarea(value) {
  return String(value).replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
