import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pitch,cents,strings,closest} from '../dist/tuner.js';
import {SONGS} from '../dist/data.js';
import {sheetHTML,chordsOf,personalSong,patterns,youtubeId,alignRows} from '../dist/songbook.js';
import {normalizeState,recordPractice,filterSongs} from '../dist/core.js';

test('six strings with harmonics at several sample rates and offsets',()=>{
  for(const rate of [44100,48000,96000])for(const offset of [-40,0,35]){
    strings.forEach(({hz},i)=>{
      const samples=Float32Array.from({length:4096},(_,n)=>{
        const phase=2*Math.PI*hz*2**(offset/1200)*n/rate;
        return (.36*Math.sin(phase)+.42*Math.sin(phase*2)+.18*Math.sin(phase*3))*Math.exp(-n/rate);
      });
      const found=pitch(samples,rate);
      assert.equal(closest(found),i);
      assert.ok(Math.abs(cents(found,hz)-offset)<1);
    });
  }
});
test('silence and DC do not register',()=>{
  for(const v of [0,.001,.1])assert.equal(pitch(new Float32Array(4096).fill(v),48000),null);
});
test('personal songs survive reload, including practice and favorites',()=>{
  const entry=personalSong({id:'mine-123',title:'Тест',sheet:'[Em]Так [G]легко [Em]играть [F#m]вместе'});
  const state=normalizeState({custom:[entry,entry,null],sheets:{sun:'[C]Тест'},favorites:[entry.id]});
  recordPractice(state,entry.id,'2026-01-02');
  const copy=normalizeState(JSON.parse(JSON.stringify(state)));
  assert.deepEqual(copy,state);
  assert.deepEqual(copy.practice['2026-01-02'],[entry.id]);
  assert.deepEqual(copy.favorites,[entry.id]);
  assert.equal(copy.custom.length,1);
  assert.deepEqual(filterSongs({catalog:copy.custom,query:'тест'})[0].chords,['Em','G','F#m']);
  assert.equal(copy.sheets.sun,'[C]Тест');
  assert.equal(normalizeState({...state,custom:[]}).favorites.length,0);
});
test('chord rows, escaping, YouTube and malformed input',()=>{
  assert.equal(alignRows('G     Am\nТихий вечер'), '[G]Тихий [Am]вечер');
  assert.equal(alignRows('Am G\n\nПрипев'), '[Am] [G]\n\nПрипев');
  assert.match(sheetHTML('ве[Am]чер'),/ве.*<b>Am<\/b>чер/);
  assert.ok(!sheetHTML('# <img>\n[C]<script>').includes('<script>'));
  assert.equal(youtubeId('https://youtu.be/HNBCVM4KbUM?t=2'),'HNBCVM4KbUM');
  assert.equal(youtubeId('https://example.com/HNBCVM4KbUM'),'');
  assert.equal(personalSong({id:'sun',title:'Test'}),null);
});
test('each arrangement uses its lesson chords',()=>{
  for(const song of SONGS){
    const labels=song.sheet?chordsOf(song.sheet):patterns[song.id].match(/\b[A-G]m?\b/g);
    assert.deepEqual(new Set(labels),new Set(song.chords));
  }
});

import {selectLyrics,searchLyrics} from '../dist/lyrics.js';
test('lyrics match title and artist, skip covers and instrumental tracks',()=>{
  const entry={trackName:"It’s Me",artistName:'Ёж',plainLyrics:'line 1\r\nline 2'};
  const rows=[{...entry,trackName:'It’s Me live',plainLyrics:'wrong'},
    {...entry,artistName:'Кавер',plainLyrics:'wrong'},{...entry,instrumental:true,plainLyrics:'wrong'},entry];
  assert.equal(selectLyrics(rows,"It's me",'еж'),'line 1\nline 2');
  assert.equal(selectLyrics(rows,'Me','еж'),'');
  assert.equal(selectLyrics(rows,'It’s Me',''),'');
  assert.equal(selectLyrics([{...entry,plainLyrics:null,syncedLyrics:'[00:02.30]one\n[00:04.25]two'}],'It’s Me','Ёж'),'one\ntwo');
});
test('lyrics query sends only encoded title and artist and handles service errors',async t=>{
  const mock=t.mock.method(globalThis,'fetch',async()=>new Response('[]'));
  assert.equal(await searchLyrics('A & B','Рок'), '');
  const [url,options]=mock.mock.calls[0].arguments;
  assert.deepEqual(Object.fromEntries(new URL(url).searchParams),{track_name:'A & B',artist_name:'Рок'});
  assert.equal(options.credentials,'omit');
  mock.mock.mockImplementation(async()=>new Response('',{status:429}));
  await assert.rejects(searchLyrics('A','B'),/429/);
});
