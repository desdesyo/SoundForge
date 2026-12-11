// Source-backed browser sampler for SoundForge.
// Melodic recordings: tonejs-instruments, CC BY 3.0 (see SAMPLES_LICENSES.md).
// Drum one-shots: Boochi44/free-drum-samples, CC0 1.0.
const TONE="https://raw.githubusercontent.com/nbrosowsky/tonejs-instruments/master/samples/";
const DRUM="https://raw.githubusercontent.com/Boochi44/free-drum-samples/main/drum-samples/01-hard-trap/";
const PITCHED={
 sax:{folder:"saxophone",notes:["As3","Cs3","D3","Ds3","E3","F3","Fs3","G3","Gs3","B3","As4","Cs4","D4","Ds4","E4","F4","Fs4","G4","Gs4","B4","As5","Cs5","D5","Ds5","E5","F5","Fs5","G5","Gs5"]},
 violin:{folder:"violin",notes:["G3","A3","C4","E4","G4","A4","C5","E5","G5","A5","C6","E6","G6","A6"]},
 flute:{folder:"flute",notes:["C4","E4","A4","C5","E5","A5","C6","E6","A6","C7"]},
 piano:{folder:"piano",notes:["A1","A2","A3","A4","A5","A6","C4","C5","C6","C7"]},
 guitar:{folder:"guitar-acoustic",notes:["A2","C3","D3","E3","G3","A3","C4","D4","E4","G4","A4","C5"]},
 bass:{folder:"bass-electric",notes:["E1","G1","As1","Cs2","E2","G2","As2","Cs3","E3","G3","Cs4","E4"]}
};
const ONE_SHOTS={
 "drums.kick":DRUM+"kicks/hard-kick-01.wav",
 "drums.snare":DRUM+"snares/hard-snare-01.wav",
 "drums.clap":DRUM+"claps/clap-01.wav",
 "cymbals.closed":DRUM+"hi-hats/hi-hat-closed-01.wav",
 "cymbals.open":DRUM+"open-hats/open-hat-01.wav"
};
const NOTE_PC={C:0,Cs:1,D:2,Ds:3,E:4,F:5,Fs:6,G:7,Gs:8,A:9,As:10,B:11};
function noteMidi(name){const m=/^(As|Cs|Ds|Fs|Gs|[A-G])([0-8])$/.exec(name);if(!m)throw Error("Unknown sample note "+name);return (Number(m[2])+1)*12+NOTE_PC[m[1]]}
const decodedCache=new Map();
async function decodeUrl(ctx,url){
 if(decodedCache.has(url))return decodedCache.get(url);
 const promise=(async()=>{const response=await fetch(url,{mode:"cors",cache:"force-cache"});if(!response.ok)throw Error("Sample download failed: "+response.status+" "+url.split("/").at(-1));const bytes=await response.arrayBuffer();const audio=await ctx.decodeAudioData(bytes.slice(0));const left=new Float32Array(audio.getChannelData(0));const right=audio.numberOfChannels>1?new Float32Array(audio.getChannelData(1)):new Float32Array(left);return{sampleRate:audio.sampleRate,left,right,duration:audio.duration}})();
 decodedCache.set(url,promise);try{return await promise}catch(error){decodedCache.delete(url);throw error}
}
export async function loadSampleBank(ctx,selected=[]){
 if(!ctx||typeof ctx.decodeAudioData!=="function")throw Error("Web Audio decoder unavailable");
 const wanted=[...new Set(selected)],bank={pitched:{},oneShots:{},source:{melodic:"tonejs-instruments CC BY 3.0",drums:"Boochi44 free-drum-samples CC0 1.0"}};
 const tasks=[];
 for(const id of wanted){if(PITCHED[id]){const kit=PITCHED[id];bank.pitched[id]=[];for(const note of kit.notes){const url=TONE+kit.folder+"/"+note+".mp3";tasks.push(decodeUrl(ctx,url).then(audio=>bank.pitched[id].push({...audio,midi:noteMidi(note),note,url})))}}}
 if(wanted.includes("drums"))for(const kind of ["kick","snare","clap"]){const url=ONE_SHOTS["drums."+kind];tasks.push(decodeUrl(ctx,url).then(audio=>bank.oneShots["drums."+kind]=audio))}
 if(wanted.includes("cymbals"))for(const kind of ["closed","open"]){const url=ONE_SHOTS["cymbals."+kind];tasks.push(decodeUrl(ctx,url).then(audio=>bank.oneShots["cymbals."+kind]=audio))}
 await Promise.all(tasks);
 for(const list of Object.values(bank.pitched))list.sort((a,b)=>a.midi-b.midi);
 bank.loaded=wanted;bank.assetCount=Object.values(bank.pitched).reduce((n,x)=>n+x.length,0)+Object.keys(bank.oneShots).length;
 return bank;
}
export const SAMPLE_LICENSES={melodic:"CC BY 3.0 — tonejs-instruments contributors and original authors listed in its sample-source-info.txt",drums:"CC0 1.0 — Boochi44/free-drum-samples"};
export const SAMPLE_CATALOG={pitched:Object.keys(PITCHED),oneShots:Object.keys(ONE_SHOTS)};
