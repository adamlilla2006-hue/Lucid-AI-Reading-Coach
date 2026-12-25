const assert=require('node:assert/strict');
const {examples,lesson,sense}=require('./engine');
for(const s of Object.values(examples)){
 const levels=[0,1,2].map(i=>lesson(s,i));
 assert.equal(new Set(levels.map(v=>v.lines.join(' '))).size,3);
 assert.equal(levels[2].lines.join(' '),s);
 for(const l of levels){
  assert(l.lines[l.focus]);
  assert(l.quiz.length);
  for(const q of l.quiz)assert(q.opts.includes(q.term))
 }
}
assert.match(sense('bank',examples.Environment),/land/);
assert.match(sense('bank',examples.Finance),/money/);
assert.equal(sense('bank','The bank.'),'');
assert.match(sense('principal','Teachers at our school spoke to the principal.'),/school/);
assert.match(sense('interest','She enjoys art and shows interest in music.'),/curiosity/);
assert.throws(()=>lesson('',1));
assert.throws(()=>lesson('A'.repeat(6001),0));
assert.equal(lesson('One small cat sat by a window.',1).changed,false);
console.log('Lucid engine checks passed.');
