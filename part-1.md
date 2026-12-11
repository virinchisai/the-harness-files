---
layout: default
title: "The AI Found the Bug. Why Was the Code Still Broken?"
part: 1
permalink: /part-1/
---

# The AI Found the Bug. Why Was the Code Still Broken?

*A small checkout failure reveals what an agent harness actually does.*

*The Harness Files · Part 1 of 3 · Virinchi Sai Athmakuri · Revised December 10, 2026*

Two coding agents receive the same bug report: an empty shopping cart crashes when the application tries to calculate its total.

Both find the faulty line. Both propose the same reasonable fix. Both explain the problem clearly.

Only one leaves behind working code.

Before choosing the better agent, which record would you open: its final explanation, its elapsed time, or the response to its file-write request?

[![Interactive case 1: A write can succeed or fail even when both agents propose the same fix.]({{ '/assets/case-1.jpg' | relative_url }})](https://virinchisai.github.io/the-harness-files/#case-1)

*A write can succeed or fail even when both agents propose the same fix. Screenshot from The Harness Files; open the link to interact.*

**[Make your call: open The missing edit](https://virinchisai.github.io/the-harness-files/#case-1).** You can also stay here and follow the whole investigation. The opening scenario and traces below are teaching examples, not captured benchmark runs.

## The missing line in the story

Here is the record that changes my interpretation:

```text
Illustrative trace, not an actual tool transcript

Agent A
  Proposed patch: initialize the total at zero
  File-write result: applied
  Empty-cart test: passed

Agent B
  Proposed patch: initialize the total at zero
  File-write result: denied; workspace is read-only
  Empty-cart test: failed against the original code
```

The second agent may have understood the bug perfectly. Its proposed change never became the program that the test executed.

If I wanted an explanation to hand to a teammate, B might still be useful. If I wanted a patch ready to review, A produced the relevant artifact. Those are different deliverables, and a single pass-or-fail label hides the distinction.

This is where the agent harness becomes visible. It is the software around the model that makes an ongoing interaction possible: supplying context, exposing tools, executing requests, returning observations, and managing the run. Depending on the implementation, it may also apply approval rules, maintain sessions, or coordinate an isolated workspace.

The model can request an edit. Something else must interpret that request, attempt the write, and report what happened. The next decision should depend on that report.

That last sentence is easy to overlook. If the model receives “permission denied” but continues as though the file changed, the problem extends beyond access. The agent has failed to update its understanding of the workspace from the available evidence.

## A harness is not automatically a security boundary

There are several places a restriction can live. An application can refuse a particular tool call. A container can expose a directory as read-only. The operating system can deny a process access to a file.

Those controls do not mean the same thing. Disabling an edit tool does not necessarily prevent a shell command from writing a file. Asking an agent to “only review” is an instruction, not a filesystem guarantee.

Pi's current [security documentation](https://docs.pi.dev/latest/security) makes this distinction explicit: Pi runs with its launching account's permissions and does not ask for approval before every tool call. A working directory does not confine all file access. Stronger restrictions require an appropriate operating-system or isolation boundary. OpenCode separately documents [tool permission rules](https://opencode.ai/docs/agents), including a reviewer example that denies both edits and shell access.

For the read-only experiment, I would check the actual restriction before treating a denied write as evidence. A useful control is one I can demonstrate, not simply one I selected in a menu.

## The green test contains a second puzzle

Agent A passed the empty-cart test. Does that prove the repair is correct?

Consider this implementation:

```python
def total(prices):
    return 0
```

It handles an empty cart beautifully. It also makes every purchase free.

The empty-cart test establishes one property: this input produces zero. It says nothing about whether the program still adds prices. That missing condition is exactly where a superficially successful repair can hide.

Here is a complete experiment you can run with Python's standard library. Save it as `cart_lab.py`:

```python
def original(prices):
    subtotal = prices[0]
    for price in prices[1:]:
        subtotal += price
    return subtotal


def always_zero(prices):
    return 0


def repaired(prices):
    return sum(prices)


cases = [
    ("empty cart", [], 0),
    ("two items", [125, 250], 375),
    ("one item", [125], 125),
]

for function in (original, always_zero, repaired):
    print(function.__name__)
    for name, prices, expected in cases:
        try:
            actual = function(prices)
            status = "PASS" if actual == expected else "FAIL"
            print(f"  {name}: {status} ({actual}; expected {expected})")
        except Exception as error:
            print(f"  {name}: ERROR ({type(error).__name__})")
```

Run `python cart_lab.py`. The original function fails on the empty cart. The always-zero patch fails on both nonempty carts. The repaired function passes all three cases.

Prices are whole cents, and the exercise assumes a list of integers. It does not establish behavior for taxes, discounts, invalid inputs, currencies, or production checkout requirements. Defining that boundary makes the example useful: we know which claim the tests support.

**[Open the browser cart exercise](https://virinchisai.github.io/the-harness-files/part-1/#cart-lab)** if you want to try the alternatives without setting up Python. That exercise uses JavaScript equivalents of the Python functions.

<div id="cart-lab"></div>

{% include lab.html %}

## Three records I would keep

For a real bug, I would retain the tool history, the final diff, and the results of an independent test run.

The tool history shows what evidence reached the agent. The diff shows what changed. The independent test run checks that change in a known environment. None is a substitute for the others.

A transcript can contain a convincing explanation of an edit that never happened. A diff can be plausible while changing behavior outside the issue. A passing test run can exercise code that differs from the patch I intend to merge.

I would apply the saved patch to a clean checkout and rerun the relevant tests there. If success depended on an unrecorded local file or a modified dependency, that fresh run gives me a chance to discover it.

There is a useful diagnostic sequence here. Did the agent receive the relevant information? Did it propose an appropriate action? Was that action applied? Did the evaluator check the behavior we care about? Answering those questions locates a failure more precisely than replacing the model and hoping the score improves.

## Change one condition and watch the explanation change

To explore the harness yourself, start with the original buggy function and the same tests. Ask an agent to fix the empty-cart error while preserving the tests. Then inspect the resulting patch and run the tests independently.

Restore the starting files. Begin a fresh session with a genuinely read-only project workspace and repeat the request. Keep the model and task description the same where possible, and record any other differences.

This pair of runs is a debugging demonstration, not a statistically controlled performance study. Its purpose is to reveal whether the agent recognizes the changed environment. Does it report the denial and offer a patch? Does it repeatedly attempt the same blocked action? Does it claim completion without a successful write?

The most revealing moment may be the first decision after the denial. That is where I can see whether the next action follows the evidence.

In the next article, the file does change and the test does pass. The question becomes harder: would I merge it?

**Next: [The Test Passed. Would You Merge the Patch?](https://virinchisai.github.io/the-harness-files/part-2/)** The companion site also contains the “green test” puzzle.

### Sources and companion

- [Pi: Run Pi safely](https://docs.pi.dev/latest/security)
- [OpenCode: Agents and permissions](https://opencode.ai/docs/agents)
- [The Harness Files: interactive companion](https://virinchisai.github.io/the-harness-files/)

Documentation checked December 10, 2026.
