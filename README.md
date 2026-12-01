# RoleBridge

Compare a resume with a job post: matched terms, missing terms, and the closest resume line for each requirement.
Everything runs in the browser. No sign-up, no server, no API key.

## How it was built
1. Customer profile, diary, brand guide and landing-page requirements: [`brief.md`](brief.md).
2. UI mockup in Claude Design.
3. Built with Claude Code, pushed to GitHub, deployed on Netlify.

## NLP pipeline (`analyze.js`)
Tokenization, stop-word and filler removal, Snowball stemming, bigram skill phrases, TF-IDF weighting
(each line is a document) and cosine similarity. The tokenizer and stemmer are browser implementations
modeled on NLTK's behavior.

**Limits:** it compares word stems, so synonyms are missed. The score measures wording overlap, not hiring odds.

## Run locally
Open `index.html` in a browser.
