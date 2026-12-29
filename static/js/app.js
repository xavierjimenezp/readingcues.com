/* readingcues.com — Interactive Reading-Cue & Comprehension Highlighter Studio */
(function () {
  "use strict";

  const CUE_LABELS = {
    idea: "Key Idea",
    image: "Vivid Image",
    question: "Question",
  };

  const PASSAGES = {
    attention: {
      kicker: "ESSAY · NO. 01",
      title: "Essay on Attention",
      byline: "On visual stillness and the architecture of memory",
      paragraphs: [
        [
          {
            id: "a1",
            text: "A quiet page asks less of the eye so that it may ask more of the mind.",
            cadence: "A quiet page asks less of the eye · so that it may ask more of the mind.",
          },
          {
            id: "a2",
            text: "When every margin competes with alerts and banners, readers learn to skim for verdicts rather than stay with an argument as it unfolds.",
            cadence: "When every margin competes with alerts and banners · readers learn to skim for verdicts · rather than stay with an argument as it unfolds.",
          },
          {
            id: "a3",
            text: "Yet comprehension is rarely a sprint; it behaves more like ink settling into cotton paper, darkening only after a brief pause.",
            cadence: "Yet comprehension is rarely a sprint · it behaves more like ink settling into cotton paper · darkening only after a brief pause.",
          },
        ],
        [
          {
            id: "a4",
            text: "Notice how a single pencil mark in a borrowed book changes the speed of your return.",
            cadence: "Notice how a single pencil mark in a borrowed book · changes the speed of your return.",
          },
          {
            id: "a5",
            text: "What happens when a digital reading space treats pacing, line rhythm, and marginalia as first-class companions instead of afterthoughts?",
            cadence: "What happens when a digital reading space treats pacing, line rhythm, and marginalia · as first-class companions · instead of afterthoughts?",
          },
        ],
      ],
      initialCues: {
        a1: "idea",
        a3: "image",
        a5: "question",
      },
    },

    architecture: {
      kicker: "FIELD NOTES · NO. 02",
      title: "Field Notes on Architecture",
      byline: "Courtyard light, acoustic thresholds, and worn limestone",
      paragraphs: [
        [
          {
            id: "b1",
            text: "Before entering the reading room, the corridor narrows by half a pace and drops its ceiling just enough to lower every conversation.",
            cadence: "Before entering the reading room · the corridor narrows by half a pace · and drops its ceiling just enough to lower every conversation.",
          },
          {
            id: "b2",
            text: "Late afternoon sun grazes the travertine sill, laying pale honey stripes across oak tables worn smooth by forty winters of elbows.",
            cadence: "Late afternoon sun grazes the travertine sill · laying pale honey stripes across oak tables · worn smooth by forty winters of elbows.",
          },
        ],
        [
          {
            id: "b3",
            text: "Good civic buildings do not announce their rules on plastic placards; their proportions teach posture and hush without a single word.",
            cadence: "Good civic buildings do not announce their rules on plastic placards · their proportions teach posture and hush · without a single word.",
          },
          {
            id: "b4",
            text: "Why do we remember the exact draft of cool air in a library doorway long after we forget the call numbers on its shelves?",
            cadence: "Why do we remember the exact draft of cool air in a library doorway · long after we forget the call numbers on its shelves?",
          },
        ],
      ],
      initialCues: {
        b2: "image",
        b3: "idea",
      },
    },

    fiction: {
      kicker: "SHORT FICTION · NO. 03",
      title: "Short Fiction Excerpt",
      byline: "From The Ferryman's Ledger",
      paragraphs: [
        [
          {
            id: "c1",
            text: "At six o'clock the harbor kiosk still smelled of damp cedar and roasted chicory, though the morning boat had not yet cleared the breakwater.",
            cadence: "At six o'clock the harbor kiosk still smelled of damp cedar and roasted chicory · though the morning boat had not yet cleared the breakwater.",
          },
          {
            id: "c2",
            text: "Clara kept the unopened yellow telegram folded beneath her ticket stub, weighing whether news delayed by an hour remained harmless.",
            cadence: "Clara kept the unopened yellow telegram folded beneath her ticket stub · weighing whether news delayed by an hour · remained harmless.",
          },
        ],
        [
          {
            id: "c3",
            text: "Across the slipway, a deckhand coiled wet hemp in neat figure eights while gulls balanced like porcelain ornaments on the pilings.",
            cadence: "Across the slipway · a deckhand coiled wet hemp in neat figure eights · while gulls balanced like porcelain ornaments on the pilings.",
          },
          {
            id: "c4",
            text: "If she boarded without breaking the wax seal, would the mainland still look the same when she stepped onto the quay?",
            cadence: "If she boarded without breaking the wax seal · would the mainland still look the same · when she stepped onto the quay?",
          },
        ],
      ],
      initialCues: {
        c1: "image",
        c4: "question",
      },
    },
  };

  // Store cue maps per passage
  const cuesByPassage = {
    attention: Object.assign({}, PASSAGES.attention.initialCues),
    architecture: Object.assign({}, PASSAGES.architecture.initialCues),
    fiction: Object.assign({}, PASSAGES.fiction.initialCues),
  };

  let activePassageKey = "attention";
  let activeBrush = "idea";
  let activeFilter = "all";
  let focusedSentenceId = null;

  const state = {
    theme: "ivory",
    size: "md",
    leading: "book",
    ruler: true,
    cadence: false,
    highlights: true,
  };

  const elBookPage = document.getElementById("rc-book-page");
  const elKicker = document.getElementById("rc-passage-kicker");
  const elWords = document.getElementById("rc-passage-words");
  const elTitle = document.getElementById("rc-passage-title");
  const elByline = document.getElementById("rc-passage-byline");
  const elBody = document.getElementById("rc-passage-body");
  const elPace = document.getElementById("rc-pace-readout");
  const elCueCount = document.getElementById("rc-cue-count");
  const elMarginalia = document.getElementById("rc-marginalia-list");

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => toast.classList.remove("is-visible"), 2400);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function allSentences(passage) {
    const list = [];
    passage.paragraphs.forEach((p) => p.forEach((s) => list.push(s)));
    return list;
  }

  function applyPageClasses() {
    if (!elBookPage) return;
    elBookPage.className = [
      "book-page",
      `theme-${state.theme}`,
      `size-${state.size}`,
      `leading-${state.leading}`,
      state.ruler ? "is-ruler-on" : "",
      state.cadence ? "is-cadence-on" : "",
      state.highlights ? "is-highlights-on" : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  function renderPassage() {
    if (!elBody) return;
    const passage = PASSAGES[activePassageKey];
    const cueMap = cuesByPassage[activePassageKey];
    const sentences = allSentences(passage);
    const wordCount = sentences
      .map((s) => s.text.trim().split(/\s+/).length)
      .reduce((a, b) => a + b, 0);

    // Pacing cadence adjusts estimated slow-reading speed slightly
    const wpm = state.cadence ? 145 : 185;
    const totalSec = Math.max(25, Math.round((wordCount / wpm) * 60));
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;

    elKicker.textContent = passage.kicker;
    elWords.textContent = `${wordCount} words`;
    elTitle.textContent = passage.title;
    elByline.textContent = passage.byline;
    if (elPace) {
      elPace.textContent = state.cadence
        ? `Paced reading: ${mins}m ${secs}s · pause markers on`
        : `Est. reading time: ${mins}m ${secs}s`;
    }

    elBody.innerHTML = passage.paragraphs
      .map((para) => {
        const inner = para
          .map((s) => {
            const cue = cueMap[s.id];
            const cueCls = cue ? ` cue-${cue}` : "";
            const focusCls = focusedSentenceId === s.id ? " is-focused" : "";
            const renderedText = escapeHtml(s.cadence).replace(
              / · /g,
              '<span class="cadence-mark" aria-hidden="true"> · </span> '
            );
            return `<span class="cue-sentence${cueCls}${focusCls}" data-sentence-id="${s.id}" tabindex="0">${renderedText}</span> `;
          })
          .join("");
        return `<p class="passage-para">${inner}</p>`;
      })
      .join("");

    elBody.querySelectorAll(".cue-sentence").forEach((span) => {
      const toggleCue = () => {
        const id = span.dataset.sentenceId;
        focusedSentenceId = id;
        if (cueMap[id] === activeBrush) {
          delete cueMap[id];
          showToast("Removed cue from sentence.");
        } else {
          cueMap[id] = activeBrush;
          showToast(`Tagged sentence as ${CUE_LABELS[activeBrush]}.`);
        }
        renderPassage();
        renderMarginalia();
      };
      span.addEventListener("click", toggleCue);
      span.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleCue();
        }
      });
    });

    applyPageClasses();
  }

  function renderMarginalia() {
    if (!elMarginalia) return;
    const passage = PASSAGES[activePassageKey];
    const cueMap = cuesByPassage[activePassageKey];
    const sentences = allSentences(passage);
    const tagged = sentences.filter((s) => Boolean(cueMap[s.id]));

    if (elCueCount) {
      elCueCount.textContent = `${tagged.length} ${tagged.length === 1 ? "cue" : "cues"} saved in this passage`;
    }

    const filtered = tagged.filter((s) =>
      activeFilter === "all" ? true : cueMap[s.id] === activeFilter
    );

    if (filtered.length === 0) {
      elMarginalia.innerHTML = `<p class="marginalia-empty">Click any sentence on the page to record a ${
        activeFilter === "all" ? "reading cue" : CUE_LABELS[activeFilter]
      } in your marginalia sheet.</p>`;
      return;
    }

    elMarginalia.innerHTML = filtered
      .map((s) => {
        const type = cueMap[s.id];
        return `
          <div class="cue-card cue-card--${type}">
            <div class="cue-card-top">
              <span class="cue-type-label">${escapeHtml(CUE_LABELS[type])}</span>
              <button class="cue-delete-btn" type="button" data-delete-cue="${s.id}" aria-label="Remove cue">✕</button>
            </div>
            <p class="cue-excerpt" data-focus-cue="${s.id}">“${escapeHtml(s.text)}”</p>
          </div>
        `;
      })
      .join("");

    elMarginalia.querySelectorAll("[data-delete-cue]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.deleteCue;
        delete cueMap[id];
        renderPassage();
        renderMarginalia();
        showToast("Removed marginalia entry.");
      });
    });

    elMarginalia.querySelectorAll("[data-focus-cue]").forEach((el) => {
      el.addEventListener("click", () => {
        focusedSentenceId = el.dataset.focusCue;
        renderPassage();
      });
    });
  }

  // Passage switchers
  document.querySelectorAll(".passage-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.dataset.passage;
      if (!PASSAGES[key]) return;
      activePassageKey = key;
      focusedSentenceId = null;
      document.querySelectorAll(".passage-tab").forEach((t) => {
        const active = t.dataset.passage === key;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderPassage();
      renderMarginalia();
    });
  });

  // Theme / Size / Leading segmented buttons
  document.querySelectorAll("[data-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.theme = btn.dataset.theme;
      document.querySelectorAll("[data-theme]").forEach((b) =>
        b.classList.toggle("is-active", b.dataset.theme === state.theme)
      );
      applyPageClasses();
    });
  });

  document.querySelectorAll("[data-size]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.size = btn.dataset.size;
      document.querySelectorAll("[data-size]").forEach((b) =>
        b.classList.toggle("is-active", b.dataset.size === state.size)
      );
      applyPageClasses();
    });
  });

  document.querySelectorAll("[data-leading]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.leading = btn.dataset.leading;
      document.querySelectorAll("[data-leading]").forEach((b) =>
        b.classList.toggle("is-active", b.dataset.leading === state.leading)
      );
      applyPageClasses();
    });
  });

  // Mode toggles
  function bindToggle(id, prop, label) {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.addEventListener("click", () => {
      state[prop] = !state[prop];
      btn.classList.toggle("is-on", state[prop]);
      btn.setAttribute("aria-pressed", state[prop] ? "true" : "false");
      renderPassage();
      showToast(`${label} ${state[prop] ? "enabled" : "paused"}.`);
    });
  }

  bindToggle("toggle-ruler", "ruler", "Focus Ruler");
  bindToggle("toggle-cadence", "cadence", "Pacing Cadence");
  bindToggle("toggle-highlights", "highlights", "Cue Highlights");

  // Brush selector
  document.querySelectorAll("[data-brush]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeBrush = btn.dataset.brush;
      document.querySelectorAll("[data-brush]").forEach((b) => {
        const active = b.dataset.brush === activeBrush;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-checked", active ? "true" : "false");
      });
    });
  });

  // Marginalia filter buttons
  document.querySelectorAll("[data-m-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.mFilter;
      document.querySelectorAll("[data-m-filter]").forEach((b) =>
        b.classList.toggle("is-active", b.dataset.mFilter === activeFilter)
      );
      renderMarginalia();
    });
  });

  // Clear passage cues
  const clearBtn = document.getElementById("rc-clear-cues");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      cuesByPassage[activePassageKey] = {};
      renderPassage();
      renderMarginalia();
      showToast("Cleared marginalia for this passage.");
    });
  }

  // Mobile nav
  const toggleBtn = document.querySelector(".masthead-toggle");
  const navEl = document.getElementById("journal-nav");
  if (toggleBtn && navEl) {
    toggleBtn.addEventListener("click", () => {
      const open = navEl.classList.toggle("is-open");
      toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  if (elBody) {
    renderPassage();
    renderMarginalia();
  }
})();
