# Coffee Service Team sprint optimizer: project log

Dec 13, 2026 · Addison Funk

## Project summary

I built a decision algorithm that plans Scrum sprints under uncertainty and scores 99.5% of the theoretical best while committing to its plan before the dice are rolled. It beats a naive prioritization approach by 23% on average.

The project models the Coffee Service Team agile game: 26 user stories, 5 stakeholders, 3 sprints, and a die roll that randomly shrinks or grows each sprint's capacity. The optimizer uses expectimax search, dynamic programming and dominance pruning to balance business value against stakeholder happiness. It also accounts for cards that change velocity, change other stories' costs, or require a stakeholder threshold.

In class we planned after seeing the dice. The system plans beforehand, the way real teams commit to a sprint backlog, and ranks work into core and stretch tiers so the team knows the outcome of every scenario before the sprint begins. An [interactive simulator](https://funkbeenballing.github.io/coffee-sprint-optimizer/) runs it live in the browser with random or manual dice.

**Skills shown:** algorithm design, decision-making under uncertainty, Agile/Scrum backlog prioritization, stakeholder management modeling, JavaScript, data visualization, AI-assisted development.

## The game and its rules as modeled

The Coffee Service Team game (DUO Agility, based on the Business Value Game) runs 3 sprints. A team picks user stories from 26 cards, each with a story point cost, business value (BV) and a happiness change for 5 stakeholders: Facility Mgmt, Line Manager, Project A, Project B and Works Council.

**Velocity.** Planned velocity starts at 15 story points. A die roll changes it each sprint:

| Roll | Actual velocity |
| --- | --- |
| 1 or 2 | planned minus 2 |
| 3 or 4 | planned |
| 5 or 6 | planned plus 2 |

**Score.** From the scoresheet: cumulative BV x100, plus each stakeholder's final happiness x25. Because the formula is additive, every card has a fixed point value (for example, story 7 is worth 6 x100 + 5 x25 = 725). The real difficulty sits in the special cards and the uncertain hours.

**Card availability.** A card marked round N unlocks in sprint N and stays available afterward if it isn't done.

**Special cards (effects start the sprint after completion):**

- Story 13: every story costs +1 SP in all later sprints. A trap early, harmless in sprint 3.
- Story 14: stories 1, 6, 10, 18, 20, 21 and 22 cost 1 SP less.
- Story 16: +1 velocity for all later sprints, and story 8 drops to 3 SP.
- Story 25: +3 velocity for the next sprint only.
- Story 3 and story 19 conflict: if 3 is ever done, 19's 4 BV is subtracted.
- Story 26: only playable if Facility Mgmt happiness is at least 5 at the start of the sprint.

## Class activity vs. the algorithm: when the plan gets made

In class we played the reactive way: roll the die first, see the hours, then pick stories that fit. That is **mode B (plan after the roll)**. It is the easier problem, because the uncertainty is gone before any decision is made.

Real Scrum doesn't work that way. A team commits to a sprint backlog during sprint planning, before anyone knows whether the sprint will lose time to sick days, outages or interruptions. That is **mode A (plan before the roll)**, and it is the headline mode of this project.

In mode A the algorithm commits to a ranked sprint backlog with three tiers:

1. **Core:** stories that fit even on a bad roll (velocity minus 2). These always get done.
2. **Stretch 1:** stories that get done on a normal roll.
3. **Stretch 2:** stories that only get done on a lucky roll.

The team then works the list top to bottom and skips any story that no longer fits the remaining hours.

The value of the system is that the thinking happens before the sprint starts. The team walks into the sprint already knowing what gets done in each of the three outcomes, and it never has to re-plan under pressure. Mode B is kept in the simulator as a benchmark: it shows the most any team could score with perfect knowledge, and the gap between A and B is the measured cost of uncertainty.

## Algorithm design

The optimizer is an **expectimax search**: at each sprint it weighs every choice against all three equally likely dice outcomes in every later sprint, and picks the choice with the highest expected final score. Three sprints with three outcomes each gives exactly 27 dice sequences, so every result below is exact, not sampled.

**Key techniques**

- **Final sprint as a knapsack.** With no future to protect, sprint 3 is a 0/1 knapsack (maximize points within the hours), solved exactly with dynamic programming. The story 3 / story 19 conflict is handled by solving two variants and keeping the better one.
- **Dominance pruning.** A "plain" story (positive value, no special effect, can't block story 26) that still fits in leftover hours should always be done now, because unused hours are lost. The search only considers plans that are full in this sense. Brute-force checks on 4 sprint-2 states returned identical values with and without pruning.
- **Memoization.** Many paths reach the same set of completed stories. Each state's value is cached and reused.
- **Opening book.** The sprint 1 decision is the same for every game, so it is computed once offline (about 3.5 minutes in Node.js) and stored, like a chess engine's opening book. Sprints 2 and 3 are solved live in the browser in under a second.
- **Mode A plan search.** Candidate cores are ranked, each is extended with stretch stories, and every resulting ranked list is scored by simulating all three rolls with the top-down execution rule.
- **Baseline.** A naive "highest BV per story point" picker shows what a sensible but non-optimized team scores.

**One bug caught in testing:** the first version enumerated plans that were full at the high roll and reused them for lower rolls, which silently dropped valid low-roll plans. Enumerating each roll outcome separately raised the optimal expected score from 7,119 to 7,392.

## Results

Committing to a plan before the roll (mode A) captures 99.5% of the perfect-information score and beats a naive team by about 1,370 points on average. Scores below are exact averages over all 27 equally likely dice sequences.

| Strategy | Average score | Worst game | Best game | vs. perfect information |
| --- | --- | --- | --- | --- |
| A: plan before roll (the system) | 7,354 | 6,825 | 7,550 | 99.5% |
| B: plan after roll (class method) | 7,392 | 6,950 | 7,600 | benchmark |
| Naive: highest BV per SP, after roll | 5,984 | 5,175 | 6,650 | 81.0% |

The cost of uncertainty is only 38 points per game. Even though mode A commits before seeing the dice, it gives up almost nothing.

**Sprint 1 plan the algorithm commits to (mode A):**

| Rank | Story | SP | Tier |
| --- | --- | --- | --- |
| 1 | #11 Coffee service is cheap | 2 | Core |
| 2 | #19 Usage reports per machine/project | 2 | Core |
| 3 | #9 Good quality coffee | 2 | Core |
| 4 | #23 See roast/amount per employee | 2 | Core |
| 5 | #14 Cloud-based machine OS | 3 | Core |
| 6 | #16 Onsite mechanic | 2 | Core |
| 7 | #5 Adjust coffee strength | 2 | Stretch 1 |
| 8 | #18 Share coffee reviews | 2 | Stretch 2 |

**What the algorithm learned (strategy insights)**

- **Invest early.** Story 16 (+1 velocity) and story 14 (cheaper stories) are worth 0 BV but are taken in sprint 1, because they pay back over two later sprints.
- **Unlock story 26 on purpose.** Stories 11 and 19 lift Facility Mgmt happiness to 5, which unlocks story 26 (725 points) in sprint 2.
- **Delay the trap.** Story 13 (+1 SP on everything later) is saved for sprint 3, when its penalty no longer matters.
- **Avoid self-sabotage.** Story 3 is only taken with spare hours at the end, because doing it erases story 19's 400 BV points.
- **Skip robot Marvin.** Story 25 costs 4 SP to gain 3 SP next sprint, a net loss, so the optimizer never picks it.
- **Engagement is balanced.** In a typical game (dice 3-3-3, score 7,475) 4 of 5 stakeholders finish strongly positive. Facility Mgmt ends near zero after taking the hit from the velocity investments.

## Phase 2: UI design

Phase 2 turned the simulator from a results page into something you watch play out. The goal was to make the core idea, committing to a plan before the dice are rolled, visible instead of just explained.

**Prompt that started Phase 2:**

> Let's make it a little more interactive. Let's come up with some animations for when we roll.

**What changed**

- **Dice tray.** The dropdowns were replaced with 3 physical-looking dice, one per sprint. Click a die to set its face for manual input, or hit Roll random.
- **Sprint-by-sprint playback.** Each sprint now plays in order: the sprint card lights up, its die tumbles and lands, and the velocity effect pops in as a colored badge (red for minus 2, green for plus 2).
- **The plan shows before the roll.** In mode A, the ranked backlog appears first as dashed "queued" cards under a *Plan locked before the roll* label, and only then does the die roll. In mode B the die rolls first and stories appear after, so the difference between the two modes is something you can see.
- **Story execution.** The team works the list top-down. Each story is highlighted as it's attempted, turns green and fills the hours bar if it fits, or shakes red and is marked skipped if it doesn't.
- **Live scoring.** The score counts up after each sprint, the scoresheet fills in row by row, and the stakeholder happiness bars grow as the game goes.
- **Context.** The chart of all 27 games highlights where your game landed once it finishes.

**Capacity gauge (follow-up prompt: "some kind of animation for the planned vs actual SP to make that more visible")**

- Each sprint has a gauge on a fixed 21 SP scale with a dashed *planned* marker, so all 3 sprints can be compared at a glance.
- When the die lands, the big capacity number ticks from planned to actual. It turns green with a "lucky roll" badge on a gain or red with a "rough sprint" badge on a loss.
- The gauge grows into a green bonus zone or shrinks back, leaving red striped "lost hours" behind the planned line.
- Each completed story drops into the gauge as a labeled block sized to its story points. A story that doesn't fit flashes red over the remaining space before it's skipped.

**Design decisions**

- **Skip animation** button for anyone who just wants the result; a full game plays in about 10 to 15 seconds.
- **Accessibility:** animations turn off automatically for users with reduced-motion settings, and the dice and buttons have keyboard focus outlines.
- **Same engine, new presentation.** The algorithm and results are unchanged. Every animation replays the solver's actual decisions, so what you see is what the optimizer chose.
- Tested in a headless browser with no console errors, including skipping mid-game.

## Build log and key prompts

| Date | Step | Detail |
| --- | --- | --- |
| 2026-12-13 | Kickoff prompt | Shared the slides, handout and 26 story cards. Asked for an algorithm that maximizes story points and stakeholder engagement under dice-driven time, viewable in an HTML simulator with random or manual dice, plus a running doc for submission and LinkedIn. |
| 2026-12-13 | Clarifying questions | Claude asked 4 questions before building: which velocity table, when the plan is committed, how to weigh BV vs engagement, and how card rounds unlock. |
| 2026-12-13 | Decisions | Handout dice rule (15 plus or minus 2). Both planning modes, with mode A as the headline. Scoresheet formula. Cards unlock by round and carry forward. |
| 2026-12-13 | Engine v1 | Full expectimax by subset enumeration. Too slow: about 75 million sprint-2 combinations. |
| 2026-12-13 | Engine v2 | Sprint 3 solved as a knapsack, dominance pruning, memoization, offline opening book for sprint 1. |
| 2026-12-13 | Bug fix | Low-roll plans were being dropped. Fixed by enumerating each roll separately; the optimum rose from 7,119 to 7,392. |
| 2026-12-13 | Verification | Pruning checked against brute force on 4 states (identical). One game re-scored by hand (7,475, matches). Page tested in a headless browser with no errors. |
| 2026-12-13 | Published | [Interactive simulator](https://funkbeenballing.github.io/coffee-sprint-optimizer/) |

**Kickoff prompt (lightly edited):**

> We have to build a simulation algorithm project. I am going to provide a set of cards that have story points. We want to maximize the amount of story points we can get under the constraints of three outcomes based on a dice roll, which determines the time allotted each round. Some cards have special effects and others have thresholds needed with stakeholders before they can be completed. The goal is to maximize not only story points but also stakeholder engagement. Build the algorithm and put it into an HTML artifact where I can view the simulation run with a randomizer or my own dice inputs.

**Direction on planning mode (verbatim intent):**

> Do both, but for the final output use plan-before-roll. Write about how during the class activity we used plan-after-roll, and what makes the system valuable is that the work is done beforehand.

## Assumptions and open questions

- Card effects start the sprint after the card is done (the cards say "next" or "upcoming" sprints).
- Story 14 can drop a 1 SP story (6, 22) to 0 SP. If the class rules set a 1 SP floor, results shift slightly.
- Story 13's +1 and story 14's -1 stack; story 8 with 16 and 13 done costs 4.
- Story 26's gate uses Facility Mgmt happiness at the start of the sprint, as printed.
- No partial credit: a story either fits the remaining hours or isn't done.
- Open question: should negative stakeholder happiness carry an extra penalty? The scoresheet doesn't apply one, so the optimizer will let Facility Mgmt dip slightly to fund velocity investments.
- Open question: mode A's plan search is heuristic (ranked cores plus stretch extensions). Its 7,354 average is an exact evaluation of that policy, but a wider search could find a few more points.
