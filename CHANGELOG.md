# Changelog

What changed in every version of Rasekh (formerly STRUCTURA), newest first. Get the latest one from the [website](https://rasekh-asd.rasekh-tools.workers.dev/#get).

## 2.2.2 · BBS Check shows the row in the table

_31 Dec 2026_

**New**

- Go to: Bars or Table row. A Different result opens the mark's row in the BBS table and marks the cell that differs: the quantity, the length or the diameter.
- Missing results work too. A mark that is in the table but not drawn opens its row. A mark that is drawn but has no row shows the place where the row is missing.
- Find mark can search the BBS table. Type a mark, a list or a range and go to its rows.

**Improved**

- The view leaves room for the panel, so it does not cover the bars or the last columns of the table.

## 2.1.0 · Calendar in My Rasekh, BBS Check and a new Setup

_25 Dec 2026_

**New**

- Calendar: Islamic, Egyptian, Palestinian, engineering and world days, each group in its own colour. Hide the groups you do not need. The day your plan ends is marked, with a link to renew.
- Add a note to any day, once or every year. Remind me shows it on its day in Notifications and on your name in the ribbon. Notes are saved on your PC only.
- A card collection can have a last day. My cards shows the days left, and a notification reminds you before it ends.
- BBS Check: find a bar by its mark, list bars longer than 12 m, and compare the drawing with ASD's bar schedule table.
- Viewport Automation: save views from the layouts you already have, in any closed shape, with sheet marks that follow the sheet name.
- New Setup: one app to install, update, change tools and uninstall.

**Improved**

- BBS to Excel reads ASD tables with any column order and names.

**Fixed**

- Sketch Bar: draw on from any vertex, grips keep their size, and a finished bar gets its diameter, steel grade and cover.
- A Pro PC that lost its key file showed Not activated. Opening My Rasekh now restores the key, with no new code.

## 1.9.101 · Sketch Bar: draw from any vertex, steady grips, full bar data

_25 Dec 2026_

**Fixed**

- Sketch Bar: Line mode always went on from the last point. Click any grip (or type From) to draw from it: the end or the start goes on, a middle vertex starts a new bar.
- Sketch Bar: the grips no longer change size when you zoom or pick them. A grip under the cursor only changes colour.
- Sketch Bar: a finished bar had no diameter, steel grade or cover in ASD's Reinforcement dialog. New bars now get the Ø you chose, the job's steel grade and cover. Edit bar keeps the bar's own values.

## 1.9.100 · Setup: Change tools and Uninstall work again

_25 Dec 2026_

**Improved**

- Setup: double click a choice to go straight on, or use the arrow keys, Space and Enter. The steps on the left follow the choice.

**Fixed**

- Setup: clicking Change tools or Uninstall on "Rasekh is already on this PC" did nothing. One click now chooses it, and NEXT opens the right page.

## 1.9.99 · A new Setup: one app to install, change and uninstall

_25 Dec 2026_

**New**

- New Setup window: the Rasekh logo motion plays when it opens (Skip, or Esc, ends it), then Welcome, Terms of use, Choose tools and Install.
- One app for everything: on a PC that already has Rasekh it offers Update (or Repair), Change tools and Uninstall. Windows Apps > Uninstall opens the same app on its uninstall page.
- Choose tools lists every tool with a scroll bar and marks new ones. Back and INSTALL or UPDATE stay at the bottom while you scroll.

**Improved**

- If ASD is open, Setup stops before it changes anything and tells you to close ASD first, then TRY AGAIN.

**Fixed**

- Bar Match and BBS Check can now be left off the ribbon from Setup, like the other tools.

---

## Older versions

<details>
<summary><b>1.9.98 · Viewport Automation: any shape, and sizes from the sheet</b> · 24 Dec 2026</summary>

**New**

- Pick polyline: closed polylines of any shape, arcs included, become views. Their viewports are cut to the same shape.
- Resize or reshape a viewport on the layout and the panel takes the new size. Its polyline in Model changes too, and the next placement uses the new size.

**Improved**

- From layouts keeps the shape of viewports that are cut by a polyline.

</details>

<details>
<summary><b>1.9.97 · BBS Check</b> · 24 Dec 2026</summary>

**New**

- Find mark: type a mark (or 5, 8 or 4-7) and the tool goes to each bar with it, on any layout, and marks it. F3 or the arrows go to the next one.
- Long bars: every bar longer than the stock length (12 m, or any length you type), longest first. Select them all, or splice one with Splice Maker.
- Check BBS: pick ASD's bar schedule table and see marks that match, different count, length or diameter, marks missing from the table or the drawing, and bars with no mark. Click a row to zoom to the bar.
- The drawing and the table are only read: BBS Check never changes them.

</details>

<details>
<summary><b>1.9.96 · Viewport Automation: from layouts, and sheet marks</b> · 24 Dec 2026</summary>

**New**

- From layouts: lists the viewports already on the sheets and saves the ones you tick in the panel.
- It can also draw a rectangle in Model around each viewport, with the layout name inside. The layer is not plotted.
- Sheet mark: a bubble, the sheet number alone, or a text you already have. It changes by itself when the sheet is renamed or the view moves.
- Marks show the whole layout name or its last characters. You set how many.

**Improved**

- Resize or move the rectangle in Model and the saved view and its viewport follow.

</details>

<details>
<summary><b>1.9.95 · BBS to Excel: any table</b> · 24 Dec 2026</summary>

**Improved**

- A table without a picture, mark, weight or length column still exports: the window says what is missing, and a total is offered only when its column is there. A table that can't be read with certainty is refused with the reason, never written wrong.

**Fixed**

- Tables with another layout (Diameter, Number in the element / total, Length (mm), Symbol (mm), Mass (kg)) were read with four columns, no marks and no weight. The columns now come from the table's own grid lines, so any order and any names work.
- Headers on two or three levels (Number over in the element and total, Subtotal Length over T 16, T 25, T 32) and names on several lines are written to Excel exactly as ASD draws them.
- Average lengths such as 6240 \* keep their star and still count in the totals. Values keep ASD's own decimals and marks like 01 stay 01.
- ASD's own rows under the bars (weight per diameter, total weight, \* Average length) are kept under the table. Cells ASD merged stay merged, and only those.

</details>

<details>
<summary><b>1.9.94 · Bar Source: pick the bar</b> · 24 Dec 2026</summary>

**New**

- Pick bar: click a bar and Bar Source marks all its points, with a line from the bar to each place.
- The panel lists every place with its number of points. Click a place to go to it in the drawing.

**Improved**

- Select both and Draw box + arrows also work after Pick bar. A bar that is not distributed anywhere is reported as such.

</details>

<details>
<summary><b>1.9.93 · Bar Match: every color</b> · 23 Dec 2026</summary>

**Improved**

- Bar Match copies all 255 index colors (1 to 255) for bars, bar views and points. A color that is not in ASD's short list is set through ASD's own Select Color window, out of sight.
- The color icon shows the real color and its number, for example Color 165.

**Fixed**

- Matching several objects in one pick now changes all of them, also when the first one already had the source's look.
- If ASD does not take a color in time, both windows are cancelled, nothing changes and the panel says so.

</details>

<details>
<summary><b>1.9.92 · Bar Match</b> · 23 Dec 2026</summary>

**New**

- Bar Match (Bars tab): copies the look of one ASD bar or point group to others, the job of ASD's Modification of graphic parameters, but for many objects at once.
- Pick the source, then click or window the others. ASD's own Reinforcement modification dialog makes the change, out of sight, one Ctrl+Z step for each kind of object picked. Enter or Esc finishes.
- Small icons choose what is copied: color and symbol for points; color, line thickness, display and filled for bars and bar views. Bars and points share the color only.
- Only the look changes. Marks, counts, shapes and descriptions stay as they are, and objects on locked layers are skipped.

</details>

<details>
<summary><b>1.9.91 · BBS to Excel</b> · 23 Dec 2026</summary>

**New**

- BBS to Excel (Elements tab): pick ASD's bar schedule table and write it to an .xlsx file. Excel does not need to be open, and the drawing is only read.
- Every bar shape is drawn in its cell as real lines, arcs and lengths, not a picture. The lengths on the bar can be shown in mm, cm or m.
- ASD's values go in unchanged as real numbers. Total quantity, total length (m) and total weight are Excel formulas, with an optional subtotal after each element and a steel summary by diameter.
- Sheet design: several headers with up to 3 logos each, title and project lines, signatures, footer text and page numbers. Save it all as a template for the next export.
- Pick the columns, and click a column name in the live preview to rename it in the Excel file only. If the file is open in Excel, Rasekh says so and keeps the old file.

</details>

<details>
<summary><b>1.9.90 · Bar Source: hollow points</b> · 23 Dec 2026</summary>

**Fixed**

- Hollow points are marked in the drawing, with the line to their source bar. Before, the bar was found but nothing pointed to it.
- Mark all points of this bar and Draw box + arrows now reach hollow points in every plan.
- The number of hollow points is counted, so the totals can be updated when you move them to another bar.

</details>

<details>
<summary><b>1.9.89 · My Rasekh: What's New</b> · 22 Dec 2026</summary>

**New**

- What's New in My Rasekh: a banner with its own picture for every version, back to 1.0.0. Click it for the full notes, and move to the newer or older version from there.

**Fixed**

- What's New in My Rasekh always includes the version you have installed. 1.9.86 and later were missing from the list.

</details>

<details>
<summary><b>1.9.88 · Arc Distribution: descriptions along slanted walls</b> · 22 Dec 2026</summary>

**Fixed**

- With Ortho (F8) on, the description on a slanted wall came out vertical or horizontal and crossed the distribution line. Ortho, Polar, object snap and Snap are now off while ASD takes the points, and they are put back as they were when the run ends.

</details>

<details>
<summary><b>1.9.87 · Arc Distribution: any closed polyline</b> · 22 Dec 2026</summary>

**New**

- Whole closed wall: a third choice, Wall outline (both faces). The tool finds the two faces of each wall, measures its thickness (up to Thickest wall) and makes one ASD distribution per wall. End caps and corners get no bars, so nothing is doubled.
- Pick several closed polylines at once: an outline with its room boxes, or many shapes. All of them are distributed in one run, with one progress card and one U.
- When the polylines are clearly wall outlines, Wall outline is chosen for you.

**Fixed**

- A part with a single bar (a short end of a wall) no longer stops the run for 90 seconds. Its description now shows your spacing.

</details>

<details>
<summary><b>1.9.86 · Bar Source: box and arrows</b> · 22 Dec 2026</summary>

**New**

- Draw box + arrows: a dashed box around the source bar, its mark, and one arrow to each place its points are in. It is on its own layer, RASEKH-BAR-SOURCE, which does not print and can be hidden.
- Remove box + arrows takes every box out of the drawing at once.

**Improved**

- Pick an ARRAY, donuts, circles or a block and the panel now says it is not reinforcement, in place of the bar name.

</details>

<details>
<summary><b>1.9.85 · My Rasekh: updates, cards and window buttons</b> · 21 Dec 2026</summary>

**New**

- Updates live in My Rasekh, under What's New: check, read what changed and download. The update installs when you close ASD, and a green arrow on your name tells you when one is ready.
- What's New in My Rasekh can show all versions, back to the first one.
- Minimize, maximize and resize the My Rasekh window.

**Improved**

- The ribbon is shorter: MY PLAN and CHECK UPDATES moved into My Rasekh. ABOUT stays.

**Fixed**

- Your reward cards show their pictures again, and a click opens the card with its song.
- My Rasekh opens with a new loading animation, and it no longer slows ASD down while it loads.

</details>

<details>
<summary><b>1.9.84 · My Rasekh: your account page</b> · 21 Dec 2026</summary>

**New**

- Click your name at the right end of the RASEKH tab: My Rasekh opens inside ASD. The first time, type your Gmail and the code we email you; after that you stay signed in.
- Pick a buddy and it shows next to your name in the ribbon. A red number tells you about new notifications and new cards.

**Improved**

- Your plan with its printed receipt, and your reward cards, are now pages of My Rasekh. The MY CARDS button is gone.

</details>

<details>
<summary><b>1.9.83 · Bar Source: no footer</b> · 14 Dec 2026</summary>

**Improved**

- The panel has no footer any more. Close it with the X or Esc.

</details>

<details>
<summary><b>1.9.82 · Bar Source: small panel, clear marking</b> · 13 Dec 2026</summary>

**Improved**

- The bar is marked in the drawing with a thick blinking line, rings on its points and a line between them. It follows the zoom.
- A small panel without a preview, which you can move aside. Change source bar now works in one click on the new bar.
- A bar without a position number no longer shows a question mark. When its points need a number in their description, it gets the next free one.

**Fixed**

- Points placed around a section's outline are now recognised, so you can find and change their bar.

</details>

<details>
<summary><b>1.9.81 · Bar Source</b> · 13 Dec 2026</summary>

**New**

- Bar Source: pick reinforcement points and see the bar they come from, its mark, diameter and total.
- Select points + source picks the points and their bar together, so a copy to another drawing keeps the link.
- Change source moves points to another ASD bar: the description takes the new mark and diameter, and one U takes it back.
- When the source bar was left in another drawing, Bar Source still tells you its mark and can give the points a bar that is here.

**Fixed**

- Tools that read and edit ASD bars now release ASD's objects straight away. Leaving them to Windows could close ASD unexpectedly.

</details>

<details>
<summary><b>1.9.80 · Rasekh setup files</b> · 11 Dec 2026</summary>

**Improved**

- Setup and uninstaller are now named Rasekh.

</details>

<details>
<summary><b>1.9.79 · My plan: the Rasekh stamp</b> · 11 Dec 2026</summary>

**New**

- My plan receipt now gets a red Rasekh 'approved for construction' stamp.

</details>

<details>
<summary><b>1.9.78 · STRUCTURA is now Rasekh</b> · 11 Dec 2026</summary>

**New**

- STRUCTURA is now Rasekh (راسخ): new name, logo and About animation. Your tools, shortcuts, license and updates stay the same.

</details>

<details>
<summary><b>1.9.77 · Layout Manager: Sheet info is Pro</b> · 11 Dec 2026</summary>

**Improved**

- Sheet info is a Pro feature: title block fields per sheet, layout name ⇄ serial link, numbering in tab order, set date for many sheets and insert fields. The SHEET INFO tab shows a NEW badge.
- In STRUCTURA Free, Layout Manager is the layouts table it was before: rename, add, copy, delete, reorder and numbering. Saving never touches title block attributes.

</details>

<details>
<summary><b>1.9.76 · Layout Manager: field colour, fitted columns</b> · 10 Dec 2026</summary>

**New**

- INSERT FIELDS: Colour for new fields: ByLayer, the AutoCAD colours 1 to 9, or More… for AutoCAD's own colour dialog (index, true colour, colour books). Remembered for next time.

**Improved**

- Both tables fit their columns to the content when the window opens and when you switch tabs, and the horizontal scroll bar appears by itself. No more double-clicking the column dividers.

**Fixed**

- The Text height and Text style boxes showed their text cut in half. They are readable now.

</details>

<details>
<summary><b>1.9.75 · Layout Manager: safe multi-line fields</b> · 10 Dec 2026</summary>

**New**

- INSERT FIELDS: pick the text style from the drawing's styles, and type any text height besides 1.8 / 2.5 / 3.5 / 5.

**Improved**

- Insert on a layout that already has that field tells you so instead of adding a second one.
- Inserted fields go on their own layer, LAYOUT MANAGER (made when the drawing does not have it).
- SHEET INFO rows grow with multi-line values: every line shows under the other, while you type (Alt+Enter) and after.
- Fields copied or scaled to other layouts are read on every layout; a layout without a field just shows it as empty.

**Fixed**

- Multi-line fields (Drawing title, Drawing no.) could make ASD crash on SCALE, on a second Insert or when closing, and EATTEDIT said eWasOpenForWrite. They are now built and written the safe way. Fields made with 1.9.74 work as they are.

</details>

<details>
<summary><b>1.9.74 · Layout Manager: SHEET INFO</b> · 10 Dec 2026</summary>

**New**

- SHEET INFO tab next to LAYOUTS: one row per layout with DRAWING TITLE, SERIAL, DATE, DRAWN BY, CHECKED BY and APPROVED BY. Click, double-click or F2, Ctrl+C / Ctrl+V, Ctrl+Z and the fill dot (Copy, Series, Flash Fill) work as in Excel; drag or the arrows reorder the tabs.
- INSERT FIELDS: six ready STRUCTURA fields (STR_DRAWING_TITLE, STR_DRAWING_NO, STR_DATE, STR_DRAWN_BY, STR_CHECKED_BY, STR_APPROVED_BY). Press Insert, click the spot on the layout, and the field comes in at the text height you pick. The card shows on which layouts each field is.
- Drawing title and drawing no. can hold several lines: Alt+Enter starts a new line in the cell, SAVE writes them as multi-line text.
- Layout name and serial can be linked: the serial follows the layout name, or the layout name follows the serial.
- Number in tab order (prefix, start, suffix, step) and Set for many sheets (a date from the calendar, a name) for the highlighted or all layouts.

**Improved**

- SAVE writes the new values together with the renames and the tab order, with a small progress card.

</details>

<details>
<summary><b>1.9.73 · Arc Distribution: one arc is enough</b> · 9 Dec 2026</summary>

**New**

- Arc part: pick ONE arc (the wall's inner or outer face) and type the wall thickness. No closed region to draw any more (a closed region still works).
- A small card bottom-right shows the progress while ASD works: part k of N and the percentage.

**Improved**

- The preview draws the distribution as ASD does: plain lines, not the bar's shape.
- Descriptions lie along the wall with a short square leader, on arcs at the middle along the curve.

</details>

<details>
<summary><b>1.9.72 · Arc Distribution: whole walls and rows</b> · 9 Dec 2026</summary>

**New**

- Whole closed wall: pick the outer or inner face polyline, type the wall thickness and the cover. No bar is doubled where two parts meet.
- Rows: the same bar up the wall (e.g. 13 rows), shown as 13\*20 in ASD's description and in the total.

**Improved**

- ASD's own Arc and Linear distributions instead of Along polyline. Your bar is never moved.
- ASD's Linear distribution is set to draw lines (|||) before every run.

</details>

<details>
<summary><b>1.9.71 · Tidier What's new + new website</b> · 7 Dec 2026</summary>

**Improved**

- What's new: smaller Got it button
- Website links go to the new site

</details>

<details>
<summary><b>1.9.70 · Annotation in Aurora</b> · 7 Dec 2026</summary>

**Improved**

- New Annotation icon: a grid bubble on an aqua-to-purple tile. The window follows it: cards, groups, scales and INSERT IN DRAWING are all in the same colours.
- The Close button now works like in the other tools: it fills red when you point at it.
- What's new: a new Got it button.

</details>

<details>
<summary><b>1.9.69 · Annotation, live preview</b> · 7 Dec 2026</summary>

**Improved**

- Live preview: what you type (section number, sheet number, grid letter, level) shows in the preview at once, and so does the state you pick (bubbles on or off, leader type, view title parts).
- INSERT IN DRAWING closes the window so the drawing is free to click. Open Annotation again and your last block, scale and text are still there.
- Levels are typed by hand: the elevation and plan level blocks take the value you write. The auto level block is gone.

</details>

<details>
<summary><b>1.9.68 · Annotation</b> · 6 Dec 2026</summary>

**New**

- Annotation (STRANNOT): section marks, view titles, grid bubbles, levels and labels from one library. Pick a block and a scale, fill its text, click in the drawing.
- Every card shows the real block. The panel shows its paper size and its size in the drawing at the chosen scale.

**Improved**

- Click again to place more, Rotate turns it a quarter turn, Esc stops. Auto fields (levels, mirrored section numbers) stay live.
- Annotation is in STRUCTURA Free too.

</details>

<details>
<summary><b>1.9.67 · Arc Distribution</b> · 5 Dec 2026</summary>

**New**

- Arc Distribution: a real ASD distribution along an arc, so ASD's own description counts every bar. Works on half and full circles.
- What's new: after each update this window shows what changed, once. Open it again any time with STRWHATSNEW or from About.

**Improved**

- Use the same bar in as many distributions as you like.
- Your bar is never rotated or moved, and arc + straight legs works.
- The window hides while you pick in the drawing, then comes back.

**Fixed**

- First and last bar no longer lie flat at the end of the arc.
- A failed distribution undoes itself, no more ASD crash.

</details>

<details>
<summary><b>1.9.59 · Reward cards</b> · 30 Nov 2026</summary>

**Improved**

- Smooth card window with music on flip; claim status updates live.

</details>

<details>
<summary><b>1.9.52 · Crank & Sketch Bar</b> · 29 Nov 2026</summary>

**Improved**

- Crank many bars and lines in one click, window or crossing.
- Edit or remove cranks on many bars; a bar can hold several cranks.
- Focus goes back to the drawing after toolbar clicks.
- Viewport Automation updates.

</details>

<details>
<summary><b>1.9.50 · Ribbon on small screens</b> · 28 Nov 2026</summary>

**Improved**

- Ribbon shrinks neatly on small screens.
- Setup tool list in two columns with "Clear all".
- New Purge Block icon.

</details>

<details>
<summary><b>1.9.48 · Purge Block</b> · 28 Nov 2026</summary>

**New**

- Purge Block: find, purge, rename and edit blocks. ASD blocks stay protected.

**Improved**

- Blocks that can't be purged are skipped with the reason.

**Fixed**

- Purge no longer fails with "Index was outside the bounds".

</details>

<details>
<summary><b>1.9.45 · Crank & Sketch Bar</b> · 27 Nov 2026</summary>

**New**

- Crank and Sketch Bar in the Bar Editor.

**Improved**

- Edit crank, Pick lines with offset, Ortho and Polar.

</details>

<details>
<summary><b>1.9.43 · Column Section</b> · 24 Nov 2026</summary>

**New**

- Column Section: column cross-section with real ASD ties and descriptions.

**Improved**

- Circular tie uses ASD's own circular stirrup.
- INSERT IN DRAWING picks the point directly.

</details>

<details>
<summary><b>1.9.41 · Beam Section updates</b> · 23 Nov 2026</summary>

**Improved**

- Inner stirrups inset or on the same line as outer.
- Hooks at corner picker and stirrup numbers with ASD descriptions.

</details>

<details>
<summary><b>1.9.38 · Beam Section</b> · 22 Nov 2026</summary>

**New**

- Beam Section: beam cross-section with real ASD stirrups.

</details>

<details>
<summary><b>1.9.37 · Free and Pro editions</b> · 21 Nov 2026</summary>

**New**

- Two editions: Free (6 tools) and Pro (all tools).
- Activate with your Gmail and a code.

</details>

<details>
<summary><b>1.9.30 · Safer updates</b> · 16 Nov 2026</summary>

**Improved**

- "Update now" installs after you close ASD, never force-closes.

</details>

<details>
<summary><b>1.9.27 · Splice Maker</b> · 14 Nov 2026</summary>

**New**

- Splice Maker: split a long bar into real bars with laps.
- "Dimension each lap".

**Fixed**

- FILEDIA no longer stays 0 after using some tools.

</details>

<details>
<summary><b>1.9.22 · Bar Editor fix</b> · 14 Nov 2026</summary>

**Fixed**

- Rounded bends and hooks kept after Split, Join and Extend.

</details>

<details>
<summary><b>1.9.21 · New look and auto-update</b> · 13 Nov 2026</summary>

**New**

- New STRUCTURA logo and ribbon icons.
- CHECK UPDATES bell.

</details>

<details>
<summary><b>1.9.17 · Description Style</b> · 13 Nov 2026</summary>

**New**

- Description Style: edit ASD description styles visually.

</details>

<details>
<summary><b>1.9.15 · Bar Editor</b> · 11 Nov 2026</summary>

**New**

- Bar Editor: Join, Split, Extend and Stretch in one glass toolbar.

</details>

<details>
<summary><b>1.9.10 · Viewport Automation</b> · 8 Nov 2026</summary>

**New**

- Viewport Automation: drag saved regions onto a layout, scaled and locked.

</details>

<details>
<summary><b>1.9.7 · Faster export</b> · 8 Nov 2026</summary>

**Improved**

- Layouts to DWG exports with the drawing open, faster and smaller.
- Batch PDF prints the open drawing.

</details>

<details>
<summary><b>1.8.2 · Online activation</b> · 7 Nov 2026</summary>

**New**

- Online activation with 7 days of offline grace.

</details>

<details>
<summary><b>1.7.2 · License keys</b> · 6 Nov 2026</summary>

**New**

- Per-PC activation keys, protected against turning the clock back.

</details>

<details>
<summary><b>1.6.0 · Distribution Dots</b> · 6 Nov 2026</summary>

**New**

- Distribution Dots: a donut at each bar and dimension-line crossing.

</details>

<details>
<summary><b>1.5.3 · Super Element Manager</b> · 5 Nov 2026</summary>

**New**

- Super Element Manager: manage ASD elements, shown in ASD's own manager.

</details>

<details>
<summary><b>1.4.3 · Tables and numbering</b> · 4 Nov 2026</summary>

**Improved**

- Tables scroll sideways; double-click a column edge to fit it.
- Layout Manager numbering with letters (A, B… A01, A02).

</details>

<details>
<summary><b>1.4.0 · Backup Save</b> · 30 Oct 2026</summary>

**New**

- Backup Save: numbered backups on every save.

</details>

<details>
<summary><b>1.3.0 · Layout Manager</b> · 30 Oct 2026</summary>

**New**

- Layout Manager: rename, add and reorder layouts in a grid.

</details>

<details>
<summary><b>1.2.3 · Layouts to DWG</b> · 26 Oct 2026</summary>

**New**

- Layouts to DWG: one small DWG per layout (7 MB instead of 35 MB).

</details>

<details>
<summary><b>1.1.2 · Batch PDF</b> · Oct 2026</summary>

**New**

- Batch PDF with an Excel drawing register.

</details>

<details>
<summary><b>1.0.0 · ASD Shortcuts</b> · 2 Oct 2026</summary>

**New**

- ASD Shortcuts: 24 bar commands on short keys.

</details>
