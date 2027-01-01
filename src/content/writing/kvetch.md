---
title: "kvetch: How a Small Language Model Writes, One Token at a Time"
opening: "What happens between a prompt and the next word, in a small language model engine written in Go, and how it's checked against llama.cpp."
published: 2027-01-01
subject: ai
topics: ["go", "ai", "webassembly", "systems"]
---

Give a language model the words "Once upon a time" and it does one thing: it gives every piece of text it knows a score for how well it would fit next. One piece is picked and added to the end. Then it does the same again. A whole story is that step, repeated.

[kvetch](https://github.com/swayam5342/kvetch) is an engine that runs this loop. It's written in Go with only the standard library, it reads models from GGUF files, the format llama.cpp uses, and it compiles to WebAssembly, so it also runs in a browser. This article follows one step of the loop from start to finish, then covers how the engine is tested and what made it faster.

## Try it

[The demo](https://blog.swayam.li/tools/kvetch/) runs in your browser. The model in it is stories260K, from [karpathy/tinyllamas](https://huggingface.co/karpathy/tinyllamas). It has about 260,000 weights and was trained on short children's stories. It can't answer questions, and it often loses the plot. But it has the same parts as a much larger Llama model, and the examples below all come from it.

## Text becomes numbers

The model works with numbers, so the text is first cut into tokens: pieces from a fixed list of 512. "Once upon a time" becomes five of them.

| Number | Piece |
|---:|---|
| 1 | start of text |
| 403 | `▁Once` |
| 407 | `▁upon` |
| 261 | `▁a` |
| 378 | `▁time` |

The `▁` stands for a space. To get here, the tokenizer splits the text into single characters, then looks at every pair of neighbours. If joining a pair makes a piece that's on the list, that pair is a candidate, and each piece on the list has a score. The best pair is joined, and the search starts again, until nothing on the list can be made.

Common words end up whole. A rare one stays in parts, so "kvetch" becomes `▁k`, `v`, `et`, `ch`.

Some characters aren't on the list at all. Those are spelled out as raw bytes, which makes 🐹 four tokens. It matters on the way out too. The engine has to hand over bytes rather than text, because one token may be only a quarter of a character.

## Numbers become meaning

Each token number picks a row from a table, and that row, 64 numbers long, is what the model works on. It passes through five layers. Every layer does two things to it:

1. **Attention** brings in information from earlier tokens.
2. **The feed-forward step** works on the result by itself, without looking at any other token.

Both add to the 64 numbers instead of replacing them. After the last layer, they're compared with a row for every piece in the vocabulary. That gives 512 scores, one for each possible next token.

## Attention

For each token, a layer computes three lists of numbers. The **query** is what this token is looking for. The **key** is what it offers to others. The **value** is what it passes on if it's chosen.

The newest token's query is multiplied with the key of every token so far, itself included. A large result means a good match. The results are turned into shares that add up to 1, and the values are mixed in those shares:

```go
for j := range a {
	a[j] = nn.Dot(s.q[i*d:(i+1)*d], s.cache.Key(l, j, g)) * scale
}
nn.Softmax(a)
for j, p := range a {
	addScaled(s.h[i*d:(i+1)*d], s.cache.Value(l, j, g), p)
}
```

This happens eight times in each layer, with different weights, so that one pass can look for several things. Each of these is called a head. To save memory, every two query heads share one set of keys and values.

## Where a word stands

Nothing in that multiplication depends on order. Without help, "ran" would find the same matches in "Lily saw the dog and ran" as in "the dog saw Lily and ran".

The fix is to rotate. Each head's query and key has eight numbers, taken as four pairs, and each pair is treated as a point on a flat surface. Before they're compared, every point is turned by an angle that depends on the token's position. The first pair turns by 1 radian per token, the next by 0.1, then 0.01 and 0.001.

When two rotated lists are multiplied, only the difference between their angles is left. So the model sees how far apart two tokens are, and not where they are in the text. The fast pair tells neighbours apart, and the slow ones cover longer distances.

There's a trap here. In a GGUF file for a Llama model, the pairs are neighbours: the first number with the second, the third with the fourth. Hugging Face's code pairs the first half of the list with the second half, and stores its weights in a different order to match. Either works with its own files. Mix them up and the model still runs, but the numbers are wrong from the second token on.

## Remembering what was read

The first version of the forward pass, which is still in the code, takes the whole text and computes everything. Used to write a story, it would start over for every new token. To read up to 128 tokens that way takes 1 + 2 + 3 + … + 128 steps, or 8,256.

Almost all of that is repeated work. No token ever looks at a later one, so the keys and values of past tokens can't change. kvetch stores them once, in what's called a KV cache, and computes only the newest position. Those 128 tokens then take 128 steps.

For this model, the cache takes 320 numbers per token, or 1,280 bytes. They're laid out so that all positions of one head sit next to each other, because that's the order the attention loop reads them in.

## Picking one

The 512 scores become probabilities. After "Once upon a time", two pieces take nearly everything. Dividing the scores by a *temperature* first changes how sharp that is:

| Temperature | `,` | `▁there` |
|---:|---:|---:|
| 0.5 | 99.9% | 0.1% |
| 1 | 96.9% | 2.9% |
| 1.5 | 85.9% | 8.2% |

At 0 there's no draw at all: the highest score wins, and the same prompt always gives the same story.

Before drawing, the unlikely end is cut off. The demo keeps the 40 likeliest pieces, and then only as many of those as it takes to reach 95% of what's left. Each rare piece is unlikely, but there are hundreds of them, and a single odd choice can derail a story.

The model also shows what it was fed. Continue as far as "there was a little girl named", and it puts 93% on Lily.

## Knowing that it's right

A bug in this kind of code rarely crashes. It gives slightly wrong numbers, and the text comes out a bit worse, which is hard to notice in a model that isn't very good to begin with.

So the tests compare kvetch with llama.cpp. They use a tiny model with random weights, which writes gibberish. That's fine, because the numbers are what's being checked:

- The tokenizer must give the same token numbers.
- All the scores at every position must agree to within 0.001.
- 24 picks in a row, always taking the highest score, must be the same.

When the final scores are wrong, they don't say where the mistake is. Another test therefore records the values in between, such as the rotated queries in the first layer, and compares them in the order they're computed. It stops at the first one that's off and names it.

## Smaller numbers

Weights are normally stored in four bytes each. kvetch also reads Q8_0, a format that cuts them into blocks of 32. A block holds one shared scale in two bytes, then 32 whole numbers from -128 to 127, one byte each. Multiplying by the scale gives back roughly the original. That's 34 bytes where there were 128.

For stories15M, a larger model from the same family, it brings the file from 98 MB down to 27 MB.

## Making it faster

Nearly all the time goes into one operation: multiplying a large table of weights by a list of numbers. These are the speeds for stories15M in Q8_0, on a laptop with an i7-13650HX:

| Version | Tokens a second |
|---|---:|
| Plain loops | 12 |
| Faster loops, one core | 28 |
| Faster loops, all cores | about 65 |
| In Chrome, one thread | 24 |

Three changes made the difference.

**Several sums at once.** A plain loop adds each product to one running total, so every addition waits for the one before it. Keeping four or eight totals and adding them up at the end lets the processor overlap the work.

**A table instead of a conversion.** Each one-byte weight has to become a decimal number before it's multiplied. There are only 256 possible bytes, so the answers are worked out once and looked up.

**Sharing the rows.** Each row of the table can be multiplied on its own, so large tables are split between cores. Small ones aren't, since starting the work would cost more than it saves.

Where to draw that line was a surprise. Timed alone, a table of 288 by 288 was slower when it was split. In the real model, splitting tables of that size was as fast or faster. The engine follows the real model.

## In the browser

The browser version is the same Go code compiled to WebAssembly. It runs in a Web Worker, a separate thread, so the page doesn't freeze while it writes. Go has only one thread to work with there, so the split between cores doesn't apply.

With the model included, it comes to about 1.8 MB to download. After that the story is written on your own machine, and what you type isn't sent anywhere.

## What's left out

kvetch runs one kind of model, on the processor, for one person at a time. It has no graphics card support, no training and no chat.

What remains is the part that every Llama-style model shares: cut up the text, look back, score what could come next, pick one. A model that answers questions does the same, with far more weights and different training.
