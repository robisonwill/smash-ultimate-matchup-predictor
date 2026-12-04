'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const model=require('../core.js');require('../data.js');
const baseline=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const rows=globalThis.SMASH_DATA,byName=new Map(rows.map(r=>[r.Character,r]));
assert.equal(rows.at(-1).Character,'Lord Python','Custom character must be last in the dropdowns');
assert.deepEqual(rows.slice(0,-1).map(r=>r.Character),rows.slice(0,-1).map(r=>r.Character).sort());
const lord=byName.get('Lord Python');
assert.equal(lord['Average DPS'],30);assert.equal(lord.Non_Attack_Score,1.5);
assert.equal(model.againstRoster(lord,rows).summary.Wins,rows.length-1,'Lord Python must beat the entire original roster');
for(const [a,b,expected] of baseline.pairs){
  const actual=model.compare(byName.get(a),byName.get(b));
  assert.equal(actual.Winner,expected.Winner,`${a} vs ${b}: winner`);
  for(const key of ['Character_Advantage_Pct','Opponent_Advantage_Pct','Margin_Pct']) assert.ok(Math.abs(actual[key]-expected[key])<1e-10,`${a} vs ${b}: ${key}`);
  assert.ok(Math.abs(actual.Character_Advantage_Pct+actual.Opponent_Advantage_Pct-100)<1e-10);
  assert.equal(model.compare(byName.get(b),byName.get(a)).Winner,actual.Winner);
}
for(const row of rows){
  const {results,summary}=model.againstRoster(row,rows),expected=baseline.rosters[row.Character];
  assert.equal(results.length,rows.length-1);assert.ok(!results.some(r=>r.Opponent===row.Character));
  for(const key of ['Wins','Losses','Ties']) assert.equal(summary[key],expected[key]);
  assert.ok(Math.abs(summary.Favorable_Pct-expected.Favorable_Pct)<1e-10);
  assert.ok(fs.existsSync(require('node:path').join(__dirname,'..',row.portrait)));
}
const zero={Character:'Zero',Offense_Score:0,Non_Attack_Score:1};
assert.equal(model.compare(zero,{...zero,Character:'Other'}).Winner,'Tie');
assert.throws(()=>model.compare({...zero,Non_Attack_Score:0},zero));
assert.throws(()=>model.compare({...zero,Offense_Score:NaN},zero));
console.log(`Verified ${baseline.pairs.length} ordered matchups against Python, ${rows.length} roster summaries, portraits, and invalid-score handling.`);
