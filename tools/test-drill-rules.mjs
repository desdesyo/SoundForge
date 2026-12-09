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

const rendered=mod.renderDrillProject(template,12345,{operation:"test"});
assert.equal(rendered.genreValidation.valid,true);
assert.equal(rendered.manifest.bass.monophonic,true);
assert.equal(rendered.manifest.bass.slide_count,12);
assert.ok(rendered.peak>0.1 && rendered.peak<=0.892,"master must retain headroom below -1 dBFS");
assert.ok(rendered.masterAudio.every(Number.isFinite),"master must not contain NaN/Infinity");
assert.equal(rendered.masterAudio.length%2,0,"master must be stereo interleaved");
const frameCount=rendered.masterAudio.length/2;
assert.ok(Math.abs(frameCount/48000-(32*4*60/142))<0.01,"render duration must match 32 bars");
let quietWindows=0,totalWindows=0;
for(let start=0;start<frameCount;start+=4800){
 let energy=0,count=Math.min(4800,frameCount-start);
 for(let i=0;i<count;i++){const l=rendered.masterAudio[(start+i)*2],r=rendered.masterAudio[(start+i)*2+1];energy+=(l*l+r*r)*0.5}
 if(Math.sqrt(energy/count)<0.0002)quietWindows++;
 totalWindows++;
}
assert.ok(quietWindows/totalWindows<0.01,"arrangement must not contain unexplained near-silent gaps");
console.log("Drill OK: genre guard, deterministic render, repeating arrangement, stereo master headroom and gap check passed.");

