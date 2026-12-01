---
layout: default
title: "When you need an agent harness"
part: 1
permalink: /part-1/
---

# When you need an agent harness

*The Harness Files, Part 1 of 3 · Virinchi Sai Athmakuri*

If you build with LLMs and already use Claude Code, you’ve probably seen it do something a chat window can only describe. Give it a failing test and it can inspect the repository, edit a file, and run the test again. But if one model call can already write the patch, why add a harness? And if Claude Code handles the loop for you, why would you ever choose a different one?

Those questions came up for me while working on NuGuard’s agent benchmark. For my own coding, I care about whether I can finish a task without blowing through a subscription quota or sending a private repository to a cloud service. Inside a product, I care about a different set of things. Which customer data can a run read? Can the product cancel it? Can I show what happened when it failed? The same model can serve both jobs, but the software around it has different requirements.

## When a model call is enough

Take an empty-cart bug. The checkout function reads the first item before checking whether the cart contains anything. Paste the function into a chat and ask for a fix. The model can spot the bug and suggest summing the prices. If all you want is advice you can check yourself, that one call is enough.

Now ask an agent to fix the bug in a repository. It has to find the right function, discover how the tests run, and use the output to decide what to do next. In a writable workspace, it can apply the patch and verify it. In a read-only workspace, the same model can propose the same patch and leave the original test failing. In either case, I’d check both an empty cart and a cart with two items. A patch that always returns zero would pass the first test.

The **agent harness** is the runtime around the model. It assembles context, gives the model tools, checks requests against permissions, and returns tool results so the model can decide what to do next. It also decides when the run ends, whether the task finished, the time budget ran out, or a person needs to take over.

Choose by who determines the next action.

- **One model call** when the input is already available and the deliverable is an answer, a draft, or a classification.
- **A fixed workflow** when I can write the decision rules, including branches. A script can check whether a test report exists, summarize it if present, and return a structured error if it’s missing.
- **An agent harness** when finding the next useful action requires interpreting evidence. A checkout test failure might point to pricing logic, test setup, or a missing dependency. The model chooses what to inspect from a bounded set of tools. The runtime enforces where those tools can act.

Try the checkout bug twice from the same clean commit. Keep the model, settings, and prompt fixed: “Fix the empty-cart error and run both tests.” Give the first run permission to edit the project and make the second workspace read-only. Compare the file-write response, the actual diff, and the test output you get by running the tests yourself. If the read-only run knows it cannot write, it may report that boundary and offer a patch without making a write request. That is a valid outcome for the permissions you gave it. [Run the checkout experiment](#checkout-experiment)

## A coding agent for yourself

Suppose you like the Claude Code experience but want to work on a private repository with no internet connection or no hosted-model quota. The goal is a terminal agent that can read, edit, and test the project with a model your machine can run. Pi and OpenCode are candidates for a bring-your-own-model setup. Ollama also documents connecting Claude Code to compatible local models, so trying local inference may be possible with a tool you already use. [Pi](https://pi.dev/) · [OpenCode providers](https://opencode.ai/docs/providers/#ollama) · [Ollama’s Claude Code integration](https://docs.ollama.com/integrations/claude-code)

Local inference means the model runs on your hardware, so those calls avoid hosted inference charges and quotas. To compare setups, I’d measure cost and time per accepted fix, counting failed attempts, retries, and review time alongside inference or hardware costs.

Offline operation is an end-to-end property. I’d install the model and dependencies in advance, block external network access while allowing the local model endpoint, and run a real task. The tools, extensions, and tests all have to work within that boundary. I’d still cap runtime and tool calls so one stuck run cannot tie up the machine indefinitely.

## An agent inside a product

With NuGuard, the question is how to embed an agent in a security product. Consider a defensive source review that inventories AI components. One repo names a model in a configuration file. Another resolves the model through a shared wrapper. A third has only a deployment reference. A fixed parser can extract fields from files it understands. Where evidence lives varies enough that the next file to inspect may depend on what the previous file revealed.

Here’s how I’d design that workflow. The model chooses which evidence to inspect. A runner gives it read-only file and search tools scoped to the selected checkout, excluding secrets and unrelated paths. Repository text is evidence the model can read. Authorization comes from the product’s policy, which the tools enforce independently. The runner can send approved context to the configured inference endpoint, with other outbound destinations blocked.

The agent returns inventory entries with file and line references. The product validates the output shape and checks that references resolve inside the checkout. A reviewer checks that the cited lines actually support the claim and resolves conflicts between sources. A banking team could use the same pattern to prepare evidence for an analyst while its existing systems retain approval and audit authority. [OWASP guidance on excessive agency](https://genai.owasp.org/llm2026/llm032026-excessive-agency/)

Deployment changes what you ask of the harness. In **SaaS**, I’d look for per-tenant isolation, scoped credentials, quotas, and a trace I can review. In an **on-premises deployment**, I’d check which dependencies and model endpoints must stay inside the customer’s network. In an **offline deployment**, I’d test with egress blocked. Across all three, I’d check that a sandbox makes file and network permissions enforceable, and measure startup time, memory, and disk use so I know what each concurrent run costs.

## How to choose an embedded harness

Start with one representative task and a baseline. If a deterministic extractor or a single model call gives the product enough useful evidence, you have a cheap baseline. When the task needs an agent, shortlist runtimes you can call from your service through an SDK, an API, or a subprocess. Check whether you can replace the model endpoint, supply only the tools the task needs, cancel a run, apply sandbox policy, and capture events without retaining sensitive input. Then run the same task through each viable candidate.

For NuGuard’s benchmark, I helped set up Pi, OpenCode, and OpenHands in containers and smoke-tested each setup. Starting a run and getting a result was only the first check. I later found that a reasoning setting I selected in Pi differed from the value sent to the provider in the setup I tested. That changed which setting I could label in the benchmark. [The original NuGuard case study](https://virinchisai.github.io/the-harness-files/part-3/)

That mismatch is why I’d verify the effective setup before comparing results. It also gives me a practical first filter: can I observe what the harness actually sends and what its tools actually do?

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
