/* NLP Lab — core text utilities: stop words, sentence + word tokenizers.
   Browser re-implementations that mirror the behaviour of NLTK's
   sent_tokenize / word_tokenize closely enough for learning. */
(function () {
  const NLP = (window.NLP = window.NLP || {});

  NLP.STOPWORDS = ("a about above after again against ain all am an and any are aren aren't as at be because been before being below between both but by can couldn couldn't d did didn didn't do does doesn doesn't doing don don't down during each few for from further had hadn hadn't has hasn hasn't have haven haven't having he he'd he'll her here hers herself he's him himself his how i i'd if i'll i'm in into is isn isn't it it'd it'll it's its itself i've just ll m ma me mightn mightn't more most mustn mustn't my myself needn needn't no nor not now o of off on once only or other our ours ourselves out over own re s same shan shan't she she'd she'll she's should shouldn shouldn't should've so some such t than that that'll the their theirs them themselves then there these they they'd they'll they're they've this those through to too under until up ve very was wasn wasn't we we'd we'll we're were weren weren't we've what when where which while who whom why will with won won't wouldn wouldn't y you you'd you'll your you're yours yourself yourselves you've").split(" ");

  // Python's string.punctuation
  NLP.PUNCT = "!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~";

  /** Notebook-style test: `word not in punct` is a *substring* test, so "..." survives. */
  NLP.isPunctNotebook = (t) => NLP.PUNCT.includes(t);
  /** Strict test: token made only of punctuation / symbols. */
  NLP.isPunctStrict = (t) => /^[\p{P}\p{S}]+$/u.test(t);

  const TITLE_ABBR = new Set("mr mrs ms dr prof sr jr st mt gen col capt lt sgt rev hon gov sen rep messrs mme mlle".split(" "));
  const ABBR = new Set(("vs etc inc ltd co corp no fig al approx dept est jan feb mar apr jun jul aug sep sept oct nov dec ave blvd rd cf " +
    "e.g i.e ph.d u.s u.k a.m p.m u.s.a d.c m.d b.a m.a b.s m.s").split(" "));
  NLP.TITLE_ABBR = TITLE_ABBR;

  /** Sentence tokenizer (Punkt-like heuristics: abbreviations, initials, decimals). */
  NLP.sentTokenize = function (text) {
    const out = [];
    const paragraphs = String(text).split(/\n\s*\n/);
    for (const para of paragraphs) {
      const p = para.replace(/\s+/g, " ").trim();
      if (!p) continue;
      let start = 0;
      const re = /([.!?]+)(["'”’)\]]*)(\s+|$)/g;
      let m;
      while ((m = re.exec(p))) {
        const endIdx = m.index + m[1].length + m[2].length;
        const next = p.slice(re.lastIndex, re.lastIndex + 1);
        let split = true;
        const term = m[1];
        if (term[0] === ".") {
          const before = p.slice(start, m.index);
          const wm = before.match(/([A-Za-z][A-Za-z.]*)$/);
          const word = wm ? wm[1] : "";
          const lw = word.toLowerCase();
          if (term.length >= 3) {
            split = /[A-Z0-9"“]/.test(next);              // ellipsis: only split before a capital
          } else if (TITLE_ABBR.has(lw)) {
            split = false;                                 // "Dr. Lee" never ends a sentence
          } else if (/^[A-Za-z]$/.test(word)) {
            split = false;                                 // initials: "J. Smith"
          } else if (ABBR.has(lw) || /^([a-z]\.)+[a-z]$/i.test(word)) {
            split = /[A-Z]/.test(next);                    // "U.S. and" vs "U.S. He"
          } else {
            split = !/[a-z]/.test(next);                   // ordinary word + period
          }
        }
        if (m[0].length === 0) break;
        if (split) {
          out.push(p.slice(start, endIdx).trim());
          start = re.lastIndex;
        }
      }
      const rest = p.slice(start).trim();
      if (rest) out.push(rest);
    }
    return out;
  };

  const WORD_RE = new RegExp(
    [
      "\\.\\.\\.|…|--",
      "https?:\\/\\/[^\\s]+",
      "[\\w.+-]+@[\\w-]+\\.[\\w.-]+",
      "(?:[A-Za-z]\\.){2,}",
      "[A-Za-z]{1,2}\\.[A-Za-z]{1,2}\\.",
      "\\d+(?:[.,]\\d+)*(?![\\p{L}_])",
      "[\\p{L}\\p{N}_]+(?:-[\\p{L}\\p{N}_]+)*(?:'[\\p{L}]+)?",
      "[^\\s]",
    ].join("|"),
    "gu"
  );

  function splitContraction(w) {
    const lw = w.toLowerCase();
    if (lw === "cannot") return [w.slice(0, 3), w.slice(3)];
    let m;
    if ((m = lw.match(/^(.+)n't$/))) {
      let base = w.slice(0, w.length - 3);
      if (lw === "can't") base = w.slice(0, 2);
      else if (lw === "won't") base = w.slice(0, 2);
      else if (lw === "ain't") base = w.slice(0, 2);
      return [base, w.slice(w.length - 3)];
    }
    if ((m = lw.match(/^(.+)('(?:s|m|d|ll|re|ve))$/))) {
      return [w.slice(0, m[1].length), w.slice(m[1].length)];
    }
    return [w];
  }

  function tokenizeSentence(s) {
    s = s.replace(/[’‘]/g, "'").replace(/[“”]/g, '"');
    const toks = [];
    WORD_RE.lastIndex = 0;
    let m;
    while ((m = WORD_RE.exec(s))) {
      let t = m[0];
      const isWord = /^[\p{L}\p{N}_]/u.test(t) && !/^\d/.test(t);
      if (isWord && !t.includes("-") && s[WORD_RE.lastIndex] === ".") {
        const lw = t.toLowerCase();
        const isInitial = /^[A-Z]$/.test(t);
        const atEnd = WORD_RE.lastIndex + 1 >= s.length;
        if ((TITLE_ABBR.has(lw) || ((ABBR.has(lw) || isInitial) && !atEnd)) && !/\.\./.test(s.slice(WORD_RE.lastIndex, WORD_RE.lastIndex + 2))) {
          t += ".";
          WORD_RE.lastIndex++;
        }
      }
      if (isWord && t.includes("'")) toks.push(...splitContraction(t));
      else toks.push(t);
    }
    return toks;
  }

  /** Word tokenizer (Treebank-style). Splits into sentences first, like NLTK. */
  NLP.wordTokenize = function (text) {
    const out = [];
    for (const s of NLP.sentTokenize(text)) out.push(...tokenizeSentence(s));
    return out;
  };
  /** Tokenize a single, already-split sentence. */
  NLP.wordTokenizeSentence = tokenizeSentence;

  /** The "naive" approach beginners try first. */
  NLP.naiveSplit = (text) => String(text).split(/\s+/).filter(Boolean);
  NLP.naiveSentences = (text) => String(text).split(".").map((s) => s.trim()).filter(Boolean);

  /** Alphabetic-only test used by the stemmer / lemma tables. */
  NLP.isWordToken = (t) => /^[\p{L}][\p{L}'-]*$/u.test(t);

  /** Detokenize for display: no space before closing punctuation. */
  NLP.detok = function (toks) {
    let s = "";
    toks.forEach((t, i) => {
      if (i === 0) s = t;
      else if (/^[.,;:!?%)\]}]+$|^n't$|^'(s|m|d|ll|re|ve)$|^\.\.\.$/.test(t)) s += t;
      else if (/^[(\[{$]$/.test(toks[i - 1])) s += t;
      else s += " " + t;
    });
    return s;
  };
})();
