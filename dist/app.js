import {bindSearch,cacheLyrics} from './lyrics.js';
let cancelSearch=null;
import {mountTuner,tunerHTML} from './tuner.js';
import {alignRows,escape,personalSong,editor,chart,sheetHTML,youtubeId,sheetFor,chordsOf} from './songbook.js';
let disposeTuner=null, demo=null;
const catalog=()=>[...state.custom,...SONGS];
const findSong=id=>catalog().find(s=>s.id===id);
import { CHORDS, SONGS, TIPS } from './data.js';
import { STORAGE_KEY, defaults, normalizeState, dateKey, dayNumber, shiftDay, dailySongs, unknownChords, recordPractice, getStats, filterSongs } from './core.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const icons = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  music:'<path d="M9 18V5l11-2v13M9 8l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16" rx="3" ry="2.5"/>',
  heart:'<path d="M20.8 4.7a5.5 5.5 0 0 0-7.8 0L12 5.8l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.5a5.5 5.5 0 0 0 0-7.8Z"/>',
  chord:'<path d="M5 3v18m7-18v18m7-18v18M3 7h18M3 13h18M3 19h18"/><circle cx="12" cy="7" r="2" fill="currentColor"/>',
  chart:'<path d="M5 20v-6m7 6V9m7 11V4"/>',
  play:'<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke-linejoin="round"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  spark:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z"/>',
  book:'<path d="M12 5C8 2 4 3 2 4v15c4-2 7-1 10 1 3-2 6-3 10-1V4c-2-1-6-2-10 1Zm0 0v15"/>'
};
const plural = (n, one, few, many) => n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many;
const icon = (name, cls='') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">${icons[name] || icons.music}</svg>`;
const navItems = [['today','sun','Сегодня'],['library','music','Все песни'],['favorites','heart','Избранное'],['chords','chord','Аккорды'],['progress','chart','Мой прогресс']];
let state = defaults(), storageOK = true;
try { const stored = localStorage.getItem(STORAGE_KEY); if (stored) state = normalizeState(JSON.parse(stored)); } catch { storageOK = false; }
let currentDay = dateKey(), page = 'today', filters = {query:'',language:'all',maxChords:Infinity}, toastHandle, deferredInstall, session = null;
const modal = $('#modal');

function save() {
  try { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); storageOK = true; }
  catch { storageOK = false; toast('Браузер не разрешил сохранение. Прогресс останется только до закрытия страницы.'); }
}
function toast(message) { clearTimeout(toastHandle); $('#toast').textContent = message; $('#toast').classList.add('visible'); toastHandle = setTimeout(()=>$('#toast').classList.remove('visible'),4500); }
function chordTags(song, interactive=false) { return song.chords.map(c=> interactive ? `<button class="chord-pill" data-chord="${c}" aria-label="Показать аккорд ${c}">${c}</button>` : `<span class="chord-pill">${c}</span>`).join(''); }
function favoriteButton(song, extra='') { const yes=state.favorites.includes(song.id); return `<button class="icon-button favorite ${yes?'selected':''} ${extra}" data-favorite="${song.id}" aria-pressed="${yes}" aria-label="${yes?'Убрать из избранного':'В избранное'}: ${escape(song.title)}">${icon('heart')}</button>`; }
function art(song, cls='') {
  const drawings = {
    sun: '<circle cx="140" cy="124" r="63" fill="#f6dfad"/><path d="M35 192Q95 115 150 180T280 161V280H0Z" fill="#a95036"/><path d="M-15 225Q80 155 150 218T290 207V280H0Z" fill="#214e43"/><path d="M140 26v14m77 16-10 12M48 56l10 12M34 124h15m183 0h15" stroke="#f6dfad" stroke-width="3"/>',
    birds: '<path d="M40 95q28-35 56 0-28-15-56 0m102-40q28-35 56 0-28-15-56 0m25 85q28-35 56 0-28-15-56 0" fill="#214e43"/><circle cx="76" cy="174" r="28" fill="#f6f1db"/><path d="M0 245q60-90 140-30t140-5v70H0Z" fill="#73926a"/>',
    night: '<circle cx="160" cy="90" r="42" fill="#f9ebc5"/><path d="M0 185h50v-44h35v33h42v-60h45v60h39v-25h42v36h27v95H0Z" fill="#3b425b"/><path d="M62 158v12m80-38v12m17-12v12m67 27v12M30 204v14m70-14v14m60-14v14m70-14v14" stroke="#ecd7a5" stroke-width="5"/>',
    flower: '<path d="M140 265V135m0 80q-70 0-65-44 55-5 65 44m0 15q68-3 66-44-58-4-66 44" stroke="#39624a" fill="#39624a" stroke-width="5"/><g fill="#a84e40"><circle cx="140" cy="74" r="32"/><circle cx="181" cy="110" r="32"/><circle cx="163" cy="155" r="32"/><circle cx="114" cy="155" r="32"/><circle cx="98" cy="108" r="32"/></g><circle cx="140" cy="116" r="29" fill="#edc773"/>',
    window: '<path d="M60 245V108a80 80 0 0 1 160 0v137Z" fill="#507d7d"/><path d="M75 230V108a65 65 0 0 1 130 0v122Z" fill="#ecead2"/><circle cx="166" cy="102" r="28" fill="#e6ad68"/><path d="M75 205q65-89 130-40v65H75Z" fill="#8eb2a0"/><path d="M140 45v185M75 145h130" stroke="#507d7d" stroke-width="8"/>',
    door: '<path d="M66 248V83a74 74 0 0 1 148 0v165Z" fill="#77638d"/><path d="M83 248V88a57 57 0 0 1 114 0v160Z" fill="#f4dfb6"/><path d="m83 248 70-35V66L83 88Z" fill="#af8dad"/><circle cx="137" cy="156" r="4" fill="#f4dfb6"/><path d="m153 213 73 35H83Z" fill="#eee5ca"/>',
    heart: '<path d="M140 225 56 141C-3 73 92 14 140 86c48-72 143-13 84 55Z" fill="#aa493f"/><path d="m73 115 28-29m-19 40 28-29" stroke="#f6d5bd" stroke-width="5" stroke-linecap="round"/>',
    plane: '<path d="m34 130 215-68-77 176-37-67Z" fill="#f4efdc"/><path d="m135 171 114-109-91 128-6 28Z" fill="#6b94a5"/><path d="M37 230q-17-35 18-51t-6-35" fill="none" stroke="#527784" stroke-width="2" stroke-dasharray="5 7"/>',
    moon: '<circle cx="141" cy="125" r="70" fill="#f2e4bd"/><circle cx="177" cy="95" r="67" fill="#cdc6eb"/><path d="m58 46 3 9 9 3-9 3-3 9-3-9-9-3 9-3m154 132 3 9 9 3-9 3-3 9-3-9-9-3 9-3" fill="#61547d"/><path d="M0 245q72-78 147-25t133-4v64H0Z" fill="#61547d"/>'
  };
  return `<svg class="cover-art ${cls}" viewBox="0 0 280 280" role="img" aria-label="Иллюстрация к песне ${escape(song.title)}"><rect width="280" height="280" fill="${song.color}"/>${drawings[song.art]}</svg>`;
}
function reason(song) {
  const missing=unknownChords(song,state.settings);
  return missing.length === 0 ? 'Все аккорды вам знакомы' : missing.length === 1 ? `Всего один новый аккорд: ${missing[0]}` : `Начните с форм: ${missing.join(', ')}`;
}
function songCard(song) {
  const done=state.practice[currentDay]?.includes(song.id);
  return `<article class="song-card"><div class="card-cover"><button class="art-button" data-song="${song.id}" aria-label="Разучить ${escape(song.title)}">${art(song)}</button>${favoriteButton(song)}<span class="cover-label">${song.chords.length?song.chords.length+' '+plural(song.chords.length,'аккорд','аккорда','аккордов'):'Моя песня'}${song.personal?'':' · без баррэ'}</span></div><div class="song-card-body"><span class="small-meta">${song.genre}${sheetFor(song,state)?' · С текстом':''}${done?' · Сегодня сыграно':''}</span><h3><button class="title-button" data-song="${song.id}">${escape(song.title)}</button></h3><p>${escape(song.artist)}</p><div class="card-bottom"><div class="chord-row">${chordTags(song)}</div><span class="small-meta">${song.minutes} мин</span></div><button class="listen-card" data-listen="${song.id}">${icon('music')} ${song.videoId?'Послушать':song.personal?'Найти запись':'Послушать аккорды'}</button></div></article>`;
}
function heading(kicker,title,subtitle,extra='') { return `<div class="page-heading"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><p>${subtitle}</p></div>${extra}</div>`; }
function week() {
  const day = new Date().getDay(), monday = shiftDay(currentDay,-((day+6)%7));
  return ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((label,i)=> { const date=shiftDay(monday,i),done=!!state.practice[date]?.length; return `<div class="week-day ${date===currentDay?'today':''} ${done?'done':''}"><span>${label}</span><span class="day-circle" title="${date}${done?' — занимались':''}" aria-label="${label}${done?' — занимались':''}${date===currentDay?' — сегодня':''}">${done?icon('check'):'<span></span>'}</span></div>`; }).join('');
}
function renderToday() {
  const selected=dailySongs(state,currentDay); save();
  const song=selected[0], stats=getStats(state,currentDay), [tipTitle,tip]=TIPS[dayNumber(currentDay)%TIPS.length];
  const suggestions=SONGS.filter(s=>!selected.includes(s) && (state.settings.language==='mix'||s.lang===state.settings.language)).sort((a,b)=>unknownChords(a,state.settings).length-unknownChords(b,state.settings).length).slice(0,3);
  return `${heading(new Intl.DateTimeFormat('ru',{day:'numeric',month:'long',weekday:'long'}).format(new Date()),'Сегодня звучишь ты.','Одна песня, немного практики — и музыка становится ближе.',`<button class="soft-button" data-action="settings">${icon('spark')} Моя подборка</button>`)}
  <div class="today-layout"><div class="daily-stack"><section class="daily-song"><div class="daily-copy"><span class="hero-eyebrow">${icon('sun')} ПЕСНЯ ДНЯ</span><h2>${escape(song.title)}</h2><p class="hero-artist">${escape(song.artist)}</p><div class="hero-tags"><span>${icon('clock')} ${song.minutes} минут</span><span>Без баррэ</span></div><div class="chord-row hero-chords">${chordTags(song,true)}</div><p class="hero-reason">${reason(song)}</p><div class="hero-buttons"><button class="primary-button light" data-song="${song.id}">${icon('play')} ${state.practice[currentDay]?.includes(song.id)?'Сыграть ещё раз':'Начать играть'}</button>${favoriteButton(song)}</div><button class="hero-listen" data-listen="${song.id}">${icon('music')} ${song.videoId?'Послушать песню':song.personal?'Найти запись':'Послушать аккорды'}</button></div><div class="hero-art">${art(song)}<div class="rotating-note">в своём темпе <span>✦</span></div></div></section>
  ${selected[1]?`<section class="second-song">${art(selected[1])}<div><span class="eyebrow">ЕЩЁ ОДНА НА СЕГОДНЯ</span><h3>${escape(selected[1].title)}</h3><p>${escape(selected[1].artist)} · ${selected[1].chords.join(' / ')}</p></div><button class="icon-button" data-song="${selected[1].id}" aria-label="Разучить ${escape(selected[1].title)}">${icon('play')}</button></section>`:''}
  <div class="reassurance">${icon('check')} ${selected.length===1?'Одна песня в день.':'Две песни в день.'} Никакой гонки — только удовольствие от игры.</div></div>
  <aside class="today-aside"><section class="habit-card"><div class="section-label">ВАШ РИТМ ${icon('chart')}</div><div class="streak-number">${stats.streak}<span>${plural(stats.streak,'день подряд','дня подряд','дней подряд')}</span></div><div class="week">${week()}</div><p>${stats.streak?'Продолжайте в своём темпе. Каждый день с гитарой имеет значение.':'Первый день — отличный день, чтобы начать.'}</p></section><section class="tip-card"><span class="tip-icon">${icon('spark')}</span><div><h3>${tipTitle}</h3><p>${tip}</p></div></section></aside></div>
  <section class="recommendations"><div class="section-heading"><div><h2>Если хочется ещё</h2><p>Несколько песен для вашего следующего маленького шага.</p></div><a class="text-link" href="#library">Все песни <span class="count-badge">${SONGS.length}</span></a></div><div class="song-grid">${suggestions.map(songCard).join('')}</div></section>
  <section class="chord-banner"><div class="banner-symbol" aria-hidden="true">Am</div><div><h3>Большая музыка начинается с простых аккордов</h3><p>Посмотрите, куда поставить пальцы. И попробуйте ещё раз.</p></div><a class="soft-button" href="#chords">Открыть аккорды</a></section>`;
}
function renderLibrary(favorites=false) {
  return `${heading(favorites?'ВАШ ЛИЧНЫЙ РЕПЕРТУАР':'МАЛЕНЬКАЯ КОЛЛЕКЦИЯ ДЛЯ БОЛЬШОГО НАЧАЛА',favorites?'Любимые — всегда рядом.':'Найдите свою песню.',favorites?'Сохраняйте то, что хочется сыграть ещё раз.':'Русские и зарубежные песни. Найдите знакомую мелодию или добавьте свою.')}
    <div class="book-actions"><button class="primary-button" data-action="add">＋ Добавить песню</button>
    <button class="soft-button" data-action="mine" aria-pressed="${!!filters.mine}">Мои песни · ${state.custom.length}</button>
    <button class="soft-button" data-action="lyrics" aria-pressed="${!!filters.lyrics}">С текстом</button></div>
    <div class="library-tools"><label class="search-field">${icon('search')}<input id="song-search" type="search" placeholder="Песня или исполнитель" aria-label="Найти песню" value="${escape(filters.query)}"></label><div class="filter-buttons" aria-label="Язык песен">${[['all','Все'],['ru','На русском'],['en','Зарубежные']].map(([value,label])=>`<button data-filter="${value}" aria-pressed="${filters.language===value}" class="${filters.language===value?'active':''}">${label}</button>`).join('')}</div><label class="select-label"><span class="sr-only">Число аккордов</span><select id="max-chords"><option value="Infinity" ${filters.maxChords===Infinity?'selected':''}>Все аккорды</option><option value="3" ${filters.maxChords===3?'selected':''}>До 3 аккордов</option><option value="4" ${filters.maxChords===4?'selected':''}>До 4 аккордов</option></select></label></div><div id="library-results"></div>`;
}
function updateResults() {
  const target=$('#library-results'); if(!target) return;
  const list=filterSongs({...filters,catalog:(filters.mine?state.custom:catalog()).filter(song=>!filters.lyrics||sheetFor(song,state)),favorites:page==='favorites'?state.favorites:null});
  target.innerHTML=`<p class="result-count" role="status">Песен: ${list.length}</p>${list.length?`<div class="song-grid">${list.map(songCard).join('')}</div>`:`<div class="empty-state">${icon(page==='favorites'?'heart':'search')}<h2>${page==='favorites'&&!state.favorites.length?'Здесь будут ваши любимые песни':'Пока ничего не нашлось'}</h2><p>${page==='favorites'&&!state.favorites.length?'Нажмите на сердечко у песни, чтобы сохранить её.':'Попробуйте другой запрос или снимите фильтры.'}</p><button class="soft-button" data-action="${page==='favorites'&&!state.favorites.length?'browse':'reset-filters'}">${page==='favorites'&&!state.favorites.length?'Посмотреть песни':'Сбросить фильтры'}</button></div>`}`;
}
function chordDiagram(name) {
  const chord=CHORDS[name], frets=chord.frets;
  return `<svg class="chord-diagram" viewBox="0 0 150 174" role="img" aria-label="${name}, ${chord.name}. Струны от шестой к первой: ${frets.map(v=>v<0?'не играть':v===0?'открытая':`лад ${v}`).join(', ')}"><g stroke="#b6c3bd" stroke-width="1">${[0,1,2,3,4,5].map(i=>`<path d="M${25+i*20} 35v108"/>`).join('')}${[0,1,2,3,4].map(i=>`<path d="M25 ${35+i*27}h100"/>`).join('')}</g><path d="M24 35h102" stroke="#254c40" stroke-width="4"/>${frets.map((f,i)=> f===0?`<circle cx="${25+i*20}" cy="19" r="4" fill="none" stroke="#537564" stroke-width="1.5"/>`:f<0?`<text x="${25+i*20}" y="24" text-anchor="middle" fill="#708078" font-size="16">×</text>`:`<circle cx="${25+i*20}" cy="${35+(f-.5)*27}" r="9" fill="#214e43"/><text x="${25+i*20}" y="${39+(f-.5)*27}" text-anchor="middle" fill="white" font-family="Arial" font-size="11">${chord.fingers[i]}</text>`).join('')}<g fill="#697a71" font-size="11" text-anchor="middle">${['E','A','D','G','B','e'].map((s,i)=>`<text x="${25+i*20}" y="163">${s}</text>`).join('')}</g></svg>`;
}
function renderChords() {
  return `${heading('ВАША МУЗЫКАЛЬНАЯ АЗБУКА','Восемь аккордов. Много песен.','Нажмите «Уже знаю», и мы учтём это в вашей ежедневной подборке.')}<div class="diagram-help"><span><b>○</b> Открытая струна</span><span><b>×</b> Не играть</span><span><b class="finger-dot">1</b> Номер пальца</span><span>Толстая струна слева · лады сверху вниз</span></div><div class="chords-grid">${Object.entries(CHORDS).map(([name,chord])=>`<article class="chord-card"><div class="chord-card-title"><h2>${name}</h2><span>${chord.name}</span></div>${chordDiagram(name)}<button class="known-button ${state.settings.known.includes(name)?'is-known':''}" data-known="${name}" aria-pressed="${state.settings.known.includes(name)}">${state.settings.known.includes(name)?icon('check'):'<span>+</span>'} ${state.settings.known.includes(name)?'Уже знаю':'Отметить знакомым'}</button></article>`).join('')}</div><p class="help-note">1 — указательный, 2 — средний, 3 — безымянный, 4 — мизинец. Все схемы показаны для стандартного строя E–A–D–G–B–E.</p>`;
}
function renderProgress() {
  const stats=getStats(state,currentDay), days=Object.entries(state.practice).filter(([,songs])=>songs.length).sort(([a],[b])=>b.localeCompare(a));
  return `${heading('КАЖДЫЙ МАЛЕНЬКИЙ ШАГ СЧИТАЕТСЯ','Музыка входит в привычку.','Здесь сохраняются занятия, которые вы отметили после практики.')}<div class="stats-grid">${[[stats.days,plural(stats.days,'день с гитарой','дня с гитарой','дней с гитарой')],[stats.songs,plural(stats.songs,'песня в репертуаре','песни в репертуаре','песен в репертуаре')],[stats.streak,plural(stats.streak,'день подряд','дня подряд','дней подряд')]].map(([n,label])=>`<section class="stat-box"><b>${n}</b><span>${label}</span></section>`).join('')}</div><section class="history-section"><h2>Ваши занятия</h2>${days.length?days.slice(0,60).map(([date,songs])=>`<div class="history-day"><time datetime="${date}">${new Intl.DateTimeFormat('ru',{day:'numeric',month:'long',year:'numeric'}).format(new Date(date+'T12:00:00'))}</time><div>${songs.map(id=>{const s=findSong(id);return `<button class="history-song" data-song="${id}">${icon('check')}<span><b>${escape(s.title)}</b><small>${escape(s.artist)}</small></span>${icon('play')}</button>`;}).join('')}</div></div>`).join(''):`<div class="empty-state">${icon('music')}<h3>Всё начинается с первого аккорда</h3><p>Откройте песню дня, немного поиграйте и отметьте занятие.</p><a class="primary-button" href="#today">К песне дня</a></div>`}</section><p class="help-note">Прогресс хранится в этом браузере. На другом устройстве будет свой профиль; синхронизации между устройствами пока нет.</p>`;
}
function render() {
  const requested=location.hash.slice(1)||'today'; page=navItems.some(([id])=>id===requested)?requested:'today';
  const nav=navItems.map(([id,name,title])=>`<a href="#${id}" ${id===page?'aria-current="page"':''}>${icon(name)}<span>${title}</span>${id==='favorites'&&state.favorites.length?`<small>${state.favorites.length}</small>`:''}</a>`).join('');
  $('.navigation').innerHTML=nav; $('.mobile-navigation').innerHTML=nav;
  $('#main').innerHTML=page==='today'?renderToday():page==='library'||page==='favorites'?renderLibrary(page==='favorites'):page==='chords'?renderChords():renderProgress();
  updateResults(); updateConnection();
  document.title=`${navItems.find(([id])=>id===page)[2]} · Ладно`;
}
function stopExtras(){
  cancelSearch?.();cancelSearch=null;
  disposeTuner?.();disposeTuner=null;
  demo?.close();demo=null;
}
function openModal(html, cls='') {
  stopExtras();modal.scrollTop=0;
  stopSession(); $('#modal-content').innerHTML=html; modal.className=cls;
  if(!modal.open) modal.showModal(); document.body.classList.add('modal-open');
}
function cleanupModal() {
  stopExtras();
  stopSession();
  modal.querySelectorAll('iframe').forEach(frame=>frame.remove());
  document.body.classList.remove('modal-open');
}
function closeModal() { cleanupModal(); modal.close(); }
modal.addEventListener('close',()=>{if(!modal.open)cleanupModal();});
modal.addEventListener('cancel',cleanupModal);
modal.addEventListener('click',e=> { if(e.target===modal) {const r=modal.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal();} });
function videoPlayer(song) {
  if(!song.videoId)return song.personal?'':`<button class="soft-button" data-demo="${song.id}">▶ Сыграть переходы</button><p class="listen-note">Учебное звучание аккордов без вокала.</p>`;
  return '<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/'+song.videoId+'?rel=0&amp;playsinline=1" title="Слушать: '+escape(song.artist+' — '+song.title)+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div><p class="listen-note">Нажмите ▶ в плеере — песня зазвучит здесь. Нужен доступ к YouTube. Если запись недоступна, попробуйте ссылки ниже.</p>';
}
function listeningLinks(song) {
  const query=encodeURIComponent(song.artist+' '+song.title);
  return '<div class="listening-links"><a class="soft-button" href="https://music.yandex.ru/search?text='+query+'&amp;type=tracks" target="_blank" rel="noopener noreferrer">Яндекс Музыка</a><a class="soft-button" href="https://music.youtube.com/search?q='+query+'" target="_blank" rel="noopener noreferrer">YouTube Music</a></div><p class="listen-note">Запасные ссылки откроют песню в музыкальном сервисе.</p>';
}
function openListen(id) {
  const song=findSong(id); if(!song)return;
  openModal('<div class="lesson-heading">'+art(song)+'<div><div class="eyebrow">СНАЧАЛА ПОСЛУШАЕМ</div><h2 id="modal-title">'+escape(song.title)+'</h2><p>'+escape(song.artist)+'</p></div></div>'+videoPlayer(song)+listeningLinks(song),'player-modal');
}
function openSong(id) {
  const song=findSong(id); if(!song)return;
  const diagrams=[...new Set([...song.chords,...chordsOf(sheetFor(song,state))])].filter(c=>Object.hasOwn(CHORDS,c));
  openModal(`<div class="lesson-heading">${art(song)}<div><div class="eyebrow">ВАШЕ НЕБОЛЬШОЕ ЗАНЯТИЕ</div><h2 id="modal-title">${escape(song.title)}</h2><p>${escape(song.artist)} · ${song.minutes} минут</p><span class="badge">${song.personal?'Моя песня':'Без баррэ'}</span></div></div><p class="lesson-note">${song.note}</p><details class="listen-details"><summary>${icon('music')} ${song.videoId?'Послушать песню':song.personal?'Найти запись':'Послушать аккорды'}</summary><div class="inline-player" data-player-song="${song.id}"></div>${listeningLinks(song)}</details>${chart(song,state)}${diagrams.length?`<div class="lesson-chords">${diagrams.map(c=>`<div><b>${c}</b>${chordDiagram(c)}</div>`).join('')}</div><p class="diagram-caption">Струны слева направо: от толстой к тонкой. ○ — открытая, × — не играть. Цифры в кружках — пальцы.</p>`:''}${song.drill.length?`<section class="practice-exercise"><h3>Сначала — простое упражнение</h3><p>Каждый аккорд — один такт. Четыре ровных удара вниз: <strong>↓ ↓ ↓ ↓</strong></p><div class="drill">${song.drill.map(c=>`<span>${c}</span>`).join('')}</div><p>${song.tip}</p></section>`:''}<div class="lesson-tools"><section><h3>Метроном <span class="muted">4/4</span></h3><div class="metronome"><button class="icon-button" data-action="metro" id="metro-toggle" aria-label="Включить метроном" aria-pressed="false">${icon('play')}</button><label><input id="tempo" type="number" min="40" max="160" value="${song.bpm}" inputmode="numeric" aria-label="Темп метронома, ударов в минуту"><span>уд/мин</span></label><div class="beats" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div><small>Учебный темп — можно играть медленнее записи.</small></section><section><h3>Время для музыки</h3><div class="timer"><span id="timer-display">${song.minutes}:00</span><button class="soft-button" data-action="timer" id="timer-toggle">Начать</button></div><small>2 мин — формы, 3 — переходы, остальное — песня.</small></section></div>${song.personal?'':`<details class="arrangement"><summary>О версии песни</summary><p>${song.arrangement}</p><p>Учебная схема может отличаться от оригинала.</p></details>`}<div class="lesson-footer">${song.personal?`<button class="soft-button" data-edit="${id}">Редактировать</button>`:`<a class="soft-button" href="${song.source}" target="_blank" rel="noopener noreferrer">${icon('book')} ${song.sheet?'':'Разбор: '}${song.sourceName}</a>`}<button class="primary-button" data-complete="${song.id}">${icon('check')} ${state.practice[currentDay]?.includes(song.id)?'Сегодня уже отмечено':'Я позанимался'}</button></div>`,'lesson-modal');
  const box=$('.chart .lookup-box',modal);
  if(box){
    cancelSearch=bindSearch(box,()=>[song.title,song.artist==='Моя песня'?'':song.artist],text=>{
      const current=findSong(id);
      if(!current||sheetFor(current,state)||current.title!==song.title||current.artist!==song.artist)
        return 'Запись изменилась. Откройте песню заново.';
      let saved;
      if(song.personal){
        current.sheet=text;
        save();saved=storageOK;
      }else saved=cacheLyrics(id,text);
      $('.chart',modal).outerHTML=chart(current,state);
      if(!saved) $('.chart p',modal).textContent='Не удалось сохранить текст на устройстве. Он доступен до закрытия страницы.';
      updateResults();
      return '';
    },!song.personal);
  }
  session={songId:id,remaining:song.minutes*60,deadline:0,timer:null,audio:null,metroTimer:null,beat:0,tempo:song.bpm,visualTimers:[]};
}
function openSettings() {
  openModal(`<div class="eyebrow">ПОДСТРОИМСЯ ПОД ВАС</div><h2 id="modal-title">Ваш ритм, ваши песни.</h2><p class="muted">Меняйте настройки, когда захочется чего-то нового.</p><form id="settings-form"><fieldset><legend>Сколько песен в день?</legend><div class="radio-options">${[1,2].map(n=>`<label><input type="radio" name="count" value="${n}" ${state.settings.count===n?'checked':''}><span>${n===1?'Одна песня':'Две песни'}<small>${n===1?'Спокойно и с удовольствием':'Чуть больше музыки'}</small></span></label>`).join('')}</div></fieldset><fieldset><legend>Что будем играть?</legend><div class="radio-options languages">${[['mix','Русские и зарубежные'],['ru','На русском'],['en','Зарубежные']].map(([v,label])=>`<label><input type="radio" name="language" value="${v}" ${state.settings.language===v?'checked':''}><span>${label}</span></label>`).join('')}</div></fieldset><fieldset><legend>Какие аккорды уже знакомы?</legend><p class="muted">Постараемся добавлять не больше одного нового за песню. Если знакомых пока мало, предложим самые доступные варианты.</p><div class="known-options">${Object.keys(CHORDS).map(c=>`<label><input type="checkbox" name="known" value="${c}" ${state.settings.known.includes(c)?'checked':''}><span>${c}</span></label>`).join('')}</div></fieldset><button class="primary-button wide" type="submit">Сохранить подборку</button><p class="help-note">Подборка меняется по местной дате вашего устройства. Настройки и прогресс сохраняются в этом браузере.</p><button class="soft-button wide" type="button" data-action="install">Установить на телефон</button></form>`,'settings-modal');
}
async function showInstall() {
  if(deferredInstall) { await deferredInstall.prompt(); const choice=await deferredInstall.userChoice; deferredInstall=null;if(choice.outcome==='accepted')toast('Ладно теперь на главном экране.');return; }
  const standalone=window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  openModal(`<span class="brand-icon install-logo">♮</span><h2 id="modal-title">${standalone?'Ладно уже установлено':'Музыка — под рукой.'}</h2><p>Открывайте «Ладно» с главного экрана телефона, как обычное приложение.</p>${standalone?'<p>Вы используете установленную версию.</p>':'<ol class="install-steps"><li><b>iPhone / iPad</b><p>Откройте сайт в Safari. Нажмите «Поделиться», затем «На экран Домой».</p></li><li><b>Android</b><p>Откройте сайт в Chrome. В меню браузера выберите «Установить приложение» или «Добавить на главный экран».</p></li><li><b>На компьютере</b><p>В Chrome или Edge используйте кнопку установки в адресной строке, если она доступна.</p></li></ol>'}<p class="help-note">Для установки на телефоне нужен опубликованный HTTPS-адрес. После первой загрузки песни, схемы и метроном доступны без сети. Ссылки на внешние уроки требуют интернета.</p>`,'settings-modal');
}
function updateTimer() {
  if(!session)return;
  if(session.deadline)session.remaining=Math.max(0,Math.ceil((session.deadline-Date.now())/1000));
  const display=$('#timer-display'); if(display)display.textContent=`${Math.floor(session.remaining/60)}:${String(session.remaining%60).padStart(2,'0')}`;
  if(session.remaining===0&&session.timer) { clearInterval(session.timer);session.timer=null;session.deadline=0;$('#timer-toggle').textContent='Готово';toast('Время занятия закончилось. Отметьте свою практику!'); }
}
function pauseTimer() { if(!session)return;updateTimer();clearInterval(session.timer);session.timer=null;session.deadline=0;if($('#timer-toggle'))$('#timer-toggle').textContent='Продолжить'; }
function toggleTimer() { if(!session)return;if(session.timer){pauseTimer();return;}if(session.remaining<=0)return;session.deadline=Date.now()+session.remaining*1000;session.timer=setInterval(updateTimer,200);$('#timer-toggle').textContent='Пауза'; }
function stopMetronome() {
  if(!session)return;clearInterval(session.metroTimer);session.metroTimer=null;session.visualTimers.forEach(clearTimeout);session.visualTimers=[];
  if(session.audio) {session.audio.close().catch(()=>{});session.audio=null;}
  $$('.beats i').forEach(el=>el.classList.remove('on'));
  if($('#metro-toggle')) {$('#metro-toggle').innerHTML=icon('play');$('#metro-toggle').setAttribute('aria-pressed','false');$('#metro-toggle').setAttribute('aria-label','Включить метроном');}
}
async function toggleMetronome() {
  if(!session)return;if(session.audio){stopMetronome();return;}
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext){toast('Этот браузер не поддерживает звук метронома.');return;}
  const active=session;
  try {
    const audio=new AudioContext();active.audio=audio;await audio.resume();if(session!==active||active.audio!==audio)return;
    let next=audio.currentTime+.05;active.beat=0;
    const schedule=()=>{ while(next<audio.currentTime+.1) {
      const osc=audio.createOscillator(),gain=audio.createGain(),beat=active.beat;
      osc.frequency.value=beat===0?1000:700;gain.gain.setValueAtTime(.17,next);gain.gain.exponentialRampToValueAtTime(.001,next+.045);osc.connect(gain);gain.connect(audio.destination);osc.start(next);osc.stop(next+.05);
      const handle=setTimeout(()=>{if(session===active){$$('.beats i').forEach((el,i)=>el.classList.toggle('on',i===beat));}active.visualTimers=active.visualTimers.filter(t=>t!==handle);},Math.max(0,(next-audio.currentTime)*1000));active.visualTimers.push(handle);
      next+=60/active.tempo;active.beat=(active.beat+1)%4;
    }};
    schedule();active.metroTimer=setInterval(schedule,25);$('#metro-toggle').textContent='Ⅱ';$('#metro-toggle').setAttribute('aria-label','Выключить метроном');$('#metro-toggle').setAttribute('aria-pressed','true');
  } catch {stopMetronome();toast('Не удалось включить звук. Попробуйте ещё раз.');}
}
function stopSession() {if(!session)return;clearInterval(session.timer);stopMetronome();session=null;}
function updateConnection() {$('#connection').textContent=navigator.onLine?'':'Без сети';}
function refreshDay() {const key=dateKey();if(key!==currentDay){currentDay=key;render();}}

document.addEventListener('click',e=>{
  const target=e.target.closest('button,a');if(!target)return;
  if(target.classList.contains('skip-link')){e.preventDefault();$('#main').focus();return;}
  if(target.dataset.edit){openEditor(findSong(target.dataset.edit));return;}
  if(target.dataset.demo){playDemo(findSong(target.dataset.demo),target);return;}
  if(target.dataset.song){openSong(target.dataset.song);return;}
  if(target.dataset.listen){openListen(target.dataset.listen);return;}
  if(target.dataset.favorite){const id=target.dataset.favorite;state.favorites=state.favorites.includes(id)?state.favorites.filter(s=>s!==id):[...state.favorites,id];save();render();return;}
  if(target.dataset.chord){const c=target.dataset.chord;openModal(`<div class="eyebrow">ЗНАКОМИМСЯ С АККОРДОМ</div><h2 id="modal-title">${c} · ${CHORDS[c].name}</h2><div class="single-chord">${chordDiagram(c)}</div><p>○ — открытая струна, × — не играть. Цифры на точках: 1 — указательный, 2 — средний, 3 — безымянный.</p><p class="muted">Схема читается от толстой струны слева к тонкой справа. Первый лад — сверху.</p>`,'settings-modal');return;}
  if(target.dataset.known){const c=target.dataset.known;state.settings.known=state.settings.known.includes(c)?state.settings.known.filter(v=>v!==c):[...state.settings.known,c];save();render();return;}
  if(target.dataset.filter){filters.language=target.dataset.filter;$$('[data-filter]').forEach(b=>{b.classList.toggle('active',b.dataset.filter===filters.language);b.setAttribute('aria-pressed',String(b.dataset.filter===filters.language));});updateResults();return;}
  if(target.dataset.complete){refreshDay();recordPractice(state,target.dataset.complete,currentDay);save();closeModal();render();toast('Ещё один маленький шаг! Занятие сохранено.');return;}
  switch(target.dataset.action){
    case 'tuner':openModal(tunerHTML(),'tuner-modal');disposeTuner=mountTuner(modal);break;
    case 'add':openEditor();break;
    case 'mine':case 'lyrics':{
      const key=target.dataset.action;
      filters[key]=!filters[key];target.setAttribute('aria-pressed',filters[key]);updateResults();break;
    }
    case 'settings':openSettings();break;case 'close':closeModal();break;case 'install':showInstall();break;
    case 'timer':toggleTimer();break;case 'metro':toggleMetronome();break;
    case 'browse':location.hash='library';break;
    case 'reset-filters':filters={query:'',language:'all',maxChords:Infinity};render();break;
  }
});
document.addEventListener('toggle',e=>{
  if(!e.target.matches?.('.listen-details'))return;
  const holder=$('.inline-player',e.target);if(!holder)return;
  const song=findSong(holder.dataset.playerSong);
  if(!e.target.open){demo?.close();demo=null;}
  holder.innerHTML=e.target.open&&song?videoPlayer(song):'';
},true);
document.addEventListener('input',e=>{if(e.target.id==='song-search'){filters.query=e.target.value;updateResults();}});
document.addEventListener('change',e=>{
  if(e.target.id==='max-chords'){filters.maxChords=Number(e.target.value);updateResults();}
  if(e.target.id==='tempo'&&session){session.tempo=Math.max(40,Math.min(160,Number(e.target.value)||60));e.target.value=session.tempo;}
});
document.addEventListener('submit',e=>{
  if(e.target.id!=='settings-form')return;e.preventDefault();const data=new FormData(e.target);
  state.settings={count:Number(data.get('count')),language:data.get('language'),known:data.getAll('known')};state.daily=null;save();closeModal();render();toast('Подборка настроена под вас.');
});
window.addEventListener('hashchange',()=>{if(modal.open)closeModal();render();window.scrollTo(0,0);$('#main').focus({preventScroll:true});});
window.addEventListener('online',updateConnection);window.addEventListener('offline',updateConnection);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;});
window.addEventListener('appinstalled',()=>{deferredInstall=null;toast('Приложение установлено.');});
window.addEventListener('focus',refreshDay);
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(disposeTuner)closeModal();demo?.close();demo=null;stopMetronome();if(session?.timer)pauseTimer();}else refreshDay();});
window.addEventListener('storage',e=>{if(e.key===STORAGE_KEY){try{state=normalizeState(JSON.parse(e.newValue));render();}catch{}}});
setInterval(refreshDay,30000);
render();
if(!storageOK)toast('Сохранённые данные недоступны. Проверьте разрешение браузера на хранение данных.');
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(reg=>{
  reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)toast('Доступно обновление. Оно появится после закрытия всех вкладок приложения.');});});
}).catch(()=>toast('Офлайн-режим пока не включился. Приложение доступно при подключении к сети.'));

window.addEventListener('pagehide',stopExtras);

function openEditor(song){
  openModal(editor(song,state),'editor-modal');
  const form=$('#song-form'),words=$('#words'),message=$('[role=alert]',form);
  const preview=()=>{$('#preview').innerHTML=sheetHTML(words.value);};
  preview();
  const align=$('.align',form);
  cancelSearch=bindSearch(form,()=>{
    if(song&&!song.personal)return [song.title,song.artist];
    const artist=form.elements.artist.value.trim();
    return [form.elements.title.value.trim(),artist==='Моя песня'?'':artist];
  },text=>{
    if(words.value.trim()&&!confirm('Заменить текущий текст и разметку аккордов найденным текстом?'))
      return 'Сохранён прежний текст.';
    words.value=text;words.oninput();
    return 'Текст из LRCLIB добавлен. Нажмите «Сохранить», чтобы оставить его в песне.';
  });
  let original;
  align.onclick=()=>{
    if(original!==undefined){
      words.value=original;original=undefined;
      align.textContent='Перенести аккорды из строк над текстом';
    }else{
      const converted=alignRows(words.value);
      if(converted===words.value){message.textContent='Вставьте строку с аккордами через пробелы, а под ней — слова.';return;}
      if(converted.length>words.maxLength){message.textContent='Слишком длинный текст.';return;}
      original=words.value;words.value=converted;
      align.textContent='Отменить перенос';
    }
    message.textContent='';preview();
  };
  words.oninput=()=>{
    original=undefined;align.textContent='Перенести аккорды из строк над текстом';preview();
  };
  $$('[data-insert]',form).forEach(button=>button.onclick=()=>{
    words.setRangeText('['+button.dataset.insert+']',words.selectionStart,words.selectionStart,'end');
    words.focus();words.oninput();
  });
  function commit(next){
    try{localStorage.setItem(STORAGE_KEY,JSON.stringify(next));}
    catch{message.textContent='Не удалось сохранить. Проверьте свободное место и доступ к хранилищу.';return false;}
    state=next;storageOK=true;return true;
  }
  if(song?.personal)$('.remove',form).onclick=()=>{
    if(!confirm('Удалить песню из каталога, избранного и истории занятий?'))return;
    const next=normalizeState({...state,custom:state.custom.filter(s=>s.id!==song.id)});
    if(commit(next)){closeModal();render();toast('Песня удалена.');}
  };
  form.onsubmit=e=>{
    e.preventDefault();
    const data=Object.fromEntries(new FormData(form));
    if(data.sheet.length>words.maxLength){message.textContent='Слишком длинный текст.';return;}
    const next={...state};
    let id=song?.id;
    if(song&&!song.personal){
      next.sheets={...state.sheets};
      if(data.sheet.trim())next.sheets[id]=data.sheet.trim();else delete next.sheets[id];
    }else{
      const videoId=youtubeId(data.video.trim());
      if(data.video.trim()&&!videoId){message.textContent='Проверьте ссылку на YouTube.';return;}
      id??='mine-'+crypto.getRandomValues(new Uint32Array(4)).join('-');
      const entry=personalSong({...data,id,videoId});
      if(!entry){message.textContent='Введите название песни.';return;}
      next.custom=[entry,...state.custom.filter(s=>s.id!==id)];
    }
    if(!commit(next))return;
    if(!song){
      filters={query:'',language:'all',maxChords:Infinity};
      if(page!=='library')history.replaceState(null,'','#library');
    }
    render();openSong(id);
  };
}

// A quiet strum for the traditional arrangements, generated entirely offline.
async function playDemo(song,button){
  if(demo){demo.close();demo=null;button.textContent='▶ Сыграть переходы';return;}
  const ctx=demo=new AudioContext();
  await ctx.resume();if(ctx!==demo)return;
  button.textContent='■ Остановить';
  const base=[40,45,50,55,59,64];
  song.drill.forEach((c,i)=>CHORDS[c].frets.forEach((f,j)=>{
    if(f<0)return;
    const start=ctx.currentTime+.05+i*1.35+j*.024;
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type='triangle';osc.frequency.value=440*2**((base[j]+f-69)/12);
    gain.gain.setValueAtTime(.055,start);gain.gain.exponentialRampToValueAtTime(.0001,start+1.6);
    osc.connect(gain).connect(ctx.destination);osc.start(start);osc.stop(start+1.6);
  }));
  setTimeout(()=>{if(ctx===demo){ctx.close();demo=null;button.textContent='▶ Сыграть переходы';}},song.drill.length*1350+500);
}
