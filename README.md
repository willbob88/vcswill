# Reading, Writing & Thinking Help — Grades 6–12 (`vcswill`)

A clean, minimalist website with dedicated **Reading**, **Writing**, and **Thinking** help sections for **Grades 6, 7, 8, 9, 10, 11, and 12**.

Built with plain HTML, CSS, and a small JavaScript file—**no build tools, no software to install, and easy to edit right inside GitHub**.

---

## What Is Inside

| File | What it does | Do you need to edit it? |
| --- | --- | --- |
| `index.html` | All content for Grades 6–12 (Reading, Writing, Thinking) and your contact info | **Yes** — edit guides and paste your links here |
| `styles.css` | Minimalist design, spacing, and color settings at the top | **Optional** — change colors at the top if desired |
| `script.js` | Powers the Grade 6–12 & Reading/Writing/Thinking filter buttons and study tip popups | **No** |
| `.github/workflows/deploy.yml` | Automatically publishes your site to GitHub Pages when you save changes | **No** |

---

## Step 1: Turn On Your Free Website (One-Time Setup)

1. Open your repository: **https://github.com/willbob88/vcswill**
2. Go to **Settings** &rarr; **Pages**.
3. Under **Build and deployment** &rarr; **Source**, select **GitHub Actions**.
4. In about 1 minute, your site will be live at **https://willbob88.github.io/vcswill/**.

---

## Step 2: How to Edit or Link Your Own Guides (Right on GitHub)

1. Open **`index.html`** on GitHub and click the **pencil icon** (Edit this file).
2. Press `Ctrl+F` (or `Cmd+F` on Mac) and search for the grade you want—for example, `GRADE 8`.
3. Under **Reading**, **Writing**, or **Thinking**, find any item:
   ```html
   <li>
     <a class="resource-link" href="#" data-guide="Short study tip shown in a popup.">
       <span>
         <span class="resource-title">Guide Title Here</span>
         <span class="resource-desc">Short one-line description.</span>
       </span>
       <span class="resource-arrow" aria-hidden="true">&rarr;</span>
     </a>
   </li>
   ```
4. **Two easy ways to use each item:**
   - **Link to a Google Doc, PDF, Slides, or webpage:** Replace `href="#"` with your real link, like `href="https://docs.google.com/..."`. Clicking it will open your link directly!
   - **Keep it as a quick built-in study tip:** Leave `href="#"` and simply edit the sentence inside `data-guide="..."`. Clicking it opens a clean reading popup on the page.
5. **To add another item**, copy one `<li>...</li>` block and paste it right below the previous one.
6. Click **Commit changes**—your live website updates automatically in ~30–60 seconds!

---

## Step 3: Update Your Name & Contact Info

In **`index.html`**, update:
- Your site name near the top (`Mr. Will's Study Guide`)
- Your room number, office hours, and email (`teacher@example.edu`) near the bottom under `EDIT: HOW TO USE & CONTACT DETAILS`.

---

## Direct Grade Links

You can share a direct link to any grade level—for example:
- `https://willbob88.github.io/vcswill/#grade-6`
- `https://willbob88.github.io/vcswill/#grade-9`
- `https://willbob88.github.io/vcswill/#grade-12`
