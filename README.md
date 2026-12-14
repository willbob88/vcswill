# Grades 6–12 Social Studies Skills (`vcswill`)

A minimalist Grades 6–12 reference hub for **Academic Reading**, **Academic Writing**, and **Academic Thinking** (*Questioning, Analyzing, Assessing*).

### Frameworks Used
- **NCSS C3 Framework** (Dimensions 1–4 Inquiry Arc and Grades 6–8 / 9–12 disciplinary practices)
- **Revised Bloom's Taxonomy** (all 6 levels: Remember, Understand, Apply, Analyze, Evaluate, Create)
- **Historical Thinking Skills & Prompt Stems** (Causation, Comparison, CCOT, Claim Testing, To What Extent, Evaluate/Assess, Analyze/Develop, Argue/Argument)

---

### How to Edit or Add Skills on GitHub

1. Open **`index.html`** and click the **pencil icon** (Edit this file).
2. Search (`Ctrl+F` / `Cmd+F`) for any grade (`GRADE 6` through `GRADE 12`).
3. Copy or edit any `<details class="skill-item" ...>` block:
   ```html
   <details class="skill-item" data-bloom="analyze" data-area="causation">
     <summary class="skill-summary">
       <span>
         <span class="skill-meta"><strong>Analyze</strong> &middot; Causation</span>
         <span class="skill-title">Skill Title Here</span>
       </span>
       <span class="skill-plus" aria-hidden="true">+</span>
     </summary>
     <div class="skill-body">
       <ol class="skill-steps">
         <li>Step 1.</li>
         <li>Step 2.</li>
       </ol>
       <p class="skill-example"><strong>Example:</strong> Clear historical example here.</p>
       <div class="skill-c3">NCSS C3: D2.His.14.6-8</div>
     </div>
   </details>
   ```
4. Valid filter values:
   - `data-bloom`: `remember`, `understand`, `apply`, `analyze`, `evaluate`, `create`
   - `data-area`: `causation`, `comparison`, `ccot`, `claim-testing`, `prompt-stems`, `inquiry`
5. Click **Commit changes** — GitHub Actions automatically republishes your site to `vcswill.com`.
