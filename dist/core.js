import { CHORDS, SONGS } from './data.js';
export const STORAGE_KEY = 'ladno.v1';
export const defaults = () => ({ version: 1, settings: { count: 1, language: 'mix', known: ['Em','Am','C','G','D'] }, custom: [], sheets: {}, favorites: [], practice: {}, daily: null });
import {personalSong} from './songbook.js';
export function normalizeState(raw) {
  const state = defaults();
  if (!raw || typeof raw !== 'object') return state;
  const ids=new Set(SONGS.map(s=>s.id));
  for(const s of SONGS){
    if(typeof raw.sheets?.[s.id]==='string')state.sheets[s.id]=raw.sheets[s.id].slice(0,30000);
  }
  for(const entry of Array.isArray(raw.custom)?raw.custom:[]){
    const song=personalSong(entry);
    if(song&&!ids.has(song.id)){state.custom.push(song);ids.add(song.id);}
  }
  const s = raw.settings;
  if (s && typeof s === 'object') {
    state.settings.count = s.count === 2 ? 2 : 1;
    state.settings.language = ['mix','ru','en'].includes(s.language) ? s.language : 'mix';
    if (Array.isArray(s.known)) state.settings.known = [...new Set(s.known.filter(c => Object.hasOwn(CHORDS,c)))];
  }
  if (Array.isArray(raw.favorites)) state.favorites = [...new Set(raw.favorites.filter(id => ids.has(id)))];
  if (raw.practice && typeof raw.practice === 'object') {
    for (const [date, songs] of Object.entries(raw.practice)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && Array.isArray(songs)) state.practice[date] = [...new Set(songs.filter(id => ids.has(id)))];
    }
  }
  if (raw.daily && typeof raw.daily.key === 'string' && Array.isArray(raw.daily.ids) && raw.daily.ids.every(id => SONGS.some(s=>s.id===id))) {
    state.daily = { key: raw.daily.key, ids: [...new Set(raw.daily.ids)] };
  }
  return state;
}
export function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function dayNumber(key) { const [y,m,d] = key.split('-').map(Number); return Math.floor(Date.UTC(y,m-1,d)/86400000); }
export function shiftDay(key, amount) { const [y,m,d] = key.split('-').map(Number); return dateKey(new Date(y,m-1,d+amount,12)); }
export function unknownChords(song, settings) { return song.chords.filter(c => !settings.known.includes(c)); }
export function eligibleSongs(settings) {
  const pool = SONGS.filter(s => settings.language === 'mix' || s.lang === settings.language);
  const easy = pool.filter(s => unknownChords(s, settings).length <= 1);
  // An honest fallback for a brand-new player; UI explains how many chords are new.
  if (easy.length >= settings.count) return easy;
  const difficulties = pool.map(s => unknownChords(s,settings).length).sort((a,b)=>a-b);
  const threshold = difficulties[Math.min(settings.count,pool.length)-1];
  return pool.filter(s => unknownChords(s,settings).length <= Math.max(1,threshold));
}
export function recommendDaily(settings, key) {
  const pool = eligibleSongs(settings);
  const day = dayNumber(key);
  const choose = (list, offset = 0) => list[((day + offset) % list.length + list.length) % list.length];
  const ru = pool.filter(s => s.lang === 'ru'), en = pool.filter(s => s.lang === 'en');
  if (settings.language === 'mix' && ru.length && en.length) {
    if (settings.count === 2) return [choose(ru),choose(en)];
    const list = day % 2 === 0 ? ru : en;
    return [list[((Math.floor(day/2) % list.length) + list.length) % list.length]];
  }
  return Array.from({length: Math.min(settings.count,pool.length)},(_,i) => choose(pool,i));
}
export function dailyKey(settings, day) { return `${day}|${settings.count}|${settings.language}|${[...settings.known].sort().join(',')}`; }
export function dailySongs(state, day = dateKey()) {
  const key = dailyKey(state.settings,day);
  if (state.daily?.key !== key || state.daily.ids.length === 0) state.daily = { key, ids: recommendDaily(state.settings,day).map(s => s.id) };
  return state.daily.ids.map(id => SONGS.find(s => s.id === id));
}
export function recordPractice(state, id, day = dateKey()) {
  if (![...SONGS,...state.custom].some(s=>s.id===id)) return;
  state.practice[day] = [...new Set([...(state.practice[day] || []),id])];
}
export function streak(state, today = dateKey()) {
  let date = state.practice[today]?.length ? today : shiftDay(today,-1), count = 0;
  while (state.practice[date]?.length) { count++; date = shiftDay(date,-1); }
  return count;
}
export function getStats(state, today = dateKey()) {
  const entries = Object.entries(state.practice).filter(([date,songs]) => date <= today && songs.length);
  return { days: entries.length, songs: new Set(entries.flatMap(([,songs])=>songs)).size, streak: streak(state,today) };
}
export function filterSongs({query='',language='all',maxChords=Infinity,favorites=null,catalog=SONGS}={}) {
  const term = query.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
  return catalog.filter(s => (language === 'all' || s.lang === language) && s.chords.length <= maxChords && (!favorites || favorites.includes(s.id)) && `${s.title} ${s.artist}`.toLocaleLowerCase('ru').replaceAll('ё','е').includes(term));
}
