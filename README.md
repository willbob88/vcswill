# Classroom Landing Page & Showcase (`vcswill`)

Welcome! This website is built with **plain HTML, CSS, and a tiny bit of JavaScript**—meaning **no build tools, no software to install, and nothing complicated to break**. You can edit your site directly in your web browser on GitHub, and your live website updates automatically.

---

## What Is Inside This Repository

| File / Folder | What it does | Do you need to edit it? |
| --- | --- | --- |
| `index.html` | All the text, headings, showcase cards, and links on your website | **Yes** — this is where you customize your content |
| `images/` | Photos shown on your website | **Yes** — upload your own photos here |
| `styles.css` | Colors, fonts, and layout (easy color palette at the very top) | **Optional** — change colors in the top section |
| `script.js` | Makes the mobile menu, showcase filter buttons, and copy-email button work | **No** |
| `.github/workflows/deploy.yml` | Automatically publishes your website to GitHub Pages whenever you save changes | **No** |

---

## Step 1: Turn On Your Free Website (One-Time Setup)

1. Open your repository on GitHub: **https://github.com/willbob88/vcswill**
2. Click **Settings** (top tab bar) &rarr; **Pages** (left sidebar).
3. Under **Build and deployment** &rarr; **Source**, select **GitHub Actions**.
4. Wait about 1 minute. Your live website will appear at:
   **https://willbob88.github.io/vcswill/**

Every time you edit a file and save ("Commit changes"), GitHub automatically republishes your site within ~30–60 seconds!

---

## Step 2: How to Edit Your Text (Right on GitHub)

You do **not** need to install any coding programs:

1. On GitHub, click **`index.html`**.
2. Click the **pencil icon** (Edit this file) in the top-right corner.
3. Look for the clearly labeled sections:
   - `EDIT 1: PAGE TITLE & DESCRIPTION` — browser tab title
   - `EDIT 2: TOP NAVIGATION BAR` — your classroom or website name
   - `EDIT 3: HERO SECTION` — main headline and welcome message
   - `EDIT 4: AT-A-GLANCE CLASS INFO STRIP` — focus areas, office hours, and updates
   - `EDIT 5: FEATURED SHOWCASE` — highlighted projects, guides, and student work
   - `EDIT 6: CLASS RESOURCES & HELPFUL LINKS` — links to your syllabus, Google Docs, Slides, or Classroom
   - `EDIT 7: ABOUT THE TEACHER` — your bio and classroom values
   - `EDIT 8: CONTACT & OFFICE HOURS` — your email address, room number, and office hours
   - `EDIT 9: FOOTER` — copyright line
4. Change the words between the tags (for example, change `<h1>Old Title</h1>` to `<h1>My New Title</h1>`).
5. Click the green **Commit changes...** button at the top right, then click **Commit changes**.

---

## Step 3: How to Swap Photos

The starter photos live in the `images/` folder:
- `images/hero-classroom.jpg` — main photo at the top
- `images/showcase-projects.jpg` — first showcase card
- `images/showcase-reading.jpg` — second showcase card
- `images/showcase-gallery.jpg` — third showcase card

**Easiest way to replace a photo:**
1. Rename your new photo on your computer to match one of the names above (for example, `hero-classroom.jpg`).
2. On GitHub, open the `images` folder, click **Add file** &rarr; **Upload files**, and drag your photo in.
3. Click **Commit changes**.

---

## Step 4: How to Change Colors

1. On GitHub, open **`styles.css`** and click the **pencil icon**.
2. At the very top under `EASY THEME SETTINGS`, change any color code:
   - `--color-primary` controls buttons and main accents (currently forest green `#245946`).
   - `--color-accent` controls small section labels (currently warm terracotta `#b85d38`).
   - `--color-bg` controls the page background (currently warm paper `#faf7f2`).
3. Click **Commit changes**.

---

## Previewing on Your Computer (Optional)

If you download this repository to your computer, simply **double-click `index.html`** to open and preview your website in Chrome, Safari, Firefox, or Edge—no server required!
