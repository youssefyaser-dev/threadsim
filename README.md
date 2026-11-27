# Threadsim

Cloth and ropes you can pull and cut. The physics is Verlet integration with distance constraints, written without a library.

![Threadsim](docs/screenshots/cloth.png)

## How it works
Each point stores where it is and where it was. A step moves it by its own momentum plus gravity, then a few passes pull every stick back toward its rest length. More passes make the cloth stiffer. Pinned points never move. Cutting tests a dragged segment against every stick and breaks the ones it crosses.

## Tests
Gravity, pinned points, floor and wall clamping, a stick holding its length, a rope falling from horizontal to a full length hang, cloth counts and low stretch after settling, nearest point lookup and cutting.

## Run
```
npm test
npm start   # http://localhost:8803
```
