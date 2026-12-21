import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pitch, pitchTracker, strings, cents} from '../dist/tuner.js';

test('dominant second and third harmonics preserve the open string and detuning',()=>{
  for(const rate of [44100,48000,96000]){
    for(const {hz} of strings)for(const offset of [-16,0,16]){
      for(const levels of [[.06,.4,.04],[.03,.04,.32]]){
        const samples=Float32Array.from({length:4096},(_,n)=>{
          const phase=2*Math.PI*hz*2**(offset/1200)*n/rate;
          return levels.reduce((sum,a,i)=>sum+a*Math.sin(phase*(i+1)+i),0)*Math.exp(-3*n/rate);
        });
        assert.ok(Math.abs(cents(pitch(samples,rate),hz)-offset)<1);
      }
    }
  }
});

test('needle ignores isolated jumps, follows a new string and clears after silence',()=>{
  const t=pitchTracker();
  assert.equal(t.update(110),null);
  assert.equal(t.update(110),110);
  assert.equal(t.update(220),110);
  assert.equal(t.update(110),110);
  assert.equal(t.update(196),110);
  assert.equal(t.update(196),196);
  for(let i=0;i<3;i++)assert.equal(t.update(null),196);
  assert.equal(t.update(null),null);
  assert.equal(t.update(110),null);
  t.reset();
  assert.equal(t.update(110),null);
});

test('small fluctuations are damped without hiding sustained detuning',()=>{
  const t=pitchTracker();
  t.update(110);
  t.update(110);
  for(let i=0;i<20;i++){
    const hz=110*2**((i%2?3:-3)/1200);
    assert.ok(Math.abs(cents(t.update(hz),110))<1);
  }
  for(const offset of [15,-15]){
    const hz=110*2**(offset/1200);
    for(let i=0;i<6;i++)t.update(hz);
    assert.ok(Math.abs(cents(t.update(hz),110)-offset)<1);
  }
});
