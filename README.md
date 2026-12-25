# Floe Down and friends

A growing set of small multiplayer browser games that share one engine.

- **[Floe Down](https://somniack.github.io/floe-down/)**: penguin sumo on a melting ice floe
- **[Crumb Cup](https://somniack.github.io/floe-down/crumb-cup/)**: toy car racing across household tables
- **[Knit Wits](https://somniack.github.io/floe-down/knit-wits/)**: kittens fighting over a blanket with yarn
- **[Odd Bot Out](https://somniack.github.io/floe-down/odd-bot-out/)**: find your friends hiding among forty dancing robots
- **[Dung Ho!](https://somniack.github.io/floe-down/dung-ho/)**: two teams of beetles rolling balls home across a garden
- **[Putter Space](https://somniack.github.io/floe-down/putter-space/)**: gravity golf for hamsters among giant snack planets
- **[Coop d'État](https://somniack.github.io/floe-down/coop-detat/)**: hens in hats blowing up a palace yard with ticking eggs
- **[Spice Invaders](https://somniack.github.io/floe-down/spice-invaders/)**: flying condiments shooting down hot peppers together
- **[Sprout of Order](https://somniack.github.io/floe-down/sprout-of-order/)**: an ordering puzzle growing on a sleeping tortoise
- **[Butte Heads](https://somniack.github.io/floe-down/butte-heads/)**: goats racing up a rock tower ahead of a flood
- **[Conger Line](https://somniack.github.io/floe-down/conger-line/)**: eels leading conga lines round an undersea disco
- **[Boom Service](https://somniack.github.io/floe-down/boom-service/)**: bellhops with exploding cloches in a grand hotel
- **[Brush Hour](https://somniack.github.io/floe-down/brush-hour/)**: animals with paint guns fight to cover a blank white town in their colour
- **[Kung Food](https://somniack.github.io/floe-down/kung-food/)**: eight pieces of food, each with its own special move, brawl on a kitchen worktop
- **[Goal Diggers](https://somniack.github.io/floe-down/goal-diggers/)**: garden football in two teams, where you can tunnel under the defence
- **[Pier Pressure](https://somniack.github.io/floe-down/pier-pressure/)**: pirate boats race treasure home to their own piers across a woodblock-print sea

## On a TV, with phones as controllers

**[Open the TV menu](https://somniack.github.io/floe-down/tv/)** on a computer and put that screen on the TV. Everyone scans the code once and stays connected all evening. Each player steers a counter onto the game they want and presses Vote; the game with the most votes opens, and ties are drawn at random. The first person to join starts each match and can go back to the menu with "All games".

All sixteen games work this way. Most show the whole map, or a camera that keeps everyone in view. Butte Heads gives each climber their own part of the screen. **Play on a TV** in any of them opens the menu with that game already chosen. Hold the phone sideways for the most room.

To add a game to the menu, give it a `tv` entry in `shared/games.js` and a short clip in `tv/clips/`.

To try a game without a phone, see `tools/try-phones.js`. `tools/try-matches.html` plays whole matches with pretend phones, `tools/try-solo.html` checks play without a TV, and `tools/record-clips.html` films the menu clips.

## Floe Down

A multiplayer party game for up to eight penguins on a melting ice floe. Slide into your friends, stay dry, and be first to 10 points.

**Play: https://somniack.github.io/floe-down/**

- Steer with WASD, the arrow keys, a touch stick or a gamepad.
- Hold Space (or the Slide button, mouse button or gamepad A) to charge, and let go to launch.
- Dunking someone scores 1. Being the last one dry scores 3.
- Fish makes you bigger, chili makes your slide stronger, and the bomb shoves everyone nearby.
- Knocked off? Swim around the floe and lob snowballs.

One player starts a game and shares the link or four-letter code. The game runs in the host's browser tab, and other players connect to it directly over WebRTC, so the host needs to keep that tab open.

## Crumb Cup

Three laps, four tracks, up to eight cars. Race one track or the full cup.

- Drive with WASD or the arrow keys, or point a touch stick or gamepad where you want to go.
- Space (or Use) fires what you are carrying: Turbo, Marbles dropped behind you, or a homing Rubber band.
- Drive off the table and you lose a few seconds. Table view and Chase view are on a button at the top.

## Knit Wits

Three 90-second rounds for up to eight kittens. Whoever has knitted the most blanket scores the most.

- Steer with WASD, the arrow keys, a touch stick or a gamepad. Kittens never stop walking.
- Leave your patch and you trail yarn. Get back to your colour and everything you looped is yours.
- Cross a rival's yarn to snip it and take the squares it covered. Crossing your own snips you.
- Space (or Leap) hops over yarn. It needs a few seconds to recharge.
- Catnip makes you fast, the thimble protects your yarn, and the quilt bomb knits a patch on the spot.
- Partway through each round the vacuum starts eating the blanket. Keep your yarn out of its way.

## Odd Bot Out

Three 80-second rounds for up to eight players on a dance floor of forty robots. Any robot could be a friend.

- Steer with WASD, the arrow keys, a touch stick or a gamepad. The arrow marks your robot, and only you can see it.
- Stand still at the jukebox, oil bar, arcade and photo booth for 1 point each, plus 2 for the full set. Everyone hears the chime, but not who caused it.
- Face someone suspicious and press Space (or Zap). A player is worth 3 points. A real robot costs you 1 and blows your cover.
- When the DJ calls Freeze, stop. When the DJ calls a colour, get onto it. Get it wrong and a light picks you out.
- Get zapped and you wake up in another robot.

The host's browser sends each guest only their own robot, so guests' browsers never hold the answer. The host's own tab has to know.

## Dung Ho!

Marigolds against Bluebells, up to four a side, three 100-second rounds in three different yards.

- Steer with WASD, the arrow keys, a touch stick or a gamepad. Push a ball and it follows where you turn.
- Balls grow as they roll. The number above a ball is what it scores in a burrow, for whichever team owns that burrow.
- Space (or Ram) charges: flip a rival onto their back, or shoot a ball.
- A big ball rolling fast flattens anyone in front of it.
- Mud grows balls quickly, puddles wash them small, and red mushrooms bounce everything.
- Late in each round a golden ball appears, worth double.

The host can mix up the teams in the lobby. Uneven teams are evened out when a round starts.

## Putter Space

Six holes picked from nine, up to eight hamsters, everyone playing at once.

- Aim with the mouse, the arrow keys, a touch stick or a gamepad. Hold click, Space or Putt for power, and let go to shoot.
- Planets bend your shot, and the black hole pulls you in when you get close.
- Fewest strokes wins the hole, and ties go to whoever got in first. A hole in one is worth 5 extra.
- Once someone is in, everyone else has 25 seconds.
- Stars are worth 2 points. Hitting a perched hamster knocks them off their planet.
- Suns and deep space cost an extra stroke. Jelly bounces, and doughnuts are wormholes.

## Coop d'État

Five rounds in four palace yards, up to eight hens. Last one standing wins the round.

- Steer with WASD, the arrow keys, a touch stick or a gamepad. Space (or Lay) drops an egg that goes off after about two and a half seconds.
- Blasts travel in a cross, smash crates and set off other eggs. Get round a corner.
- Crates hide extra eggs, chillies for a bigger blast, speed, boots for kicking eggs, and a saucepan that saves you once.
- Knocked out? You land on the wall and can lob eggs back into the yard.
- Winning a round is worth 5, and every knockout is worth 2, from the wall too.
- After 55 seconds the palace starts falling in from the outside.

## Spice Invaders

A team shoot 'em up for up to eight. Six levels from Mild to Inferno, each ending with a boss.

- Fly with WASD, the arrow keys, a touch stick or a gamepad. Hold Space (or Fire, or the mouse button) to shoot.
- Ketchup never runs out. Crates add mustard spray, wasabi lances, homing meatballs and chilli bombs, and everything you carry fires at once.
- A second crate of the same sauce adds its ammo and ranks the weapon up, to rank 4.
- Hotter levels multiply the ammo in every crate, from ×1 on Mild to ×5 on Inferno, and add shots to most weapons.
- Out of hearts? Your ship floats in a bubble until a friend flies into it. The run ends when everyone is down.
- The host can start at Mild, Hot or Volcanic. Enemies get tougher with more players.

## Sprout of Order

An ordering puzzle for one to eight, made in admiration of the GROW games at [eyezmaze.com](https://www.eyezmaze.com/). All of the puzzles, characters and art here are original. The GROW games themselves are well worth playing, and several run in modern browsers.

- Plant eight things on the tortoise's back, one a turn. Everything already planted grows a little each turn.
- Some things only grow once another is big enough, and some get hurt if they are too small. The order is the puzzle.
- **Together**: everyone has one chip. Move it over the grid to what you think comes next, and your gardener runs to that plot. Once only one person still has to place a chip, the timer starts. When it runs out, the panel with the most chips is planted. The game names who breaks ties, and the host sets the timer. Five tries an island. Each player gets private clues and can share them.
- **Race**: everyone has their own copy of the same island. First to grow all eight to MAX scores most.
- Get everything to MAX and the tortoise gets up and walks. Run out of tries and the game shows you an order that works.
- When all eight are planted, the island is held with a level on everything until everyone is ready.
- Drag your chip, click or tap a panel, press 1 to 8, or use the arrow keys (and Space in a race).

- On a TV, each phone shows its player's own clues, with a button to tell everyone. Everyone shares one island there, because a race needs a screen each.

There are 65 islands over three levels. `node tools/make-sprouts.mjs` makes them, trying all 40,320 orders of each one to be sure it can be solved.

## Butte Heads

One to eight goats climb up and around a rock tower while a flood rises below them. Four buttes a game, and the ledges are different every time.

- Run with the arrow keys or A and D. Hold Space or up to keep jumping. X or down butts.
- Butting a rival knocks them off the ledge and takes one of their bells. Landing on a head bounces you higher.
- Bells are worth a point each. Drums and chilies throw you up, and big horns make you impossible to butt.
- Loose planks give way, ice is slippery, and lifts slide from side to side.
- The first to the top scores 10. After that you can drop rocks on everyone else.
- If the flood catches you, you lose a bell and climb out on a ledge above it. The host sets how fast it rises.

## Conger Line

One to eight eels collect sea creatures into a conga line and cash them in at a disco clam. Three dance floors, 90 seconds each.

- Steer with the arrow keys or WASD, or hold the mouse button and drag to use a joystick. On a phone, push the left stick. Let go to stop. Space, right-click or the Dash button dashes.
- Swim into creatures and they join your line. A golden seahorse counts as three.
- Swim to the glowing clam to cash in. Long lines pay far more: 5 dancers are worth 9 points, 10 are worth 26 and 20 are worth 86. The clam moves every 18 seconds.
- Hit someone else's line and you lose your own. Dash through it and you cut it, and the loose dancers are anyone's.
- Everything pays double in the last 20 seconds of each song.

## Boom Service

One to eight bellhops leave exploding silver cloches round a hotel. Last one standing wins the floor. Four floors a game: a lobby, a kitchen with conveyor belts, a spa where cloches slide, and a penthouse full of upgrades.

- Walk with the arrow keys or WASD, or hold the mouse button and drag. Space or right-click leaves a cloche. On a phone, use the left stick and the Serve button.
- Blasts run along the rows and columns. Red tiles are about to be hit. Pillars block blasts, and one cloche can set off another.
- Luggage hides upgrades: more cloches, bigger blasts, skates, kicking boots and a pillow that takes one hit.
- Knocked out? Push a trolley round the edge and throw cloches in. Hit someone before checkout and you are back in.
- Checkout starts with 32 seconds left. Trunks fall from the edges in until one bellhop is left.
- The last one standing gets 3 points, and every knockout is worth 1.

## Brush Hour

Three blank white towns, 80 seconds each. Whoever covers the most ground scores that percentage, and the best total wins. Play as two teams or everyone for themselves (the host picks in the lobby).

- One joystick: run with WASD, the arrows, a left-button mouse drag or your left thumb, and you face where you run. Hold Space (or the Paint button) to paint that way. Shots bend a little towards a rival who is nearly in line.
- You run faster and refill sooner on your own colour, and wade through anyone else's.
- Three hits splat a rival, who bursts into your colour and is back in three seconds.
- Painting fills your bucket. Throw it with E or the Bucket button for one enormous splat.
- Pick-ups: triple sprayer, fire hose and paint balloons.
- Primer Park has a fountain that sprays the colour of whoever shot it last. Sweeper Square has two street sweepers that clean up paint and painters.
- For the last 20 seconds nobody runs out of paint.

## Kung Food

Five short rounds. Everyone has two lives, and the last one standing takes three points. Each knockout is worth one more. Play everyone for themselves or as two teams.

- One joystick: WASD, the arrows, a left-button mouse drag or your left thumb. Hold Space (or Punch) to fight: two jabs, then a big hit that sends people flying. E (or the round yellow button) is your special move.
- Fighting fills your heat. At full heat your next special is enormous.

| Fighter | Special move |
|---|---|
| Egg | Egg Roll: curl up and bowl people over |
| Chilli | Fire Breath: burns anyone in front |
| Onion | Tear Gas: a cloud that slows and stings |
| Durian | Spike Burst: spikes all round, and half damage for a moment |
| Tofu | Belly Flop: leap on the nearest rival and stun them |
| Ramen | Noodle Whip: lasso a rival and drag them in |
| Popcorn | Pop Off: a spray of hot popcorn |
| Lolly | Cold Snap: freezes the first person it hits |

- The Chopping Board has a cleaver, the Lazy Susan turns under your feet, and The Hob lights its rings. For the last 40 seconds fire closes in from the edge.
- A bao bun heals you. Wasabi fills your heat.
- Swap fighters any time in the lobby.

## Goal Diggers

Marigolds against Bluebells, up to four a side. Three pitches of 90 seconds each, and all the goals add up. Goals in the last 20 seconds of a pitch count double.

- One joystick: WASD, the arrows, a left-button mouse drag or your left thumb. Run into the ball to take it.
- Hold Space (or Kick) to wind up a shot. A quick tap near a team mate is a pass, and a full wind-up knocks people over. Without the ball, the same button is a sliding tackle.
- Hold E (or Dig) to tunnel. You are faster underground and nobody can touch you, but the earth moves above you. Let go under a rival to throw them in the air, or under the ball to send it flying. The molehill you leave behind trips the ball.
- The Lawn is plain, Sprinkler Park has a sprinkler that shoves the ball, and Gnome Ground has bouncy gnomes.
- Pick-ups: a rocket boot, a pumpkin that makes you a giant, and a coffee that makes you quick.
- Switch team in the lobby. Bots move across to keep the sides level.

## Pier Pressure

Three seas of 90 seconds each. Pick up floating chests and take them to your own pier. Most coins wins.

- A bigger load is worth far more: one chest is 1 coin, two are 3, three are 6, and a full load of six is 21. It also makes you slower.
- One joystick: WASD, the arrows, a left-button mouse drag or your left thumb. Space (or Fire) shoots from both sides of the boat, so sail alongside. E (or Full sail) is a burst of speed, and ramming someone with it hurts them.
- A hit makes a boat drop a chest for anyone to grab. Three hits sink it, and sinking someone is worth 2 coins. Nobody can be hurt in their own harbour, and going home repairs the boat.
- Calm Bay is open water, The Plughole has a whirlpool with treasure circling it, and in Kraken Deep the sea turns red where an arm is about to come up.
- Golden chests turn up in the last 20 seconds and count as two.

## How the code is laid out

| Folder | What is in it |
| --- | --- |
| `shared/` | Everything games have in common: `net` (WebRTC), `session` (host, guest, solo, prediction), `world` (seats and events), `input`, `audio`, `stage` (three.js), `shell` (menu, lobby, scores) |
| `floe/` | Floe Down: `world` (rules), `scene`, `penguins`, `main` |
| `crumb-cup/` | Crumb Cup: `tracks` (data), `world` (rules), `cars`, `props`, `table`, `main` |
| `knit-wits/` | Knit Wits: `world` (rules and bots), `blanket` (blanket, yarn, room), `kittens`, `main` |
| `odd-bot-out/` | Odd Bot Out: `world` (rules and bots), `robots`, `disco` (room and floor), `main` |
| `dung-ho/` | Dung Ho!: `world` (rules, ball physics, yards, bots), `garden`, `beetles`, `main` |
| `putter-space/` | Putter Space: `courses` (data), `world` (gravity, rules, bots), `space`, `hamsters`, `main` |
| `coop-detat/` | Coop d'État: `world` (grid, eggs, blasts, bots), `yard`, `hens`, `main` |
| `spice-invaders/` | Spice Invaders: `world` (weapons, waves, bosses, bots), `ink` (comic-book drawing), `foes`, `ships`, `main` |
| `sprout-of-order/` | Sprout of Order: `rules` (the puzzle), `puzzles` (the islands), `world` (votes, races, bots), `things` (models), `isle` (tortoise and gardeners), `main` |
| `butte-heads/` | Butte Heads: `climb` (towers and goat movement), `world` (rules, flood, bots), `tower` (rock, ledges, water), `goats`, `main` |
| `conger-line/` | Conger Line: `swim` (floors, swimming, trails), `world` (rules, bots), `club` (tiles, coral, clam), `eels`, `band` (music), `main` |
| `boom-service/` | Boom Service: `grid` (floors, blasts, walking), `world` (rules, upgrades, bots), `hotel` (tiles, luggage, explosions), `bellhops`, `lift` (music), `main` |
| `brush-hour/` | Brush Hour: `town` (maps, paint grid, shots, running), `world` (rules, bots), `ground` (buildings and wet paint), `painters`, `beat` (music), `main` |
| `kung-food/` | Kung Food: `food` (fighters, worktops, movement), `world` (punches, specials, bots), `ink` (comic look, words, sparks), `kitchen`, `cast` (fighters and what they throw), `beat` (music), `main` |
| `goal-diggers/` | Goal Diggers: `burrow` (pitches, how the ball and players move), `world` (kicks, tackles, tunnels, bots), `garden`, `squad` (players, ball, dirt), `beat` (music), `main` |
| `pier-pressure/` | Pier Pressure: `chart` (seas, waves, how boats sail), `world` (chests, guns, kraken, bots), `sea` (printed water, isles, piers), `fleet` (boats, chests, kraken), `beat` (music), `main` |
| `tools/` | `node tools/check-tracks.mjs` races bots on every track and flags blocked roads. `node tools/check-knit.mjs` plays bot rounds of Knit Wits and checks balance. `node tools/check-oddbot.mjs` does the same for Odd Bot Out, and checks that shared data never gives a player away. `node tools/check-dungho.mjs` checks Dung Ho! `node tools/check-putter.mjs` fires thousands of shots at every golf hole. `node tools/check-coop.mjs` plays bot rounds of Coop d'État. `node tools/check-spice.mjs` plays bot runs of Spice Invaders. `node tools/check-sprout.mjs` solves every island in Sprout of Order and plays bot games. `node tools/check-butte.mjs` checks that 1,000 towers can be climbed and plays bot games of Butte Heads. `node tools/check-conger.mjs` plays bot games of Conger Line. `node tools/check-boom.mjs` checks walking and rules and plays bot games of Boom Service. `node tools/check-brush.mjs` plays bot games of Brush Hour, and checks that a guest's copy of the paint matches the host's. `node tools/check-kung.mjs` plays bot games of Kung Food and shows how evenly the fighters are matched. `node tools/check-goal.mjs` plays bot matches of Goal Diggers. `node tools/check-pier.mjs` plays bot games of Pier Pressure |

**Add a track:** add an entry to `crumb-cup/tracks.js`, then run the checker. Golf holes work the same way: edit `putter-space/courses.js` and run `check-putter`.

**Add a game:** make a folder with a world that extends `BaseWorld` and a `main.js` that creates a `Session`, then list it in `shared/games.js`.

To run it locally: `python3 -m http.server 8123`. There is no build step.
