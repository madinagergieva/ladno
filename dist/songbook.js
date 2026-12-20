import {cachedLyrics} from './lyrics.js';
import {CHORDS} from './data.js';

export const patterns={
  sun:'Куплет · Am C Dm G / Am C Dm G / Dm Am',
  birds:'Припев · A A D A\nКуплет · A E D A / A E D A',
  cigarettes:'Куплет и припев · Am C D Em',
  stand:'Куплет и припев · G G Em Em / C D G G',
  exit:'Куплет · Em C G D\nПрипев · C G D Em / C G D',
  heaven:'Куплет и припев · G D Am Am / G D C C',
  love:'Куплет · A D A D / A D D A\nПереход · E D A',
  plane:'Куплет и припев · G C G C / G C D D',
  moon:'Куплет · D A G D\nПрипев · G D A G D'
};
const marker=/\[([A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?\d{0,2}(?:\/[A-G][#b]?)?)\]/g;
export function chordsOf(text){
  return [...new Set(Array.from(text.matchAll(marker),m=>m[1]))];
}
export const escape = text => String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function sheetHTML(text){
  return text.split(/\r?\n/).map(line=>{
    if(line.startsWith('# '))return '<h4>'+escape(line.slice(2))+'</h4>';
    if(!line.trim())return '<br>';
    const words=line.split(/(\s+)/).map(word=>{
      if(!word.trim())return ' ';
      const parts=word.split(marker);
      let result=escape(parts[0]);
      for(let i=1;i<parts.length;i+=2){
        const width=parts[i].length*.64;
        result+='<span class="syllable" style="min-width:'+width+'em"><b>'+escape(parts[i])+'</b>'+escape(parts[i+1])+'</span>';
      }
      return '<span class="word">'+result+'</span>';
    });
    return '<div class="lyric">'+words.join('')+'</div>';
  }).join('');
}
export function youtubeId(input){
  if(/^[\w-]{11}$/.test(input))return input;
  try{
    const url=new URL(input);
    if(!/^(?:(?:www|m|music)\.)?(?:youtube\.com|youtu\.be)$/.test(url.hostname))return '';
    const id=url.searchParams.get('v')||url.pathname.split('/').pop();
    return /^[\w-]{11}$/.test(id)?id:'';
  }catch{return '';}
}
export function personalSong(raw){
  if(!raw||typeof raw.id!=='string'||!/^mine-[a-z0-9-]{1,60}$/.test(raw.id))return null;
  const clean=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
  const title=clean(raw.title,100),sheet=clean(raw.sheet,30000);
  if(!title)return null;
  const chords=chordsOf(sheet);
  return {id:raw.id,title,sheet,chords,artist:clean(raw.artist,100)||'Моя песня',lang:raw.lang==='en'?'en':'ru',
    videoId:youtubeId(clean(raw.videoId,200)),personal:true,genre:'Моя песня',art:'heart',color:'#e4c3a9',
    minutes:10,bpm:60,drill:chords.slice(0,8),note:'Личная запись · сохранена в этом браузере.',
    tip:'Сначала сыграйте переходы медленно, затем добавьте голос.'};
}

export function sheetFor(song,state){
  return song.personal?song.sheet:state.sheets[song.id]??song.sheet??cachedLyrics(song.id);
}
const lookup=`<div class="lookup-box"><button type="button" class="soft-button lookup">Найти текст</button>
  <p class="lookup-status" role="status">Для поиска в LRCLIB нужны название и исполнитель.</p></div>`;

export function chart(song,state){
  const text=sheetFor(song,state);
  const marked=chordsOf(text).length>0;
  const online=text&&!song.personal&&!song.sheet&&!state.sheets[song.id];
  return `<details class="chart" open><summary>Текст и аккорды</summary>
    ${!marked&&patterns[song.id]?`<p>Учебная последовательность переходов</p><strong class="pattern">${escape(patterns[song.id])}</strong>`:''}
    ${text?`<p>${marked?'Меняйте аккорд на слоге под его обозначением.':(online?'Текст из LRCLIB. ':'')+'Аккорды над словами можно добавить в редакторе.'}</p>
    <div class="lyrics">${online?'<div class="verbatim">'+escape(text)+'</div>':sheetHTML(text)}</div>`:lookup}
    <button class="soft-button" data-edit="${song.id}">${song.personal?'Редактировать песню':text?'Редактировать текст':'+ Добавить текст'}</button>
  </details>`;
}

export function editor(song,state){
  const personal=!song||song.personal;
  return `<div class="eyebrow">${personal?'МОЙ РЕПЕРТУАР':'ТЕКСТ И АККОРДЫ'}</div>
    <h2 id="modal-title">${personal?song?'Изменить песню':'Добавить песню':escape(song.title)}</h2>
    <form id="song-form">
    ${personal?`<label>Название<input name="title" maxlength="100" required value="${escape(song?.title||'')}"></label>
    <label>Исполнитель<input name="artist" maxlength="100" value="${escape(song?.artist||'')}"></label>
    <label>Язык<select name="lang"><option value="ru">Русский</option><option value="en" ${song?.lang==='en'?'selected':''}>Другой</option></select></label>
    <label>Ссылка на YouTube · по желанию<input name="video" value="${song?.videoId?'https://youtu.be/'+song.videoId:''}"></label>`:''}
    <label for="words">Текст и аккорды</label>
    ${lookup}
    <p>Поставьте курсор перед слогом и нажмите аккорд. Можно вписать его вручную, например [Am] или [F#]. Начните заголовок с # и пробела.</p>
    <div class="chord-row">${Object.keys(CHORDS).map(c=>`<button type="button" class="chord-pill" data-insert="${c}">${c}</button>`).join('')}</div>
    <textarea id="words" name="sheet" rows="6" maxlength="30000" placeholder="[Am]Тихий вечер, [G]свет в окне">${escape(song?sheetFor(song,state):'')}</textarea>
    <button type="button" class="text-button align">Перенести аккорды из строк над текстом</button>
    <div id="preview" class="lyrics"></div>
    <p>Сохраняется только в этом браузере. Схемы доступны для восьми основных аккордов.</p>
    <p role="alert"></p>
    <button class="primary-button wide">Сохранить</button>
    ${song?.personal?'<button type="button" class="text-button remove">Удалить песню</button>':''}
    </form>`;
}

// Turn a pasted fixed-width chord line into inline markers before reflow.
export function alignRows(text){
  const lines=text.replaceAll('\t','    ').split(/\r?\n/);
  function chordRow(line){
    const tokens=[...line.matchAll(/\S+/g)];
    return tokens.length&&tokens.every(([token])=>chordsOf('['+token+']')[0]===token)?tokens:null;
  }
  const result=[];
  for(let i=0;i<lines.length;i++){
    const row=chordRow(lines[i]);
    if(!row){result.push(lines[i]);continue;}
    const next=lines[i+1];
    if(!next?.trim()||next.startsWith('# ')||chordRow(next)||chordsOf(next).length){
      result.push(row.map(([c])=>'['+c+']').join(' '));
      continue;
    }
    let line=lines[++i];
    for(const token of row.reverse()){
      const at=Math.min(token.index,next.length);
      line=line.slice(0,at)+'['+token[0]+']'+line.slice(at);
    }
    result.push(line);
  }
  return result.join('\n');
}
