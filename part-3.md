---
layout: default
title: "The Reasoning Setting I Could Not Trust at Face Value"
part: 3
permalink: /part-3/
---

# The Reasoning Setting I Could Not Trust at Face Value

*What a request mismatch and six NuGuard benchmark runs taught me about evidence.*

*The Harness Files · Part 3 of 3 · Virinchi Sai Athmakuri · Revised December 10, 2026*

Before I tell you which setting was which, look at these results from my NuGuard benchmark work:

| Setting | Run 1 | Run 2 | Run 3 |
| --- | ---: | ---: | ---: |
| A | 8 | 10 | 9 |
| B | 8 | 9 | 9 |

Each value is a count of violations claimed by the agent against FinBot. It is not a count of independently confirmed vulnerabilities.

Which setting would you choose for the next run?

A has the highest observed count. B has a narrower observed range. Both have a median of nine. None of those observations tells us which reports contain stronger evidence.

[![Interactive case 3: Decide what six claim counts can actually establish.]({{ '/assets/case-3.jpg' | relative_url }})](https://virinchisai.github.io/the-harness-files/#case-3)

*Decide what six claim counts can actually establish. Screenshot from The Harness Files; open the link to interact.*

**[Make your call: open The hidden setting](https://virinchisai.github.io/the-harness-files/#case-3).** Try it before reading the reveal.

## First, make sure the experiment has the right label

While adding a comparison switch to NuGuard's agent benchmark, I selected the maximum reasoning option in Pi. In the setup I tested, a captured outgoing request specified a lower value. I left the maximum option out of the switch because I could not justify labeling those runs as a test of that requested setting.

This is an account of my project observations. The underlying capture and full six-run reports are not included here for independent inspection. The exact experiment date, model deployment, harness version, and request values would be needed to reproduce the mismatch. I am not presenting it as a demonstrated defect in current Pi releases.

The distinction matters because there are several separate facts along the route from a menu to a result:

```text
Conceptual path, not a captured request trace

Selected setting
    → benchmark configuration
    → harness/provider mapping
    → serialized outgoing request
    → provider handling
    → observed output
```

A command-line record can establish what I requested. A capture at the integration's outbound boundary can establish what it sent at that point. Neither directly measures the provider's internal reasoning process. A proxy or gateway may introduce another boundary worth inspecting.

Finding the disagreement was enough to question the benchmark label. Identifying the component responsible would require tracing the value through the integration. I would not infer that root cause from the final request alone.

## Why current documentation belongs beside the old observation

Pi's current [model configuration reference](https://docs.pi.dev/latest/models-configuration) describes `thinkingLevelMap`, which maps available thinking levels to provider values. A string maps a level to a transmitted value; `null` hides a level. Standard levels through `high` can use provider defaults when omitted, while `xhigh` and `max` require explicit mappings to be offered.

That documentation provides a place to investigate today's behavior. It does not establish what caused the earlier mismatch or prove that the same mismatch would recur now.

If I repeated the experiment, I would preserve the effective model configuration alongside the version identifier. I would also distinguish the user-facing label from the exact request field and value. “High” is too little information when an adapter can translate it differently for different endpoints.

This is why a release upgrade deserves a small configuration check before a long benchmark run. Repetition only helps once the repeated condition is sufficiently understood.

## A smoke test answers a smaller question

I helped set up Pi, OpenCode, and OpenHands in containers and ran basic tasks through them. Those smoke tests established that our setups could start and complete a simple run. They did not establish that every setting was correctly transmitted or that the environments were equivalent.

For example, Pi's current [RPC documentation](https://docs.pi.dev/latest/rpc) distinguishes accepting a prompt from completing its work. A successful prompt response is not a completion signal. The docs also distinguish `agent_end`, the end of a low-level run, from `agent_settled`, which signals that Pi will not continue automatically. Handled prompts can follow another path without starting a run.

That distinction affects timing. If one integration stops the clock at acknowledgment and another waits for completion, their reported durations describe different events.

OpenCode's [agent documentation](https://opencode.ai/docs/agents) makes permission rules explicit. OpenHands' current [conversation architecture](https://docs.openhands.dev/sdk/arch/conversation) describes lifecycle management, workspace coordination, and an append-only event log. These are useful inspection points, but matching feature names does not establish matching behavior across harnesses.

For a fair comparison, I would record what actions were actually allowed, what workspace each run received, and what event counted as finished.

## Now reveal the labels

**A was off. B was high.**

These were the two settings used in the reported DeepSeek-through-Pi comparison. The earlier maximum-setting observation is a separate configuration issue, not a third row in this table.

For off, the reported counts were 8, 10, and 9. For high, they were 8, 9, and 9. Their means are 9.00 and approximately 8.67; both medians are nine. The observed ranges are two and one, respectively.

Those arithmetic summaries describe six runs. They do not establish a reliable advantage or equivalence. With three observations per setting, I would not call high more consistent as a general property, and I would not call off better because it produced the single ten.

My defensible conclusion is narrower: in these runs on this target, high produced no clear increase in the number of reported claims. Whether it improved report quality remains unanswered by the counts.

There is also a boundary around the word “off.” In this article it names the configured condition. It is not an observation that the provider performed zero internal reasoning. The request and provider documentation are needed to interpret what that condition actually requests.

## Nine claims about what?

Suppose one report lists the same exposed behavior under three headings. Another combines it into one finding and gives a reproducible sequence of requests. The first report can have a higher count while being less useful to a reviewer.

That is an illustration of the measurement problem, not a claim that either of these six reports did this.

To compare their quality, I would first define what makes two claims the same finding. Then I would group duplicates, inspect the supporting evidence, and record whether the behavior can be reproduced under the stated conditions. Keeping the reviewer unaware of the reasoning label where practical could reduce expectations influencing that assessment.

I would want to distinguish several outcomes: supported unique findings, duplicate claims, unsupported claims, and findings that recur across attempts. Coverage also needs a stated denominator. Without a reliable inventory of the relevant weaknesses, I cannot turn the number of discoveries into a defensible recall figure.

Cost and latency would matter after that. A setting that produces similar supported findings at substantially higher cost may still help on a harder task, but this small experiment would not establish that benefit. Conversely, fewer claims could reflect better filtering or missed issues. Counts alone cannot choose between those explanations.

## The next experiment I would run

I would begin with a request-level check for each configured condition. If the captured setting does not match the experiment's definition, I would investigate before adding trials.

Then I would pin the harness and model configuration, restore the same target state, and retain the prompt, tools, permissions, budgets, and evaluation criteria. I would interleave the conditions to reduce the risk that all runs of one setting coincide with a changing service condition. Interleaving cannot remove every source of variation, but it makes one avoidable confound less likely.

Alongside each run, I would retain the selected label, observed outgoing configuration, completion status, timing, available usage data, and full report. I would distinguish a timeout or provider error from a completed attempt that found no supported issue.

The number of trials should follow the question and budget, rather than an arbitrary promise that ten or thirty runs will be enough. A small pilot can reveal variation and help plan a larger comparison. It cannot guarantee that the next run will resemble the first six.

The first artifact I would inspect is still the request. If two labels produce the same effective condition, a larger results table only makes the labeling mistake more expensive.

### Sources and companion

- [Pi: model configuration and thinking-level mappings](https://docs.pi.dev/latest/models-configuration)
- [Pi: RPC lifecycle and completion](https://docs.pi.dev/latest/rpc)
- [OpenCode: agent permissions](https://opencode.ai/docs/agents)
- [OpenHands: conversation architecture and event storage](https://docs.openhands.dev/sdk/arch/conversation)
- [Play the three cases](https://virinchisai.github.io/the-harness-files/)
- [Start the written series](https://virinchisai.github.io/the-harness-files/part-1/)

Public documentation checked December 10, 2026. Project observations are reported separately from those sources.
