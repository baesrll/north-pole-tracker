# North Pole Tracker

A live Santa sleigh tracker for Windows, built with Electron. It runs fully offline and the map data is bundled.

**[Download for Windows](https://github.com/baesrll/north-pole-tracker/raw/main/downloads/NorthPoleTracker-Portable-1.2.0.exe)**: open the `.exe`, nothing to install. The app isn't signed, so Windows may warn you the first time: click **More info**, then **Run anyway**.

![North Pole Tracker showing Santa at the North Pole over a snowy village](docs/screenshot.png)

- 3D globe (drag to spin, scroll to zoom) or flat map, with the day/night line
- Countdown to liftoff (Dec 24, 10:00 UTC) and to Santa's return home
- 647 stops in 200+ countries, timed for local midnight from UTC+13 west to UTC-11
- Live counters: gifts, cookies, distance, speed, stops, reindeer energy
- Santa Radio: scripted sleigh chatter that follows the flight, with spoken voices and a transcript
- North Pole Cam: an animated village, runway and workshop that change through the night (both are pretend)
- "When will Santa visit me?" city search with your local arrival time
- Preview mode with a time slider to watch the whole flight before Christmas Eve

## Run / build
    npm install
    npm start            # run the app
    npm run route        # regenerate app/route.js (city list & timings)
    npm run dist:win     # build dist/NorthPoleTracker-Portable-1.2.0.exe

The website version is in `website/`. Serve that folder with any static web server.

The route and timings are a playful estimate, not real flight data. Map data: Natural Earth.
