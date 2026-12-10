"use strict";

(() => {
  const canvasDialog = document.querySelector("#canvas-dialog");
  const promptDialog = document.querySelector("#prompt-dialog");
  const noteForm = document.querySelector("#field-note-form");
  if (!canvasDialog || !promptDialog || !noteForm) return;

  const DESIGN_KEY = "null_variable_canvas_mark_v1";
  const NOTE_KEY = "null_variable_field_note_v1";
  const inkColors = {
    carbon: "#171a18",
    signal: "#9d3429",
    bruise: "#5a3479",
    riot: "#536000",
  };
  const prompts = [
    "Make a uniform for the version of you that refuses to blend in.",
    "Turn one tiny daily ritual into a bold symbol.",
    "Give the quietest thing in your week the loudest mark.",
    "Design a reminder to take the route nobody expects.",
    "Make a badge for something you taught yourself.",
    "Put a private motto where only you know to look.",
  ];

  const safelyRead = (key) => {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn("This browser could not read local maker notes.", error);
      return null;
    }
  };

  const safelyWrite = (key, value) => {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.warn("This browser could not save local maker notes.", error);
      return false;
    }
  };

  const safelyRemove = (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.warn("This browser could not clear local maker notes.", error);
      return false;
    }
  };

  const canvasInput = document.querySelector("#canvas-phrase");
  const canvasPreview = document.querySelector("#canvas-preview-mark");
  const canvasStatus = document.querySelector("#canvas-status");
  const heroMark = document.querySelector("#hero-personal-mark");
  const noteInput = document.querySelector("#field-note-text");
  const noteStatus = document.querySelector("#field-note-status");
  const savedNoteCard = document.querySelector("[data-saved-note-card]");
  const savedNoteText = document.querySelector("[data-saved-note]");
  const promptSlip = document.querySelector("#prompt-slip");

  const getSelectedInk = () =>
    canvasDialog.querySelector('input[name="canvas-ink"]:checked')?.value ??
    "carbon";

  const setInk = (name) => {
    const safeName = Object.hasOwn(inkColors, name) ? name : "carbon";
    const input = canvasDialog.querySelector(
      `input[name="canvas-ink"][value="${safeName}"]`,
    );
    if (input) input.checked = true;
    const color = inkColors[safeName];
    canvasPreview.style.setProperty("--chosen-ink", color);
    heroMark.style.setProperty("--personal-ink", color);
  };

  const renderPhrase = () => {
    const phrase = canvasInput.value.trim().slice(0, 24);
    canvasPreview.textContent = phrase || "YOUR MARK";
  };

  const savedDesignRaw = safelyRead(DESIGN_KEY);
  if (savedDesignRaw) {
    try {
      const savedDesign = JSON.parse(savedDesignRaw);
      if (
        savedDesign &&
        typeof savedDesign.phrase === "string" &&
        savedDesign.phrase.length <= 24 &&
        Object.hasOwn(inkColors, savedDesign.ink)
      ) {
        canvasInput.value = savedDesign.phrase;
        setInk(savedDesign.ink);
        heroMark.textContent = savedDesign.phrase;
        heroMark.hidden = !savedDesign.phrase;
      }
    } catch (error) {
      safelyRemove(DESIGN_KEY);
    }
  }
  setInk(getSelectedInk());

  canvasInput.addEventListener("input", renderPhrase);
  canvasDialog.querySelectorAll('input[name="canvas-ink"]').forEach((input) => {
    input.addEventListener("change", () => setInk(getSelectedInk()));
  });

  document.querySelector("[data-open-canvas]").addEventListener("click", () => {
    canvasDialog.showModal();
    canvasInput.focus();
  });
  document
    .querySelector("[data-close-canvas]")
    .addEventListener("click", () => canvasDialog.close());
  canvasDialog.addEventListener("click", (event) => {
    if (event.target === canvasDialog) canvasDialog.close();
  });

  document.querySelector("[data-save-design]").addEventListener("click", () => {
    const phrase = canvasInput.value.trim().slice(0, 24);
    if (!phrase) {
      canvasStatus.textContent =
        "Add a word or phrase before saving your mark.";
      canvasInput.focus();
      return;
    }
    const design = { phrase, ink: getSelectedInk() };
    if (safelyWrite(DESIGN_KEY, JSON.stringify(design))) {
      heroMark.textContent = phrase;
      heroMark.hidden = false;
      canvasStatus.textContent =
        "Mark saved on this device and added to your shirt preview.";
    } else {
      canvasStatus.textContent =
        "This browser could not save your mark. Check its storage settings.";
    }
  });

  document
    .querySelector("[data-reset-design]")
    .addEventListener("click", () => {
      safelyRemove(DESIGN_KEY);
      canvasInput.value = "";
      setInk("carbon");
      renderPhrase();
      heroMark.hidden = true;
      heroMark.textContent = "";
      canvasStatus.textContent = "Canvas reset. Your mark was removed.";
    });

  const noteRaw = safelyRead(NOTE_KEY);
  if (noteRaw) {
    noteInput.value = noteRaw.slice(0, 200);
    savedNoteText.textContent = noteInput.value;
    savedNoteCard.hidden = !noteInput.value;
    noteStatus.textContent = "Your field note is saved on this device.";
  }

  noteForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const note = noteInput.value.trim().slice(0, 200);
    if (!note) {
      noteStatus.textContent = "Write a short note before saving it.";
      noteInput.focus();
      return;
    }
    if (safelyWrite(NOTE_KEY, note)) {
      savedNoteText.textContent = note;
      savedNoteCard.hidden = false;
      noteStatus.textContent = "Field note saved on this device.";
    } else {
      noteStatus.textContent =
        "This browser could not save the note. Check its storage settings.";
    }
  });

  document.querySelector("[data-clear-note]").addEventListener("click", () => {
    safelyRemove(NOTE_KEY);
    noteForm.reset();
    savedNoteCard.hidden = true;
    savedNoteText.textContent = "";
    noteStatus.textContent = "Your field note was cleared from this device.";
  });

  const nextPrompt = () => {
    const current = promptSlip.textContent.trim();
    let next = prompts[Math.floor(Math.random() * prompts.length)];
    while (prompts.length > 1 && next === current) {
      next = prompts[Math.floor(Math.random() * prompts.length)];
    }
    promptSlip.textContent = next;
  };

  document.querySelector("[data-open-prompt]").addEventListener("click", () => {
    nextPrompt();
    promptDialog.showModal();
  });
  document
    .querySelector("[data-close-prompt]")
    .addEventListener("click", () => promptDialog.close());
  document
    .querySelector("[data-deal-prompt]")
    .addEventListener("click", nextPrompt);
  promptDialog.addEventListener("click", (event) => {
    if (event.target === promptDialog) promptDialog.close();
  });
})();
