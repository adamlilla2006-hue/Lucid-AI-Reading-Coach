# Lucid | Reading coach

ForgeHacks · AI + Education

Lucid helps English learners, dyslexic readers and mixed-level classes explore a passage. This independent browser implementation follows an earlier Base44 prototype. It was developed with AI coding assistance and contains no exported Base44 code.

## Run locally

Download the repository, extract it, and open index.html in a modern browser. Keep app.js and engine.js beside it. No build, account, API key or package installation is required. To publish on GitHub Pages, place the extracted files at the root of the publishing branch and serve that root.

## Try the demo

1. Choose Finance and Very simple, then Make it readable. Compare the simplified loan example with the original. Select bank in Word help.
2. Repeat with Environment. Notice how the definition now refers to land alongside water.
3. Choose Biology. Try the word meaning question and the missing-word exercises. Change playback speed and press Read aloud.
4. Switch to Teacher mode and generate three reading sheets. Use Print reading sheets to print or save a PDF in your browser.

## Technical approach

- engine.js contains a small multinomial naive Bayes classifier with additive smoothing. Labeled English contexts distinguish meanings of bank, interest and principal. A low score margin leaves the term unresolved. For example, the context determines whether the simplest level explains bank as the edge of a river. The classifier is trained from the embedded examples at runtime.
- A graph-based ranking algorithm compares overlapping content words and iterates a damped centrality score twelve times. It selects a starting sentence for reading and recall practice.
- Phrase substitutions and clause splitting use deterministic rules. Very simple separates sentences and adds selected inline explanations. Plain English simplifies known phrases. Study level preserves the wording. The vocabulary quiz uses the local glossary. Gap-fill questions use the original text.
- app.js presents the lesson, checks responses and requests speech through the Web Speech API. index.html contains the layout, illustration and print styles.

## Limits and privacy

English only, up to 6,000 characters and 150 sentences. This compact NLP prototype is not a general-purpose generative model. Some passages will barely change. Word replacements can be inaccurate and the highlighted sentence is not guaranteed to capture the main idea. Check the original before relying on the result. Quiz scores measure recall only. Classroom outcomes have not been evaluated.

The app makes no network requests for text processing and stores no accounts or history. Speech support depends on browser and operating system. Some voices use online services. Avoid reading sensitive text aloud through a remote voice.

## Tests

With Node.js installed, run `node test.js`. The tests cover the three example lessons, ambiguity, vocabulary coverage, quiz options and input limits. To check the UI manually, follow the demo steps on desktop and mobile. Test voice playback on a device with an English voice installed.
