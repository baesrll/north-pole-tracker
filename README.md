# Midnight Tracker

A New Year countdown that follows midnight around the world, as a website and a Windows app.

**[Open the website](https://baesrll.github.io/north-pole-tracker/)**

**[Download for Windows](https://github.com/baesrll/north-pole-tracker/raw/main/downloads/MidnightTracker-Portable-2.1.0.exe)**: open the `.exe`, nothing to install. The app isn't signed, so Windows may warn you the first time: click **More info**, then **Run anyway**.

![Midnight Tracker counting down to New Year over a city skyline](docs/screenshot.png)

- Big countdown to midnight in your own time zone, with fireworks
- Globe or flat map that turns gold as the New Year moves west, from Kiritimati (UTC+14) to Baker Island (UTC-12)
- 690 places in 38 time zones, with a search for any city's midnight
- Preview the whole night with a time slider
- Links to live webcams in nine cities. They open on the operators' websites or YouTube channel (EarthCam and SkylineWebcams) and need internet; the rest of the app works offline

## Run / build
    npm install
    npm start            # run the app
    npm run places       # regenerate website/places.json
    npm run dist:win     # build dist/MidnightTracker-Portable-2.1.0.exe

`npm run art` redraws the skyline and icon, and needs Playwright and Python 3.

The app shows the files in `website/`, so there is one copy of the code. To swap a webcam, edit `website/cams.js`. Add an `hls` link there to play an HLS (`.m3u8`) stream on the public website, using [hls.js](https://github.com/video-dev/hls.js) (Apache 2.0).

The public website is served from the `gh-pages` branch. After changing `website/`, run `git subtree split --prefix=website -b gh-pages` and push that branch.

## The Santa version
This project began as North Pole Tracker, a Santa tracker for Christmas Eve. Its code is at [commit c934ae5](https://github.com/baesrll/north-pole-tracker/tree/c934ae5), with [the last Windows app](https://github.com/baesrll/north-pole-tracker/raw/c934ae5/downloads/NorthPoleTracker-Portable-1.2.0.exe).

Map data: Natural Earth. Fonts: Limelight and Outfit (SIL Open Font License).
