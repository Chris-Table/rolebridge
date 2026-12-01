/* RoleBridge interface. All user text is rendered with textContent. */
(function () {
  const $ = (id) => document.getElementById(id);

  const SAMPLE_RESUME = `Sales associate, 2022 to present
Fixed spreadsheets for the weekly sales report
Answered customer questions in person and by phone
Trained three new employees on the register
A.S. in progress: Python programming, SQL basics, statistics
Built a class project that classified text messages as spam using Python`;

  const SAMPLE_JOB = `Junior Data Analyst
Clean and prepare data for weekly dashboards
Write SQL queries and Python scripts
Build data visualization reports in Power BI
Explain findings to customer service managers
Basic statistics and attention to detail required`;

  function chips(list, terms, empty) {
    list.replaceChildren();
    const items = terms.length ? terms.slice(0, 18).map((t) => t.label) : [empty];
    for (const text of items) {
      const li = document.createElement("li");
      li.textContent = text;
      list.appendChild(li);
    }
  }

  function line(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    el.textContent = text;
    return el;
  }

  function run() {
    const resume = $("resume").value.trim();
    const job = $("job").value.trim();
    if (!resume || !job) {
      $("message").textContent = "Paste both a resume and a job post, or load the sample.";
      $("results").hidden = true;
      return;
    }
    const r = window.NLP.analyzeMatch(resume, job);
    if (!r.stats.jobTerms) {
      $("message").textContent = "No job terms found. Paste the full job description.";
      $("results").hidden = true;
      return;
    }
    $("message").textContent = `Compared ${r.stats.resumeLines} resume lines with ${r.stats.jobLines} job post lines.`;
    $("coverage").textContent = r.coverage + "%";
    $("similarity").textContent = r.similarity + "%";
    chips($("matched"), r.matched, "No matches yet");
    chips($("missing"), r.missing, "Nothing missing");

    $("requirements").replaceChildren(...r.requirements.map((q) => {
      const li = document.createElement("li");
      li.append(
        line("span", "badge " + q.level.toLowerCase(), q.level),
        line("strong", "", q.text),
        line("span", "muted", q.closest ? "Closest resume line: " + q.closest : "No related resume line found.")
      );
      return li;
    }));
    $("results").hidden = false;
    $("results").scrollIntoView({ behavior: "smooth" });
  }

  $("analyze").addEventListener("click", run);
  $("sample").addEventListener("click", () => {
    $("resume").value = SAMPLE_RESUME;
    $("job").value = SAMPLE_JOB;
    run();
  });
  $("clear").addEventListener("click", () => {
    $("resume").value = $("job").value = $("message").textContent = "";
    $("results").hidden = true;
  });

  const THEMES = ["system", "light", "dark"];
  function setTheme(name) {
    if (name === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = name;
    $("theme").textContent = "Theme: " + name[0].toUpperCase() + name.slice(1);
    try { localStorage.setItem("theme", name); } catch (e) { /* storage blocked */ }
  }
  let theme = "system";
  try { theme = localStorage.getItem("theme") || "system"; } catch (e) { /* storage blocked */ }
  if (!THEMES.includes(theme)) theme = "system";
  setTheme(theme);
  $("theme").addEventListener("click", () => {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    setTheme(theme);
  });
})();
