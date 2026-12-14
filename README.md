# Historical Reading, Writing & Thinking Hub — Grades 6–12 (`vcswill`)

A minimalist Grades 6–12 resource website with **Reading**, **Writing**, and **Thinking** guides built around four core **Historical Thinking Skills** and four **Prompt Stems**:

- **Causation** — *Cause, effect, led to, lead to, emergence, resulted, bring about, give rise to, be the cause of, result in, produce, generate, spawn, precipitate, prompt, induce, promote, foster, provoke, trigger*
- **Comparison** — *Similarities, differences, compare, contrast, set side-by-side, juxtapose, differentiate, liken, equate*
- **CCOT** — *Continuities, changes, continuation, persistence, consistent, over time, two points in time*
- **Claim Testing** — *Defend, choose a side, using evidence*
- **Prompt Stems** — *To what extent* (weigh, evaluate, assess), *Evaluate / assess* (how much — needs a value like "a little" or "a lot"), *Analyze / develop* (describe and explain), and *Argue / argument* (make a claim)

Built with plain HTML, CSS, and a lightweight JavaScript file—**no build tools, no software to install, and easy to edit directly in GitHub**.

---

## Step 1: Turn On Your Free Website (One-Time Setup)

1. Open **https://github.com/willbob88/vcswill/settings/pages**
2. Under **Build and deployment** &rarr; **Source**, select **GitHub Actions**.
3. Wait about 1 minute. Your live site will publish to **https://willbob88.github.io/vcswill/**.

---

## Step 2: How to Edit or Link Your Own Guides (Right on GitHub)

1. Open **`index.html`** on GitHub and click the **pencil icon** (Edit this file).
2. Press `Ctrl+F` (or `Cmd+F` on Mac) and search for the grade you want—for example, `GRADE 9`.
3. Under **Reading**, **Writing**, or **Thinking**, find any item:
   ```html
   <li data-area="causation">
     <a class="resource-link" href="#" data-guide="Short study tip shown in a popup.">
       <span>
         <span class="resource-area">Causation</span>
         <span class="resource-title">Guide Title Here</span>
         <span class="resource-desc">Short one-line description.</span>
       </span>
       <span class="resource-arrow" aria-hidden="true">&rarr;</span>
     </a>
   </li>
   ```
4. **Two easy ways to use each item:**
   - **Link to your own Google Doc, PDF, Slides, or worksheet:** Replace `href="#"` with your real link (for example, `href="https://docs.google.com/..."`). Clicking it opens your link directly!
   - **Keep it as a built-in study tip:** Leave `href="#"` and edit the text inside `data-guide="..."`. Clicking it opens a clean popup showing your tip plus the matching key words from the reference table.
5. **Keep `data-area` set to one of the five areas** so the Focus Area filter buttons match your item:
   - `causation`
   - `comparison`
   - `ccot`
   - `claim-testing`
   - `prompt-stems`
6. Click **Commit changes**—your live website updates automatically in ~30–60 seconds!
