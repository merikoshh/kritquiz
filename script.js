const db=JSON.parse(document.querySelector('#data').textContent),main=document.querySelector('main'),key='kriterial-30-v1'
let s,ctx,sound=true
try{s=JSON.parse(localStorage.getItem(key));sound=s?.sound??true}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({...s,sound}))}catch{}}
function fx(type){
 if(!sound)return
 try{
 ctx??=new AudioContext()
 ctx.resume()
 const [a,b,d]=({tap:[650,310,.06],yes:[520,1140,.22],no:[220,85,.23],end:[330,1550,.65]})[type]
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d)
 g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g).connect(ctx.destination);o.start();o.stop(t+d)
 }catch{}
}
function shuffle(){
 let a=[0,1,2,3,4]
 for(let i=4;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function begin(ids){
 s={ids,order:ids.map(shuffle),answers:[],i:0,score:0,right:0,wrong:0,run:0,best:0}
 save();play()
}
function screen(html){
 main.innerHTML=html
 scrollTo(0,0)
}
function action(label,fn,cls=''){
 const b=document.createElement('button')
 b.textContent=label;b.className=cls;b.onclick=()=>{fx('tap');fn()}
 main.querySelector('footer').append(b)
 return b
}
function partOfQuiz(){return Math.floor((s.ids[0]-1)/30)}
function startPart(k){begin(db.slice(k*30,k*30+30).map(q=>q.id))}
function parts(){
 screen('<section><h1>Бөлімді таңдаңыз</h1><footer></footer></section>')
 for(let k=0;k<10;k++)action((k+1)+'-бөлім · '+(30*k+1)+'–'+(30*k+30),()=>startPart(k))
}
function home(){
 screen('<section class="home"><div class="art" aria-hidden="true"><i></i><i></i><i></i><b>✦</b><b>✦</b></div><h1>Критериалды бағалау</h1><p>300 сұрақ</p><footer></footer></section>')
 if(s){action('Жалғастыру',play,'primary');action('Бөлімді таңдау',parts)}
 else action('Куизді бастау',parts,'primary')
}
function play(){
 const {i,ids,answers}=s,n=ids.length
 if(i===n)return results()
 const q=db[ids[i]-1]
 screen('<header><strong>'+(i+1)+'/'+n+'</strong><span>★ '+s.score+' ұпай</span><span>🔥 Қатарынан '+s.run+'</span><button></button></header><div class="track"><div></div></div><article><h2></h2><div class="answers"></div></article><div role="status"></div><footer></footer>')
 const $=sel=>main.querySelector(sel),mute=$('header button'),box=$('.answers')
 function icon(){mute.textContent=sound?'🔊':'🔇';mute.title=sound?'Дыбысты өшіру':'Дыбысты қосу';mute.setAttribute('aria-label',mute.title)}
 icon();mute.onclick=()=>{sound=!sound;icon();save();fx('tap')}
 $('h2').textContent=q.question
 const progress=()=>$('.track div').style.width=100*answers.length/n+'%'
 progress()
 for(const id of s.order[i]){
 const b=document.createElement('button')
 b.textContent=q.options[id];box.append(b)
 b.onclick=()=>{
 if(answers.length>i)return
 answers.push(id)
 if(id===q.correctIndex){s.right++;s.score+=100;s.best=Math.max(s.best,++s.run)}
 else{s.wrong++;s.run=0}
 save();feedback(true)
 }
 }
 function feedback(fresh){
 const ok=answers[i]===q.correctIndex
 Array.from(box.children).forEach((b,j)=>{
 b.disabled=true
 const id=s.order[i][j]
 b.className=id===q.correctIndex?'yes':id===answers[i]?'no':'dim'
 })
 $('header span').textContent='★ '+s.score+' ұпай'
 $('header span:last-of-type').textContent='🔥 Қатарынан '+s.run
 progress()
 $('[role=status]').textContent=ok?'Дұрыс!':'Қате жауап'
 action(i+1===n?'Нәтижені көру':'Келесі сұрақ',()=>{s.i++;save();if(s.i===n)fx('end');play()},'primary')
 if(fresh){
 fx(ok?'yes':'no')
 if(ok){
 if([3,5,10].includes(s.run))$('header span:last-of-type').className='pop'
 for(let k=0;k<28;k++){
 let c=document.createElement('em');c.style.cssText='left:'+Math.random()*97+'%;background:hsl('+Math.random()*360+' 95% 70%);animation-delay:'+Math.random()*.25+'s'
 main.append(c);setTimeout(()=>c.remove(),1600)
 }
 }else $('.no').classList.add('shake')
 }
 }
 if(answers.length>i)feedback(false)
}
function results(){
 const n=s.ids.length
 screen('<section><h1>Куиз аяқталды!</h1><h2>'+ +(100*s.right/n).toFixed(2)+'%</h2><div class="stats">'+
 ['Жалпы сұрақ саны','Дұрыс жауаптар','Қате жауаптар','Жалпы ұпай','Ең ұзақ дұрыс жауаптар қатары'].map((l,i)=>'<p>'+l+' <b>'+[n,s.right,s.wrong,s.score+' / '+n*100,s.best][i]+'</b></p>').join('')+'</div><footer></footer></section>')
 action('Қателерді қайталау',()=>begin(s.ids.filter((id,i)=>s.answers[i]!==db[id-1].correctIndex)),'primary').disabled=!s.wrong
 action('Жауаптарды қарау',review);action('Қайта бастау',()=>startPart(partOfQuiz()))
 if(partOfQuiz()<9)action('Келесі бөлім',()=>startPart(partOfQuiz()+1),'primary')
 action('Бөлімді таңдау',parts)
}
function review(){
 screen('<footer></footer>')
 action('Нәтижеге оралу',results)
 s.ids.forEach((id,i)=>{
 const q=db[id-1],a=s.answers[i],el=document.createElement('section')
 el.innerHTML='<h3></h3><p></p><p></p>'
 el.children[0].textContent=id+'. '+q.question
 el.children[1].textContent='Сіздің жауабыңыз — '+q.options[a]
 el.children[1].style.color=a===q.correctIndex?'#78ffcb':'#ffabb7'
 el.children[2].textContent='Дұрыс жауап — '+q.options[q.correctIndex]
 main.append(el)
 })
}
home()