/* RoleBridge NLP pipeline: tokenize -> remove stop words -> stem -> TF-IDF -> cosine similarity.
   Needs nlp-core.js and stemmers.js (loaded first). Runs entirely in the browser. */
(function () {
  const NLP = window.NLP;

  // Words that appear in almost every job post or resume and say nothing about skills.
  const FILLER = ("ability able also applicant applicants apply benefits candidate candidates company degree " +
    "description desired duties environment etc excellent experience experienced good great help ideal include " +
    "includes including job join knowledge looking may must need needed new per plus position preferred " +
    "qualification qualifications related required requirement requirements responsibilities responsibility role " +
    "seeking skill skills strong team teams use used using week well within work worked working year years " +
    "basic basics build explain junior senior write").split(" ");

  // Two-word skills worth reporting as one term.
  const PHRASES = ["data analysis", "data cleaning", "data entry", "data visualization", "machine learning",
    "deep learning", "natural language", "language processing", "computer vision", "neural networks",
    "customer service", "customer support", "project management", "technical support", "problem solving",
    "power bi", "time management", "quality assurance", "version control", "web development", "cloud computing",
    "help desk", "unit testing", "social media", "attention detail"];

  // Symbols the tokenizer would otherwise break apart.
  const SPECIAL = [[/\bc\+\+/gi, "cplusplus"], [/\bc#/gi, "csharp"], [/\bnode\.js\b/gi, "nodejs"],
    [/(^|\s)\.net\b/gi, "$1dotnet"]];
  const SHOW = { cplusplus: "c++", csharp: "c#", nodejs: "node.js", dotnet: ".net" };

  const stem = (w) => NLP.stem.snowball(w);
  const stop = new Set(NLP.STOPWORDS.concat(FILLER));
  const phraseKeys = new Set(PHRASES.map((p) => p.split(" ").map(stem).join(" ")));

  /** Split into requirement / resume lines: newlines and bullets first, then sentences. */
  function segments(text) {
    const out = [];
    for (const line of String(text).split(/\r?\n|[•●▪;]/)) {
      const clean = line.replace(/^\s*[-*–·]\s*/, "").trim();
      if (clean) out.push(...NLP.sentTokenize(clean));
    }
    return out;
  }

  /** Terms in one segment: stems, plus stemmed bigrams of adjacent content words. */
  function terms(segment) {
    let s = segment;
    for (const [re, to] of SPECIAL) s = s.replace(re, to);
    const toks = NLP.wordTokenizeSentence(s.replace(/\//g, " ").replace(/-/g, " ")).map((t) => t.toLowerCase());
    const out = [];
    let prev = null;
    for (const t of toks) {
      const keep = /^[a-z][a-z0-9]*$/.test(t) && t.length > 1 && !stop.has(t);
      if (!keep) {
        if (!/^(of|to|and)$/.test(t)) prev = null; // "attention to detail" stays adjacent
        continue;
      }
      const cur = { key: stem(t), label: SHOW[t] || t };
      out.push(cur);
      if (prev) out.push({ key: prev.key + " " + cur.key, label: prev.label + " " + cur.label, bigram: true });
      prev = cur;
    }
    return out;
  }

  const count = (list) => list.reduce((m, t) => m.set(t.key, (m.get(t.key) || 0) + 1), new Map());

  function cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    for (const [k, v] of a) { na += v * v; if (b.has(k)) dot += v * b.get(k); }
    for (const v of b.values()) nb += v * v;
    return na && nb ? dot / Math.sqrt(na * nb) : 0;
  }

  function analyze(resumeText, jobText) {
    const resume = segments(resumeText).map((text) => ({ text, terms: terms(text) }));
    const job = segments(jobText).map((text) => ({ text, terms: terms(text) }));

    // Each line of either text is one "document" for inverse document frequency.
    const df = new Map();
    for (const seg of resume.concat(job)) {
      for (const k of new Set(seg.terms.map((t) => t.key))) df.set(k, (df.get(k) || 0) + 1);
    }
    const N = resume.length + job.length;
    const vector = (list) => {
      const v = new Map();
      for (const [k, tf] of count(list)) v.set(k, tf * (Math.log((1 + N) / (1 + df.get(k))) + 1));
      return v;
    };

    const resumeTerms = resume.flatMap((s) => s.terms);
    const jobTerms = job.flatMap((s) => s.terms);
    const jobCount = count(jobTerms);
    const resumeKeys = new Set(resumeTerms.map((t) => t.key));
    const labels = new Map();
    for (const t of jobTerms) if (!labels.has(t.key)) labels.set(t.key, t.label);

    // Report single words, known skill phrases, and phrases the post repeats.
    const reportable = [...jobCount.keys()].filter(
      (k) => !k.includes(" ") || phraseKeys.has(k) || jobCount.get(k) > 1
    );
    // A word that is only ever part of a reported phrase is not listed twice.
    const covered = new Map();
    for (const k of reportable) {
      if (k.includes(" ")) for (const w of k.split(" ")) covered.set(w, (covered.get(w) || 0) + jobCount.get(k));
    }
    const ranked = reportable
      .filter((k) => k.includes(" ") || (covered.get(k) || 0) < jobCount.get(k))
      .map((k) => ({
        label: labels.get(k),
        count: jobCount.get(k),
        found: resumeKeys.has(k),
        weight: jobCount.get(k) * (phraseKeys.has(k) ? 2 : 1),
      }))
      .sort((a, b) => b.weight - a.weight || a.label.localeCompare(b.label));

    const total = ranked.reduce((s, t) => s + t.weight, 0);
    const hit = ranked.reduce((s, t) => s + (t.found ? t.weight : 0), 0);

    const resumeVectors = resume.map((s) => ({ text: s.text, v: vector(s.terms) }));
    const requirements = job
      .filter((s) => s.terms.filter((t) => !t.bigram).length >= 2)
      .map((s) => {
        const v = vector(s.terms);
        let best = { text: "", score: 0 };
        for (const r of resumeVectors) {
          const score = cosine(v, r.v);
          if (score > best.score) best = { text: r.text, score };
        }
        const level = best.score >= 0.3 ? "Covered" : best.score >= 0.1 ? "Partial" : "Gap";
        return { text: s.text, closest: best.text, score: best.score, level };
      });

    return {
      coverage: total ? Math.round((100 * hit) / total) : 0,
      similarity: Math.round(100 * cosine(vector(resumeTerms), vector(jobTerms))),
      matched: ranked.filter((t) => t.found),
      missing: ranked.filter((t) => !t.found),
      requirements,
      stats: { resumeLines: resume.length, jobLines: job.length, jobTerms: ranked.length },
    };
  }

  NLP.analyzeMatch = analyze;
})();
