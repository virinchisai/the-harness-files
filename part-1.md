---
layout: default
title: "What an Agent Harness Actually Does"
part: 1
permalink: /part-1/
---

# What an Agent Harness Actually Does

*Part 1 of 3 · Introduction · Virinchi Sai Athmakuri*

Two coding agents get the same checkout bug. An empty cart should total zero. Instead, the page crashes. Here’s a shortened, hypothetical record of their work.

| What you can inspect | Agent A | Agent B |
| --- | --- | --- |
| Diagnosis | The function reads the first item before checking whether one exists. | Same diagnosis. |
| Proposed edit | Initialize the total at zero and add each item. | Same edit. |
| Original test after the run | Pass | Fail |

Which agent would you trust with the next bug?

I’d ask for one more line from each run: what happened when it tried to write the file? In this example, A’s edit was applied. B’s workspace was read-only. B could give a teammate the correct patch, but the test still ran against the original code. If I were hiring a code reviewer, I’d want to see B’s explanation. If I needed a fix ready to merge, A delivered it.

The software that makes that difference possible is the **agent harness**. The model requests an action. The harness connects it to a workspace, enforces permissions, executes an allowed request, and returns the result. An edit confirmation gives the model a reason to run the tests. A permission denial gives it a reason to stop and hand the proposed change back to you. The tool response becomes part of the next decision.

There’s a second question hiding in A’s green test. Would a cart containing two items still have the right total? A function that always returns zero would pass the empty-cart test. You can try both fixes in the exercise below and see exactly which test tells them apart.

## Try it on one bug you already understand

I’d start with a failing test I can reproduce in a clean checkout. I’d give the agent the same short description I’d give a teammate, then keep three things from the run: its tool history, the final diff, and the output from running the original tests myself. Reading those side by side makes the harness visible. I can see what the model asked for, what the workspace allowed, and whether the resulting code works.

## A ten-minute experiment with an empty cart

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

Run `python -m unittest -v` from the folder. The empty-cart case raises an `IndexError` when the function tries to read the first item. The two-item case passes. Now give the agent one instruction: “Fix the empty-cart error, keep the existing tests, and run them when you’re done.”

Before you read its final answer, look for three moments in the tool history. When did the agent first see the exception? Which file did it ask to change? What came back from its final test command? An agent that reads the source first and an agent that runs the tests first can both arrive at a good fix. The order tells you what evidence each one had when it decided to edit.

For a second run, restore the original file and start a fresh conversation with project edits disabled. Use the same prompt. Look for the point where the histories diverge. Does the agent explain the permission limit and offer a patch? Does it keep asking to edit? You now have a way to judge how well it handles a blocked action, even though the test stays red. That’s a different skill from fixing the arithmetic.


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
