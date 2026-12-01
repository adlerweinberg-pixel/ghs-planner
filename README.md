# GHS Planner

A year-long schedule, planner and homework tracker for **Greenwich High School (2026-27)**, built to run as a Claude artifact. It also installs as a Mac app, and there's a native macOS widget to go with it.

You don't need to know how to code. Hand this repo to Claude with your Aspen schedule and it sets up your own copy. See **[SETUP.md](SETUP.md)**.

## What it does

**The schedule**
- **Every day of the year is mapped:** the A to H letter-day rotation, regular and early-release bell times, and closures, recesses and exam days.
- **Your lunch wave is worked out for you** from the room of your 12:00 class, so the right lunch time shows each day.
- **Today view:** what's on now with a live countdown, and ← → arrows to step to tomorrow and beyond.
- **Week view:** a timetable of your next 5 school days, or a Monday-to-Friday calendar week.

**Homework and planning**
- **Homework and tests:** a quick-add box that understands typing like "calc ws due fri", tests, and AP exam countdowns.
- **Focus tools:** a focus timer, time blocking, a workload heatmap and stats.
- **Per-class pages:** an "add for next class" box that picks the right due date for you.

**Look and feel**
- **Styles:** Liquid Glass, neo-brutal, pixel and more, plus your own saved presets.
- **Wallpapers:** live wallpapers, including video, and a cursor glow you can turn off.
- **Red:** a pixel cardinal buddy who cheers when you finish things and sulks when you miss them.

**Mac extras**
- **Planner Mac app:** a menu bar item, notifications and global shortcuts.
- **Native widget:** desktop and Notification Center widgets in small, medium and large sizes.

## What's in here

| Folder | What it is |
|---|---|
| `planner/src/school.js` | School-wide data: letter days, bell times, lunch waves, closures and exams. The same for everyone at GHS. |
| `planner/src/personal.example.js` | An **example** student's classes and block grid. Your own goes in `personal.js` (never committed). |
| `planner/src/*.js`, `app.css` | The app itself. |
| `planner/build.py` | Bundles everything into one `index.html`, which is what gets published as the Claude artifact. |
| `mac-widget/` | The native macOS widget (Swift, WidgetKit) and the small menu bar helper that feeds it homework. |
| `SETUP.md` | Step-by-step setup, including the prompt to give Claude. |

## Quick start (if you're comfortable in a terminal)

```bash
cp planner/src/personal.example.js planner/src/personal.js   # then edit it to match your Aspen schedule
python3 planner/build.py                                     # makes planner/index.html
```

Publish `planner/index.html` as a Claude artifact, then use **Install as app** in the Claude desktop app. For the widget, see [mac-widget](SETUP.md#4-optional-the-mac-widget).

## Notes

- **One school year only:** the dates cover **2026-27**. For next year, `school.js` needs the new GHS letter-day calendar, district calendar, marking periods and exam dates. Claude can update it from those PDFs.
- **Not official:** this is a student project, not affiliated with Greenwich Public Schools. Always check the official calendar.
- **Your data stays private:** your homework is stored in your own Claude account, private to you.

MIT licensed.
