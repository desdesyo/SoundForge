import assert from "node:assert/strict";
import {analyzeMaster,masterStereo,MASTERING_PROFILES} from "../app/mastering.js";
const sr=48000,seconds=2,frames=sr*seconds,a=new Float32Array(frames*2);
for(let i=0;i<frames;i++){const t=i/sr,x=.24*Math.sin(2*Math.PI*55*t)+.13*Math.sin(2*Math.PI*440*t)+.035*Math.sin(2*Math.PI*6200*t);a[i*2]=x;a[i*2+1]=x*.98}
const before=analyzeMaster(a,sr);assert.ok(Number.isFinite(before.peak_dbfs));assert.equal(before.spectrum.centers.length,15);assert.ok(before.integrated_lufs!==null);
for(const profile of Object.keys(MASTERING_PROFILES)){const result=masterStereo(a,sr,{profile,amount:.7,targetLufs:MASTERING_PROFILES[profile].targetLufs,ceilingDbtp:-1});assert.equal(result.audio.length,a.length);assert.ok(result.audio.every(Number.isFinite));const peak=Math.max(...Array.from({length:Math.floor(result.audio.length/2)},(_,i)=>Math.max(Math.abs(result.audio[i*2]),Math.abs(result.audio[i*2+1]))));assert.ok(peak<=.9,"peak ceiling should be respected");assert.equal(result.report.eq_corrections.length<=10,true);assert.ok(Number.isFinite(result.report.measured_lufs_after));}
const silence=new Float32Array(sr*2);const safe=masterStereo(silence,sr);assert.ok(safe.audio.every(Number.isFinite));assert.ok(safe.report.eq_corrections.length<=10);
console.log("Adaptive mastering tests passed: spectrum analysis, LUFS, profiles, EQ bounds, limiter ceiling and silence safety.");
