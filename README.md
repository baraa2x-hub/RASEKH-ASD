<p align="center">
  <a href="https://rasekh-asd.rasekh-tools.workers.dev/"><img src="assets/banner.svg" alt="Rasekh for ASD: draw the bar, skip the clicks" width="100%"></a>
</p>

<p align="center">
  <a href="https://rasekh-asd.rasekh-tools.workers.dev/"><img alt="Latest version" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Frasekh-asd.rasekh-tools.workers.dev%2Fversion.json&query=%24.version&label=latest&color=a78bfa&style=for-the-badge"></a>
  <img alt="AutoCAD Structural Detailing 2015" src="https://img.shields.io/badge/ASD-2015%20·%2064--bit-1f2129?style=for-the-badge">
  <img alt="Windows" src="https://img.shields.io/badge/Windows-10%20%2F%2011-2B7FFF?style=for-the-badge">
  <img alt="Free for personal use" src="https://img.shields.io/badge/price-free-34d399?style=for-the-badge">
</p>

<p align="center">
  <a href="https://rasekh-asd.rasekh-tools.workers.dev/"><b>🌐 Website</b></a> ·
  <a href="https://rasekh-asd.rasekh-tools.workers.dev/#get"><b>⬇️ Download</b></a> ·
  <a href="#-the-tools"><b>🧰 Tools</b></a> ·
  <a href="#-how-updates-work"><b>🔔 Updates</b></a> ·
  <a href="https://www.linkedin.com/in/al-baraa-mohummed-826a96205"><b>in LinkedIn</b></a>
</p>

---

## What is Rasekh?

**Rasekh** (راسخ, formerly STRUCTURA) is a free add-in for **Autodesk AutoCAD Structural Detailing 2015 (ASD)**, the program structural engineers use for reinforcement shop drawings and bar bending schedules.

ASD has not been updated since 2015, and many everyday jobs in it still take dozens of clicks. Rasekh adds **one ribbon tab with twenty tools** that turn those jobs into one or two clicks. Every tool was built by a working structural engineer to replace a step he kept repeating on real projects.

<p align="center"><img src="assets/ribbon.svg" alt="The RASEKH ribbon tab inside ASD" width="100%"></p>

---

## 🧰 The tools

| | Tool | What it does |
|:-:|---|---|
| <img src="assets/icons/sc.svg" width="40"> | **ASD Shortcuts** | One short key runs a whole ASD command. 24 bar commands on keys you choose: type `RF` and ASD starts drawing a bar. Your list loads with ASD. |
| <img src="assets/icons/pdf.svg" width="40"> | **Batch PDF Register** | Tick layouts in one drawing or many. Every sheet becomes its own PDF, named by your rules, with an Excel register at the end. |
| <img src="assets/icons/dwg.svg" width="40"> | **Layouts to DWG** | Saves each layout as its own light, plain CAD file that opens anywhere, without ASD objects. Your drawing can stay open. |
| <img src="assets/icons/lay.svg" width="40"> | **Layout Manager** | Rename, number, reorder and add layouts in an Excel-like grid. Numbering takes letters too (A01, A02…). Nothing changes until you press Save. |
| <img src="assets/icons/bak.svg" width="40"> | **Backup Save** | Every save makes a numbered backup and keeps the last ten. A small reminder appears if you haven't saved in a while. |
| <img src="assets/icons/em.svg" width="40"> | **Super Element Manager** | Name a detail, set how many there are, window-select its bars. Every position appears with its count and diameter, and Save writes it into ASD's own Element Manager. |
| <img src="assets/icons/dots.svg" width="40"> | **Distribution Dots** | Select bars with a crossing window, pick the distribution dimension, type the dot size. A clean donut lands on every crossing. |
| <img src="assets/icons/vp.svg" width="40"> | **Viewport Automation** `NEW` | Keep saved views in folders, each with its scale. Drag one onto a layout and a viewport is created at the right scale, zoomed and locked. Views in any closed shape, viewports taken in from your layouts, and sheet marks in Model that follow the sheet name. |
| <img src="assets/icons/bar.svg" width="40"> | **Bar Editor** `NEW` | Join, split, extend, stretch and crank real ASD bars, or sketch a new one, from one floating toolbar, keeping bends and hooks. ASD can't do this on its own. |
| <img src="assets/icons/desc.svg" width="40"> | **Description Style** `NEW` | Edit ASD's reinforcement description styles in a live preview: click any part of the label, move it, add brackets, switch to two lines. |
| <img src="assets/icons/splice.svg" width="40"> | **Splice Maker** `NEW` | Bar longer than stock? Splits it into separate real ASD bars that overlap by the lap (60Ø or mm): equal, at the middle, full stock or your own lengths, touching or offset. Each piece gets its own description and lap dimension, in one undo. |
| <img src="assets/icons/beam.svg" width="40"> | **Beam Section** `NEW` | Type the beam (Rect, L or T with slab) and its steel. Draws the concrete, real ASD stirrups, donut bars in layers, side bars, dimensions, labels and an auto-numbered title in one click, with bar spacing checked against ECP 203. |
| <img src="assets/icons/column.svg" width="40"> | **Column Section** `NEW` | Rectangle, square or circle columns. Type the size and the bars: draws the concrete, the outer tie and inner ties (closed, diamond, octagon or spiral) as real ASD bars with counts and descriptions, dimensions and an auto column mark, checked against ECP 203. |
| <img src="assets/icons/purge.svg" width="40"> | **Purge Block** `NEW` | Every block in the drawing in one list with a preview. Search, rename, find and replace names, open in the block editor, or purge the unused ones in one click. ASD blocks stay protected and one Undo restores everything. |
| <img src="assets/icons/arc.svg" width="40"> | **Arc Distribution** `NEW` | Pick your ASD bar and an arc: Rasekh makes a real ASD distribution along the curve, so ASD's own description counts every bar. Half and full circles, arcs with straight legs, one Undo. |
| <img src="assets/icons/src.svg" width="40"> | **Bar Source** `NEW` | Pick distributed points in any section and Rasekh lights up the ASD bar they come from (mark, diameter, total). Select points and bar together before copying to another drawing, or move the points to another bar. One Undo. Pro. |
| <img src="assets/icons/match.svg" width="40"> | **Bar Match** `NEW` | AutoCAD's Match Properties does nothing on ASD bars. Pick one bar or group of points, then click or window the others: they take its color, symbol and look, all 255 index colors included. Marks, counts and descriptions stay as they are. Pro. |
| <img src="assets/icons/bbs.svg" width="40"> | **BBS to Excel** `NEW` | Select ASD's bar schedule table and get a ready Excel file in a moment. Every bar is drawn in its cell with its lengths, the numbers are ASD's own, and the totals are real Excel formulas. Your logos, title and signatures are saved as a template. Pro. |
| <img src="assets/icons/chk.svg" width="40"> | **BBS Check** `NEW` | Type a bar mark and go straight to it on any layout, list the bars longer than 12 m, and compare ASD's bar schedule table with the bars you drew: what matches, what differs, what is missing. It only reads the drawing. Pro. |
| <img src="assets/icons/anno.svg" width="40"> | **Annotation** `NEW` | Section marks, grid bubbles, levels, view titles and labels from a side menu, with a live preview, inserted at the right size for any scale from 1:1 to 1:1000. Free. |

---

## 🧩 How it fits together

```mermaid
flowchart LR
    subgraph PC["Your Windows PC"]
        ASD["AutoCAD Structural<br/>Detailing 2015"]
        subgraph ADDIN["Rasekh add-in"]
            TAB["RASEKH ribbon tab"]
            TOOLS["20 tools"]
            UPD["Update checker 🔔"]
            LIC["Activation (one key per PC)"]
        end
        ASD --> TAB --> TOOLS
        TAB --> UPD
        TOOLS -. needs .-> LIC
    end
    subgraph WEB["This repository · GitHub Pages"]
        SITE["Website<br/>index.html"]
        VER["version.json"]
        ZIP["downloads/<br/>Setup .zip"]
    end
    UPD -- "checks every 30 min" --> VER
    UPD -- "downloads + verifies" --> ZIP
    USER(["You"]) -- "first install" --> SITE --> ZIP
```

- The add-in is written in **C# (.NET Framework 4.8, WPF)** and loads into ASD 2015 (64-bit) at startup.
- Every tool works on the open drawing through ASD's own API, so bars, descriptions and elements stay **real ASD objects**.
- Tools ask before changing anything, and Backup Save keeps copies of your work.

---

## 🔔 How updates work

You install Rasekh once. After that, new versions find you.

```mermaid
sequenceDiagram
    autonumber
    participant A as ASD + Rasekh
    participant W as Website (this repo)
    A->>W: Read version.json (30 s after start, then every 30 min)
    W-->>A: Latest version, notes, download link, SHA-256
    alt Newer version found
        A->>A: Bell rings, "New update" card appears
        A->>W: Update now → download Setup .zip
        A->>A: Check the SHA-256 fingerprint
        Note over A: Keep working. Install waits for ASD to close.
        A->>A: You close ASD → Setup installs silently
        A->>A: "Rasekh updated to vX" ✓
    else Already up to date
        A->>A: "You're up to date"
    end
```

Your shortcuts, saved views, settings and activation are kept on every update.

---

## ⬇️ Install

1. Download the latest Setup from the **[website](https://rasekh-asd.rasekh-tools.workers.dev/#get)** (or from [`downloads/`](downloads/)).
2. Unzip it and run **`Rasekh-ASD-Setup.exe`**. No admin rights needed.
   - Windows may show *"Windows protected your PC"*. Click **More info → Run anyway**. The setup is not code-signed yet.
3. Pick the tools you want and press **Install**.
4. Open ASD 2015. The **RASEKH** tab is on the ribbon.
5. Activate once with your key (ask the author on LinkedIn).

**Requirements:** Windows 10 or 11 · AutoCAD Structural Detailing 2015 (64-bit) · .NET Framework 4.8.

To uninstall, use **Windows Settings → Apps**, or the uninstaller next to the setup.

---

## 📦 What's in this repository

This repository holds the **public website and the release files only**. The add-in's source code is kept private.

```text
RASEKH-ASD/
├── index.html      → the website (served by Cloudflare and GitHub Pages)
├── version.json    → latest version, read by the add-in's update check
├── downloads/      → the last ten Setup .zip files
├── assets/         → images used in this README
├── favicon.svg     → old STRUCTURA "S" mark (kept for now)
└── rasekh-favicon.svg, favicon.ico, icon-*.png, site.webmanifest → Rasekh icons
```

<details>
<summary><b>version.json format</b></summary>

```json
{
  "version": "2.1.0",
  "released": "2026-11-14",
  "download": "https://rasekh-asd.rasekh-tools.workers.dev/downloads/Rasekh-ASD-Pro-Setup-v2.1.0.zip",
  "sha256": "…",
  "notes": ["What changed in this version"]
}
```

The add-in only installs a file whose SHA-256 matches this value.
</details>

---

## 👷 About the author

Made by **Eng. Al-Baraa Mohummed**, a structural engineer who draws reinforcement shop drawings in ASD every day.

<a href="https://www.linkedin.com/in/al-baraa-mohummed-826a96205"><img alt="LinkedIn" src="https://img.shields.io/badge/LinkedIn-Al--Baraa%20Mohummed-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white"></a>

If Rasekh saves you time, a ⭐ on this repository helps other engineers find it.

---

<p align="center">
  © 2026 ENG/ AL-BARAA MOHUMMED · all rights reserved · free for personal use, no commercial use.<br>
  🇵🇸 From the river to the sea, Palestine will be free
</p>
