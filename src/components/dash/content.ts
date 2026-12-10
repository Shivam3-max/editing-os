/* All onboarding, next-step and help copy for the members' dashboard. */

export const KIT_URL = "/downloads/RelyTask-Editing-OS-Kit.zip";
export const KIT_SIZE = "8.4 MB";

export type Where = "Terminal" | "PowerShell" | "Claude" | "Browser" | "Finder" | "File Explorer";
export type Block = { label: string; text: string; where?: Where; mono?: boolean };
export type Step = {
  id: string;
  title: string;
  time: string;
  why: string;
  mac?: { do: string[]; blocks?: Block[] };
  win?: { do: string[]; blocks?: Block[] };
  both?: { do: string[]; blocks?: Block[] };
  done: string;
};

export const NEEDS = [
  ["Claude Pro or Max plan", "The Editing OS runs inside Claude. Free plans can't use the Code tab."],
  ["Mac (macOS 13+) or Windows 10/11, 64-bit", "8 GB RAM works, 16 GB is smoother for 4K."],
  ["About 6 GB of free space", "Tools, captions models and the sound library."],
  ["30–45 minutes, once", "Most of it is downloads. You only do this one time."],
];

export const STEPS: Step[] = [
  {
    id: "claude",
    title: "Install the Claude desktop app",
    time: "3 min",
    why: "Claude does the editing. The app's Code tab lets it work with the files on your computer.",
    both: {
      do: [
        "Open claude.ai/download and download the app for your computer.",
        "Install it, open it and sign in with the account that has your Pro or Max plan.",
        "Click the Code tab at the top. If it asks to set up, follow its prompts.",
      ],
      blocks: [{ label: "Download page", text: "https://claude.ai/download", where: "Browser", mono: true }],
    },
    done: "You can see the Code tab in the Claude app.",
  },
  {
    id: "unzip",
    title: "Unzip the Setup Kit",
    time: "1 min",
    why: "The kit has the installer, skills, agents, templates and the sound library generator.",
    mac: { do: ["Find RelyTask-Editing-OS-Kit.zip in Downloads.", "Double-click it. A folder called RelyTask-Editing-OS appears next to it.", "Leave the folder in Downloads (the commands below expect it there)."] },
    win: { do: ["Open File Explorer → Downloads.", "Right-click RelyTask-Editing-OS-Kit.zip → Extract All… → Extract.", "Keep the extracted folder in Downloads."] },
    done: "You have a RelyTask-Editing-OS folder in Downloads.",
  },
  {
    id: "install",
    title: "Run the installer",
    time: "20–40 min",
    why: "One script installs everything: ffmpeg, Node, Python, Whisper captions (Hindi + English), Remotion, 50 skills, 4 agents and 158 sounds. It creates your Video-Editor folder too.",
    mac: {
      do: [
        "Press ⌘ + Space, type Terminal, press Enter.",
        "Copy the command below, paste it into Terminal (⌘ + V) and press Enter.",
        "Type your Mac password when asked. Nothing shows while you type; that's normal. Press Enter.",
        "If a “Command Line Tools” pop-up appears, click Install, wait for it, then paste the same command again.",
        "Leave it running. It's finished when you see DONE and “Problems: 0”.",
      ],
      blocks: [
        { label: "Install on Mac", text: "cd ~/Downloads/RelyTask-Editing-OS && bash install-mac.sh", where: "Terminal", mono: true },
        { label: "Slow internet? Skip the 1.6 GB Hindi model for now", text: "cd ~/Downloads/RelyTask-Editing-OS && SKIP_BIG_MODEL=1 bash install-mac.sh", where: "Terminal", mono: true },
      ],
    },
    win: {
      do: [
        "Open the RelyTask-Editing-OS folder and double-click install-windows.bat.",
        "If Windows says “Windows protected your PC”, click More info → Run anyway.",
        "Click Yes when it asks for permission.",
        "Leave the window open. It's finished when you see DONE and “Problems: 0”.",
        "If double-clicking does nothing, open PowerShell and paste the command below.",
      ],
      blocks: [
        { label: "Install on Windows (if double-click doesn't work)", text: "cd $HOME\\Downloads\\RelyTask-Editing-OS; powershell -NoProfile -ExecutionPolicy Bypass -File .\\install-windows.ps1", where: "PowerShell", mono: true },
        { label: "Slow internet? Skip the big Hindi model for now", text: "cd $HOME\\Downloads\\RelyTask-Editing-OS; powershell -NoProfile -ExecutionPolicy Bypass -File .\\install-windows.ps1 -SkipBigModel", where: "PowerShell", mono: true },
      ],
    },
    done: "The installer says DONE and Problems: 0.",
  },
  {
    id: "folders",
    title: "Know your folders",
    time: "2 min",
    why: "The installer made a Video-Editor folder in your home folder. Every edit follows the same path: footage goes in RAW, finished videos come out in EXPORT.",
    both: {
      do: [
        "Mac: open Finder → Go → Home → Video-Editor. Windows: File Explorer → C:\\Users\\<you>\\Video-Editor.",
        "Check the folders below are there. If one is missing, paste the matching command.",
      ],
      blocks: [
        { label: "Mac: create any missing folders", text: "mkdir -p ~/Video-Editor/{RAW,REFERENCE,EXPORT,MUSIC,ASSETS,LEARNING}", where: "Terminal", mono: true },
        { label: "Windows: create any missing folders", text: "\"RAW\",\"REFERENCE\",\"EXPORT\",\"MUSIC\",\"ASSETS\",\"LEARNING\" | % { New-Item -ItemType Directory -Force -Path \"$HOME\\Video-Editor\\$_\" }", where: "PowerShell", mono: true },
      ],
    },
    done: "You can find RAW, REFERENCE and EXPORT inside Video-Editor.",
  },
  {
    id: "open",
    title: "Open the folder in Claude",
    time: "2 min",
    why: "Claude only sees the folder you open. Always open Video-Editor, never Downloads or the kit folder.",
    both: {
      do: [
        "In the Claude app, click the Code tab.",
        "Choose Open folder (or the folder picker) and select Video-Editor.",
        "Pick the latest Opus model in the model menu.",
        "Permissions: start with “Ask”, switch to Auto once you trust it.",
        "Turn on Keep awake so long renders don't stop when the screen sleeps.",
      ],
    },
    done: "The Code tab shows Video-Editor as the open folder.",
  },
  {
    id: "check",
    title: "Run the self-check",
    time: "3 min",
    why: "Your first prompt. Claude tests every tool, renders a test video and fixes anything that failed.",
    both: {
      do: ["Paste this into Claude's message box in the Code tab and press Enter.", "Say yes when it asks to run commands."],
      blocks: [{ label: "Self-check prompt", text: "Run a full self-check of my editing setup: ffmpeg, node, python venv, Whisper models, a Remotion test render, the skills in ~/.claude/skills and the SFX library in public/sfx. Fix anything that fails and tell me in plain words what you changed.", where: "Claude" }],
    },
    done: "Claude reports all checks passing.",
  },
  {
    id: "brand",
    title: "Set up your brand",
    time: "5 min",
    why: "Fill this once. Every caption, title card and end screen then uses your logo, colours and fonts.",
    both: {
      do: [
        "Put your logo (PNG with a transparent background) in Video-Editor/public/brand/ and name it logo.png.",
        "Fill “My brand details” in the sidebar. Every prompt you copy fills in your name, city and offer.",
        "Paste this prompt. Claude asks for anything missing and shows you a test title card.",
      ],
      blocks: [{ label: "Brand setup prompt", text: "Set up brand.json for my brand: name {{BRAND}}, we sell {{PRODUCT}} to {{AUDIENCE}} in {{CITY}}. Colours [primary, accent], fonts [heading, body], logo at public/brand/logo.png, CTA {{CTA}}, captions in {{LANGUAGE}}. Ask me for anything missing, then render a 3-second test title card in my brand so I can check it.", where: "Claude" }],
    },
    done: "The test title card looks like your brand.",
  },
  {
    id: "first",
    title: "Make your first edit",
    time: "15–20 min",
    why: "Drop footage in, describe the edit, get a finished reel out.",
    both: {
      do: [
        "Copy a phone video (30 s to 3 min of you talking works best) into Video-Editor/RAW.",
        "Change my-video.mp4 in the prompt to your file's name, then paste it into Claude.",
        "Claude shows a plan, then edits. The finished reel appears in Video-Editor/EXPORT.",
        "Ask for changes in plain words: “make captions bigger”, “cut the first sentence”.",
      ],
      blocks: [{ label: "First edit prompt", text: "Edit RAW/my-video.mp4 into a 9:16 Instagram reel. Cut the pauses and mistakes, add bold word-by-word captions in {{LANGUAGE}}, upbeat music from my library, and end with our logo and the line “{{CTA}}”. Export to EXPORT/.", where: "Claude" }],
    },
    done: "Your first reel is in EXPORT. 🎉",
  },
];

export const FOLDERS: [string, string, string][] = [
  ["RAW", "Your footage goes in", "Phone videos, screen recordings, voice notes. Never edited in place."],
  ["REFERENCE", "Reels you like", "Drop 3–5 reels whose style you want. Claude studies the pace, captions and colour."],
  ["EXPORT", "Finished videos come out", "Every render, named by date and project, ready to post."],
  ["MUSIC", "Licensed music only", "Tracks you have the rights to (with the licence file next to them)."],
  ["ASSETS", "Photos, product shots, screenshots", "Anything Claude can place in the edit."],
  ["LEARNING", "Your feedback notes", "Claude writes what you liked and didn't, so the next edit is closer."],
  ["public/brand", "Logo and brand files", "logo.png, fonts, brand colours."],
  ["public/sfx", "158 sound effects + loops", "Made for you by the installer. Royalty-free."],
  ["brand.json", "Your brand settings", "Name, colours, fonts, CTA. Set once."],
  ["CLAUDE.md", "Claude's house rules", "How Claude edits for you. Grows as it learns your taste."],
];

export type Next = { id: string; title: string; body: string; tag: string; blocks?: Block[]; link?: { label: string; href: string } };
export const NEXT: Next[] = [
  { id: "style", tag: "10 min", title: "Teach it your style", body: "Put 3–5 reels you love in REFERENCE. Claude measures their pace, captions, colour and sound, and writes the rules down so every edit matches.", blocks: [{ label: "Learn my reference style", where: "Claude", text: "Study the reels in REFERENCE/: measure their cuts per 10 s, caption style, fonts, colours, music BPM, transitions and SFX use. Write a STYLE-NOTES.md and use it for my next edits." }] },
  { id: "libs", tag: "Daily", title: "Pick looks from the libraries", body: "Browse captions, effects, looks and sounds with live previews. “Use this” copies a precise prompt. Paste it with your edit request.", link: { label: "Open the libraries", href: "#captions" } },
  { id: "batch", tag: "10–15 a day", title: "Edit in batches", body: "Record 10 short videos in one sitting, drop them all in RAW, and let Claude edit them one after another while you do other work.", blocks: [{ label: "Batch edit", where: "Claude", text: "Edit every new video in RAW/ (not already in EXPORT/) one by one as 9:16 reels in my house style: cut pauses, word-by-word captions in {{LANGUAGE}}, music from my library ducked under the voice, logo end card with “{{CTA}}”. Don't stop to ask between videos; list anything you weren't sure about at the end." }] },
  { id: "learn", tag: "2 min a day", title: "Make it learn from you", body: "After each edit, say what you liked and what to change. Claude writes it in LEARNING and adds the rules to CLAUDE.md.", blocks: [{ label: "Learn from my feedback", where: "Claude", text: "Look at my last 5 exports in EXPORT/ and my notes in LEARNING/. Write down what I keep asking you to change, and add those rules to CLAUDE.md so you do them by default." }] },
  { id: "brands", tag: "Agencies", title: "Add more brands", body: "Editing for clients? Give each one a brand profile. Claude asks which brand when it's unclear.", blocks: [{ label: "Add a client brand", where: "Claude", text: "Create a second brand profile in brands/<name>/brand.json for my client [name] and make every later edit ask which brand to use if it's unclear." }] },
  { id: "agents", tag: "Advanced", title: "Use the 4 agents", body: "The kit installs a content researcher, a script writer, a video editor and a publisher. Ask for them by name.", blocks: [
    { label: "Research competitors", where: "Claude", text: "Use the content-researcher agent to study 5 competitors of {{BRAND}} in {{CITY}} and tell me what reels work for them and what gaps we can take." },
    { label: "Write this week's scripts", where: "Claude", text: "Use the script-writer agent to write 7 reel scripts for {{BRAND}} this week, mixing tips, proof, behind-the-scenes and one offer ({{OFFER}})." },
  ] },
  { id: "plugins", tag: "Optional", title: "Add plugins and Chrome", body: "Claude in Chrome lets the researcher read pages you're signed in to. A marketing plugin helps with captions and calendars. A social scheduling plugin can post for you after you approve.", blocks: [{ label: "Check my skills", where: "Claude", text: "List the skills and agents you have installed for video editing, and tell me in one line when I should use each." }] },
  { id: "audio", tag: "Reels", title: "Use trending audio the safe way", body: "Export without music and add the trending song inside Instagram or YouTube, where it's licensed.", link: { label: "Open the trending audio guide", href: "#audio" } },
  { id: "update", tag: "Monthly", title: "Keep it updated", body: "New skills, sounds and prompts arrive as updates. One prompt updates everything without touching your footage or brand.", blocks: [{ label: "Update", where: "Claude", text: "Update my Editing OS: check the kit folder for a newer version, update skills and scripts without deleting my brand files or my footage, and tell me what changed." }] },
  { id: "backup", tag: "Weekly", title: "Back up your setup", body: "Your brand, rules and learning notes are the valuable part. Back them up.", blocks: [{ label: "Back up", where: "Claude", text: "Back up my brand files, CLAUDE.md, LEARNING/ and work/ scripts (not RAW or EXPORT) to a dated zip on my Desktop." }] },
];

export const HELP: { q: string; a: string; block?: Block }[] = [
  { q: "The installer stopped or shows Problems: 1 or more", a: "Run the same install command again; it skips what's already done. If it still fails, ask Claude to read the log.", block: { label: "Fix the install", where: "Claude", text: "Read the newest install log in the kit folder (~/Downloads/RelyTask-Editing-OS) and fix what failed. Explain what went wrong in plain words." } },
  { q: "Windows: “running scripts is disabled on this system”", a: "Run the installer with the bypass flag. It only applies to this one run.", block: { label: "Run with bypass", where: "PowerShell", mono: true, text: "cd $HOME\\Downloads\\RelyTask-Editing-OS; powershell -NoProfile -ExecutionPolicy Bypass -File .\\install-windows.ps1" } },
  { q: "Mac: “No such file or directory”", a: "The kit folder isn't in Downloads, or it's inside another folder. Type bash and a space in Terminal, drag install-mac.sh into the window, then press Enter." },
  { q: "Claude says it can't find my video", a: "Claude only sees the open folder. Open Video-Editor in the Code tab, put the video in RAW, and use the exact file name (or say “the newest video in RAW”)." },
  { q: "Hindi or Hinglish captions have wrong words", a: "Use the large Whisper model and give Claude the brand words it should spell correctly.", block: { label: "Fix Hindi captions", where: "Claude", text: "Check that the large Whisper model (large-v3-turbo) is installed. Re-transcribe RAW/<file> with it, and use this word list for spelling: {{BRAND}}, {{PRODUCT}}, {{CITY}}. Show me the captions before rendering." } },
  { q: "Renders are slow", a: "Render a quick 540p draft to review, then the final at 1080p.", block: { label: "Faster renders", where: "Claude", text: "Make renders faster on my machine: check concurrency, use hardware encoding where available, render a draft at 540p for review and the final at 1080p." } },
  { q: "A render failed", a: "Let Claude read the error and fix it.", block: { label: "Fix a failed render", where: "Claude", text: "The last render failed. Read the error, find the cause (missing font, memory, bad frame, codec), fix it and render again. Tell me in plain words what happened." } },
  { q: "My disk is full", a: "Old renders and cache take the most space. Claude shows what's safe to delete and asks first.", block: { label: "Free up space", where: "Claude", text: "Show me how much space RAW, EXPORT, work and node_modules use. Suggest what is safe to delete (old renders, cache), and delete only after I say yes." } },
  { q: "Claude stopped in the middle of a long edit", a: "Turn on Keep awake in the Claude app, then say “continue the last edit”. Claude picks up from its notes." },
  { q: "Can I use it on Linux?", a: "The kit's installers are for Mac and Windows, and the Claude desktop app runs on Mac and Windows. Linux isn't supported yet." },
];

export const AUDIO_STEPS = [
  ["Edit with a guide beat", "Ask Claude to cut to one of the beat loops in your SFX library (or a royalty-free track) so the pacing has rhythm."],
  ["Export the no-music version", "Claude exports voice + sound effects only, voice at −14 LUFS, and tells you the second where the beat drop should land."],
  ["Add the trending sound in the app", "Instagram: upload → Add audio → pick a sound marked with the ↗ trending arrow. YouTube Shorts: Add sound. Line the drop up with the second Claude gave you."],
  ["Balance the volume", "In Instagram's audio mixer keep Original audio at 100 and the song at 10–25 so your voice stays clear."],
];

export const FREE_MUSIC: [string, string, string][] = [
  ["Your SFX library", "16 beat loops (lo-fi, trap, house, dhol, corporate…) and 10 ambience beds, made for this kit. Free to use anywhere.", "#sounds"],
  ["YouTube Audio Library", "Free music from YouTube Studio → Audio library. Some tracks need credit in the description.", "https://studio.youtube.com"],
  ["Pixabay Music", "Royalty-free tracks under the Pixabay content licence. Check the licence on each track.", "https://pixabay.com/music/"],
  ["Mixkit", "Free music and SFX under the Mixkit licence, usable in commercial videos.", "https://mixkit.co/free-stock-music/"],
];
