import assert from "node:assert/strict";
import fs from "node:fs";
const source=fs.readFileSync(new URL("../app/drill.js",import.meta.url),"utf8");
const mod=await import("data:text/javascript;base64,"+Buffer.from(source).toString("base64"));
const catalog=JSON.parse(fs.readFileSync(new URL("../templates/catalog.json",import.meta.url),"utf8"));
const template=catalog.templates.find(x=>x.id==="drill_beat_v1");
assert.ok(template,"Drill template exists");
const result=mod.validateDrillTemplate(template);
assert.equal(result.valid,true);
assert.equal(result.tempo,142);
assert.equal(result.bars,32);
for(const mutate of [t=>{t.recipe.bpm=120},t=>{t.recipe.genre_rules.bass_glide=false},t=>{t.recipe.dsp.bass.monophonic=false},t=>{t.recipe.arrangement.snare_beat=1},t=>{t.recipe.arrangement.sections=t.recipe.arrangement.sections.filter(s=>s.name!=="drop")}]){const bad=structuredClone(template);mutate(bad);assert.throws(()=>mod.validateDrillTemplate(bad));}
console.log("Drill genre guard OK: valid template accepted; 5 invalid variants rejected.");
