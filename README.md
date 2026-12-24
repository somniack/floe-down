# Floe Down

A multiplayer party game for up to eight penguins on a melting ice floe. Slide into your friends, stay dry, and be first to 10 points.

**Play: https://somniack.github.io/floe-down/**

- Steer with WASD, the arrow keys, a touch stick or a gamepad.
- Hold Space (or the Slide button, mouse button or gamepad A) to charge, and let go to launch.
- Dunking someone scores 1. Being the last one dry scores 3.
- Fish makes you bigger, chili makes your slide stronger, and the bomb shoves everyone nearby.
- Knocked off? Swim around the floe and lob snowballs.

One player starts a game and shares the link or four-letter code. The game runs in the host's browser tab, and other players connect to it directly over WebRTC, so the host needs to keep that tab open.

Everything is in `index.html`. To run it locally: `python3 -m http.server 8123`.
