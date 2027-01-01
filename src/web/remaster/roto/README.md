# Rotoscoping

Everybody in the remastered games moves the way a real person once did.

`motion.ts` is made by `tools/build-roto.ts` from the Carnegie Mellon University Motion Capture Database, by way of the BVH conversion Bruce Hahne made and
gives away. CMU puts no restrictions on the use of the data, and asks for this:

> The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

What happens to a recording:

1. `tools/build-roto.ts` cuts out a stretch, turns walks into loops that end where they started, and keeps 26 points of the body for about a dozen frames a second.
2. `bones.ts` keeps only the directions of the bones and puts them on a kid's proportions, or a grown-up's.
3. `figure.ts` builds clothes, hair and a face around the bones (`wear.ts`, `head.ts`, `face.ts`), turns them to the camera, and sets the result in pixels: a few
   hand-picked colors per material, an outline, and light from wherever the room has a lamp.
4. `walker.ts` picks the recording that fits what the game says somebody is doing, and moves it on by exactly as far as they walked.

Capes aren't traced. `drape.ts` hangs them from the shoulders as a net of small weights, so they trail, swing and settle by themselves.

A new outfit needs an entry in `wear.ts`, a haircut one in `head.ts`, and a way of walking one in `tools/build-roto.ts`. `tests/remaster.test.ts` says which are missing.
