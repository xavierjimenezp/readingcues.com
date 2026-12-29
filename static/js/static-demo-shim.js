(() => {
  const SITE_DEMO = {"demo_label": "Reading cue studio", "demo_preset_only": false, "demo_types": [{"id": "cues", "label": "Reading cues"}, {"id": "notes", "label": "Notes"}, {"id": "goals", "label": "Goals"}], "demo_items": [{"name": "Hinge Sentence · Key Idea Cue", "provider": "Essay on Attention · Marginalia", "detail": "Marks the central claim connecting visual stillness with deeper verbal recall.", "price": "Key Idea", "meta": "Cue RC-101 · Cognac Highlight", "badge": "Saved", "types": ["cues"]}, {"name": "Limestone Courtyard · Vivid Image Cue", "provider": "Field Notes on Architecture · Marginalia", "detail": "Captures the sensory description of afternoon light grazing carved stair treads.", "price": "Vivid Image", "meta": "Cue RC-102 · Sage Highlight", "badge": "Saved", "types": ["cues"]}, {"name": "Unopened Telegram · Question Cue", "provider": "Short Fiction Excerpt · Marginalia", "detail": "Flags the narrator's hesitation at the harbor kiosk for later discussion.", "price": "Question", "meta": "Cue RC-103 · Oxblood Highlight", "badge": "Open", "types": ["cues"]}, {"name": "Cadence & Breath · Editorial Note", "provider": "Comprehension Notebook · Reflection", "detail": "Short pauses after subordinate clauses prevent eye-skimming in dense prose.", "price": "Reflection", "meta": "Note NT-201 · Margin Entry", "badge": "Draft", "types": ["notes"]}, {"name": "Comparing Two Passages · Editorial Note", "provider": "Comprehension Notebook · Synthesis", "detail": "Both the essay and field notes treat quiet rooms as instruments for thought.", "price": "Synthesis", "meta": "Note NT-202 · Linked", "badge": "Saved", "types": ["notes"]}, {"name": "Vocabulary & Tone · Editorial Note", "provider": "Comprehension Notebook · Craft", "detail": "Notice how plain verbs anchor longer reflective sentences without ornament.", "price": "Craft", "meta": "Note NT-203 · Margin Entry", "badge": "Saved", "types": ["notes"]}, {"name": "Fifteen Quiet Minutes · Daily Goal", "provider": "Reading Rhythm · Practice", "detail": "One uninterrupted essay or chapter read with Focus Ruler enabled each evening.", "price": "15 min", "meta": "Goal RG-301 · Gentle Cadence", "badge": "Active", "types": ["goals"]}, {"name": "Three Marginalia Cues per Chapter · Goal", "provider": "Reading Rhythm · Comprehension", "detail": "Record one Key Idea, one Vivid Image, and one open Question before closing the book.", "price": "3 Cues", "meta": "Goal RG-302 · Weekly", "badge": "In Progress", "types": ["goals"]}, {"name": "Sunday Commonplace Review · Goal", "provider": "Reading Rhythm · Retention", "detail": "Revisit the week's saved marginalia sheet over coffee to consolidate memory.", "price": "Weekly", "meta": "Goal RG-303 · Planned", "badge": "Scheduled", "types": ["goals"]}]};
  const origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!origFetch) return;

  function buildDemoPayload(urlString) {
    const parsed = new URL(urlString, window.location.origin);
    const validTypes = new Set(SITE_DEMO.demo_types.map((t) => t.id));
    const kind = (parsed.searchParams.get("type") || SITE_DEMO.demo_types[0].id).toLowerCase();
    if (!validTypes.has(kind)) {
      return { status: 400, body: { error: "Choose one of the available demo categories." } };
    }
    const rawQuery = SITE_DEMO.demo_preset_only
      ? ""
      : (parsed.searchParams.get("query") || "").trim().slice(0, 120);
    let items = SITE_DEMO.demo_items.filter((item) => item.types.includes(kind));
    if (rawQuery && !SITE_DEMO.demo_preset_only) {
      const needle = rawQuery.toLowerCase();
      items = [...items].sort((a, b) => {
        const aHit = Object.values(a).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        const bHit = Object.values(b).join(" ").toLowerCase().includes(needle) ? 0 : 1;
        return aHit - bHit;
      });
      items = items.map((item) => ({ ...item, name: `${rawQuery} · ${item.name}` }));
    }
    return {
      status: 200,
      body: {
        demo: true,
        type: kind,
        query: rawQuery,
        label: SITE_DEMO.demo_label,
        results: items.slice(0, 3),
      },
    };
  }

  window.fetch = function staticDemoFetch(input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url) || "";
    if (/(^|\/)(api\/demo|api\/search)(\?|$)/.test(urlStr)) {
      const res = buildDemoPayload(urlStr);
      return Promise.resolve(
        new Response(JSON.stringify(res.body), {
          status: res.status,
          headers: { "Content-Type": "application/json" },
        })
      );
    }
    return origFetch(input, init);
  };
})();
