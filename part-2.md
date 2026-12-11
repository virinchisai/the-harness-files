---
layout: default
title: "The Test Passed. Would You Merge the Patch?"
part: 2
permalink: /part-2/
---

# The Test Passed. Would You Merge the Patch?

*What coding-agent research taught me to ask before trusting a benchmark score.*

*The Harness Files · Part 2 of 3 · Virinchi Sai Athmakuri · Revised December 10, 2026*

A pull request changes one line in a parser. Blank lines were causing trouble, so the patch removes them before parsing begins. The regression test passes.

Would you merge it?

I would first try a blank line inside a quoted field. If the format treats that newline as data, the patch has silently rewritten the document.

This is a hypothetical review exercise, not a defect attributed to a particular paper. It gives me a concrete way to read research on coding agents. What information did the system receive? How did it find the relevant code? Who chose the next step? What convinced the evaluator that the patch was correct?

[![Interactive case 2: Choose the test that challenges the apparently successful patch.]({{ '/assets/case-2.jpg' | relative_url }})](https://virinchisai.github.io/the-harness-files/#case-2)

*Choose the test that challenges the apparently successful patch. Screenshot from The Harness Files; open the link to interact.*

**[Make your call: open The green test](https://virinchisai.github.io/the-harness-files/#case-2).** The explanation below stands on its own.

## Write the counterexample before reading the score

Imagine a CSV-like format that permits newlines inside quoted values:

```text
id,note
1,"first paragraph

second paragraph"
```

A preprocessing step that deletes every blank line can make a troublesome input easier to parse while also destroying the empty line separating the paragraphs.

For this example, the property I want is specific: the parsed note should preserve `first paragraph\n\nsecond paragraph`. A useful regression test needs to compare the resulting value, not merely check that parsing completed without an exception.

That distinction changes how I interpret a passing test. “The program did not crash” and “the program preserved the document” are different claims. An evaluator can be perfectly consistent at checking the first while missing the second.

Four foundational papers help separate the parts of this problem.

## SWE-bench defines the task

The original [SWE-bench paper](https://proceedings.iclr.cc/paper_files/paper/2024/hash/edac78c3e300629acfe6cbe9ca88fb84-Abstract-Conference.html), published at ICLR 2024, introduced 2,294 tasks from GitHub issues and corresponding pull requests across 12 Python repositories. A system receives an issue and a codebase, then produces a patch that can be evaluated against tests.

For my parser example, that means the challenge starts before editing. An issue might mention “blank lines” without naming the input reader. The agent must locate the behavior in an unfamiliar project, understand the surrounding code, and make a change that survives evaluation.

I read the final score as a result of that whole path. If the agent searches the wrong directory for half its budget, that affects its chance of success even if it would recognize the correct patch immediately when shown the right function.

The practical implication is to retain intermediate evidence. A failed repair can begin as a search problem, become an editing problem, or emerge only during validation. The same final label can describe all three.

## SWE-agent makes the interface part of the experiment

The [SWE-agent paper](https://proceedings.nips.cc/paper_files/paper/2024/hash/5a7c947568c1b1328ccc5230172e1e7c-Abstract-Conference.html), published at NeurIPS 2024, studies an agent-computer interface designed for repository navigation, editing, and execution. It reports a 12.5% pass@1 result on SWE-bench. That is a historical result from the paper, not a claim about today's best system.

What interests me is the decision to treat tool design as an experimental variable. A search response containing filenames alone gives an agent less local context than one containing matching lines. A failed edit that clearly identifies a syntax error can support a different next step from a generic failure message.

For the parser patch, I would inspect what the agent actually saw. Did the search result include quoted-field handling? Did a truncated response omit the relevant branch? Did the edit tool explain why an earlier attempt failed?

These are questions to investigate, not conclusions established by one unsuccessful run. They keep me from attributing every failure to the model when the interaction may have concealed useful evidence.

## Agentless fixes the sequence of work

[Agentless](https://arxiv.org/abs/2407.01489v2) prescribes three phases: localization, repair, and patch validation. The model performs work inside that structure rather than deciding the entire sequence of future actions. The cited 2024 paper reports 96 correct fixes, or 32%, on the 300-task SWE-bench Lite set.

A prescribed workflow creates useful places to inspect a failure. Did localization retain the parser function? Did repair generate any candidate that preserved quoted newlines? Did validation select that candidate, or favor one that passed an insufficient test?

It also suggests a tradeoff I would test in my own project. A fixed sequence can make failures easier to reproduce and diagnose. A more flexible agent can potentially revisit an earlier assumption when execution reveals something unexpected. Neither benefit establishes which approach wins for a particular repository.

To compare them, I would hold the issue set, model, allowed information, and budget as constant as the implementations permit. I would document the remaining differences. Comparing 12.5% on the original benchmark with 32% on Lite cannot isolate the effect of workflow design.

## SWE-Bench+ asks whether acceptance is justified

[SWE-Bench+](https://arxiv.org/abs/2410.06992v2) examines benchmark quality, including solution information in issue reports or comments and tests that may accept questionable patches. Its analysis concerns particular evaluated outputs and task conditions. It should not be rewritten as a universal error rate for coding agents.

The two concerns operate at opposite ends of the experiment. Information that reveals the fix can simplify the task before the agent starts. An inadequate test can accept a bad change after the agent finishes.

In the parser example, a discussion that names the exact faulty function changes the localization challenge. A test suite without quoted multiline fields changes what acceptance means. A high score alone does not tell me whether either condition occurred.

I would distinguish both from training contamination: a model may have encountered the issue or solution during training even when the evaluation prompt does not reveal it. The remedies differ. Cleaning the issue text does not erase training exposure, and stronger tests do not necessarily restore an unseen task.

## What changed in 2026

The newer developments make this question more urgent, but they do not erase the value of the original papers.

On February 23, 2026, [OpenAI explained why it stopped reporting SWE-bench Verified](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/), citing test problems and evidence of contamination. Its audit found flawed tests in at least 59.4% of an examined subset of frequently failed tasks. The subset represented 27.6% of the benchmark. That finding must not be described as 59.4% of all Verified tasks.

This adds the opposite failure to my opening puzzle. Weak tests can accept a wrong patch, but overly narrow tests can reject a functionally correct alternative. A benchmark can make both kinds of mistake.

On September 22, 2026, Scale announced [SWE-Bench Pro V2](https://labs.scale.com/leaderboard/swe_bench_pro_public_v2). Its release describes a 642-task public split across 11 repositories, removal of 89 invalid tasks, and corrected instructions for 69 tasks. It also describes restricted agent-phase networking and re-grading saved patches in pristine environments.

Those changes connect directly to the harness question. Network access can change which information an agent obtains. A dirty workspace can change what a test exercises. Reapplying the saved patch in a fresh environment checks whether the delivered artifact carries the apparent success with it. The release also documents residual limitations; a newer benchmark is not automatically an infallible judge.

## What I would ask to see beside the number

For a result I wanted to reproduce, I would start with five records:

1. The exact benchmark split and version, issue text, and repository revision.
2. The model identifier, harness version, budget, tools, and network policy.
3. The trajectory showing observations, attempted actions, and tool outcomes.
4. The final patch, including any generated tests.
5. Evaluation results from a clean environment, with the grading tests identified separately from tests the agent wrote.

Generated tests can be valuable. They can also repeat the same mistaken interpretation that produced the patch. I would use them as additional evidence while retaining independent checks of the requirement.

For the parser, the most useful next artifact is still small: a test that preserves the blank line inside the quoted field. I would check that it passes on a known-correct implementation and fails on the destructive preprocessing change. This checks whether the test can distinguish the behavior I care about.

If it cannot, running the same evaluator a thousand more times will not repair that blind spot.

**Next: [The NuGuard reasoning-setting case study](https://virinchisai.github.io/the-harness-files/part-3/).** Before interpreting six runs, I had to ask whether the selected setting matched the request our integration sent.

### Reading list

- [SWE-bench, ICLR 2024](https://proceedings.iclr.cc/paper_files/paper/2024/hash/edac78c3e300629acfe6cbe9ca88fb84-Abstract-Conference.html)
- [SWE-agent, NeurIPS 2024](https://proceedings.nips.cc/paper_files/paper/2024/hash/5a7c947568c1b1328ccc5230172e1e7c-Abstract-Conference.html)
- [Agentless, arXiv version 2](https://arxiv.org/abs/2407.01489v2)
- [SWE-Bench+, arXiv version 2](https://arxiv.org/abs/2410.06992v2)
- [OpenAI's SWE-bench Verified analysis, February 2026](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)
- [Scale's SWE-Bench Pro V2 release, September 2026](https://labs.scale.com/leaderboard/swe_bench_pro_public_v2)

Sources checked December 10, 2026.
