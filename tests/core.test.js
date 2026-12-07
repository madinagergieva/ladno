import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import { SONGS, CHORDS } from '../dist/data.js';
import {defaults,normalizeState,dateKey,shiftDay,recommendDaily,dailySongs,recordPractice,getStats,unknownChords,filterSongs} from '../dist/core.js';

test('daily recommendations are stable and change with the date',()=>{
  const settings=defaults().settings;
  assert.deepEqual(recommendDaily(settings,'2026-12-07'),recommendDaily(settings,'2026-12-07'));
  assert.notDeepEqual(recommendDaily(settings,'2026-12-07'),recommendDaily(settings,'2026-12-08'));
  assert.ok(new Set(Array.from({length:14},(_,i)=>recommendDaily(settings,shiftDay('2026-12-07',i))[0].id)).size>=6);
});
test('two mixed recommendations include both languages without duplicates',()=>{
  for(let i=0;i<60;i++){
    const songs=recommendDaily({...defaults().settings,count:2},shiftDay('2026-12-07',i));
    assert.equal(new Set(songs.map(s=>s.id)).size,2);
    assert.deepEqual(new Set(songs.map(s=>s.lang)),new Set(['ru','en']));
  }
});
test('language filter is respected and new chord limit applies when possible',()=>{
  for(const language of ['ru','en'])for(let i=0;i<14;i++){
    const settings={...defaults().settings,language,count:2};
    const songs=recommendDaily(settings,shiftDay('2026-12-07',i));
    assert.equal(songs.length,2);
    songs.forEach(s=>{assert.equal(s.lang,language);assert.ok(unknownChords(s,settings).length<=1);});
  }
});
test('every subset of known chords yields valid, unique recommendations',()=>{
  const chords=Object.keys(CHORDS);
  for(let mask=0;mask<256;mask++)for(const language of ['mix','ru','en'])for(const count of [1,2]){
    const settings={known:chords.filter((_,i)=>mask&(1<<i)),language,count};
    const songs=recommendDaily(settings,'2026-12-07');
    assert.equal(songs.length,count);
    assert.equal(new Set(songs.map(s=>s.id)).size,songs.length);
    songs.forEach(s=>assert.ok(SONGS.includes(s)));
  }
});
test('practice and favorites do not unexpectedly replace the song of the day',()=>{
  const state=defaults(),songs=dailySongs(state,'2026-12-07');
  recordPractice(state,songs[0].id,'2026-12-07');state.favorites.push(songs[0].id);
  assert.deepEqual(dailySongs(state,'2026-12-07'),songs);
  const restored=normalizeState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(dailySongs(restored,'2026-12-07'),songs);
  state.settings.language='en';assert.equal(dailySongs(state,'2026-12-07')[0].lang,'en');
});
test('practice is idempotent and streak crosses year boundaries',()=>{
  const state=defaults();
  for(const day of ['2026-12-30','2026-12-31','2027-01-01'])recordPractice(state,'sun',day);
  recordPractice(state,'sun','2027-01-01');recordPractice(state,'missing','2027-01-01');
  assert.deepEqual(getStats(state,'2027-01-01'),{days:3,songs:1,streak:3});
  assert.equal(getStats(state,'2027-01-02').streak,3);
  assert.equal(getStats(state,'2027-01-03').streak,0);
});
test('dates use the local calendar and handle leap days',()=>{
  assert.equal(dateKey(new Date(2026,11,7,0,1)),'2026-12-07');
  assert.equal(shiftDay('2028-03-01',-1),'2028-02-29');
  assert.equal(shiftDay('2026-12-31',1),'2027-01-01');
});
test('malformed stored state is normalized without accepting unknown IDs',()=>{
  const state=normalizeState({settings:{count:80,language:'bad',known:['Em','Em','<script>']},favorites:['sun','sun','bad'],practice:{'bad':['sun'],'2026-12-07':['sun','sun','bad']},daily:{key:'x',ids:['bad']}});
  assert.deepEqual(state.settings,{count:1,language:'mix',known:['Em']});
  assert.deepEqual(state.favorites,['sun']);assert.deepEqual(state.practice,{'2026-12-07':['sun']});assert.equal(state.daily,null);
  for(const data of [null,undefined,4,'test',[],{}])assert.doesNotThrow(()=>normalizeState(data));
});
test('search, language, chord limit, and favorites combine correctly',()=>{
  assert.equal(filterSongs({query:' КИНО '}).length,2);
  assert.equal(filterSongs({query:'not a song'}).length,0);
  assert.equal(filterSongs({language:'ru',maxChords:3}).length,0);
  assert.equal(filterSongs({favorites:[]}).length,0);
  assert.deepEqual(filterSongs({favorites:['sun','love'],language:'en'}).map(s=>s.id),['love']);
});
test('catalog has playable shapes, linked sources, and exercise chords',()=>{
  assert.equal(new Set(SONGS.map(s=>s.id)).size,SONGS.length);
  for(const song of SONGS){
    assert.ok(song.source.startsWith('https://'));assert.ok(song.chords.length<=4);
    song.chords.forEach(c=>{assert.ok(CHORDS[c]);assert.equal(CHORDS[c].frets.length,6);});
    song.drill.forEach(c=>assert.ok(song.chords.includes(c)));
  }
});
test('PWA resources exist and URLs are relative for GitHub project Pages',async()=>{
  const manifest=JSON.parse(await readFile(new URL('../dist/manifest.webmanifest',import.meta.url)));
  assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.display,'standalone');
  for(const file of ['index.html','styles.css','app.js','core.js','data.js','sw.js',...manifest.icons.map(i=>i.src)])await access(new URL('../dist/'+file,import.meta.url));
});
