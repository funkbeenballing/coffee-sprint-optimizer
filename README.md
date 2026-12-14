# Coffee Service Team Sprint Optimizer

**An algorithm that plans Scrum sprints before the dice are rolled, and still scores 99.5% of the perfect-information best.**

**[Play the live simulator](https://funkbeenballing.github.io/coffee-sprint-optimizer/)** · [Project write-up](docs/project-log.md)

![Simulator demo: the plan locks, the die rolls, capacity changes and stories fill the sprint](docs/demo.gif)

## The problem

The Coffee Service Team game is an agile classroom exercise. A team has 3 sprints to complete user stories from 26 cards. Each card has a story point cost, a business value (BV) and a happiness effect on 5 stakeholders. Every sprint a die roll changes the team's capacity:

| Roll | Velocity |
| --- | --- |
| 1 or 2 | planned minus 2 |
| 3 or 4 | planned |
| 5 or 6 | planned plus 2 |

Score = cumulative BV x100 + each stakeholder's final happiness x25. Some cards change future velocity or story costs, one conflicts with another, and one is locked until Facility Management is happy enough.

## The approach

In class we rolled first and then picked stories. Real teams don't get that luxury: they commit to a sprint backlog before they know how the sprint will go. This optimizer does the same.

- **Plan before the roll (mode A, the headline).** The algorithm commits to a ranked backlog split into tiers. *Core* stories fit even a bad roll, *stretch 1* stories get done on a normal roll, and *stretch 2* only on a lucky roll. The team works the list top-down.
- **Plan after the roll (mode B, the class method).** Kept as a benchmark: the best any team can expect with perfect information.
- **Naive baseline.** Highest BV per story point first.

Under the hood:

- **Expectimax search** over every dice outcome in every sprint (3 x 3 x 3 = 27 equally likely sequences, so every result is exact, not sampled).
- **Dynamic programming** solves the final sprint as a 0/1 knapsack.
- **Dominance pruning** drops plans that leave free hours unused for a story with no downside, verified identical to brute force on test states.
- **Memoization** of states reached by different paths.
- **Opening book:** the sprint 1 decision is the same in every game, so it is computed once offline (about 4 minutes) and stored. Sprints 2 and 3 are solved live in the browser.

## Results

| Strategy | Average score | Worst game | Best game | vs. perfect information |
| --- | --- | --- | --- | --- |
| Plan before roll (mode A) | 7,354 | 6,825 | 7,550 | 99.5% |
| Plan after roll (mode B) | 7,392 | 6,950 | 7,600 | benchmark |
| Naive baseline | 5,984 | 5,175 | 6,650 | 81.0% |

What the optimizer learned:

- **Invest early:** take the 0 BV velocity and cost-reduction cards (16, 14) in sprint 1, because they pay back over two sprints.
- **Unlock on purpose:** stories 11 and 19 lift Facility Management to the threshold that unlocks story 26.
- **Delay the trap:** story 13 adds +1 SP to everything afterward, so it waits for sprint 3.
- **Skip the robot:** story 25 costs 4 SP to gain 3 SP next sprint, a net loss.

## Repository layout

```
index.html                     Self-contained simulator (what GitHub Pages serves)
src/engine.js                  The algorithm: rules, solvers, simulation
src/template.html              Simulator UI before the engine and data are inlined
scripts/build-opening-book.js  Offline sprint 1 solve + exact results for all 27 sequences
scripts/assemble.js            Inlines engine + data into index.html
data/                          Precomputed opening book and results
docs/project-log.md            Full write-up: rules, design, results, build log with prompts
```

Rebuild from scratch (Node.js 18+):

```
node scripts/build-opening-book.js
node scripts/assemble.js
```

## Modeling assumptions

- Card effects start the sprint after the card is completed.
- Card 14 can reduce a 1 SP story to 0 SP.
- No partial credit: a story either fits the remaining hours or is not done.
- No extra penalty for negative stakeholder happiness (none on the official scoresheet).

## Built with AI assistance

Developed with Claude (Anthropic) as a pair programmer. I set the requirements, rules interpretation and design direction; the build log in [docs/project-log.md](docs/project-log.md) records the prompts and decisions.

## Credits and license

The Coffee Service Team game, its user story cards and scoresheet were developed by the **DUO Agility team** and are licensed under [Creative Commons Attribution-ShareAlike](https://creativecommons.org/licenses/by-sa/4.0/). The game is roughly based on the **Business Value Game** by Vera Peters and Pascal Van Cauwenberghe. The story card data in `src/engine.js` is a derivative of that work and is shared under the same CC BY-SA license.

All other code is released under the MIT License (see [LICENSE](LICENSE)).

Addison Funk · Marquette University, HR and Information Systems
