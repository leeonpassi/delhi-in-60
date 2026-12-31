# Delhi in 60 · A year on three wheels

## In plain words

A 3D browser game: drive an auto-rickshaw past twelve Delhi landmarks while the seasons change. One full trip takes a minute.

## Start here

Open `index.html` in a browser with hardware acceleration. Run the tests with `node test.cjs`.

## What is in this folder

| File | What it does |
|---|---|
| `index.html, style.css` | The page and its look |
| `engine.js` | Game rules: months, places, steering, collisions, score |
| `city.js` | Builds the 3D landmarks |
| `street.js` | Draws the 3D road and camera |
| `game.js` | Connects controls and screen to the rules |
| `vendor/` | Three.js 3D library with its license |
| `test.cjs` | Tests for the game rules |

## Details

[Drive the city](https://leeonpassi.github.io/delhi-in-60/)

A full-window third-person WebGL driving game. Open index.html in a modern hardware-accelerated browser, or serve this folder with `python3 -m http.server 8080`. No account, external API or build step. The ⛶ button requests fullscreen where supported.

## Choose your trip

- **Drive the year** compresses 12 months into 60 seconds. A fixed cruise carries the auto through 12 districts, each lasting five seconds. Steer left or right around 24 roadside encounters. A clear pass earns 50 points and an impact costs 20, with a zero floor. The maximum is 1,200.
- **Daily challenge** seeds obstacle placement by the current UTC date. Replay repeats the seed. Local best scores are stored on your device. Copy score uses the clipboard.
- **Explore freely** starts from the selected district and month. Accelerate with W or ↑ and brake with S or ↓. On touchscreens hold Go or Brake. Each 110-metre segment advances the calendar. Pause to jump to another stop.
- **Landmark view** or L suspends driving for a close view of the current stop and a civic note. Drag to orbit, then resume. While driving, A/D, arrows, swipes and on-screen buttons steer. P or Escape pauses.

## Route

The loop links Kartavya Path / India Gate, Raisina Hill / Rashtrapati Bhavan, Connaught Place, Chandni Chowk / Jama Masjid, Old Delhi / Red Fort, East Delhi / Akshardham, Nizamuddin / Humayun’s Tomb, Kalkaji / Lotus Temple, Mehrauli / Qutub Minar, Jor Bagh / Safdarjung’s Tomb, Rajouri Garden and Palam / T3.

This is a stylized, compressed three-lane circuit. Building scale, road layout and distances are fictional. The game does not model real access to protected sites. The 3D models are constructed from original procedural geometry. Traffic hazards are staged and the simulation uses deterministic rules.

## Environment

The calendar draws on [Delhi Tourism’s seasonal overview](https://delhitourism.gov.in/aboutus/seasons_of_delhi.html) and [CAQM’s winter air pollution explanation](https://caqm.nic.in/FileUploadDomain/WebsiteDocument/Home/News/AQI%20Report%20V5%20Final637d7a8a-8dad-44fb-9c8c-8be0dfe42839.pdf#page=12). Winter haze shortens sightlines, summer dust changes lighting, and monsoon rain slows steering. Waterlogging, tankers, damaged roads, waste, construction and queues are illustrative scenarios. Weather, visibility and street conditions are synthetic. No live AQI, mapping, routing or weather service is used.

## Engineering

Run `node test.cjs` to check calendar progression, the 24 encounters, braking, steering, collision accounting, seeded runs and the exploration loop. The renderer groups repeated geometry into instanced meshes. The simulation advances in substeps up to 1/60 second and pauses on hidden tabs. Three.js 0.160.1 is vendored under its [MIT license](vendor/three-LICENSE.txt). The previous 2D game remains in Git history at b3da0a9.
