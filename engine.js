// Lucid's local English reading engine. No network calls.
const examples = {
 Biology: 'Photosynthesis is the process by which plants utilize light energy to produce glucose. Chlorophyll absorbs sunlight inside chloroplasts. Plants obtain water from the soil and carbon dioxide from the air. During photosynthesis, plants release oxygen into the atmosphere.',
 Finance: 'A commercial bank provides loans to businesses and individuals. Borrowers are required to repay the principal plus interest. When inflation increases, the purchasing power of money may decrease. Consequently, consumers may purchase fewer goods with the same amount of money.',
 Environment: 'Heavy rainfall may cause a river to overflow its bank. Vegetation can reduce erosion because plant roots hold soil in place. Local authorities monitor water levels in order to inform residents of potential flooding.'
};
// Each row contains a plain substitute and a short contextual gloss.
const lex = {
 photosynthesis:['photosynthesis','the way plants use light to make sugar'],
 glucose:['a sugar called glucose','a sugar that stores energy'],
 chloroplasts:['chloroplasts','tiny parts of plant cells where photosynthesis takes place'],
 chlorophyll:['chlorophyll','the green substance that captures light'],
 'carbon dioxide':['carbon dioxide','a gas in the air that plants use to make sugar'],
 oxygen:['oxygen','a gas people need to breathe'],
 'the atmosphere':['the air','the layer of gases around Earth'],
 utilize:['use','use something for a purpose'],utilise:['use','use something for a purpose'],
 produce:['make','create something'],obtain:['get','get something'],absorbs:['takes in','takes something in'],
 borrowers:['people who borrow','people or groups that receive a loan'],
 principal:['original loan amount','the amount borrowed before interest'],
 interest:['interest','the cost of borrowing money'],
 inflation:['inflation','a general rise in prices over time'],
 'purchasing power':['buying power','how much your money can buy'],
 'are required to':['must','have to do something'],
 'is required to':['must','has to do something'],
 'in order to':['to','to achieve a goal'],'due to the fact that':['because','gives a reason'],
 'in the event that':['if','introduces a condition'],'prior to':['before','earlier than'],
 'a number of':['several','more than one'],approximately:['about','close to an amount'],
 purchase:['buy','pay for something'],consumers:['buyers','people who buy goods or services'],
 individuals:['people','people considered separately'],businesses:['businesses','companies that sell goods or services'],
 consequently:['so','as a result'],however:['however','signals a contrast'],therefore:['so','as a result'],
 decreases:['falls','becomes smaller'],increases:['rises','becomes larger'],decrease:['fall','become smaller'],
 vegetation:['plants','plants that grow in an area'],erosion:['erosion','the gradual wearing away of soil or rock'],
 'local authorities':['local officials','people who run a town or region'],monitor:['track','watch for changes'],
 inform:['tell','give information to'],residents:['locals','people living in an area'],potential:['possible','could happen'],
 commence:['start','begin'],terminate:['end','bring to a close'],assist:['help','give support'],
 numerous:['many','a large number'],additional:['extra','more than before'],sufficient:['enough','as much as needed'],
 'the majority of':['most','more than half of'],demonstrates:['shows','makes clear'],subsequently:['later','after that'],
 'has the ability to':['can','is able to'],frequently:['often','many times'],prohibited:['forbidden','not allowed'],
 applicants:['applicants','people asking formally for something'],submit:['send in','give something for review'],
 mandatory:['required','something you must do'],deadline:['deadline','the last time to do something'],
 'is the process by which':['is how','describes how something happens']
};
const words=s=>s.toLowerCase().match(/[a-z]+/g)||[];
// Multinomial naive Bayes. Each sentence is a labeled example of a word sense.
const senses={
 bank:[['a place that holds money and lends it','a commercial bank provides loans and credit','money in a savings account','finance business deposit cash borrowing interest'],
 ['land along the edge of water','the river overflowed after heavy rainfall','water flows near the shore','soil erosion stream flooding and plants']],
 interest:[['the cost of borrowing or the return on savings','borrowers repay a loan and principal','a bank pays money on savings','rates credit debt deposit finance'],
 ['curiosity about a subject','a child shows curiosity about science','students love learning and reading','she enjoys art and music']],
 principal:[['the original amount borrowed','loan interest money borrowers repay debt','finance credit deposit'],
 ['the person who leads a school','our school students and teachers','classroom education pupil parents']]
};
function sense(key,s){
 const rows=senses[key].map(([label,...data])=>{
  const tokens=words(data.join(' ')),counts=new Map();
  for(const w of tokens)counts.set(w,(counts.get(w)||0)+1);
  return {label,counts,n:tokens.length}
 });
 const vocab=new Set(rows.flatMap(r=>[...r.counts.keys()]));
 const input=words(s).filter(w=>w!==key&&vocab.has(w)&&w.length>2&&!['the','and','our','she','after'].includes(w));
 const scores=rows.map(r=>input.reduce((sum,w)=>sum+Math.log(((r.counts.get(w)||0)+1)/(vocab.size+r.n)),0));
 return Math.abs(scores[0]-scores[1])<.4 ? '' : rows[+(scores[1]>scores[0])].label
}
const keys=[...new Set([...Object.keys(lex),...Object.keys(senses)])].sort((a,b)=>b.length-a.length);
const matcher=new RegExp('\\b('+keys.join('|')+')\\b','gi');
function lesson(source,level){
 const glossary=new Map();
 if(!source.trim()||source.length>6000)throw Error('Enter 1 to 6,000 characters.');
 const original=source.trim().split(/(?<=[.!?])\s+(?=[A-Z0-9])|\n+/).filter(Boolean);
 const lines=original.map(s=>{
  let out=s.replace(matcher,raw=>{
   const k=raw.toLowerCase(),amb=Object.hasOwn(senses,k);
   const meaning=amb?sense(k,s):lex[k][1];
   if(!meaning)return raw;
   if(!glossary.has(k))glossary.set(k,meaning);
   if(amb&&glossary.get(k)!==meaning)glossary.set(k,'Meaning changes here. Check each sentence.');
   let alt=amb?raw:lex[k][0];
   if(level===2)return raw;
   if(level===0){
     if(k==='principal'&&meaning.includes('borrowed'))alt='original loan amount';
     else if(k==='chloroplasts')alt='tiny cell parts called chloroplasts';
     else if(k==='chlorophyll')alt='a green substance called chlorophyll';
     else if(k==='consumers')alt='people';
     else if(k==='inflation')alt='inflation (the general rise in prices)';
     else if(k==='bank'&&meaning.startsWith('land'))alt='bank (the land at its edge)';
   }
   return /^[A-Z]/.test(raw)?alt[0].toUpperCase()+alt.slice(1):alt
  });
  if(level===0)out=out.replace(/;\s+([a-z])/g,(_,x)=>'. '+x.toUpperCase()).replace(/, but ([a-z])/g,(_,x)=>'. But '+x);
  return out
 });
 if(original.length>150)throw Error('Please use up to 150 sentences at once.');
 // TextRank-style sentence centrality based on shared content words.
 const sets=original.map(x=>new Set(words(x).filter(w=>w.length>3&&!['that','from','with','they','this','into','have','will'].includes(w))));
 const graph=sets.map((a,i)=>sets.map((b,j)=>i===j?0:[...a].filter(x=>b.has(x)).length/Math.sqrt((a.size||1)*(b.size||1))));
 const sums=graph.map(r=>r.reduce((a,b)=>a+b,0));
 let ranks=sets.map(()=>1);
 for(let t=0;t<12;t++)ranks=ranks.map((_,i)=>.15+.85*graph[i].reduce((z,w,j)=>z+w*ranks[j]/(sums[j]||1),0));
 const focus=ranks.indexOf(Math.max(...ranks));
 
 const candidates=[...new Set(original.join(' ').match(/\b[A-Za-z]{4,}\b/g)||[])].filter(x=>!/^that|^this$|^with$|^from$|^into$|^have$/i.test(x));
 const quiz=[];
 for(const i of [focus,...original.map((_,i)=>i).filter(i=>i!==focus)]){
   const term=candidates.filter(x=>new RegExp('\\b'+x+'\\b').test(original[i])).sort((a,b)=>b.length-a.length)[0];
   if(!term||quiz.length===3)continue;
   const opts=[term,...candidates.filter(x=>!original[i].toLowerCase().includes(x.toLowerCase())).slice(0,2)];
   for(let j=opts.length-1;j>0;j--){let a=Math.floor(Math.random()*(j+1));[opts[j],opts[a]]=[opts[a],opts[j]]}
   quiz.push({q:original[i].replace(new RegExp('\\b'+term+'\\b','gi'),'_____'),term,opts})
 }
 return {lines,glossary:[...glossary],focus,quiz,changed:lines.join(' ')!==original.join(' ')}
}
if(typeof module!=='undefined')module.exports={lesson,examples,sense};
