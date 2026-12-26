---
title: Token economy
description: What tokens are, why long conversations get "expensive", and how to use fewer without losing quality.
---

:::note[Status of this chapter]
**Last updated:** 13 December 2026. The ideas here are stable. **Prices, limits and model names change often**, so this page gives no figures. For current details see the [official documentation](/sources/).
:::

## 1. What a token is

Language models don't read "words" but **tokens**: pieces of text that can be a whole word, part of a word, a punctuation mark or a space. A common English word is often a single token, while a long or rare word is split into several.

Two practical consequences:

- **Billing and usage limits are counted in tokens**, not in words or pages.
- **Other languages, such as Greek, usually "cost" more tokens than English** for the same meaning, because tokenizers have been trained mostly on English text and split Greek words into more pieces. The difference depends on the model, so measure it instead of assuming.

## 2. The context window

The **context window** is the largest amount of text the model can see in one call: the instructions, the whole history of the conversation, the files you attached and the answer it produces.

The model **does not "remember"** from one call to the next. With every new message you send, the app sends the relevant history again. This is the key to everything about token economy.

## 3. Why long conversations get expensive

Imagine that every message sends again everything that has been said so far. Here is an example with messages of a fixed size (the numbers are only illustrative):

| Message | New text | Total the model reads |
|---|---|---|
| 1 | 500 | 500 |
| 2 | 500 | 1,000 |
| 3 | 500 | 1,500 |
| 10 | 500 | 5,000 |

The **sum** that the system processes grows much faster than the length of the conversation. A conversation of 50 messages does not cost "50 times one message" but far more. A very long context also often **lowers the quality**: the model may miss details from the middle of the text.

## 4. How to save tokens

1. **New topic, new conversation.** This is the most effective habit. If a conversation has become long and you want to continue, ask for a short summary and start a new one with it.
2. **Attach only what is needed.** A 200-page PDF in every question is expensive. If you care about one chapter, give that chapter.
3. **One good first message instead of ten corrections.** Give the goal, the context, the format and the limits from the start. Every correction adds to the history.
4. **Ask for the output you need.** "Answer in 5 lines" or "give only the part of the code that changed" reduces the output tokens.
5. **Choose the model to fit the job.** Smaller, faster models are often enough for translation, formatting or a simple summary. Larger ones are worth it for complex reasoning and difficult code.
6. **Use the app's own tools for organising** (for example Projects) for reference material that doesn't change, instead of pasting it again and again.
7. **In the API:** look into **prompt caching** (reusing fixed parts of the prompt at a lower cost) and **batch calls** for jobs that don't need an immediate answer. Check the documentation for the current terms and prices.

## 5. Subscription or API?

These are two different ways to pay, and they are often confused.

| | Subscription (e.g. Pro) | API |
|---|---|---|
| How you pay | A fixed monthly price | Per token you use |
| Limits | Usage limits set by the provider, which may change | Rate limits and the budget you set |
| Good for | Everyday interactive use | Applications, automation, bulk processing |
| Risk | You reach the limit and have to wait | An unexpected bill if you set no limits |

Exactly how a subscription and its tools (e.g. Claude Code) count usage changes over time. Before you buy, read the provider's pricing page and help centre.

## 6. Measure before you optimise

- Look at the usage or account page to see where your tokens go.
- In the API, every answer reports the number of input and output tokens. Record them.
- Set **spending limits** in the API console before you start experimenting.

## Summary

- Tokens are the "currency" of AI.
- Every message sends the history again, so long conversations cost disproportionately more.
- The three biggest savings: a new conversation for each topic, fewer and better-chosen files, the right model for each job.

*Comments or corrections? Open an issue or a pull request on GitHub.*
