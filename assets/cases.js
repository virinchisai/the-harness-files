const cases = [
  {
    tab: 'The missing edit', kind: 'Introduction · Hypothetical run',
    title: 'The case of the missing edit',
    lead: 'Both agents find that the checkout function reads the first item in an empty cart. Both propose the same fix. Only one leaves behind working code.',
    evidence: 'Run A: test passed. Run B: test failed. Both started from the same commit.',
    ask: 'Which record would you open first?',
    choices: ['The model’s final explanation', 'The response to the file-write request', 'The time each agent spent'],
    answer: 1,
    notes: [
      'Both explanations already identify the bug. Check what happened when each agent tried to apply the fix.',
      'A’s write succeeded. B’s workspace was read-only. The workspace denied the write, so B’s correct diagnosis never became a patch.',
      'Timing could explain a timeout. Here the tests completed in both runs. Inspect the step that could have changed the repository.'
    ],
    trace: 'Illustrative trace · hypothetical case\n\nA  file.write(cart.py)  → applied\nB  file.write(cart.py)  → denied: read-only workspace\n\nBoth agents proposed the same edit.'
  },
  {
    tab: 'The green test', kind: 'Literature review · Hypothetical patch',
    title: 'Would you merge this fix?',
    lead: 'A parser crashes on a blank line between records. An agent drops every blank line. The regression test passes.',
    evidence: 'Quoted fields can contain multiple paragraphs. A blank line inside quotes is part of the field.',
    ask: 'Which test would change your merge decision?',
    choices: ['Run the same green test twice', 'Add records with no blank lines', 'Put a blank line inside a quoted field'],
    answer: 2,
    notes: [
      'A repeat checks consistency but exercises the same input. Where else can a blank line appear?',
      'Ordinary records help check regressions. This change affects blank lines, so test an input where a blank line carries meaning.',
      'Exactly. The patch could silently join two paragraphs. The full review explores what benchmark tests can miss.'
    ],
    trace: 'Illustrative diff · hypothetical parser\n\n- process(line)\n+ if line.strip():\n+     process(line)\n\nA quoted field should preserve its paragraph separator.'
  },
  {
    tab: 'The hidden setting', kind: 'NuGuard case study · Author-reported results',
    title: 'Can you call the winner?',
    lead: 'Six FinBot runs, one target, two DeepSeek reasoning settings through Pi. The labels are hidden. Each number counts claims reported by the agent.',
    evidence: 'Setting A: 8 · 10 · 9 claims. Setting B: 8 · 9 · 9 claims.',
    ask: 'Which conclusion would you sign?',
    choices: ['A wins with the higher maximum', 'Neither has established better findings', 'B wins with more consistent counts'],
    answer: 1,
    notes: [
      'Ten is the highest count. Finding quality depends on whether the claims are distinct and supported.',
      'A was off. B was high. Both medians are nine. Across three runs per setting, high reasoning produced no clear increase in reported claims. The evidence still needs review.',
      'B varies less in these three runs. Consistency in claim counts does not establish finding quality.'
    ],
    trace: 'Recorded counts · summarized from the author’s runs\n\nOff:  [8, 10, 9]   median: 9\nHigh: [8, 9, 9]    median: 9\n\nReview the supporting evidence before counting confirmed findings.'
  }
];
const by = id => document.getElementById(id);
const storageKey = 'harness-files-done';
let done = [];
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) done = [...new Set(saved.filter(n => Number.isInteger(n) && n >= 0 && n < 3))];
} catch {}
let current = 0;
const nav = by('tabs');
const choices = by('choices');
cases.forEach((c, i) => {
  const button = document.createElement('button');
  button.id = 'tab-' + i;
  button.setAttribute('role', 'tab');
  button.setAttribute('aria-controls', 'case-panel');
  button.textContent = c.tab;
  button.onclick = () => show(i);
  button.onkeydown = event => {
    let target = i;
    if (event.key === 'ArrowRight') target = (i + 1) % 3;
    else if (event.key === 'ArrowLeft') target = (i + 2) % 3;
    else if (event.key === 'Home') target = 0;
    else if (event.key === 'End') target = 2;
    else return;
    event.preventDefault();
    show(target);
    nav.children[target].focus();
  };
  nav.append(button);
});
function progress() {
  by('count').textContent = done.length + ' / 3 CASES SOLVED';
  by('completion').hidden = done.length !== 3;
}
function choose(index) {
  const c = cases[current];
  const correct = index === c.answer;
  [...choices.children].forEach((button, n) => {
    button.setAttribute('aria-pressed', String(n === index));
    button.removeAttribute('data-result');
    button.querySelector('.result-label')?.remove();
  });
  const button = choices.children[index];
  button.dataset.result = correct ? 'correct' : 'incorrect';
  const marker = document.createElement('span');
  marker.className = 'result-label';
  marker.textContent = correct ? '✓ Correct' : '✕ Incorrect · try again';
  button.append(marker);
  by('reply').textContent = (correct ? 'Correct. ' : 'Incorrect. ') + c.notes[index];
  by('next').hidden = !correct;
  if (correct) {
    if (!done.includes(current)) done.push(current);
    try { localStorage.setItem(storageKey, JSON.stringify(done)); } catch {}
    by('trace').hidden = false;
    progress();
    by('next').textContent = current < 2 ? 'Open next case' : (done.length === 3 ? 'View your summary' : 'Open an unsolved case');
  }
}
function show(i, updateUrl = true) {
  current = i;
  if (updateUrl && location.hash !== '#case-' + (i + 1)) {
    history.pushState(null, '', '#case-' + (i + 1));
  }
  const read = by('read-case');
  if (read) {
    read.href = 'part-' + (i + 1) + '/';
    read.textContent = 'Read the full story · Part ' + (i + 1);
  }
  const c = cases[i];
  [...nav.children].forEach((button, n) => {
    button.setAttribute('aria-selected', String(n === i));
    button.tabIndex = n === i ? 0 : -1;
  });
  by('case-panel').setAttribute('aria-labelledby', 'tab-' + i);
  by('kind').textContent = c.kind;
  by('title').textContent = c.title;
  const lead = document.createElement('p');
  lead.textContent = c.lead;
  const evidence = document.createElement('div');
  evidence.className = 'evidence';
  evidence.textContent = c.evidence;
  const trace = document.createElement('pre');
  trace.id = 'trace';
  trace.textContent = c.trace;
  trace.hidden = true;
  by('evidence').replaceChildren(lead, evidence, trace);
  by('question').textContent = c.ask;
  by('reply').textContent = '';
  by('next').hidden = true;
  choices.replaceChildren();
  c.choices.forEach((text, index) => {
    const button = document.createElement('button');
    button.textContent = text;
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => choose(index);
    choices.append(button);
  });
  progress();
}
by('next').onclick = () => {
  if (current < 2) {
    show(current + 1);
    nav.children[current].focus();
  } else if (done.length === 3) {
    by('completion').focus();
    by('completion').scrollIntoView({block: 'center'});
  } else {
    show(cases.findIndex((_, i) => !done.includes(i)));
    nav.children[current].focus();
  }
};
by('reset').onclick = () => {
  done = [];
  try { localStorage.removeItem(storageKey); } catch {}
  show(0);
  by('reply').textContent = 'Progress reset. All three cases are ready to play.';
  nav.children[0].focus();
};
function caseFromUrl() {
  const match = /^#case-([1-3])$/.exec(location.hash);
  return match ? Number(match[1]) - 1 : 0;
}
window.addEventListener('hashchange', () => show(caseFromUrl(), false));
window.addEventListener('popstate', () => show(caseFromUrl(), false));
show(caseFromUrl(), false);
