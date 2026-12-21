export const strings = ['E₂ · Ми','A₂ · Ля','D₃ · Ре','G₃ · Соль','B₃ · Си','E₄ · Ми'].map((name,i)=>({
  name, hz:440*2**(( [40,45,50,55,59,64][i]-69)/12)
}));
export const cents = (hz,target)=>1200*Math.log2(hz/target);
export function closest(hz) {
  return strings.reduce((best,s,i)=>Math.abs(cents(hz,s.hz))<Math.abs(cents(hz,strings[best].hz))?i:best,0);
}

// YIN difference function, normalized by the average over shorter lags.
export function pitch(samples,rate) {
  const max=Math.min(Math.ceil(rate/65), Math.floor(samples.length/2)-1);
  const n=samples.length-max-1;
  let power=0;
  for(let i=0;i<n;i++)power+=samples[i]**2;
  if(power/n<0.000015)return null;
  // Keep the full lag resolution, but sample fewer pairs at high rates.
  const stride=Math.max(1,Math.floor(rate/16000));
  let total=0,prev=1,before=1,best=Infinity,period=0;
  for(let lag=1;lag<=max;lag++){
    let diff=0;
    for(let i=0;i<n;i+=stride)diff+=(samples[i]-samples[i+lag])**2;
    total+=diff;
    const value=total?diff*lag/total:1;
    // A loud harmonic can produce an early minimum. Prefer a later one
    // only if the waveform repeats substantially better there.
    if(lag>rate/395 && prev<.18 && prev<value && prev<=before &&
       prev<best*.65 && best-prev>.006){
      const offset=(before-value)/(2*(before+value-2*prev));
      period=lag-1+offset;
      best=prev;
      if(best<=.006)break;
    }
    before=prev;prev=value;
  }
  return period?rate/period:null;
}

export function pitchTracker(){
  let current=null,pending=null,misses=0;
  function reset(){current=pending=null;misses=0;}
  function update(hz){
    if(!hz){
      pending=null;
      if(++misses>=4)reset();
      return current;
    }
    if(current && Math.abs(cents(hz,current))<=25){
      // Smooth small fluctuations in cents, follow deliberate turns faster.
      const delta=cents(hz,current);
      current*=2**(delta*(Math.abs(delta)<5 ? .25 : .6)/1200);
      pending=null;
    }else if(pending && Math.abs(cents(hz,pending))<=25){
      current=Math.sqrt(hz*pending);
      pending=null;
    }else{
      // Require two consistent readings before moving to another note.
      pending=hz;
      if(++misses>=4)current=null;
      return current;
    }
    misses=0;
    return current;
  }
  return {update,reset};
}

export function tunerHTML(){
  return `<div class="eyebrow">СТАНДАРТНЫЙ СТРОЙ · 440 Гц</div>
  <h2 id="modal-title">Тюнер</h2>
  <p>Сыграйте одну открытую струну и приглушите остальные. Начните с шестой, самой толстой.</p>
  <div class="meter"><strong id="pitch">—</strong><div id="reading">Выберите струну или включите микрофон</div>
  <div class="scale"><i></i></div><div class="limits"><span>Ниже</span><span>В тон</span><span>Выше</span></div></div>
  <div class="strings">${strings.map((s,i)=>`<button data-string="${i}" aria-pressed="false">${6-i} стр.<b>${s.name.split(' ')[0]}</b>${s.name.split(' ')[2]}</button>`).join('')}</div>
  <button class="text-button" id="auto" aria-pressed="true">Автовыбор струны ✓</button>
  <button class="primary-button wide" id="mic">Включить микрофон</button>
  <button class="soft-button wide" id="reference">Послушать 6-ю струну</button>
  <p class="help-note" id="mic-help" role="status">Звук обрабатывается на устройстве. Поворачивайте колки понемногу и проверяйте звук после каждого движения.</p>`;
}

export function mountTuner(root){
  const get=selector=>root.querySelector(selector);
  const mic=get('#mic'),help=get('#mic-help'),note=get('#pitch'),reading=get('#reading'),needle=get('.scale i');
  let stream,audio,interval,tone,target=null,index=0,closed=false,request=0;
  const tracker=pitchTracker();
  function show(hz){
    if(hz)index=target??closest(hz);
    const s=strings[index], delta=hz?Math.round(cents(hz,s.hz)):0;
    note.textContent=hz||target!==null?s.name:'—';
    reading.textContent=hz?`${hz.toFixed(1)} Гц · ${delta>0?'+':''}${delta} ц · ${Math.abs(delta)<=5?'В тон!':delta<0?'Подтяните':'Ослабьте'}`:
      (target===null?'Сыграйте одну струну':`${6-index}-я струна · ${s.hz.toFixed(1)} Гц`);
    needle.hidden=!hz;
    needle.style.left=Math.max(1,Math.min(99,50+delta))+'%';
    needle.classList.toggle('exact',!!hz&&Math.abs(delta)<=5);
    root.querySelectorAll('[data-string]').forEach((b,i)=>b.setAttribute('aria-pressed',i===index&&(target!==null||!!hz)));
    get('#reference').textContent=`Послушать ${6-index}-ю струну`;
  }
  function stop(){
    request++;
    clearInterval(interval);
    stream?.getTracks().forEach(t=>t.stop());stream=null;
    tone?.stop();tone=null;
    audio?.close();audio=null;
    mic.disabled=false;mic.textContent='Включить микрофон';
  }
  function context(){
    audio??=new (window.AudioContext||window.webkitAudioContext)();
    return audio;
  }
  root.querySelectorAll('[data-string],#auto').forEach(button=>button.onclick=()=>{
    target=button.id==='auto'?null:Number(button.dataset.string);
    index=target??0;
    get('#auto').setAttribute('aria-pressed',target===null);
    get('#auto').textContent='Автовыбор струны'+(target===null?' ✓':'');
    tracker.reset();show(null);
  });
  get('#reference').onclick=async()=>{
    try{
      const ctx=context();await ctx.resume();if(ctx!==audio||closed)return;
      tone?.stop();
      const osc=ctx.createOscillator(),gain=ctx.createGain(),now=ctx.currentTime;
      tone=osc;osc.frequency.value=strings[index].hz;osc.type='triangle';
      gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.32,now+.03);
      gain.gain.exponentialRampToValueAtTime(.001,now+2);
      osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(now+2);
      osc.onended=()=>{if(tone===osc)tone=null;};
      tracker.reset();show(null);
    }catch{help.textContent='Не удалось включить звук. Проверьте настройки браузера.';}
  };
  mic.onclick=async()=>{
    if(stream){stop();tracker.reset();show(null);return;}
    const token=++request;
    mic.disabled=true;mic.textContent='Ждём разрешения…';
    try{
      const ctx=context();await ctx.resume();
      if(token!==request)return;
      const input=await navigator.mediaDevices.getUserMedia({audio:{autoGainControl:false,noiseSuppression:false,echoCancellation:false}});
      if(token!==request){input.getTracks().forEach(t=>t.stop());return;}
      stream=input;
      const analyser=ctx.createAnalyser();
      analyser.fftSize=ctx.sampleRate>96000?8192:4096;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const samples=new Float32Array(analyser.fftSize);

      interval=setInterval(()=>{
        if(tone)return;
        analyser.getFloatTimeDomainData(samples);
        show(tracker.update(pitch(samples,ctx.sampleRate)));
      },100);
      mic.textContent='Выключить микрофон';mic.disabled=false;
      help.textContent='Если тюнер ошибается, выберите струну вручную. Вращайте колок понемногу.';
      input.getAudioTracks()[0].onended=()=>{if(stream===input){stop();tracker.reset();show(null);}};
    }catch{
      if(token!==request)return;
      stop();help.textContent='Нет доступа к микрофону. Откройте сайт по HTTPS или на localhost и разрешите доступ в браузере. Можно настроить на слух.';
    }
  };
  tracker.reset();show(null);
  return ()=>{closed=true;stop();};
}
