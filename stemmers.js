/* NLP Lab — the three stemmers used in the notebook:
   Porter (1980), Snowball/Porter2, and Lancaster (Paice/Husk). */
(function () {
  const NLP = (window.NLP = window.NLP || {});

  /* ------------------------------------------------------------------ Porter */
  const step2list = { ational: "ate", tional: "tion", enci: "ence", anci: "ance", izer: "ize", bli: "ble", alli: "al", entli: "ent", eli: "e", ousli: "ous", ization: "ize", ation: "ate", ator: "ate", alism: "al", iveness: "ive", fulness: "ful", ousness: "ous", aliti: "al", iviti: "ive", biliti: "ble", logi: "log" };
  const step3list = { icate: "ic", ative: "", alize: "al", iciti: "ic", ical: "ic", ful: "", ness: "" };
  const c = "[^aeiou]", v = "[aeiouy]", C = c + "[^aeiouy]*", V = v + "[aeiou]*";
  const mgr0 = new RegExp("^(" + C + ")?" + V + C);
  const meq1 = new RegExp("^(" + C + ")?" + V + C + "(" + V + ")?$");
  const mgr1 = new RegExp("^(" + C + ")?" + V + C + V + C);
  const s_v = new RegExp("^(" + C + ")?" + v);
  const cvc = new RegExp("^" + C + v + "[^aeiouwxy]$");

  function porter(word) {
    let w = String(word).toLowerCase();
    if (w.length < 3) return w;
    let stem, suffix, fp, re, re2, re3;
    const first = w[0];
    if (first === "y") w = "Y" + w.slice(1);

    // Step 1a
    re = /^(.+?)(ss|i)es$/; re2 = /^(.+?)([^s])s$/;
    if (re.test(w)) w = w.replace(re, "$1$2");
    else if (re2.test(w)) w = w.replace(re2, "$1$2");

    // Step 1b
    re = /^(.+?)eed$/; re2 = /^(.+?)(ed|ing)$/;
    if (re.test(w)) {
      fp = re.exec(w);
      if (mgr0.test(fp[1])) w = w.slice(0, -1);
    } else if (re2.test(w)) {
      fp = re2.exec(w); stem = fp[1];
      if (s_v.test(stem)) {
        w = stem;
        if (/(at|bl|iz)$/.test(w)) w += "e";
        else if (/([^aeiouylsz])\1$/.test(w)) w = w.slice(0, -1);
        else if (cvc.test(w)) w += "e";
      }
    }
    // Step 1c
    re = /^(.+?)y$/;
    if (re.test(w)) {
      fp = re.exec(w); stem = fp[1];
      if (s_v.test(stem)) w = stem + "i";
    }
    // Step 2
    re = /^(.+?)(ational|tional|enci|anci|izer|bli|alli|entli|eli|ousli|ization|ation|ator|alism|iveness|fulness|ousness|aliti|iviti|biliti|logi)$/;
    if (re.test(w)) {
      fp = re.exec(w); stem = fp[1]; suffix = fp[2];
      if (mgr0.test(stem)) w = stem + step2list[suffix];
    }
    // Step 3
    re = /^(.+?)(icate|ative|alize|iciti|ical|ful|ness)$/;
    if (re.test(w)) {
      fp = re.exec(w); stem = fp[1]; suffix = fp[2];
      if (mgr0.test(stem)) w = stem + step3list[suffix];
    }
    // Step 4
    re = /^(.+?)(al|ance|ence|er|ic|able|ible|ant|ement|ment|ent|ou|ism|ate|iti|ous|ive|ize)$/;
    re2 = /^(.+?)(s|t)(ion)$/;
    if (re.test(w)) {
      fp = re.exec(w); stem = fp[1];
      if (mgr1.test(stem)) w = stem;
    } else if (re2.test(w)) {
      fp = re2.exec(w); stem = fp[1] + fp[2];
      if (mgr1.test(stem)) w = stem;
    }
    // Step 5
    re = /^(.+?)e$/;
    if (re.test(w)) {
      fp = re.exec(w); stem = fp[1];
      re3 = cvc;
      if (mgr1.test(stem) || (meq1.test(stem) && !re3.test(stem))) w = stem;
    }
    if (/ll$/.test(w) && mgr1.test(w)) w = w.slice(0, -1);

    if (first === "y") w = "y" + w.slice(1);
    return w;
  }

  /* ---------------------------------------------------------------- Snowball */
  const EX1 = { skis: "ski", skies: "sky", dying: "die", lying: "lie", tying: "tie", idly: "idl", gently: "gentl", ugly: "ugli", early: "earli", only: "onli", singly: "singl", sky: "sky", news: "news", howe: "howe", atlas: "atlas", cosmos: "cosmos", bias: "bias", andes: "andes" };
  const EX2 = new Set(["inning", "outing", "canning", "herring", "earring", "proceed", "exceed", "succeed"]);
  const isV = (ch) => "aeiouy".includes(ch);
  const S2 = [["ization", "ize"], ["ational", "ate"], ["fulness", "ful"], ["ousness", "ous"], ["iveness", "ive"], ["tional", "tion"], ["biliti", "ble"], ["lessli", "less"], ["entli", "ent"], ["ation", "ate"], ["alism", "al"], ["aliti", "al"], ["ousli", "ous"], ["iviti", "ive"], ["fulli", "ful"], ["enci", "ence"], ["anci", "ance"], ["abli", "able"], ["izer", "ize"], ["ator", "ate"], ["alli", "al"], ["bli", "ble"], ["ogi", "og"], ["li", ""]];
  const S3 = [["ational", "ate"], ["tional", "tion"], ["alize", "al"], ["icate", "ic"], ["iciti", "ic"], ["ative", ""], ["ical", "ic"], ["ness", ""], ["ful", ""]];
  const S4 = ["ement", "ance", "ence", "able", "ible", "ment", "ant", "ent", "ism", "ate", "iti", "ous", "ive", "ize", "ion", "al", "er", "ic", "ou"];

  function endsShortSyl(w) {
    const n = w.length;
    if (n === 2) return isV(w[0]) && !isV(w[1]);
    if (n >= 3) return !isV(w[n - 3]) && isV(w[n - 2]) && !isV(w[n - 1]) && !"wxY".includes(w[n - 1]);
    return false;
  }

  function snowball(input) {
    let w = String(input).toLowerCase();
    if (w.length <= 2) return w;
    if (Object.prototype.hasOwnProperty.call(EX1, w)) return EX1[w];
    if (w[0] === "'") w = w.slice(1);
    // mark consonant-y as Y
    let chars = w.split("");
    for (let i = 0; i < chars.length; i++) {
      if (chars[i] === "y" && (i === 0 || isV(chars[i - 1]))) chars[i] = "Y";
    }
    w = chars.join("");

    // R1 / R2
    let r1 = w.length, r2 = w.length;
    const pre = w.match(/^(gener|commun|arsen)/);
    if (pre) r1 = pre[0].length;
    else for (let i = 1; i < w.length; i++) if (!isV(w[i]) && isV(w[i - 1])) { r1 = i + 1; break; }
    for (let i = r1 + 1; i < w.length; i++) if (!isV(w[i]) && isV(w[i - 1])) { r2 = i + 1; break; }
    const inR1 = (len) => w.length - len >= r1;
    const inR2 = (len) => w.length - len >= r2;

    // Step 0
    w = w.replace(/('s'|'s|')$/, "");
    // Step 1a
    if (/sses$/.test(w)) w = w.slice(0, -2);
    else if (/(ied|ies)$/.test(w)) w = w.length > 4 ? w.slice(0, -2) : w.slice(0, -1);
    else if (/(us|ss)$/.test(w)) { /* leave */ }
    else if (/s$/.test(w)) { if (/[aeiouy]/.test(w.slice(0, -2))) w = w.slice(0, -1); }
    if (EX2.has(w)) return w;
    // Step 1b
    let m;
    if ((m = w.match(/(eedly|eed)$/))) {
      if (inR1(m[0].length)) w = w.slice(0, -m[0].length) + "ee";
    } else if ((m = w.match(/(ingly|edly|ing|ed)$/))) {
      const stem = w.slice(0, -m[0].length);
      if (/[aeiouy]/.test(stem)) {
        w = stem;
        if (/(at|bl|iz)$/.test(w)) w += "e";
        else if (/(bb|dd|ff|gg|mm|nn|pp|rr|tt)$/.test(w)) w = w.slice(0, -1);
        else if (r1 >= w.length && endsShortSyl(w)) w += "e";
      }
    }
    // Step 1c
    if (w.length > 2 && /[yY]$/.test(w) && !isV(w[w.length - 2])) w = w.slice(0, -1) + "i";
    // Step 2
    for (const [suf, rep] of S2) {
      if (w.endsWith(suf)) {
        if (inR1(suf.length)) {
          if (suf === "ogi") { if (w[w.length - 4] === "l") w = w.slice(0, -3) + rep; }
          else if (suf === "li") { if ("cdeghkmnrt".includes(w[w.length - 3] || "")) w = w.slice(0, -2); }
          else w = w.slice(0, -suf.length) + rep;
        }
        break;
      }
    }
    // Step 3
    for (const [suf, rep] of S3) {
      if (w.endsWith(suf)) {
        if (suf === "ative" ? inR2(suf.length) : inR1(suf.length)) w = w.slice(0, -suf.length) + rep;
        break;
      }
    }
    // Step 4
    for (const suf of S4) {
      if (w.endsWith(suf)) {
        if (inR2(suf.length)) {
          if (suf === "ion") { if ("st".includes(w[w.length - 4] || "#")) w = w.slice(0, -3); }
          else w = w.slice(0, -suf.length);
        }
        break;
      }
    }
    // Step 5
    if (w.endsWith("e")) {
      const stem = w.slice(0, -1);
      if (inR2(1) || (inR1(1) && !endsShortSyl(stem))) w = stem;
    } else if (w.endsWith("ll") && inR2(1)) w = w.slice(0, -1);

    return w.replace(/Y/g, "y");
  }

  /* --------------------------------------------------------------- Lancaster */
  // Paice/Husk rules: reversed ending, optional * (intact only), chars to remove, replacement, > continue / . stop
  const LANC = ("ai*2. a*1. bb1. city3s. ci2> cn1t> dd1. dei3y> deec2ss. dee1. de2> dooh4> e1> feil1v. fi2> gni3> gai3y. ga2> gg1. ht*2. hsiug5ct. hsi3> i*1. i1y> " +
    "ji1d. juf1s. ju1d. jo1d. jeh1r. jee1r. je1t. j1s. lbaifi6. lbai4y. lba3> lbi3. lib2l> lc1. lufi4y. luf3> lu2. lai3> lau3> la2> ll1. mui3. mu*2. msi3> mm1. " +
    "nois4j> noix4ct. noi3> nai3> na2> nee0. ne2> nn1. pihs4> pp1. re2> rae0. ra2. ro2> ru2> rr1. rt1> rei3y> sei3y> sis2. si2> ssen4> ss0. suo3> su*2. s*1> s0. " +
    "tacilp4y. ta2> tnem4> tne3> tna3> tpir2b. tpro2b. tcud1. tpmus2. tpec2iv. tulo2v. tsis0. tsi3> tt1. uqi3. ugo1. vis3j> vie0. vi2> ylb1> yli3y> ylp0. yl2> " +
    "ygo1. yhp1. ymo1. ypo1. yti3> yte3> ytl2. yrtsi5. yra3> yro3> yfi3. ycn2t> yca3> zi2> zy1s.").split(" ");
  const LANC_DICT = {};
  for (const r of LANC) {
    const m = r.match(/^([a-z]+)(\*?)([0-9])([a-z]*)([>.]?)$/);
    if (!m) continue;
    (LANC_DICT[m[1][0]] = LANC_DICT[m[1][0]] || []).push({ end: m[1].split("").reverse().join(""), intact: !!m[2], remove: +m[3], append: m[4], cont: m[5] === ">" });
  }
  function lancAcceptable(w, remove) {
    if ("aeiouy".includes(w[0])) return w.length - remove >= 2;
    if (w.length - remove >= 3) return "aeiouy".includes(w[1]) || "aeiouy".includes(w[2]);
    return false;
  }
  function lancaster(input) {
    const orig = String(input).toLowerCase();
    let w = orig;
    if (!w) return w;
    for (let guard = 0; guard < 20; guard++) {
      const rules = LANC_DICT[w[w.length - 1]];
      if (!rules) break;
      let applied = false, stop = false;
      for (const r of rules) {
        if (!w.endsWith(r.end)) continue;
        if (r.intact && w !== orig) continue;
        if (!lancAcceptable(w, r.remove)) continue;
        w = w.slice(0, w.length - r.remove) + r.append;
        applied = true;
        stop = !r.cont;
        break;
      }
      if (!applied || stop) break;
    }
    return w;
  }

  NLP.stem = { porter, snowball, lancaster };
  NLP.STEMMERS = [
    { id: "porter", name: "Porter", fn: porter, blurb: "The classic (1980). Five rule steps, moderately aggressive." },
    { id: "snowball", name: "Snowball", fn: snowball, blurb: "Porter2 — fixes Porter's quirks; the usual modern default." },
    { id: "lancaster", name: "Lancaster", fn: lancaster, blurb: "Paice/Husk — very aggressive, often over-stems." },
  ];
})();
