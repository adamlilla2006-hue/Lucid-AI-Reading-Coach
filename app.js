let serial=0;
const $=id=>document.getElementById(id);
function add(parent,tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
}
function button(parent,text,fn){
 const b=add(parent,'button',text);b.onclick=fn;return b
}
const labels=['Very simple','Plain English','Study level'];
const descriptions=['One sentence at a time','Common words and a reading guide','Original wording with key terms'];
let level=1,teacher=false,large=false;
const stop=()=>{serial++;window.speechSynthesis?.cancel()};
function clearLesson(){
 stop();$('result').replaceChildren();$('status').textContent='';
 $('count').textContent=$('source').value.length+' / 6,000'
}
$('source').oninput=clearLesson;
Object.entries(examples).forEach(([name,passage])=>button($('samples'),name,()=>{$('source').value=passage;clearLesson()}));
function choose(i){
 level=i;clearLesson();Array.from($('levels').children).forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
}
labels.forEach((name,i)=>add(button($('levels'),name,()=>choose(i)),'em',descriptions[i]));
choose(1);
$('mode').onclick=()=>{
 teacher=!teacher;clearLesson();$('mode').setAttribute('aria-pressed',teacher);
 $('mode').textContent=teacher?'Reader mode':'Teacher mode';$('levels').hidden=teacher;
 $('title').innerHTML=teacher?'One passage.<br><i>Three levels.</i>':'Take a passage<br><i>at your pace.</i>';
 $('intro').textContent=teacher?'Create three versions of the same lesson. Compare the language, then print the reading sheets for your class.':'Start with the main idea, listen to the words and check what you remember. Try a short English passage below.';
 $('go').textContent=teacher?'Make all three levels →':'Make it readable →'
};
$('size').onclick=()=>{large=!large;document.body.style.fontSize=large?'21px':'17px';$('size').textContent=large?'A− Normal text':'A+ Larger text'};

function voice(parent,lines){
 const controls=add(parent,'nav'),rate=add(controls,'select');rate.setAttribute('aria-label','Reading speed');
 for(let n of [.75,1,1.25]){let opt=add(rate,'option',n+'×');opt.value=n;opt.selected=n===1}
 const info=add(parent,'div','','note');button(controls,'▶ Read aloud',()=>{
  if(!window.speechSynthesis){info.textContent='Speech is unavailable in this browser.';return}
  stop();const current=++serial;
  function play(i){
   if(current!==serial||!parent.isConnected)return;
   if(i>=lines.length){info.textContent='Finished reading.';return}
   const speech=new SpeechSynthesisUtterance(lines[i]);speech.lang='en-US';speech.rate=Number(rate.value);
   speech.onstart=()=>info.textContent='Reading sentence '+(i+1)+' of '+lines.length;
   speech.onend=()=>play(i+1);
   speech.onerror=()=>{if(current===serial)info.textContent='Playback stopped. Check your device’s English voice settings.'};
   speechSynthesis.speak(speech)
  }
  play(0)
 });
 button(controls,'Stop',()=>{serial++;stop();info.textContent='Stopped.'})
}
function show(i,source){
 const data=lesson(source,i),card=add($('result'),'article');
 add(card,'small','Reading '+(i+1)+' / 3');add(card,'h2',labels[i]);
 if(!data.changed&&i!==2)add(card,'p','No supported word changes found. Use the reading guide and recall practice below.','note');
 const focus=add(card,'div','','focus');add(focus,'small','A sentence to start with');add(focus,'div',data.lines[data.focus]);
 voice(card,data.lines);
 const prose=add(card,'div','','reading');
 if(i===0)data.lines.forEach(s=>add(prose,'p',s));else add(prose,'p',data.lines.join(' '));
 if(data.glossary.length){
  add(card,'h3','Word help');
  const bar=add(card,'nav'),meaning=add(card,'p');
  for(const [key,def] of data.glossary)button(bar,key,()=>{meaning.textContent=key+' — '+def});
  bar.firstChild.click()
 }
 const original=add(card,'details');add(original,'summary','Compare with original');add(original,'p',source);
 add(card,'h3','Check your understanding');
 add(card,'div','Explain the main idea in your own words. Then fill the gaps using the original passage.','note');
 let correct=0,done=0;const score=add(card,'output');score.setAttribute('aria-live','polite');
 const questions=data.quiz.slice();
 const terms=data.glossary.filter(([k,v])=>!v.startsWith('Meaning changes')&&!k.includes(' '));
 if(terms.length>=2){
  const [key,def]=terms[0];
  const options=terms.slice(0,3).map(pair=>pair[1]);
  const slot=Math.floor(Math.random()*options.length);
  options.splice(slot,0,options.shift());
  questions.unshift({q:'What does “'+key+'” mean in this passage?',term:def,opts:options,definition:true})
 }
 for(const item of questions){
  const block=add(card,'div','','quiz');add(block,'p',item.q);
  if(item.opts.length<2){const d=add(block,'details');add(d,'summary','Reveal answer');add(d,'p',item.term);continue}
  const controls=add(block,'div'),feedback=add(block,'output');feedback.setAttribute('aria-live','polite');
  for(const word of item.opts)button(controls,word,()=>{
   const ok=word===item.term;done++;correct+=+ok;
   feedback.textContent=(ok?'Correct. ':'Review this sentence. ')+(item.definition?item.term:item.q.replaceAll('_____',item.term));
   for(const b of controls.children)b.disabled=true;
   score.textContent=correct+' correct out of '+done+' answered'
  })
 }
}
$('go').onclick=()=>{
 clearLesson();const s=$('source').value.trim();
 if(words(s).length<5){$('status').textContent='Enter at least five English words or choose a sample.';return}
 try{
  if(teacher){labels.forEach((_,i)=>show(i,s));button($('result'),'Print reading sheets',()=>window.print())}
  else show(level,s);
  $('result').focus({preventScroll:true});$('result').scrollIntoView()
 }catch(err){$('result').replaceChildren();$('status').textContent=err.message}
};
window.addEventListener('pagehide',stop);
