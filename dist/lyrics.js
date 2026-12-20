// Only use an exact recording title and artist after punctuation normalization.
const key = value => String(value??'').normalize('NFKC').toLowerCase()
  .replaceAll('ё','е').replace(/['’‘ʼ]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();

export function selectLyrics(rows,title,artist){
  if(!Array.isArray(rows))throw new Error('Invalid result');
  const track=key(title),performer=key(artist);
  if(!track||!performer)return '';
  for(const row of rows){
    if(!row||row.instrumental||key(row.trackName)!==track||key(row.artistName)!==performer)continue;
    const plain=typeof row.plainLyrics==='string'?row.plainLyrics.trim():'';
    const timed=typeof row.syncedLyrics==='string'?row.syncedLyrics:'';
    const text=(plain||timed.replace(/^(?:\[\d+:\d+(?:\.\d+)?\]\s*)+/gm,'').trim()).replace(/\r\n?/g,'\n');
    if(text&&text.length<=30000)return text;
  }
  return '';
}

export async function searchLyrics(title,artist,signal){
  const url='https://lrclib.net/api/search?track_name='+encodeURIComponent(title)+'&artist_name='+encodeURIComponent(artist);
  const response=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw new Error('LRCLIB '+response.status);
  return selectLyrics(await response.json(),title,artist);
}

export function bindSearch(container,metadata,apply,automatic=false){
  const button=container.querySelector('.lookup'),status=container.querySelector('.lookup-status');
  const controller=new AbortController();
  button.onclick=async()=>{
    const [title,artist]=metadata();
    if(!title||!artist){status.textContent='Укажите название и исполнителя для поиска.';return;}
    if(!navigator.onLine){status.textContent='Для поиска нужен интернет.';return;}
    button.disabled=true;
    status.textContent='Ищем текст в LRCLIB…';
    const request=new AbortController();
    const cancel=()=>request.abort();
    controller.signal.addEventListener('abort',cancel,{once:true});
    const timeout=setTimeout(cancel,12000);
    try{
      const text=await searchLyrics(title,artist,request.signal);
      if(controller.signal.aborted)return;
      const [currentTitle,currentArtist]=metadata();
      if(title!==currentTitle||artist!==currentArtist){
        status.textContent='Данные изменились. Запустите поиск ещё раз.';
      }else if(!text){
        status.textContent='Точного совпадения нет. Проверьте название и исполнителя или добавьте текст вручную.';
      }else{
        status.textContent=apply(text);
      }
    }catch{
      if(!controller.signal.aborted)status.textContent='Не удалось загрузить текст. Попробуйте ещё раз позже.';
    }finally{
      clearTimeout(timeout);
      controller.signal.removeEventListener('abort',cancel);
      button.disabled=false;
    }
  };
  if(automatic)button.click();
  return ()=>controller.abort();
}

// Keep automatically fetched lyrics separate from the user's own edits.
const memory=new Map();
export function cachedLyrics(id){
  if(memory.has(id))return memory.get(id);
  try{return localStorage.getItem('ladno.lyrics.'+id)||'';}catch{return '';}
}
export function cacheLyrics(id,text){
  memory.set(id,text);
  try{localStorage.setItem('ladno.lyrics.'+id,text);return true;}catch{return false;}
}
