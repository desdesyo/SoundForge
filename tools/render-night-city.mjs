import { mkdir, writeFile } from "node:fs/promises";
import { renderOriginalNightCityBeat } from "../app/drill.js";

const result = renderOriginalNightCityBeat(14612026, { operation: "preview" });
const audio = result.masterAudio;
const sampleRate = result.manifest.sample_rate;
const channels = result.manifest.master_channels;
const bits = result.manifest.master_bit_depth;
if (!(audio instanceof Float32Array) || audio.length % channels) throw new Error("Invalid rendered master buffer");
const dataBytes = audio.length * bits / 8;
const wav = Buffer.alloc(44 + dataBytes);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + dataBytes, 4);
wav.write("WAVE", 8);
wav.write("fmt ", 12);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(channels, 22);
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * channels * bits / 8, 28);
wav.writeUInt16LE(channels * bits / 8, 32);
wav.writeUInt16LE(bits, 34);
wav.write("data", 36);
wav.writeUInt32LE(dataBytes, 40);
let offset = 44;
for (const sample of audio) {
  let value = Math.round(Math.max(-0.999999, Math.min(0.999999, sample)) * 8388607);
  if (value < 0) value += 16777216;
  wav[offset++] = value & 255;
  wav[offset++] = (value >>> 8) & 255;
  wav[offset++] = (value >>> 16) & 255;
}
const dir = "downloads/night-city";
await mkdir(dir, { recursive: true });
const filename = "SoundForge_Night_City_Melodic_Drill_146_BPM.wav";
await writeFile(dir + "/" + filename, wav);
await writeFile(dir + "/project.json", JSON.stringify(result.manifest, null, 2) + "\n");
console.log(JSON.stringify({
  status: "rendered",
  file: dir + "/" + filename,
  duration_seconds: result.manifest.duration_seconds,
  bpm: result.manifest.bpm,
  key: result.manifest.key,
  sample_rate: sampleRate,
  channels,
  bit_depth: bits,
  bytes: wav.length,
  sample_peak: result.peak,
  listening_status: "pending_user_review"
}, null, 2));
