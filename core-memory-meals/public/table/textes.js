// Textes de l'interface A8 en français, anglais ou allemand. Ils suivent la langue des recettes (VO : interface en français).
export const langueUI = () => { let l = ""; try { l = localStorage.getItem("mijote.langue.v1"); } catch { /* français */ } return l === "en" || l === "de" ? l : "fr"; };
export const T = (fr, en, de) => ({ fr, en, de })[langueUI()];
