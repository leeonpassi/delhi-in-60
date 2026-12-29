# Delhi in 60 Seconds

Drive a green auto from India Gate to T3 in a fictional 60-second sprint. Open index.html directly, or serve this folder as a GitHub Pages site. No install, keys, network calls or external art. Use left/right arrows or tap the on-screen controls. Escape pauses. Share copies your score locally where clipboard access is available.

Each gold coin earns ₹50. Each bus costs ₹20, with a zero floor on the displayed total. Lanes are judged when traffic centers cross your auto’s center. A streak adds 13 pixels/second per coin up to six coins. After four, some rows have two buses. Missing a coin clears the bonus. This is a rule-based adaptive arcade game, with no trained model. The city route and driving physics are stylized.

Run `node test.cjs` for deterministic simulation checks. The browser uses a monotonic clock, short substeps and automatic pause on tab hide. Scores are client-side and unsuitable for competitive rankings.
