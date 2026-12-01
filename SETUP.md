# Setting up your own GHS Planner

About 15 minutes. You need a Claude account. The Mac app and widget need a Mac with the **Claude desktop app**, and the widget also needs **Xcode**.

## 1. Get your schedule out of Aspen

Take screenshots of:
- **Your class list:** Aspen → My Info / Schedule → **List** view. It shows each class with its teacher, room, period and section.
- **Your schedule grid:** Aspen → Schedule → **Matrix** view. It shows which class sits in each block on letter days A to H. Take one screenshot per quarter if your electives change by quarter (Health, PE and so on).

## 2. Give Claude the repo and your screenshots

1. On this repo's GitHub page, click **Code → Download ZIP**.
2. Open a new chat at [claude.ai](https://claude.ai), or in the Claude desktop app.
3. Attach the ZIP and your Aspen screenshots.
4. Paste the prompt below and send it.

> If you use Claude Code instead, clone the repo, `cd` into it, and paste the same prompt.

```text
This ZIP is the GHS Planner repo (a schedule/homework planner for Greenwich High School).
Set it up for me as my own Claude artifact using my Aspen screenshots.

1. Unzip it and read README.md, planner/src/school.js and planner/src/personal.example.js.
   Do not change school.js (it's the same for every GHS student).
2. From my screenshots, write planner/src/personal.js in exactly the same format as
   personal.example.js:
   - NAME: my first name (ask me if you can't tell).
   - CLASSES: one entry per class with name, short name, teacher, room, period, section
     code, a distinct color, ap: true for AP classes, and a few quick-add keywords.
     Set `wave` from the ROOM of each class using the wave table in the file's header
     comment (700s/900s = 1, 100s/200s = 2, 300s/400s = 3, 500s/600s/PE/Health = 4).
   - CORE: the class in each of the 6 blocks for letter days A to H, read top to bottom
     from the Aspen matrix. Use _ for free blocks.
   - ELECTIVES: quarter-only classes per quarter, as [[block, 'id']] patches.
   - EXAMS: my AP exams with dates and times from the College Board 2027 AP schedule.
   Before building, show me a table of my week (A to H x blocks 1 to 6) and my class
   list, and ask me to confirm. Read the grid carefully: one wrong cell puts me in the
   wrong room.
3. Run `python3 planner/build.py` and check it prints "using personal.js".
4. Publish planner/index.html as a new artifact titled "GHS Planner" and declare these
   capabilities: {"db": {}, "user": {}, "sample": {}, "assets": {}, "desktop": {}}.
   Then give me the link.
5. Tell me how to install it as a Mac app from the Claude desktop app.
```

## 3. Install the planner as a Mac app (optional)

1. Open your GHS Planner artifact in the **Claude desktop app**.
2. Open the artifact's **⋯** menu and choose **Install as app**.

This adds a menu bar item, notifications and keyboard shortcuts. It also lets the planner share your homework with the widget: turn on **Settings → Mac → Share with the widget app**.

## 4. Optional: the Mac widget

This builds a real macOS widget for your desktop or Notification Center. It uses your `personal.js`, so do step 2 first, and keep the repo folder with your `personal.js` in it on your Mac.

**One-time setup**
1. **Xcode:** install it from the App Store and open it once to finish setting it up.
2. **Apple account:** in Xcode → **Settings → Accounts**, click **+** and sign in with your Apple ID. A free account works.
3. **Team ID:** click your account in that list and copy the 10-character **Team ID**.
4. **Tools:** install Homebrew from [brew.sh](https://brew.sh) if you don't have it, then run:

   ```bash
   brew install xcodegen node
   ```

**Build it**

```bash
cd path/to/ghs-planner/mac-widget
./build.sh YOUR_TEAM_ID
```

Then right-click the desktop → **Edit Widgets** → search **GHS Schedule**.

**How it behaves**
- **Sizes:**
  - **Small:** what's on now, with a countdown.
  - **Medium:** adds today's periods.
  - **Large:** adds rooms, lunch times and what's due.
- **After school and on days off,** the widget shows the next school day.
- **Homework:** the helper app (a calendar icon in your menu bar) copies homework from the planner to the widget every 30 seconds. It needs the planner's **Share with the widget app** setting turned on.
- **Changed your schedule?** Edit `personal.js`, then run `./build.sh YOUR_TEAM_ID` again.

## Troubleshooting

- **The widget says "Day off" on a school day:** re-run `./build.sh`, then remove the widget and add it again.
- **No homework in the widget:**
  - Make sure the planner is installed as a Mac app with **Share with the widget app** turned on, and the GHS Schedule menu bar icon is running.
  - With some free Apple accounts, macOS blocks the shared folder the widget reads from. The schedule still works without it.
- **Wrong room or class on a day:** fix that letter's row in `CORE` (or `ELECTIVES`) in `personal.js`, then rebuild. If Claude set it up, ask it to fix and republish.
