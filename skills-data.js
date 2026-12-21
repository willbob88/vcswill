/* ==========================================================================
   VCS SKILLS DATA AGGREGATOR (72 Skills · 24 Constellations · 216 Quick Checks)
   Combines modular grade files:
     - data/skills-g6.js  (18 skills, 6 Constellations)
     - data/skills-g8.js  (18 skills, 6 Constellations)
     - data/skills-g9.js  (18 skills, 6 Constellations)
     - data/skills-g12.js (18 skills, 6 Constellations)
   ========================================================================== */
window.VCS_SKILLS_DATA = (function () {
  "use strict";

  var modules = [
    window.VCS_SKILLS_G6,
    window.VCS_SKILLS_G8,
    window.VCS_SKILLS_G9,
    window.VCS_SKILLS_G12
  ].filter(Boolean);

  var gradeAreas = [];
  var constellations = [];
  var skills = [];
  var byId = {};
  var constellationById = {};

  modules.forEach(function (mod) {
    if (mod.gradeArea) gradeAreas.push(mod.gradeArea);
    if (Array.isArray(mod.constellations)) {
      mod.constellations.forEach(function (c) {
        constellations.push(c);
        constellationById[c.id] = c;
      });
    }
    if (Array.isArray(mod.skills)) {
      mod.skills.forEach(function (sk) {
        skills.push(sk);
        byId[sk.id] = sk;
      });
    }
  });

  return {
    gradeAreas: gradeAreas,
    constellations: constellations,
    skills: skills,
    byId: byId,
    constellationById: constellationById
  };
})();
