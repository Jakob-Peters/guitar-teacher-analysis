// The course. show = what goes on the fretboard, band = backing track, drill = something the microphone can check.
// drill.notes is a list of string:fret pairs (string 0 = low E). drill.chords is a list of chord names.
export const LEVELS = ['First steps', 'Finding your feet', 'Intermediate', 'Advanced', 'Expert', 'Know-how'];

export const LESSONS = [
  // ---------- First steps ----------
  { id: 'tune', level: 0, title: 'Strings, names and tuning',
    body: `<p>The strings are numbered 6 (thickest, nearest your face) to 1 (thinnest). Open, they sound <b>E A D G B E</b>, low to high. A common way to remember: Eddie Ate Dynamite, Good Bye Eddie.</p>
<p>Tune every time you pick up the guitar. Turn on the microphone, play one open string and watch the needle below: left of centre is flat (tighten), right is sharp (loosen). Tune <i>up</i> to the note; if you overshoot, go below and come back up, so the string holds.</p>
<p>Standard pitches are E2 82.4 Hz, A2 110 Hz, D3 146.8 Hz, G3 196 Hz, B3 246.9 Hz and E4 329.6 Hz.</p>`,
    drill: { notes: '0:0 1:0 2:0 3:0 4:0 5:0', say: 'Play each open string, thickest to thinnest.' } },
  { id: 'fretting', level: 0, title: 'Holding, fretting and picking',
    body: `<p>Sit upright with the guitar's waist on your right leg and the neck angled slightly up. Keep the fretting thumb behind the neck, roughly opposite your middle finger, and the wrist loose.</p>
<p>Press with the <b>tip</b> of the finger, <b>just behind the fret wire</b>, not in the middle of the fret. That spot needs the least pressure and gives the cleanest note. Use only as much force as stops the buzz: squeezing harder makes you slower and sore.</p>
<p>Hold the pick between the pad of the thumb and the side of the index finger with a few millimetres showing. Fingers are numbered 1 (index) to 4 (little finger). In first position each finger owns one fret.</p>`,
    show: { root: 'E', scale: 'Major', frets: [1, 4] },
    drill: { notes: '5:1 5:2 5:3 5:4 5:3 5:2 5:1', say: 'One finger per fret on the thinnest string, up and back.' } },
  { id: 'em-am', level: 0, title: 'First chords: E minor and A minor',
    body: `<p>A chord box is the neck stood upright: vertical lines are strings (thickest on the left), horizontal lines are frets, dots are fingers, a circle is an open string and a cross is a string you leave out.</p>
<p><b>Em</b> uses two fingers and all six strings. <b>Am</b> uses three and five strings: start the strum from the A string. Move from Em to Am by keeping the hand shape and shifting it one string towards the floor, then adding the first finger.</p>
<p>Strum each chord once, then pick the strings one at a time. A dead string usually means a neighbouring finger is leaning on it: arch that finger more.</p>`,
    show: { root: 'E', chord: 'm' }, drill: { chords: 'Em Am', rounds: 4 } },
  { id: 'a-d-e', level: 0, title: 'A, D and E: three chords, hundreds of songs',
    body: `<p>A, D and E are chords I, IV and V in the key of A, the most used trio in popular music. With them you can play most blues and a large share of folk, country and early rock.</p>
<p>Notice the <b>anchor finger</b>: your first finger can stay on the G string for all three (fret 2 for A and D, fret 1 for E). Slide it instead of lifting it and the other fingers find their places around it.</p>
<p>Play four slow down-strums on each chord along with the band, and change on beat one even if the chord is not perfect yet. Keeping time matters more than a clean chord at this stage.</p>`,
    show: { root: 'A', chord: '' }, band: { chords: 'A D A E', style: 'Rock', bpm: 70 }, drill: { chords: 'A D E', rounds: 4 } },
  { id: 'strum', level: 0, title: 'Strumming and counting',
    body: `<p>Count each bar "1 and 2 and 3 and 4 and". Your hand swings like a pendulum the whole time: <b>down on the numbers, up on the "ands"</b>. You make rhythms by choosing which swings touch the strings, never by stopping the hand.</p>
<p>Start with four down-strums. Then try the most useful pattern there is: <b>down, down-up, up-down-up</b> (1, 2 &amp;, &amp; 4 &amp;). The hand still goes down on beat 3, it just misses the strings.</p>
<p>Use the metronome at 60 to 70 and tap your foot. If it falls apart, mute the strings with the fretting hand and practise the strumming hand alone.</p>`,
    show: { root: 'E', chord: 'm' }, band: { chords: 'Em', style: 'Metronome', bpm: 66 } },
  { id: 'g-c', level: 0, title: 'G and C',
    body: `<p><b>G</b> and <b>C</b> are the two stretchiest open chords. For C, play five strings and let the first finger's tip also touch nothing but its own string: the open G and high E must ring. For G, use fingers 2, 1 and 3 (or 3, 2 and 4, which makes the change to C easier later).</p>
<p>With G, C, D and Em you have the I, IV, V and vi chords of G major. The order <b>G, D, Em, C</b> is the famous "four chords" progression.</p>
<p>Changing to C is the first hard change for most players. Practise landing the third finger first, since it is the root and the first string you strum.</p>`,
    show: { root: 'G', chord: '' }, band: { chords: 'G D Em C', style: 'Rock', bpm: 72 }, drill: { chords: 'G C D Em', rounds: 3 } },
  { id: 'changes', level: 0, title: 'Faster chord changes',
    body: `<p>Chord changes, not chords, are what hold beginners back. Three habits fix them:</p>
<ul><li><b>Move all fingers together</b>, as one shape, not one after the other. Practise "air changes": form the shape just above the strings, then land it.</li>
<li><b>Keep anchor fingers down</b> and slide fingers that stay on the same string.</li>
<li><b>Look ahead</b>: think of the next chord during the last beat of the current one. The last up-strum of a bar can be on open strings while you move.</li></ul>
<p>The standard test is one-minute changes: pick two chords and count the changes in 60 seconds. Thirty a minute is enough to play songs; sixty is fluent. The drill below times you.</p>`,
    show: { root: 'G', chord: '' }, drill: { chords: 'G C', rounds: 15 } },
  { id: 'dm-f', level: 0, title: 'D minor and the F chord',
    body: `<p><b>Dm</b> completes the eight open chords every beginner course aims for: A, D, E, Am, Dm, Em, C and G.</p>
<p><b>F</b> is the first chord with a barre: the first finger flattens across two strings at fret 1. Roll the finger slightly onto its bony edge and keep it close to the fret wire. If it will not ring yet, play <b>Fmaj7</b> instead (lift the barre and let the thin E string ring open). It works in nearly every song that asks for F.</p>
<p>C, Am, F and G are chords I, vi, IV and V of C major.</p>`,
    show: { root: 'F', chord: 'maj7' }, band: { chords: 'C Am F G', style: 'Ballad', bpm: 72 }, drill: { chords: 'C Am F G', rounds: 3 } },

  // ---------- Finding your feet ----------
  { id: 'power', level: 1, title: 'Power chords and palm muting',
    body: `<p>A power chord has only a root and a fifth (written E5, A5), so it is neither major nor minor and stays clear under distortion. The shape is the same everywhere: first finger on the root on string 6 or 5, third finger two frets up on the next string. Add the little finger under it for a thicker three-note version.</p>
<p>The root names the chord, so learning the notes on the two thickest strings gives you every power chord. Mute the strings you are not playing with the underside of the first finger.</p>
<p><b>Palm muting</b>: rest the edge of the picking hand on the strings right where they leave the bridge and play down-strokes for the tight "chug" of rock rhythm.</p>`,
    show: { root: 'A', chord: '5' }, band: { chords: 'A5 A5 C5 D5', style: 'Rock', bpm: 96 } },
  { id: 'sevenths-blues', level: 1, title: 'Seventh chords and the 12-bar blues',
    body: `<p>A dominant seventh chord adds a flattened seventh to a major chord, which gives it the restless sound of the blues. <b>A7, D7 and E7</b> are each made by lifting one finger from the open chord or adding one.</p>
<p>The <b>12-bar blues</b> is a fixed form: four bars of I, two of IV, two of I, then V, IV, I and V. In A that is A7 x4, D7 x2, A7 x2, E7, D7, A7, E7. Thousands of songs use exactly this.</p>
<p>The feel is a <b>shuffle</b>: each beat is split long-short, like a heartbeat, instead of into two equal halves. Start the band and strum along, counting the twelve bars until you can feel where the changes fall without counting.</p>`,
    show: { root: 'A', chord: '7' }, band: { prog: '12-bar blues', style: 'Blues shuffle', bpm: 84 }, drill: { chords: 'A7 D7 E7', rounds: 3 } },
  { id: 'pent1', level: 1, title: 'The minor pentatonic scale, shape 1',
    body: `<p>If you learn one scale, make it this one. The minor pentatonic has five notes (root, b3, 4, 5, b7) and none of them clash badly with any chord in a blues or a minor key, which is why most rock and blues solos live in it.</p>
<p>Shape 1 in A starts with the first finger at fret 5 of the low E string and has two notes on every string. Use fingers 1 and 4 on the frets 5 and 8 pairs, and 1 and 3 on the 5 and 7 pairs. The red dots are the root, A: the notes to land on.</p>
<p>Play it up and down slowly with alternate picking (down, up, down, up), then start the band and make up short phrases of three or four notes with gaps between them.</p>`,
    show: { root: 'A', scale: 'Minor pentatonic', frets: [5, 8] }, band: { prog: 'Minor blues', style: 'Blues shuffle', bpm: 80 },
    drill: { notes: '0:5 0:8 1:5 1:7 2:5 2:7 3:5 3:7 4:5 4:8 5:5 5:8', say: 'Shape 1, lowest note to highest.' } },
  { id: 'legato', level: 1, title: 'Hammer-ons, pull-offs and slides',
    body: `<p>These three techniques let the fretting hand sound notes without picking each one, which makes lines smoother and faster.</p>
<ul><li><b>Hammer-on</b>: pick a note, then bring another finger down hard and fast onto a higher fret of the same string. Speed matters more than force.</li>
<li><b>Pull-off</b>: the reverse. Have both fingers down, then flick the higher finger off sideways (towards the floor) so that it plucks the string.</li>
<li><b>Slide</b>: pick a note and keep the pressure on while you move to another fret.</li></ul>
<p>Practise each pair of notes in pentatonic shape 1 as a hammer-on going up and a pull-off coming down. Aim for both notes to be equally loud.</p>`,
    show: { root: 'A', scale: 'Minor pentatonic', frets: [5, 8] }, band: { prog: 'One chord, minor', style: 'Drone', bpm: 70 } },
  { id: 'bends', level: 1, title: 'Bending and vibrato',
    body: `<p>Bending pushes a string sideways to raise its pitch, and it is what makes a guitar sing. Bend with the third finger and put fingers 1 and 2 behind it on the same string to help push. The movement comes from <b>rotating the wrist</b>, like turning a door knob, with the thumb hooked over the top of the neck.</p>
<p>The whole skill is <b>bending in tune</b>. A full bend rises two frets' worth (a whole tone); a half bend rises one. First play the target note two frets higher, remember it, then bend up to match it. The tuner below shows whether you arrived.</p>
<p><b>Vibrato</b> is a series of small, even bends and releases on a held note. Slow and wide sounds confident; fast and narrow sounds nervous.</p>`,
    show: { root: 'A', scale: 'Minor pentatonic', frets: [5, 8] },
    drill: { notes: '3:9 3:7 3:9', say: 'Play the E at fret 9, then bend the D at fret 7 up until it reads E.', bend: true } },
  { id: 'blues-solo', level: 1, title: 'The blues scale and your first solo',
    body: `<p>Add one note to the minor pentatonic, the flattened fifth, and you have the blues scale. Use the b5 as a passing note: slide through it or bend into it, do not stop on it.</p>
<p>A solo is a conversation, not a scale run. Three rules get you most of the way:</p>
<ul><li><b>Call and response</b>: play a short phrase, leave a gap as long as the phrase, then answer it.</li>
<li><b>Repeat yourself</b>: play the same phrase again with one note or the rhythm changed.</li>
<li><b>End on a chord note</b>: the cream dots show the notes of the chord playing now. Finishing a phrase on one of them sounds resolved.</li></ul>`,
    show: { root: 'A', scale: 'Blues', frets: [5, 8] }, band: { prog: '12-bar blues', style: 'Blues shuffle', bpm: 84 } },
  { id: 'sixteenths', level: 1, title: 'Sixteenth notes and muted strums',
    body: `<p>Split every beat in four and count "1 e and a, 2 e and a". The hand now swings down-up twice per beat: down on the number and the "and", up on the "e" and the "a".</p>
<p>Funk and pop rhythm guitar come from this grid plus <b>muted strums</b>: relax the fretting hand so that the strings are damped and the strum makes a percussive click. Keep the hand swinging through all sixteen and squeeze the chord only on the hits you want to sound.</p>
<p>Start the band on one chord and accent only beat 1 and the "and" of 2. Then move the accents around.</p>`,
    show: { root: 'E', chord: '9' }, band: { chords: 'E9', style: 'Funk', bpm: 84 } },

  // ---------- Intermediate ----------
  { id: 'barre-e', level: 2, title: 'Barre chords: the E shape',
    body: `<p>A barre chord is an open chord moved up the neck, with the first finger replacing the nut. Take an open E chord, re-finger it with fingers 2, 3 and 4, slide it up and lay the first finger across all six strings: at fret 1 it is F, at fret 3 G, at fret 5 A. The root is on string 6.</p>
<p>Lift one finger for the minor version, exactly as E becomes Em.</p>
<p>What makes barres work: place the finger <b>right behind the fret</b>, roll it slightly onto its edge, keep the thumb low behind the neck, and pull back lightly with the arm instead of squeezing with the thumb. Expect it to take a few weeks. Practise around frets 5 to 7 first, where the strings are easier to press, then work back down to F.</p>`,
    show: { root: 'A', chord: '', shape: 'E' }, band: { chords: 'A A D E', style: 'Rock', bpm: 80 }, drill: { chords: 'F G A', rounds: 3 } },
  { id: 'barre-a', level: 2, title: 'Barre chords: the A shape',
    body: `<p>The second movable shape comes from the open A chord, with the root on string 5. Barre five strings with the first finger and play the three notes two frets up with fingers 2, 3 and 4, or flatten the third finger across them. At fret 2 it is B, at fret 3 C, at fret 5 D.</p>
<p>The minor version, from open Am, is easier and very common: <b>Bm</b> at fret 2 is the chord that unlocks the keys of D and G.</p>
<p>With the E shape and the A shape you can play any major or minor chord in two places, and choose whichever is closer to where your hand already is.</p>`,
    show: { root: 'B', chord: 'm' }, band: { chords: 'Bm G D A', style: 'Rock', bpm: 80 }, drill: { chords: 'Bm G D A', rounds: 3 } },
  { id: 'notes', level: 2, title: 'Finding any note on the neck',
    body: `<p>The musical alphabet runs A to G, with a sharp or flat between every pair of letters <b>except B to C and E to F</b>, which are one fret apart. Each fret is one semitone, and fret 12 is the open string again, an octave higher.</p>
<p>Learn the natural notes on strings 6 and 5 first, since they name your barre and power chords. Then use octave shapes to find the same note elsewhere: from strings 6 or 5, go two strings thinner and two frets higher; from strings 4 or 3, go two strings thinner and three frets higher.</p>
<p>A good daily minute: pick one note and find it on every string.</p>`,
    show: { root: 'G', chord: '5', all: true }, drill: { notes: '0:3 2:5 3:0 5:3 4:8 1:10', say: 'Find G in six places.' } },
  { id: 'major', level: 2, title: 'The major scale',
    body: `<p>Almost everything in Western music theory is described relative to the major scale. Its pattern of steps is <b>whole, whole, half, whole, whole, whole, half</b> (a whole step is two frets, a half step one). From C that gives C D E F G A B.</p>
<p>The seven notes are numbered 1 to 7. When someone says a "flat third" or a "sharp fourth", they mean that degree of the major scale lowered or raised by a fret.</p>
<p>This is G major in second position: second finger starts on the root at fret 3. Say the degree numbers as you play, then improvise over the band.</p>`,
    show: { root: 'G', scale: 'Major', frets: [2, 5], labels: 'degrees' }, band: { prog: 'Pop: I V vi IV', style: 'Rock', bpm: 84 },
    drill: { notes: '0:3 0:5 1:2 1:3 1:5 2:2 2:4 2:5', say: 'One octave of G major.' } },
  { id: 'intervals', level: 2, title: 'Intervals',
    body: `<p>An interval is the distance between two notes, counted in semitones (frets). They are the atoms of scales and chords, and each has its own sound.</p>
<table><tr><th>Frets</th><th>Name</th><th>Frets</th><th>Name</th></tr>
<tr><td>1</td><td>minor 2nd</td><td>7</td><td>perfect 5th</td></tr><tr><td>2</td><td>major 2nd</td><td>8</td><td>minor 6th</td></tr>
<tr><td>3</td><td>minor 3rd</td><td>9</td><td>major 6th</td></tr><tr><td>4</td><td>major 3rd</td><td>10</td><td>minor 7th</td></tr>
<tr><td>5</td><td>perfect 4th</td><td>11</td><td>major 7th</td></tr><tr><td>6</td><td>tritone</td><td>12</td><td>octave</td></tr></table>
<p>Strings are tuned a fourth (5 frets) apart, except G to B, which is a major third (4 frets). So every shape shifts up one fret when it crosses onto the B string. That one irregularity explains why chord and scale shapes change as they move across the neck.</p>`,
    show: { root: 'A', scale: 'Major', frets: [4, 7], labels: 'degrees' } },
  { id: 'chord-building', level: 2, title: 'How chords are built',
    body: `<p>Chords are made by stacking thirds: take every other note of a scale.</p>
<ul><li><b>Major</b>: 1 3 5. <b>Minor</b>: 1 b3 5. <b>Diminished</b>: 1 b3 b5. <b>Augmented</b>: 1 3 #5.</li>
<li><b>Sevenths</b> add one more third: maj7 (1 3 5 7), dominant 7 (1 3 5 b7), m7 (1 b3 5 b7), m7b5 (1 b3 b5 b7).</li>
<li><b>Sus</b> chords replace the third: sus2 (1 2 5), sus4 (1 4 5).</li>
<li><b>Extensions</b> keep stacking: 9, 11, 13. "Add9" means a triad plus the 9 with no seventh.</li></ul>
<p>On guitar you rarely play every note. The third and the seventh define a chord's character; the fifth can usually go. Switch the fretboard to "Chord" and step through the chord types on one root to see which note changes each time.</p>`,
    show: { root: 'C', chord: 'maj7', labels: 'degrees', all: true } },
  { id: 'keys', level: 2, title: 'Keys and chord families',
    body: `<p>Build a chord on each note of a major scale, using only notes of that scale, and you always get the same pattern: <b>I ii iii IV V vi vii°</b>. Capitals are major, lower case minor. In G: G, Am, Bm, C, D, Em, F#dim.</p>
<p>This is why the same chords keep turning up together, and why musicians say "one, four, five" instead of chord names: the numbers work in every key. Most songs use I, IV, V and vi. The vi chord is the <b>relative minor</b>: the same notes with a sadder home.</p>
<p>To change key, move every chord by the same number of frets. A capo does that for you while your fingers keep the easy shapes. On the Songs page, this is what "Easier" does.</p>`,
    show: { root: 'G', scale: 'Major', frets: [0, 3] }, band: { prog: 'Fifties: I vi IV V', style: 'Ballad', bpm: 76 } },
  { id: 'caged', level: 2, title: 'CAGED: one chord, five shapes',
    body: `<p>There are five open major chord shapes: C, A, G, E and D. Each can be moved up the neck with a barre, and for any one chord they link together in that order, C-A-G-E-D, each starting where the last one ended, until they repeat at fret 12.</p>
<p>The fretboard shows every C, E and G on the neck. Find the open C shape at the nut, the A shape at fret 3, the G shape around fret 5, the E shape at fret 8 and the D shape at fret 10.</p>
<p>CAGED is a map, not a set of chords to strum: the G and D shapes are awkward as full barres. Its value is that every scale shape and arpeggio sits on top of one of these five chord shapes, so you always know where the chord notes are.</p>`,
    show: { root: 'C', chord: '', all: true, labels: 'degrees' }, band: { prog: 'One chord, major', style: 'Drone', bpm: 70 } },
  { id: 'pent5', level: 2, title: 'All five pentatonic shapes',
    body: `<p>Shape 1 is one of five that tile the whole neck. Each shape's upper notes are the next shape's lower notes, so learning them in pairs is easier than learning them one by one.</p>
<p>In A minor the shapes start at frets 5, 8, 10, 12 and 15 (or 3). Set the fretboard to "Around fret" and move through them one at a time, always finding the red roots first.</p>
<p>Then connect them: slide along one string from a note in one shape to the same finger's note in the next. Solos that travel along the neck, instead of staying in a box, sound more like singing.</p>`,
    show: { root: 'A', scale: 'Minor pentatonic' }, band: { prog: 'Minor: i bVI bIII bVII', style: 'Rock', bpm: 88 } },
  { id: 'fingerstyle', level: 2, title: 'Fingerstyle basics',
    body: `<p>The picking-hand fingers are named p (thumb), i (index), m (middle) and a (ring). The thumb looks after strings 6, 5 and 4; i, m and a take strings 3, 2 and 1.</p>
<p>Hold a C chord and play p-i-m-a-m-i as a rolling arpeggio, thumb on the root. Keep the hand still and let the fingers move from the big knuckle, plucking through the string towards the palm.</p>
<p>The next step is the alternating bass used in folk and country ("Travis picking"): the thumb plays steady quarter notes, alternating between two bass strings, while the fingers add notes in between. Practise the thumb alone until it runs without attention.</p>`,
    show: { root: 'C', chord: '' }, band: { chords: 'C Am F G', style: 'Metronome', bpm: 60 } },
  { id: 'speed', level: 2, title: 'Alternate picking and speed',
    body: `<p>Strict alternate picking means down-up-down-up no matter which string comes next. Make small movements from the wrist and let the pick only just clear the string.</p>
<p>Speed is a by-product of accuracy and relaxation. A method that works:</p>
<ul><li>Find the tempo at which you can play the passage perfectly five times in a row. That is your real tempo.</li>
<li>Raise the metronome by about 5 bpm at a time. When mistakes or tension appear, go back down.</li>
<li>Also play short <b>bursts</b>: four to six notes at the target speed, then rest. The hands learn what fast feels like without rehearsing errors.</li></ul>
<p>If the forearm tightens, stop and shake it out. Tension is the usual limit, not finger speed.</p>`,
    show: { root: 'A', scale: 'Minor pentatonic', frets: [5, 8] }, band: { chords: 'Am', style: 'Metronome', bpm: 80 } },

  // ---------- Advanced ----------
  { id: 'modes', level: 3, title: 'Modes, by sound',
    body: `<p>The seven modes are the major scale started from each of its notes. That definition is correct and not much use. A better way to hear them: compare each one with the major or minor scale <b>on the same root</b> and notice the single note that differs.</p>
<ul><li>Bright: <b>Lydian</b> is major with a #4. <b>Mixolydian</b> is major with a b7 (rock, blues, funk).</li>
<li>Dark: <b>Dorian</b> is minor with a natural 6 (Santana, funk). <b>Phrygian</b> is minor with a b2 (Spanish, metal). <b>Locrian</b> adds a b5 as well.</li></ul>
<p>A mode only sounds like itself when the harmony holds still, so practise over a one- or two-chord vamp and lean on the characteristic note. This is A Dorian over Am7 to D7: the F# is the note to listen for.</p>`,
    show: { root: 'A', scale: 'Dorian', frets: [4, 8], labels: 'degrees' }, band: { prog: 'Dorian vamp: i IV', style: 'Funk', bpm: 92 } },
  { id: '3nps', level: 3, title: 'Three notes per string',
    body: `<p>Position shapes have two notes on some strings and three on others. Three-notes-per-string (3NPS) fingerings put exactly three on every string, so the picking pattern is identical on each string and the shape covers more of the neck.</p>
<p>That regularity suits fast alternate picking, legato (pick once, hammer twice) and economy picking. There are seven shapes, one starting on each scale degree.</p>
<p>The cost is wider stretches and a diagonal path up the neck. Start with G major from fret 3: frets 3-5-7 on strings 6 and 5, 4-5-7 on strings 4 and 3, 5-7-8 on strings 2 and 1.</p>`,
    show: { root: 'G', scale: 'Major', frets: [3, 8] }, band: { prog: 'One chord, major', style: 'Drone', bpm: 80 },
    drill: { notes: '0:3 0:5 0:7 1:3 1:5 1:7 2:4 2:5 2:7 3:4 3:5 3:7 4:5 4:7 4:8 5:5 5:7 5:8', say: 'G major, three notes on each string.' } },
  { id: 'arpeggios', level: 3, title: 'Arpeggios and chord-tone soloing',
    body: `<p>An arpeggio is a chord played one note at a time. Scales tell you which notes are safe; arpeggios tell you which notes are <b>strong</b> over the chord sounding right now.</p>
<p>The method that separates melodic players from scale runners is to <b>land on a chord tone when the chord changes</b>, especially the third, which states whether the chord is major or minor. Between landings you can play anything from the scale.</p>
<p>Start the band. The cream dots follow the current chord. First play only cream notes, in time. Then connect them with one or two scale notes. Record yourself: the changes should be audible in your line even without the band.</p>`,
    show: { root: 'C', scale: 'Major', frets: [7, 10] }, band: { prog: 'Turnaround: I vi ii V', style: 'Jazz swing', bpm: 96 } },
  { id: 'triads', level: 3, title: 'Triads across the neck',
    body: `<p>A triad has three notes, so it fits on three adjacent strings, and it has three <b>inversions</b>: root at the bottom, third at the bottom or fifth at the bottom. On strings 3, 2 and 1 that gives three small shapes per chord, a few frets apart.</p>
<p>These are what rhythm guitarists in soul, funk, reggae and indie actually play: small, bright and out of the bass player's way. They also turn into lead lines easily.</p>
<p>Learn the three major shapes on the top three strings for one chord, then find the nearest inversion of the next chord instead of jumping. That closest-move habit is called voice leading.</p>`,
    show: { root: 'G', chord: '', all: true, labels: 'degrees' }, band: { chords: 'G C D C', style: 'Funk', bpm: 88 } },
  { id: 'harmonic-minor', level: 3, title: 'Harmonic and melodic minor',
    body: `<p>The natural minor scale has a b7, which makes its V chord minor and weak. Raise the seventh and V becomes a major or dominant chord that pulls strongly home. That scale is the <b>harmonic minor</b>, and its gap of three frets between b6 and 7 gives the neoclassical and Middle Eastern colour.</p>
<p>In practice: play natural minor over a minor progression and switch to harmonic minor only while the V chord sounds (E7 in the key of A minor). Its fifth mode, <b>Phrygian dominant</b>, is the same notes heard from that V chord.</p>
<p><b>Melodic minor</b> raises the sixth as well: a minor scale with a major top half. It is the basis of much jazz vocabulary, covered in the Expert lessons.</p>`,
    show: { root: 'A', scale: 'Harmonic minor', frets: [4, 8], labels: 'degrees' }, band: { prog: 'Andalusian: i bVII bVI V', style: 'Ballad', bpm: 84 } },
  { id: 'borrowed', level: 3, title: 'Borrowed chords and secondary dominants',
    body: `<p>Songs get interesting when they step outside the seven chords of the key. Two devices account for most of it.</p>
<p><b>Borrowed chords</b> come from the parallel minor: in C major, that means Fm (iv), Ab (bVI), Bb (bVII) and Eb (bIII). The move IV to iv to I is a classic, and bVII to IV to I is the backbone of rock.</p>
<p><b>Secondary dominants</b> are dominant seventh chords aimed at a chord other than I. Any chord can be approached by the dominant a fifth above it: in C, an A7 pulls towards Dm, and D7 pulls towards G. They are written V/ii, V/V and so on.</p>
<p>When soloing, treat the outside chord as a brief change of scale, or simply target its third: that one note is usually the one outside the key.</p>`,
    show: { root: 'C', scale: 'Major', frets: [7, 10] }, band: { chords: 'C A7 Dm G7', style: 'Jazz swing', bpm: 92 } },
  { id: 'techniques', level: 3, title: 'Legato, tapping, sweep and economy picking',
    body: `<ul><li><b>Legato</b>: long runs of hammer-ons and pull-offs, picking only when changing string. Evenness of volume is the whole challenge, and the pull-offs are the weak link.</li>
<li><b>Tapping</b>: a picking-hand finger hammers onto the fretboard and pulls off to notes held by the fretting hand, giving wide intervals at speed. Mute idle strings with both hands.</li>
<li><b>Sweep picking</b>: one continuous pick stroke across several strings, one note per string, to play arpeggios quickly. The fretting hand must release each note as the next sounds, or it becomes a strummed chord. Start with three-string shapes.</li>
<li><b>Economy picking</b>: alternate picking that sweeps whenever it crosses strings in the direction the pick is already moving. It pairs naturally with three-notes-per-string scales.</li></ul>
<p>All four depend on muting more than on speed. Practise them clean and slow, and with the amount of distortion you intend to use, since gain exposes every stray string.</p>`,
    show: { root: 'A', chord: 'm', all: true, labels: 'degrees' }, band: { chords: 'Am', style: 'Metronome', bpm: 70 } },
  { id: 'phrasing', level: 3, title: 'Phrasing',
    body: `<p>Listeners remember phrasing, not note choice. Borrow from singers and horn players, who have to breathe:</p>
<ul><li><b>Leave space.</b> Try a rule for one chorus: never play for longer than you rest.</li>
<li><b>Develop a motif.</b> Take three or four notes and repeat them: move them to another string set, change the rhythm, change the last note.</li>
<li><b>Vary where phrases start.</b> Most players always start on beat 1. Start on the "and" of 2, or before the bar line.</li>
<li><b>Use dynamics and articulation.</b> The same note can be picked hard, brushed, slid into, bent up to or ghosted.</li></ul>
<p>A reliable exercise: sing a phrase, then find it on the guitar. Your voice will not let you play something meaningless.</p>`,
    show: { root: 'A', scale: 'Minor pentatonic' }, band: { prog: 'Minor blues', style: 'Blues shuffle', bpm: 72 } },

  // ---------- Expert ----------
  { id: 'iiVI', level: 4, title: 'Jazz harmony: ii V I and guide tones',
    body: `<p>The ii V I is to jazz what the three-chord trick is to rock. In C: Dm7, G7, Cmaj7. Standards are largely chains of ii V Is in changing keys.</p>
<p>Comp with <b>shell voicings</b>, just root, third and seventh: they are small, clear and leave room for the bass and soloist.</p>
<p>The thirds and sevenths are the <b>guide tones</b>. Watch what they do: the seventh of Dm7 (C) falls a semitone to the third of G7 (B), and the seventh of G7 (F) falls a semitone to the third of Cmaj7 (E). A solo that follows those half-step moves outlines the harmony by itself. Play only guide tones in whole notes over the band, then decorate them.</p>`,
    show: { root: 'C', scale: 'Major', frets: [7, 10], labels: 'degrees' }, band: { prog: 'Jazz: ii V I', style: 'Jazz swing', bpm: 110 }, drill: { chords: 'Dm7 G7 Cmaj7', rounds: 3 } },
  { id: 'drop', level: 4, title: 'Drop 2 and drop 3 voicings',
    body: `<p>A four-note seventh chord stacked in thirds is nearly unplayable on guitar. <b>Drop 2</b> voicings fix that: take the second note from the top and drop it an octave. The result fits on four adjacent strings and is the standard jazz guitar voicing.</p>
<p><b>Drop 3</b> drops the third note from the top instead, giving a voicing with the bass on string 6 or 5, a skipped string and three notes above: the classic "jazz box" chord shapes.</p>
<p>Each has four inversions. Learn the four drop 2 inversions of one chord type on strings 4 to 1, then harmonise a scale with them. With maj7, m7, dominant 7 and m7b5 in all inversions, you can voice-lead any standard without moving more than a couple of frets.</p>`,
    show: { root: 'C', chord: 'maj7', all: true, labels: 'degrees' }, band: { prog: 'Turnaround: I vi ii V', style: 'Jazz swing', bpm: 100 } },
  { id: 'altered', level: 4, title: 'Altered dominants and tritone substitution',
    body: `<p>A dominant chord that is resolving can take any amount of tension. The <b>altered scale</b> (the seventh mode of melodic minor) holds all four altered notes: b9, #9, b5 and #5, plus the root, third and b7. Over G7 heading to C, play Ab melodic minor.</p>
<p>The <b>tritone substitution</b> replaces a dominant chord with the one three whole tones away: Db7 instead of G7. They share the same third and seventh, swapped, and the bass now slides down by semitones: Dm7, Db7, Cmaj7.</p>
<p>The two ideas are the same notes seen from two roots: G altered contains the Db7 chord. Resolve every altered line by step onto a chord tone of the I chord, or it sounds like a mistake rather than tension.</p>`,
    show: { root: 'G', scale: 'Altered', frets: [2, 6], labels: 'degrees' }, band: { chords: 'Dm7 G7#9 Cmaj7 Cmaj7', style: 'Jazz swing', bpm: 104 } },
  { id: 'symmetric', level: 4, title: 'Melodic minor modes and symmetric scales',
    body: `<ul><li><b>Lydian dominant</b> (melodic minor, mode 4): a dominant scale with a #4. Use it on dominant chords that do not resolve down a fifth, such as a bVII7 or a tritone substitute.</li>
<li><b>Altered</b> (mode 7): on dominants that do resolve.</li>
<li><b>Locrian natural 2</b> (mode 6): a smoother choice on m7b5 chords.</li>
<li><b>Whole tone</b>: six notes a whole step apart. Fits 7#5 chords; there are only two different whole tone scales.</li>
<li><b>Diminished</b>: alternating half and whole steps. Half-whole fits 13b9 chords, whole-half fits dim7 chords. Any pattern repeats every three frets.</li></ul>
<p>Because the symmetric scales repeat, one fingering moved up three frets (diminished) or two frets (whole tone) stays in the scale. That is the source of the sequenced "outside" lines in fusion.</p>`,
    show: { root: 'G', scale: 'Lydian dominant', frets: [2, 6], labels: 'degrees' }, band: { chords: 'G7', style: 'Funk', bpm: 96 } },
  { id: 'rhythm', level: 4, title: 'Odd metres, polyrhythm and displacement',
    body: `<p><b>Odd metres</b> are counted as groups of twos and threes: 7/8 is usually 2+2+3 or 3+2+2, and 5/4 is 3+2. Tap the groupings on your leg and accent the first of each until the bar stops feeling lopsided.</p>
<p><b>Polyrhythm</b> sets one grouping against another. Play groups of three sixteenth notes over 4/4 and the accents drift across the beat, realigning after three beats. Playing in fives or sevens over a steady pulse is the same idea, further out.</p>
<p><b>Displacement</b> repeats a phrase starting one eighth or sixteenth note later each time, so a familiar lick lands differently against the beat.</p>
<p>For all of these, keep the metronome on and your foot tapping the real pulse. The effect only exists if the listener can still feel where beat 1 is.</p>`,
    show: { root: 'E', scale: 'Minor pentatonic', frets: [12, 15] }, band: { chords: 'Em', style: 'Metronome', bpm: 80 } },
  { id: 'changes-pro', level: 4, title: 'Playing through changes',
    body: `<p>The final skill is improvising over harmony that moves through several keys, with lines that would describe the chords even unaccompanied. A way to practise any tune:</p>
<ol><li>Play the roots in whole notes, then the thirds, then the sevenths.</li>
<li>Play each arpeggio from the root, then starting from the nearest available chord tone, without shifting position.</li>
<li>Connect chord tones across each bar line by a step or half step.</li>
<li>Add approach notes: a semitone below or a scale note above each target.</li>
<li>Only then think about scales, and only to fill the gaps.</li></ol>
<p>Stay in one five-fret area for a whole chorus before moving. On the Songs page you can paste any chart and play along with it.</p>`,
    show: { root: 'C', scale: 'Major', frets: [7, 11] }, band: { chords: 'Cmaj7 A7 Dm7 G7 Em7 A7 Dm7 G7', style: 'Jazz swing', bpm: 112 } },

  // ---------- Know-how ----------
  { id: 'practice', level: 5, title: 'How to practise so that it sticks',
    body: `<p>What the research on musicians supports, and where it is thin:</p>
<ul><li><b>Quality beats hours.</b> In a study of advanced pianists, the best performers were not those who practised longest but those who stopped at each error, found its cause and slowed down just before the hard spot until it was right.</li>
<li><b>Sleep on it.</b> Returning to material after hours or a day gives fewer errors than repeating it after five minutes. Short daily sessions beat one long weekly one.</li>
<li><b>Mix things up, eventually.</b> Rotating between several tasks feels worse in the session but has shown better retention in some studies of instrumentalists and no benefit in others. Block-practise something new; interleave what you half know.</li>
<li><b>Work at the edge.</b> Deliberate practice, focused on what you cannot yet do and with feedback, explains a meaningful share of skill, though by no means all of it.</li></ul>
<p>A plan for 20 minutes: 2 tuning and warm-up, 5 on one technique with the metronome, 5 on a chord change or scale you find hard, 8 playing a song or improvising. End with something you enjoy.</p>`,
    },
  { id: 'physics', level: 5, title: 'How the guitar works',
    body: `<p>A string's pitch depends on its length, tension and weight. Halve the length and the frequency doubles: that is the 12th fret, exactly halfway along the string.</p>
<p>Western tuning divides the octave into twelve equal steps, each a frequency ratio of the twelfth root of two (about 1.0595). Fret <i>n</i> sounds at f = f<sub>open</sub> x 2<sup>n/12</sup>, and sits at a distance L x (1 - 2<sup>-n/12</sup>) from the nut, where L is the scale length (648 mm on a Stratocaster, 628 mm on a Les Paul). That is why frets get closer together, and it is how this app works out where the frets are from two points on your neck.</p>
<p><b>Harmonics</b>: touch a string lightly above fret 12, 7 or 5 and you get the octave, octave plus fifth, and two octaves: the string vibrating in halves, thirds and quarters.</p>
<p><b>Setup</b> affects how hard the guitar is to play. Action is the string height; too high makes barres needlessly difficult. Intonation is set at the bridge so that the fretted note at fret 12 matches the harmonic there. Lighter strings (9s or 10s on electric, 11s or 12s on acoustic) are easier to fret and bend.</p>`,
    },
];
