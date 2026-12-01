---
layout: default
title: "Who Chooses the Next Step? A Short Review of Coding-Agent Research"
part: 2
permalink: /part-2/
---

# Who Chooses the Next Step? A Short Review of Coding-Agent Research

*Part 2 of 3 · Literature review · Virinchi Sai Athmakuri*

Picture a pull request with a one-line change: a parser now skips blank lines. The regression test is green. Would you merge it?

I’d try one more input first: a document with a blank line *inside* a quoted field. If the format treats that newline as data, the patch has quietly changed someone’s document. Now suppose a coding agent wrote the patch. I have three more questions. What did the issue tell the agent? How did it find this line? Who decided that passing the test was enough?

That hypothetical pull request is how I read four papers on coding agents. SWE-bench defines the task. SWE-agent and Agentless make different choices about who directs the repair. SWE-Bench+ examines the evidence used to accept a solution. Following one patch across those questions helps me understand what each paper contributes.

## What counts as a solved issue?

I’d start with the benchmark underneath both papers. The original SWE-bench contains 2,294 tasks drawn from GitHub issues and their corresponding pull requests across 12 Python repositories. A task pairs an issue description with the codebase where it arose. The system produces a patch that can be evaluated against tests. That setup asks more of a model than completing an isolated function: it has to find where the reported behavior lives in an unfamiliar project. [SWE-bench, ICLR 2024](https://proceedings.iclr.cc/paper_files/paper/2024/hash/edac78c3e300629acfe6cbe9ca88fb84-Abstract-Conference.html)

Why care about the starting repository? Consider an issue that says a parser mishandles blank lines. Someone who knows the project may go straight to the input reader. An agent might begin in the formatter because both modules mention blank lines. If two systems eventually produce the same patch but one spends most of its budget finding the file, their scores conceal an important design difference. That is where the next two papers enter the picture.

## SWE-agent gives the model an interface built for the job

The SWE-agent authors designed an *agent-computer interface* for navigating repositories, editing files, and running programs. To a developer, opening a file and moving to a particular line feels like one small action. For a model, the available commands and the text each command returns determine how much work that same action takes. The paper treats those details as engineering choices worth evaluating. The authors report resolving 12.5% of SWE-bench tasks on the first attempt with their system. [SWE-agent, NeurIPS 2024](https://proceedings.nips.cc/paper_files/paper/2024/hash/5a7c947568c1b1328ccc5230172e1e7c-Abstract-Conference.html)

What I take from that study is a debugging question. If an agent repeatedly opens the wrong file, what did its search tool show it? A list of plausible filenames and a few matching source lines give the model different grounds for choosing its next action. I’d want to see that output before attributing the mistake to the model.

## Agentless fixes the order of the work

Agentless approaches repository repair by prescribing three stages: locate the relevant code, generate a repair, and validate candidate patches. The model still has substantive work to do within those stages. The surrounding program decides what kind of work comes next. The authors report 96 correct fixes on the 300-task SWE-bench Lite benchmark. [Agentless paper](https://arxiv.org/abs/2407.01489)

That structure suggests a different way to investigate a failed repair. Did the relevant function survive the localization stage? If it did, did any candidate patch fix it? If a good patch existed, did validation select it? Following a candidate through those stages gives me more to work with than the final pass or fail.

## What if the test accepts the wrong patch?

SWE-Bench+ examines a different part of the experiment: the tasks and their tests. Its authors identify cases where an issue or its discussion reveals parts of the solution, and cases where weak tests can accept an incomplete or incorrect patch. These are distinct problems. In the first, information available at the start changes how hard the task is. In the second, the check at the end may miss the defect. [SWE-Bench+, authors’ paper](https://arxiv.org/abs/2410.06992)

Return to the quoted field from the opening. If the issue discussion already points to the relevant function, I’d be cautious about crediting the system with finding it independently. If the tests never include quoted text, even a passing patch leaves my original merge question open. To settle it, I’d add an input with two paragraphs inside one quoted field and check that both paragraphs survive parsing with their separator intact.

Reading these studies together changes what I’d ask an author to publish alongside a score. I’d want one issue as the agent actually saw it, the tools it could call, its proposed diff, and the tests that accepted or rejected it. A worked example can reveal whether a claimed improvement concerns finding code, producing an edit, or validating behavior. An aggregate score can then tell me how often the whole system succeeded under those conditions.

## What the results support

I wouldn’t rank the systems using the two numbers above. One comes from SWE-bench and the other from its Lite subset. Those headline figures also describe whole systems, so the difference cannot isolate the effect of letting the model choose its next action.

For a team designing a harness, the useful comparison is narrower. SWE-agent gives me a reason to inspect how tools present information. Agentless gives me a reason to try a prescribed workflow when the task already has a predictable sequence. To choose between those approaches for my own repository, I’d run them on the same issues with the same model and budget, then inspect where each stopped making progress. The papers give me two designs worth testing and a concrete question to ask of each.

[Next case · The hidden setting]({{ '/part-3/' | relative_url }})
