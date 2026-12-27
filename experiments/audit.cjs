// Characterize the baseline only. Update these expectations when fixing the behavior.
const test=require('node:test'), assert=require('node:assert/strict');
const vm=require('node:vm'), fs=require('node:fs');
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(__dirname+'/../Code.gs','utf8')+'\nthis.cfg=JR;',ctx);
const profile=ctx.jrProfile(ctx.cfg.fields.map(x=>x[1]),ctx.cfg.domains.map(x=>[true,...x]));
profile.strict=true;
const analyze=description=>ctx.jrAnalyze({title:'Data Engineer',where:'India',description},profile);
test('baseline counts Go in ordinary prose',()=>assert.ok(ctx.jrSkills('Ready to go').includes('Go')));
test('baseline keeps a batch mismatch with unrelated year',()=>{
  assert.ok(analyze('Class of 2026 only. Project ends in 2027.'));
});
test('baseline tracks minimum across multiple requirements',()=>{
  assert.equal(ctx.jrExperience('Minimum 5 years of experience. Minimum 0 years of experience.',0).high,false);
});
test('baseline leaves trailing query separator differences',()=>{
  assert.notEqual(ctx.jrContactKey('https://example.org/j?utm_source=x&id=1'),ctx.jrContactKey('https://example.org/j?id=1'));
});
