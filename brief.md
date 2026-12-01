# RoleBridge: product brief

Process from class (Oct 30): ideal customer profile, customer diary, brand guide, landing-page PRD, one Markdown file.
The persona and diary below are fictional, written for design purposes.

## Offer
Paste a resume and a job post. See how closely the wording matches, which job terms are missing, and which
resume lines to strengthen. Free, runs entirely in the browser, nothing uploaded.

## 1. Ideal customer profile (problem-aware)
**Who:** "Dani Reyes", 24 to 35, South Florida, finishing a two-year tech degree while working retail.
**Awareness (Eugene Schwartz):** knows applications are going unanswered; unsure why or what would fix it.
**Goal:** a first role in data or AI support.
**Frustrations:** dozens of applications, no replies; every post uses different words for the same skills.
**Fears:** the degree will not pay off; software rejects the resume before a person reads it.
**Beliefs:** "Other applicants know a trick I don't." "Paid resume services are for people with money."
**Habits:** applies from a phone late at night, reuses one resume, distrusts sites that ask for sign-up.
**Words they use:** "ghosted", "ATS", "tailor my resume", "entry level wants experience".
**Emotions now:** anxiety, self-doubt, resentment. **After:** relief, clarity, control.

## 2. Diary
**Before:** "Application 31. Nothing. I read the post twice and I can do that job. I just don't know what
they're looking for that they don't see in mine."
**First use:** "I pasted both in. It showed the post asks for 'data cleaning' and 'dashboards'. I do both.
My resume says 'fixed spreadsheets'. Nobody was going to connect those."
**After:** "I spend ten minutes per job now, only add what's true, and I know what I'm sending."

## 3. Brand guide
- **Name:** RoleBridge. **Tagline:** "Say what you can do in the words they're looking for."
- **Essence:** clarity, honesty, momentum, privacy.
- **Voice:** direct and encouraging, plain language, never promises a job or an interview.
- **Colors:** Ink `#0F2233`, Bridge Blue `#1F6FEB`, Teal `#0F9D8A`, Amber (missing) `#C77700`,
  Mist `#F4F7FA`, White `#FFFFFF`. Light, dark and system themes.
- **Type:** Space Grotesk headings, Inter body.

## 4. Landing page PRD (single page, mobile first)
1. Header: logo, "How it works", theme toggle.
2. Hero: "Ghosted again? Check the words before you send." Primary button "Check my match".
3. Tool: two text areas (resume, job post), "Load sample", "Analyze".
4. Results: match score, matched terms, missing terms, per-requirement coverage with closest resume line.
5. How it works: tokenize, remove stop words, stem, weigh with TF-IDF, compare with cosine similarity.
6. Privacy and honesty note: text stays in the browser; add only skills you really have.
7. Footer: course project, GitHub link.

**Success criteria:** works on a phone, no sign-up, no network calls with user text, readable in both themes.
