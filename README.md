# The Harness Files

An interactive engineering blog by **Virinchi Sai Athmakuri**. Inspect evidence, choose an answer, and read the full explanation behind each case.

**[Play the blog](https://virinchisai.github.io/the-harness-files/)**

| Post | Read online | Source |
| --- | --- | --- |
| The AI Found the Bug. Why Was the Code Still Broken? | [Part 1](https://virinchisai.github.io/the-harness-files/part-1/) | [Markdown](part-1.md) |
| The Test Passed. Would You Merge the Patch? | [Part 2](https://virinchisai.github.io/the-harness-files/part-2/) | [Markdown](part-2.md) |
| The Reasoning Setting I Could Not Trust at Face Value | [Part 3](https://virinchisai.github.io/the-harness-files/part-3/) | [Markdown](part-3.md) |

## What readers can do

- Solve three cases with explicit correct/incorrect feedback.
- Navigate cases with arrow keys, Home, and End.
- Run an empty-cart experiment using JavaScript equivalents of the Python examples.
- Read complete articles on separate URLs, including without JavaScript.
- Save progress locally in the browser, then reset it with **Reset my progress**.

## Edit and publish

Edit the Markdown posts for article content. Edit `assets/cases.js` for questions and feedback, `assets/lab.js` for the runnable exercise, and `assets/style.css` for the design. The shared HTML layout is in `_layouts/default.html`.

GitHub Pages builds this Jekyll site from the root of the `main` branch. A commit triggers publication. Check the repository’s **Actions** tab for build results. The project path is configured in `_config.yml`, and internal links use Jekyll’s `relative_url` filter.

## Evidence and limitations

The checkout and parser traces are labeled hypothetical teaching examples. The FinBot table summarizes the author’s reported runs and counts agent-reported claims. Raw NuGuard request captures and screenshots are not included.

Reader percentages require an aggregate data source. This version stores completion only in the reader’s browser. The SVG preview artwork may have limited support in social-link previews.

## Author

[GitHub](https://github.com/virinchisai) · [LinkedIn and contact](https://www.linkedin.com/in/virinchisaiathmakuri/)


## Medium companion

The expanded articles and interactive cases share the same three-part sequence. Link directly to `/#case-1`, `/#case-2`, and `/#case-3`. Each case links back to its full article. Screenshot assets in `assets/case-1.jpg` through `case-3.jpg` are captures of the original live interface taken December 10, 2026. They illustrate the puzzle before the answer is revealed.

Medium readers can follow linked screenshots to the interactive site. Screenshots are static images; quiz controls and the cart lab run on GitHub Pages. No Medium publication URLs have been created.
