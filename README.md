# GDH study hub

One page with two tabs (Base / Extended) for the GameDevelopHer course: every recording, its Drive materials, the homework, bonus resources, timestamped lesson notes and the searchable transcript – plus a small focus timer.

Live: https://yana205.github.io/gdh-study/

## Where things live

- `data/course.json` – every week: date, title, tutor, recording, Drive folder and files, topics, homework, how to submit, bonus links. Edit this to add a week.
- `summaries/<id>.json` – lesson notes made from the Zoom transcript (chapters with timestamps, detailed summary, homework said in class).
- `transcripts/<id>.txt` – the Zoom transcript, one `[hh:mm:ss] text` line each.
- `index.html`, `styles.css`, `app.js` – the page. No build step, no dependencies.

## Run locally

```bash
python3 -m http.server 8765
```

Pushing to `main` checks the data and deploys to GitHub Pages (`.github/workflows/pages.yml`).
