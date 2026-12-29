# Delhi in 60 Seconds

Drive a green auto from India Gate to T3 in a fictional 60-second sprint. Open index.html directly, or serve this folder as a GitHub Pages site. No install, keys, network calls or external art. Use left/right arrows or tap the on-screen controls. Escape pauses. Share copies your score locally where clipboard access is available.

Each gold coin earns ₹50. Each traffic collision costs ₹20, with a zero floor on the displayed total. Lanes are judged when traffic centers cross your auto’s center. A streak adds 13 pixels/second per coin up to six coins. After four, some rows have two buses. Missing a coin clears the bonus. This is a rule-based adaptive arcade game, with no trained model. The city route and driving physics are stylized.

Run `node test.cjs` for deterministic simulation checks. The browser uses a monotonic clock, short substeps and automatic pause on tab hide. Scores are client-side and unsuitable for competitive rankings.

## Daily run and combos

Choose **Daily run** to play the same seeded sequence of coin lanes as everyone using that UTC date. The coin order is fixed, but your streak changes speed and whether extra buses appear. **Free ride** randomizes each run. Swipe horizontally on the road, use arrows or tap. Pause and choose Menu to leave the run.

Collect five consecutive coins for an additional ₹100 and one shield. Each further multiple of five renews the shield without stacking it. The next bus collision consumes the shield instead of charging ₹20. A miss or collision breaks the streak. The route passes India Gate, an elevated metro and the terminal as sunset fades into night. Daily and free bests are stored separately in local browser storage when available. Clearing site data clears your records. No analytics or accounts.

The road uses perspective projection with the scoring line fixed at y=534. Taxis and buses have the same penalty. Bilingual signs, dusk showers and local transit details are original stylized scenery. Routes and service numbers are illustrative. Horizontal gestures capture one pointer. A cancelled swipe leaves your lane unchanged. Interruptions over 750 ms automatically pause a run.
