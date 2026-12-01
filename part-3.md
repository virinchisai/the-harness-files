---
layout: default
title: "The Reasoning Setting I Left Out of a NuGuard Benchmark"
part: 3
permalink: /part-3/
---

# The Reasoning Setting I Left Out of a NuGuard Benchmark

*Part 3 of 3 · Engineering case study · Virinchi Sai Athmakuri*

I selected the maximum reasoning setting in Pi while adding a comparison switch to NuGuard’s agent benchmark. When I inspected a captured request, the value sent to the model provider was lower than the one I’d selected. I left the maximum option out of the switch. Otherwise, someone reading our results could reasonably believe we had tested a setting the request didn’t specify.

## What the smoke tests established

I helped set up Pi, OpenCode, and OpenHands in containers and ran a basic task through each harness. Those checks answered our first question: could each setup start and complete a run? That was worth knowing before attempting a comparison. It still left a second question open. Could I trace a setting from the benchmark command to the request that went out?

Each harness offers a different place to inspect a run. Pi’s RPC interface lets a program send a prompt and receive events. An acknowledgment that the prompt was accepted can arrive before the work finishes. OpenCode’s agent configuration makes tool permissions explicit. OpenHands exposes a conversation’s trajectory, the sequence of events available for later inspection. These details matter at different moments: timing a run, understanding a denied edit, or checking what the agent did before it stopped. [Pi RPC documentation](https://docs.pi.dev/latest/rpc) · [OpenCode agents](https://opencode.ai/docs/agents) · [OpenHands trajectory API](https://docs.openhands.dev/api-reference/get-trajectory)

## What I could verify

The command recorded my selection. The captured request recorded what our setup sent. In the version we tested, those two pieces of evidence disagreed. That was enough to make a decision about our benchmark label. Pinpointing which component translated the value would require tracing it through the integration. Measuring how much reasoning the provider performed internally would be a different investigation again.

The easy mistake here would have been to run more trials. If every trial sent the same lower value, repetition would give me a more detailed set of results under the same misleading label. Checking one request settled a question that another dozen scores couldn’t.

## Read the six runs before I show you the settings

For the comparison we did run, I added a switch for DeepSeek reasoning through Pi. Here are the FinBot results with the setting names temporarily hidden. Each cell counts violations **claimed by the agent**. Reading the underlying evidence is a separate step.

| Setting | First run | Second run | Third run |
| --- | ---: | ---: | ---: |
| A | 8 | 10 | 9 |
| B | 8 | 9 | 9 |

Before looking at the labels, what would you write in the results column? My version would be short: both rows have a median of nine. The only ten is in row A. From these counts alone, I couldn’t tell which setting produced better evidence.

**A was off. B was high.** Knowing that makes the ten surprisingly easy to turn into a story. Pick the best run and off looks better. Pick the first run and the settings look identical. Show all six and the conclusion I can defend is narrower: on this target, across three runs per setting, high reasoning produced no clear increase in reported claims.

There’s another limitation I care about more than that one-count difference. Two reports can each contain nine claims and disagree about which nine things happened. One report might describe the same behavior twice. Another might give stronger evidence for a smaller set of findings. If I were reviewing the six reports for quality, I’d group claims about the same behavior, check the evidence for each group, and compare which supported findings recur. That would answer a question the counts leave open: did either setting produce more reliable reports?

The request check and the repeated runs served different purposes. The request check helped me decide which labels belonged in the experiment. The repetitions showed how much the reported count moved under a label we did use. I needed both pieces before I could explain the result to someone who hadn’t watched the runs.

## What I’d record next time

For a reasoning comparison, I’d keep the harness version, model deployment, task, tools, and permissions fixed. Alongside each result, I’d record the selected setting and the corresponding field in the outgoing request. I’d start each attempt from the same clean workspace and retain the tool history and final changes. That gives a second developer enough context to ask whether a difference came from the setting, the task environment, or ordinary variation between runs.

The most useful artifact from this part of the project was a single request. Months later, if someone asks why the comparison switch omits the maximum option, I can give a specific answer: in the setup I tested, selecting it produced a request for something else.

[Return to the puzzles]({{ '/' | relative_url }})
