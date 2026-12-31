# vSphere 7 study site

Simplified Egyptian Arabic lessons that follow Eng. Ebrahim Aldesouky's
[Learning VMware vSphere 7.0](https://www.youtube.com/playlist?list=PLLlr6jKKdyK38sTiACRPapBUCLXnbcYOp) playlist, from video 65.

- `lessons/NN.md`: the lesson. `[[2:15]]` becomes a link to that moment in the video.
- `lessons/NN.quiz.json`: its questions. `answer` is the index of the right option; options are shuffled on the page.
- `lessons/NN.wizard.json`: steps of the practice wizard, if the lesson has one.
- `lessons/NN.context.txt`: short English summary the "Ask Claude" button puts in a new chat.
- `lessons/course.json`: the list of videos.
- `docs/`: the built site. Don't edit it by hand.

`npm install`, then `npm test` builds the site and checks it. Open `docs/index.html` to view it.
