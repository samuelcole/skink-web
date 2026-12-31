---
version: alpha
name: Skink web
description: How meetskink.com looks.
colors:
  green: "#125943"
  green-dark: "#073f30"
  ink: "#183e35"
  muted: "#466259"
  line: "#dce5dd"
  paper: "#fffefa"
  soft: "#f0f5ee"
  background-start: "#dce9df"
  background-end: "#bcdad8"
  background-glow: "#f2f2df"
  highlight: "#f5e7ac"
  focus: "#2b8067"
  on-green: "#ffffff"
typography:
  title:
    fontFamily: Georgia, serif
    fontSize: 72px
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: -0.055em
  headline:
    fontFamily: Georgia, serif
    fontSize: 48px
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: -0.045em
  body:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  button: 11px
  card: 15px
  window: 20px
components:
  page:
    backgroundColor: "{colors.background-start}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
  window:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.window}"
  main-button:
    backgroundColor: "{colors.green}"
    textColor: "{colors.on-green}"
    rounded: "{rounded.button}"
  main-button-hover:
    backgroundColor: "{colors.green-dark}"
    textColor: "{colors.on-green}"
---

# Skink web

## Overview

One page that introduces Skink: ivory sheets floating on a soft sage gradient, tight Georgia headlines, and one illustration of a skink on the California coast. It should feel calm and warm, and get people to the download.

This file describes the site as it is today. The app's new window has [its own design](https://github.com/samuelcole/skink-gecko/blob/main/DESIGN.md), and the two look different: the app is a quiet frame around other people's pages, with a light and a dark version. Don't carry colors or rules from one to the other, except inside the demo and for Skink's line.

The values here are copied from `app/globals.css`. Change both together.

## Colors

Green is for the main button. Text is deep green ink, or a muted green for paragraphs and small print. Pale yellow marks a passage, or the point where Skink asks. The sage gradient stays still while the page scrolls.

The site is light only.

## Typography

Georgia for headlines, with tight letter spacing. The system font for everything else. Headlines scale with the window: the title from 52 to 72px, section headlines from 34 to 48px. On a narrow screen the title is 48px.

## Layout

One centered column, at most 1050px wide. Sections are far apart, 72 to 120px. Most are an ivory sheet with the words on the left and something to look at or use on the right. At 760px and below they stack, and the illustration goes above the title.

## Shapes

Sheets have 20px corners (15px on a narrow screen) and a wide, soft shadow. Cards inside them have 15px corners and a thin line; the demo's window follows the app's own shapes. Main buttons have 11px, and small ones 9px.

## Components

- **Downloads** put the visitor’s desktop platform first in filled green, with the other platform below as a text link. On phones and unrecognized systems, both choices have equal ivory buttons with thin lines. Each shows its requirements and download size. If only the Mac ZIP is available, it’s the main button for everyone. A Windows installer that hasn’t been verified as signed carries a pale yellow note with its download on Windows and phones.
- **The demo** is the only thing drawn as an app window, with window controls. It's a labeled sample with made-up data, drawn like the app's new window. Every task opens, and people can take the page over, hand it back, complete a task and undo that. Its height never changes from one step to the next. The sample shows local AI, which works on one task at a time. Sending a form is a question of its own. It ends with the download.
- **Skink's line** is a spiral at rest and a border when Skink is there, and it chases its own tail, so it never closes. There's only ever one on screen. It lets itself out round the filled download button at the top, goes round the page in the demo while Skink has it, and curls up at the last filled download button. When the download choices are equal, neither gets the line. `lib/line-place.ts` says where it is.
- **The studio in the demo**, Cove Clay, is someone else's site, as the library's, seed shop's and recipe's are, so each has its own colors and type, set on `.cove` in `app/globals.css`. It's an iron-red panel, a pot in half-section and the plain facts of a class. It should pass for the site of a real studio that takes its work seriously. Smiling pots with bubbly lettering were tried and were too cheesy, and a photo looked like a stock photo.
- **Keyboard focus** is a 3px green outline, 2px outside the control.
- **Motion** is small: buttons give a little when pressed, and links to a section scroll smoothly. Skink's line is the one thing that keeps moving, slowly. With Reduce Motion on, nothing animates.

## Do's and Don'ts

- Do keep every sentence short and true of the newest release.
- Don't put window controls on a picture that isn't an app.
- Don't add artwork without knowing who made it and that they agreed.
