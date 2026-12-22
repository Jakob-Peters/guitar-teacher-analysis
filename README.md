# Guitar teacher & analysis

A guitar teacher that runs in your browser. It watches your fretboard through the webcam, listens through the microphone, and draws the notes you should play on top of your own guitar.

Built for fun, mostly by talking to an AI. Open source, no accounts, no tracking, nothing leaves your computer.

## What it does

- **Fretboard overlay**: mark your fretboard once and the app follows it as you move, showing scales and chord shapes on the camera picture.
- **Finger tracking**: sees where your fingers are and which frets they are on.
- **Tuner and note detection** through the microphone.
- **Backing band**: drums, bass and chords in a few styles, so you can practise scales over something.
- **Lessons**: from tuning and first chords up to more advanced theory.
- **Songs**: paste a chord sheet, pick the fingering you want for each chord, and play along with the band.

## Run it

You need Python 3 (already on a Mac) and a recent Chrome, Edge or Safari.

```bash
git clone https://github.com/Jakob-Peters/guitar-teacher-analysis.git
cd guitar-teacher-analysis
python3 -m http.server 8765
```

Then open http://localhost:8765. It has to be `localhost`; the browser will not give camera access to a file opened directly.

## Use it

1. Press **Turn on camera** and allow access.
2. Click the four corners of the fretboard in the order the app asks: nut and 12th fret, thick-string side and thin-string side. Roughly is fine; it snaps to the real frets.
3. Pick a scale or chord on the right. The dots appear on your guitar and on the fretboard diagram below.
4. Press **Turn on microphone** at the bottom left for the tuner, and **Start the band** (or Space) for backing.

If the outline turns red, the app has lost the neck. Show the whole neck, nut included, and it locks on again. Press **C** to mark the fretboard again.

For songs, go to **Songs**, press **Add a song**, paste a chord sheet and press **Read the chords**. Step through the versions of each chord with the arrows under it.

## Good to know

- Works best with the neck fully in view, in decent light, at a steady distance.
- Light and dark mode: the round button at the top right. It follows your system setting until you choose.
- The hand-tracking model (Google's MediaPipe) and the fonts load from the internet; your camera and microphone are processed on your own machine.
- No build step and no dependencies. It is plain HTML, CSS and JavaScript.
- This is a hobby project. Expect rough edges.

## Licence

MIT. See [LICENSE](LICENSE). Do what you like with it.
