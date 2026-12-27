// Photos d'étapes d'un site : chaque photo suit son étape, même raccourcie ou regroupée ; dans le doute, aucune.
// deno run -A core-memory-meals/tests/etapes_photos.ts
(Deno as any).serve = () => {};
const { photosDesEtapes } = await import("../../supabase/functions/recipe-import/index.ts");
const p = (n: number) => `https://site.test/${n}.jpg`;
const site: [string, string][] = [["Hacher les oignons et les carottes.", p(1)], ["Saisir la viande dans une cocotte très chaude.", p(2)], ["Laisser mijoter deux heures à couvert.", ""], ["Ajouter les champignons poêlés, puis servir.", p(4)]];
const ok = (m: string, l: string[], attendu: string[]) => { const c = JSON.stringify(l) === JSON.stringify(attendu); console.log((c ? "OK  " : "NON ") + m, c ? "" : JSON.stringify(l)); if (!c) Deno.exitCode = 1; };
ok("étapes identiques", photosDesEtapes(site.map(([t]) => t), site), [p(1), p(2), "", p(4)]);
ok("étapes raccourcies et regroupées", photosDesEtapes(["Hache oignons et carottes.", "Saisis la viande en cocotte, laisse mijoter.", "Ajoute les champignons poêlés."], site), [p(1), p(2), p(4)]);
ok("étape sans rapport : pas de photo", photosDesEtapes(["Hacher les oignons et les carottes.", "Préchauffe le four."], site), [p(1), ""]);
ok("site sans photo d'étape", photosDesEtapes(["Hacher les oignons."], site.map(([t]) => [t, ""])), []);
Deno.exit(Deno.exitCode || 0);
