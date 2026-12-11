import {songs} from './songs.js';
export function pianoSample(T, grand) {
  const keys = [];
  grand.updateWorldMatrix(true, true);
  grand.traverse(mesh => {
    if (mesh.isMesh && /^(Natural|Accidental)[ _]?key/i.test(mesh.name)) {
      const center = new T.Box3().setFromObject(mesh).getCenter(new T.Vector3());
      keys.push({mesh, x:center.x, rest:mesh.position.y});
    }
  });
  keys.sort((a,b) => a.x-b.x);
  if (keys.length !== 88) throw Error('Expected 88 piano keys');
  let events=[], time=0, bus;
  let audio, start = Infinity, generation = 0, voices = new Set();
  let state='idle', timer, next=0;
  function stop() {
    clearInterval(timer);
    state='idle';
    generation++;
    start = Infinity;
    if(bus) {
      const oldBus=bus, end=audio.currentTime+.045;
      oldBus.gain.linearRampToValueAtTime(0,end);
      for (const node of voices) node.stop(end);
      setTimeout(()=>oldBus.disconnect(),100);
      bus=null;
    }
    voices.clear();
    for (const key of keys) key.mesh.position.y = key.rest;
  }
  async function play(index=0) {
    stop();
    state='playing';
    const token = generation;
    audio ??= new AudioContext();
    await audio.resume();
    if (token !== generation) return;
    events=songs[index].notes.map(([at,midi,hold,velocity])=>({key:keys[midi-21],at,midi,hold,velocity}));
    time=Math.max(...events.map(e=>e.at+e.hold));
    bus=audio.createGain();
    bus.connect(audio.destination);
    start = audio.currentTime + 0.06;
    next=0;
    schedule();
    timer=setInterval(schedule,80);
  }
  function schedule(){
    if(state!=='playing' || !Number.isFinite(start))return;
    const horizon=audio.currentTime-start+.6;
    while(next<events.length && events[next].at<horizon){
      const {at,hold,midi,velocity}=events[next++];
      if(start+at+hold<audio.currentTime)continue;
      const t = start+at, freq = 440*2**((midi-69)/12);
      for (const [partial,volume] of [[1,.23],[2,.09],[3,.045],[4,.02]]) {
        const osc = audio.createOscillator(), gain = audio.createGain();
        osc.frequency.value = freq*partial;
        gain.gain.setValueAtTime(.0001,t);
        gain.gain.exponentialRampToValueAtTime(volume*velocity/127,t+.009);
        gain.gain.exponentialRampToValueAtTime(volume*.18*velocity/127,t+Math.max(.011,hold));
        gain.gain.exponentialRampToValueAtTime(.0001,t+hold+.14);
        osc.connect(gain).connect(bus);
        osc.start(t); osc.stop(t+hold+.15); voices.add(osc);
        osc.onended=()=>{voices.delete(osc);osc.disconnect();gain.disconnect();};
      }
    }
  }
  async function toggle(index) {
    if(state==='idle') return play(index);
    if(state==='playing'){
      state='paused';
      for(const key of keys) key.mesh.position.y=key.rest;
      await audio.suspend();
    }else{
      state='playing';
      await audio.resume();
    }
  }
  function update() {
    if(state!=='playing')return;
    if (!Number.isFinite(start)) return;
    const elapsed = audio.currentTime-start;
    for (const key of keys) key.mesh.position.y = key.rest;
    for (const {at,hold,key} of events) {
      const age=elapsed-at;
      if (age>=0 && age<hold+.065)
        key.mesh.position.y = Math.min(key.mesh.position.y,key.rest-.022*Math.min(1,age/.035,(hold+.065-age)/.065));
    }
    if(elapsed>time+.2) stop();
  }
  return {toggle,stop,update,get state(){return state}};
}
