# ScenePrint

[![An article about Voyager 1 turns into its animated film, then the camera pulls back to a wall of other films](./assets/hero.webp)](https://rawbench.github.io/sceneprint/)

Turn an article into a short animated video, in your browser. It's free, and there's no account.

**[Open ScenePrint](https://rawbench.github.io/sceneprint/)** in Chrome or Edge.

Every film in the picture above was made with ScenePrint. The page and the camera move were added around them.

## Make your first video

1. Copy the text of a page you like.
2. In ScenePrint, paste it into the first box and click **Copy storyboard prompt**.
3. Paste that into ChatGPT, Gemini or Claude and send it.
4. Copy the reply, paste it into the second box and click **Build timeline from reply**.
5. Press **Play**. Click any scene to change its words, numbers, picture or layout.
6. Click **Export MP4**.

![ScenePrint with a finished scene on the stage](./assets/workbench.png)

**Check every number before you share it.** The prompt tells the AI to use only facts from your page, but in our own tests it still made some up.

## Change the look

Six styles, landscape or vertical. Your words stay the same.

![One scene in four styles](./assets/looks.png)

You can also drop in a picture and ScenePrint will take its colours.

## Add a voice

The robot voice you hear at first is your browser reading along. It's only a preview and isn't saved in the video. Open **Voice** and choose one of these.

| Choice | What to know |
| --- | --- |
| HD AI | Runs on your computer. It downloads a voice model the first time, which can take a few minutes. After that it's much quicker |
| Record Mic | Read each scene aloud from the screen |
| Import File | Use an MP3, WAV or M4A you already have |

Chrome garbles this voice on some graphics cards. ScenePrint listens for that and makes the voice on your processor instead, which is slower but clean. If a bad one ever gets through, click **Sounds garbled?** under the progress bar.

## What it can't do

It explains things with 25 kinds of animated scene. It doesn't film people, draw characters or make 3D worlds. Export needs a recent Chrome or Edge, and older computers take longer.

## What leaves your computer

ScenePrint has no server and no tracking. Your text, pictures and video stay in the browser. The page loads its fonts from Google, and the HD voice comes from jsDelivr and Hugging Face when you ask for it. Whatever you paste into an AI chat goes to that company.

## Other ways to use it

- **Without the website.** Download this repository and open `index.html`.
- **With Ollama.** The Local Ollama tab talks to a model on your own computer. Start it with `OLLAMA_ORIGINS=https://rawbench.github.io` so that only this page can reach it.
- **With a coding agent.** Copy [SKILL.md](./SKILL.md) to `~/.claude/skills/sceneprint/SKILL.md`.
- **By hand.** Every scene and field is listed in the [schema](./docs/SCHEMA.md). There are finished files in [examples](./examples/).
- **Run the checks.** `node --test tests/verify.js` checks the blueprints, styles and parser with no packages to install.

## License

[MIT](./LICENSE). The MP4 writer is [mp4-muxer](./vendor/mp4-muxer.LICENSE.txt) by Vanilagy, also MIT. The optional voice uses kokoro-js, Apache 2.0. Both are credited in [third-party notices](./THIRD_PARTY_NOTICES.md).

The Voyager article text is from NASA and the picture is by NASA/JPL-Caltech. NASA has no part in this project.
