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
