---
title: "Comprehension Debt: Reverse Engineering Your Own Software"
description: "Why working software becomes opaque to its own author — and how reverse engineering, evidence grading, and ADRs recover architectural intent."
pubDate: 2026-12-25
heroImage: "../../../assets/images/blog/comprehension-debt-reverse-engineering.webp"
tags: ["architecture", "engineering", "reverse engineering", "ADR", "technical debt", "systems design"]
draft: false
translationSlug: "comprehension-debt-reverse-engineering"
---

In earlier posts, we looked at how AI agents change day-to-day software work: the cost of writing code has dropped substantially ([“Code Is Cheap. Engineering Judgment Isn’t”](/en/blog/control-ideas-not-code)), models tend to take locally short paths at the expense of system integrity ([“AI Loves Straight Roads”](/en/blog/ai-loves-straight-roads)), and engineering oversight has shifted toward [Design Review](/en/blog/architect-of-the-future).

This article opens a new series — **“Engineering Complex Systems: Creation, Comprehension and Control.”** Here, AI is no longer the central character, but one factor amplifying a much older engineering problem.

It comes down to a single question:

> **Can you effectively govern a system you no longer fully understand?**

---

### In this article:
- [Two different debts: implementation vs. comprehension](#two-debts)
- [The illusion of progress and Goodhart’s Law](#goodhart)
- [Reverse engineering your own product](#reverse-engineering)
- [Engineering archaeology in practice: the Pravia case](#case-study)
- [Reducing comprehension debt systematically](#reducing-debt)
- [Conclusion](#conclusion)

---

## 1. Two different debts: implementation vs. comprehension {#two-debts}

When engineers talk about technical debt, they usually mean **implementation debt**: shortcuts, duplication, outdated dependencies, and fragile code that needs rewriting. This debt is loud — linters flag it, tests break, and every new release hurts a little more.

Alongside it, a quieter debt builds up: **comprehension debt**.

It starts the moment **the rate of change in a system outpaces the rate at which engineering knowledge about it accumulates**.

Previously, this gap grew slowly. Developers wrote the code themselves, ran into edge cases, refactored modules, and built a mental model along the way. AI agents compressed that loop: implementing a change is much cheaper and faster. Still, it is worth correcting an oversimplification that shows up often in discussions (including our own earlier phrasing):

**The cost of generating code has not dropped to zero — it has dropped substantially. The cost of verifying, understanding, and maintaining that code remains, and sometimes increases.**

The deceptive part of comprehension debt is that **on the surface, the system looks healthy and keeps working on the main paths**:
- builds pass;
- code is cleanly formatted and passes type checking;
- existing tests are green;
- new changes ship faster than before.

None of those signals prove that the system is faultless or free of hidden defects — they only confirm that automated checks have not caught obvious failures. Meanwhile, a gap opens between the original design intent and actual behavior. Decision context fades, implicit dependencies multiply, and the purpose of specific mechanisms is forgotten. Eventually, you can still see **how** a module is written, yet you can no longer say with confidence **why** it is structured that way or which constraints must not be broken.

---

## 2. The illusion of progress and Goodhart’s Law {#goodhart}

Why does that gap go unnoticed for so long? Because teams often judge system health through **indirect indicators**:
- number of closed tickets;
- volume of shipped functionality;
- code coverage percentage.

When those indicators become targets, **Goodhart’s Law** kicks in (formulated by economist Charles Goodhart in 1975 regarding monetary policy, and later generalized by Marilyn Strathern):

> *When a measure becomes a target, it ceases to be a good measure.*

High code coverage only tells you which lines executed during a test run — it does not verify that the architecture kept its integrity or that critical invariants are actually being enforced.

**Binary checks** such as a green CI status or a passing build create a similar illusion. They are not metrics in the Goodhart sense, they are filters: useful, yes, yet only responsible for conditions explicitly encoded in them. As we discussed through Chesterton’s Fence in [“AI Loves Straight Roads”](/en/blog/ai-loves-straight-roads), removing a constraint is not the real problem — removing it without knowing why it existed turns every “simplification” into a gamble.

Together, green CI, high coverage numbers, and a steady stream of closed tickets create an **illusion of progress**: on paper everything moves forward and passes checks, while part of the system’s real behavior has quietly drifted out of conscious control.

---

## 3. Reverse engineering your own product {#reverse-engineering}

In everyday conversation, *reverse engineering* usually means decompiling binaries, analyzing proprietary protocols, or recovering closed source code. In systems engineering, the term is far broader.

In 1990, Elliot J. Chikofsky and James H. Cross II published *“Reverse Engineering and Design Recovery: A Taxonomy”* (*IEEE Software*), defining terms that describe working on your own product months after building it with surprising precision:

```text
Forward Engineering:   Requirements / intent  ───▶  Implementation (code, build, prod)

Reverse Engineering:   Implementation         ───▶  Structure, links, abstractions
                       ├── Redocumentation       (documentation at the same abstraction level)
                       └── Design Recovery       (recovering INTENT with external context)

Restructuring:         Same behavior          ───▶  Different representation (refactoring)
Reengineering:         Reverse Engineering    ───▶  Alteration / Forward Engineering (rebuild)
```

The crucial distinction here is between **general reverse engineering** and **design recovery**:
- *Reverse engineering* answers **“what are the components?”** and **“how are they connected?”**.
- *Design recovery* combines code analysis with domain knowledge, decision history, and external context to answer **“why was it built this way?”**.

Without that step, any refactoring (*restructuring*) or rewrite (*reengineering*) rests on guesses about which parts are accidental and which protect essential invariants.

That is why, six months into active development, an engineer often ends up doing **engineering archaeology** — reverse engineering their own system.

---

## 4. Engineering archaeology in practice: the Pravia case {#case-study}

To keep this grounded, here is what reverse engineering your own product looks like on a live SaaS project — [**Pravia**](/en/project/project-pravia). In the fall of 2026, we ran a read-only technical audit of its RAG pipeline, `pgvector` storage, and LLM layer. No code, schema, or migrations were changed — the goal was strictly to recover the **actual** architecture rather than the assumed one.

### Drift 1. The code schema promises one thing; migrations create another

The ORM schema declared an **HNSW** vector index (`m=16, ef_construction=64`). Reading only the application code left no ambiguity: vector search appeared to run on HNSW (in fact, that is how our [previous article on Pravia](/en/blog/architecture-art-of-not-complicating) described it as well).

Checking the actual SQL migrations showed something else: the database created **IVFFlat**. Even worse, search parameters assumed HNSW (`candidateLimit ≤ 60` against the default `ef_search = 40`).

The audit also revealed that a `metadata` column existed on chunk records, yet the chunking function **never returned it** — it remained `NULL` in storage. And chunking configured as “500 / 50 / 100 tokens” actually ran as fixed **2000 / 200 / 400 characters**.

### Drift 2. Three channels that quietly diverged

The project had three separate routes for talking to a bot: `/api/chat` (dashboard), `/api/widget/chat` (public widget), and `/api/telegram/bot-webhook`. Roughly 450 lines of logic were duplicated, and over time the channels drifted apart. Below are the key differences between the two HTTP routes (the Telegram webhook carried separate transport-specific quirks):

| Mechanism | `/api/chat` (dashboard) | `/api/widget/chat` (widget) |
|---|---|---|
| `pg_advisory_xact_lock` | present | intentionally omitted |
| RU→EN translation before embedding | always | only when `!isMultilingual` |
| `hasDocs` fast path | absent | present |
| `contacts` in system prompt | streaming: yes; non-streaming: **no** | yes |
| Idempotency | `Map<Response>` without LRU or `processing` state | LRU 500 + `processing` state |
| `content` field in returned `sources` | included | stripped |

Every individual edit looked locally reasonable. The problem only surfaced when the routes were placed side by side and compared line by line.

### Evidence discipline: separating facts from plausible guesses

The most valuable part of that audit was **explicitly labeling the level of evidence** for every finding:
- `[EXECUTED]` — reproduced by running code;
- `[VERIFIED]` — confirmed unambiguously by reading code;
- `[PROVEN SQL]` — confirmed via `EXPLAIN` or direct query against `pgvector`;
- `[NOT MEASURED]` and `[UNKNOWN]` — insufficient evidence; no claim made.

As a result, several plausible hypotheses were honestly **dropped from the findings**:
- the hypothesis that scientific notation (`1.5e-8`) in JS serialization breaks `::vector` was **disproven** by direct testing on `pgvector 0.8.5`;
- the hypothesis that IVFFlat recall is “noticeably worse” than HNSW stayed `[NOT MEASURED]` because a synthetic test with random 8-dimensional vectors produced degenerate top-K distances; only the **schema-vs-migration mismatch** itself was reported;
- filtering short chunks *after* assigning `chunkIndex` turned out to be **latent** on real documents (indexes ran `0..11` without gaps because short chunks only appeared at the end).

That is what separates engineering archaeology from a vague list of “this looks suspicious”: it produces a **verifiable map of reality**.

### A practical sequence for reverse engineering your own system

This experience points to a repeatable workflow when you need to regain comprehension of a product:

1. **Start from actual behavior, not documentation.** Inspect real SQL migrations, `EXPLAIN` plans, build artifacts, request traces, and routes — not just ORM declarations or old notes.
2. **Compare duplicated paths side by side.** A divergence table across routes or channels exposes behavioral drift immediately.
3. **Separate facts from hypotheses.** Do not turn “looks suspicious” into a diagnosis until it is reproduced with code or a query.
4. **Record invariants and latent defects.** Distinguish what is already broken from what is merely dormant, and define what must not break before making changes.

---

## 5. Reducing comprehension debt systematically {#reducing-debt}

One essential caveat: **an engineer does not have to keep the entire codebase in their head.** On any non-trivial system, that is neither possible nor necessary.

What matters is **the ability to quickly and reliably recover the necessary understanding of the system**: its boundaries, contracts, invariants, and the reasons behind key decisions.

Practices that actually hold up over time:

| Mechanism | What part of the debt it reduces |
|---|---|
| **ADRs (Architecture Decision Records)** | Preserves *why* a decision was made, the alternatives rejected, and its consequences (in Pravia, short ADRs cover LLM provider configuration and transport). |
| **Explicit invariants** | Documents properties that must remain true across future changes. |
| **Contract & architectural tests** | Checks system boundaries and behavioral expectations rather than internal details (for example, keeping channel contracts aligned and preventing schema-vs-migration drift). |
| **Dependency & dead-code analysis** | Shows which modules, configs, and scripts actually participate in runtime behavior versus lingering by inertia. |
| **Execution tracing** | Captures the real request or build path instead of relying on an assumed diagram. |
| **Periodic “docs vs. reality” audits** | Keeps `DESIGN.md` and architecture notes from silently turning into historical fiction. |

---

## Conclusion {#conclusion}

A working system is not necessarily an understandable system. Speed of implementation does not generate engineering knowledge on its own — sometimes it only widens the gap between what the code does and what its author believes it does.

So the baseline rule is simple: **before changing a system, learn to understand it.** Not by memorizing every line, but by knowing how to recover its structure, contracts, invariants, and the reasoning behind its decisions.

---

**Next in the “Engineering Complex Systems” series:**  
When a system already exists, reverse engineering helps recover it. That raises the next question: *when and why should complexity enter a project in the first place — and which complexity cannot be postponed?* We will explore that in the second article of the series: **“Gall’s Law and the Limits of Evolutionary Architecture.”**
