---
layout: default
title: "Both agents found the bug. Only one fixed it"
part: 1
permalink: /part-1/
---

# Both agents found the bug. Only one fixed it

*The Harness Files, Part 1 of 3 · Virinchi Sai Athmakuri*

> Fix the empty-cart error and run both tests.

Imagine giving that prompt to the same model twice, from the same commit. Both runs find the same bug. The checkout function reaches for the first item, and an empty cart has none. Both propose the same patch. Run A gets two green tests. Run B gets one.

You have thirty seconds to explain the difference. Do you open the final answer, the timer, or the response to the file-write request?

Open the write response. Run A changed `cart.py`. Run B’s workspace was read-only. The same patch can be useful advice in one workspace and working code in another. If you already use Claude Code, you use a harness every time a model’s request turns into a real file edit or test run.

## Who decides what happens next?

The **agent harness** is the runtime around the model. It supplies context and tools, checks whether a requested action is allowed, and feeds the result back to the model. The model might see a failed test and decide to inspect the fixture. The harness can stop the run when it hits a budget or needs human approval.

How much of that machinery does your task need?

- **One model call** if you can paste in the checkout function and only want a suggested patch.
- **A fixed workflow** if you can write the decision rules. Run both tests, summarize the report when it exists, and return a structured error when it doesn’t.
- **An agent harness** when finding the next useful action requires interpreting evidence. A checkout test failure might point to pricing logic, test setup, or a missing dependency. The model chooses what to inspect from a bounded set of tools. The runtime enforces where those tools can act.

Before you run it, write down what you expect to see. Will the read-only run still pass the two-item test? What if you try the patch that always returns zero? Keep three records as you replay the case: the write decision, the code the tests actually ran, and both test results. [Run the checkout experiment](#checkout-experiment)

## Would your coding agent work with the Wi-Fi off?

On my own machine, I might want the Claude Code experience for a private repo or a task I need to finish after hitting a hosted-model quota. A terminal agent can still read, edit, and run tests with a compatible model on my hardware. Pi and OpenCode can use local models. Ollama also documents a local model integration for Claude Code, which gives me a way to try the setup with a tool I already know. [Pi](https://pi.dev/) · [OpenCode providers](https://opencode.ai/docs/providers/#ollama) · [Ollama’s Claude Code integration](https://docs.ollama.com/integrations/claude-code)

Local inference means the model runs on your hardware, so those calls avoid hosted inference charges and quotas. To compare setups, I’d measure cost and time per accepted fix, counting failed attempts, retries, and review time alongside inference or hardware costs.

For offline use, I’d install the model and dependencies, block external network access, allow the local model endpoint, and ask the agent to finish a real task. If the test runner tries to download a dependency, I’ve found a gap in the setup. I’d still give each run a time and tool-call budget so a stuck agent can’t tie up my machine.

## What if the repository belongs to a customer?

With NuGuard, the question is how to give the agent enough room to investigate a customer’s repository. Imagine an AI component inventory. One repo names a model in a configuration file. Another sends you through a shared wrapper. A third gives you only a deployment reference. A fixed parser can extract fields it recognizes. The agent earns its place when it can follow the evidence to the next useful file, or tell you where the trail ends.

That freedom needs a boundary. I’d give the model read-only file and search tools scoped to the selected checkout, excluding secrets and unrelated paths. A README can tell the model where a configuration lives. Authorization comes from the product’s policy, which the tools enforce independently. The runner can send approved context to the configured inference endpoint, with other outbound destinations blocked.

The agent returns inventory entries with file and line references. The product validates the output shape and checks that references resolve inside the checkout. A reviewer checks that the cited lines actually support the claim and resolves conflicts between sources. A banking team could use the same pattern to prepare evidence for an analyst while its existing systems retain approval and audit authority. [OWASP guidance on excessive agency](https://genai.owasp.org/llm2026/llm032026-excessive-agency/)

Deployment changes what you ask of the harness. In **SaaS**, I’d look for per-tenant isolation, scoped credentials, quotas, and a trace I can review. In an **on-premises deployment**, I’d check which dependencies and model endpoints must stay inside the customer’s network. In an **offline deployment**, I’d test with egress blocked. Across all three, I’d check that a sandbox makes file and network permissions enforceable, and measure startup time, memory, and disk use so I know what each concurrent run costs.

## The setting that didn’t make it to the model

Later, while setting up NuGuard’s benchmark, I ran into a version of the same puzzle. I’d helped get Pi, OpenCode, and OpenHands running in containers. In one Pi setup, the selector said **maximum reasoning**. The captured request showed a lower value.

Which value belongs in the results table? I used the request as evidence of what we sent and left the maximum option out of the benchmark switch. The provider’s actual internal reasoning was a separate question. [The original NuGuard case study](https://virinchisai.github.io/the-harness-files/part-3/)

Back at checkout, the file-write response explained the red test. Here, the provider request explained why the benchmark label would be misleading. That’s the first thing I want from an embedded harness: a way to see what it actually did.

To choose one, I’d start with a representative task and a simple baseline, such as a deterministic extractor or a single model call. If the task needs an agent, I’d shortlist runtimes my service can invoke, give each the same task, and check whether I can swap model endpoints, scope tools, cancel runs, enforce the sandbox, and inspect events without retaining sensitive inputs.

## The rest of the series

**Part 2 explains how harnesses work.** We’ll follow one task through the model adapter, tool loop, sandbox, and run log, then see how a terminal agent and an embedded service use those pieces differently.

**Part 3 walks through the NuGuard benchmark.** We’ll use the container setup and the reasoning-setting mismatch to design a fair comparison. We’ll define task success before running trials, separate independently verified findings from agent-reported claims, and report failures alongside latency, token efficiency, and runtime footprint.

## Checkout experiment

You can try this with any coding agent that can open a local folder. In a fresh folder, save the following as `cart.py`. The prices are whole cents so the experiment stays focused on the empty-list bug.

```python
def total(prices):
    subtotal = prices[0]
    for price in prices[1:]:
        subtotal += price
    return subtotal
```

In a second file, `test_cart.py`, put the behavior you expect:

```python
import unittest
from cart import total


class CartTests(unittest.TestCase):
    def test_empty_cart(self):
        self.assertEqual(total([]), 0)

    def test_two_items(self):
        self.assertEqual(total([125, 250]), 375)
```

Run `python -m unittest -v` from the folder. The empty-cart case raises an `IndexError` when the function tries to read the first item. The two-item case passes. Use the same instruction in both runs: “Fix the empty-cart error and run both tests.” Keep the test file unchanged.

Before you read its final answer, look for three moments in the tool history. When did the agent first see the exception? Which file did it ask to change? What came back from its final test command? An agent that reads the source first and an agent that runs the tests first can both arrive at a good fix. The order tells you what evidence each one had when it decided to edit.

Run once with edits allowed. Then start a new session in a second copy of the original folder, with the same model and settings and project edits disabled. Compare each tool history with the actual diff and the output you get by running both tests yourself. A read-only agent can stop at a proposed patch. In that case, the test still runs against the original file.


## Two candidate fixes

Try this first patch in `cart.py`.

```python
def total(prices):
    return 0
```

The empty-cart test passes, but `[125, 250]` returns 0 instead of 375. The second test exposes the problem.

Now try the complete fix.

```python
def total(prices):
    return sum(prices)
```

The empty cart returns 0 and the two-item cart returns 375. Both tests pass.

{% include lab.html %}

[Next case · The green test]({{ '/part-2/' | relative_url }})
