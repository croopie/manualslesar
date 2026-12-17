'use strict';
const {open}=require('./browser.cjs');
const assert=require('node:assert/strict');
const packed=process.argv.includes('--packed');
const replies=[
 ["I'm behind the fence.", "I can't see the driver.", "Could you get the foreman, please?"],
 ["Which one?", "The air filter.", "It's inside the blue box."],
 ["Can you say that again?", "19 mm","We've got two."],
 ["We found some oil.", "Under the motor.", "I'm not sure yet."],
 ["It's going up slowly.", "When the oil gets warm.", "It works fine."],
 ["6,5 bar.", "Yes, it was.", "We haven't checked the compressor yet."],
 ["I stopped the truck.", "We stopped the engine because the oil warning light came on.", "I didn't measure the pressure."],
 ["The noise began yesterday.", "In 3rd gear.", "It was climbing a hill."],
 ["They changed the wheel.", "The noise stopped but the truck still vibrates.", "I'll report it to the supervisor."],
 ["It got too hot.","I saw steam so I stopped.","If it comes back, we will stop working."]
];
(async()=>{
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html',{viewport:{width:360,height:800}});
 try{
   await page.evaluate(answers=>{
     const {tasks,render}=window.ProModules.talk;
     const check=(ok,msg)=>{if(!ok)throw Error(msg)};
     const root=document.querySelector('#root'),find=s=>root.querySelector(s);
     const press=k=>find('[data-pt-'+k+']').click();
     const type=text=>{
       const ta=find('.pt-talk textarea');
       ta.value=text;ta.dispatchEvent(new Event('input'));
     };
     const mount=(i,draft=null)=>{
       window.leaveTalk?.();
       window.draftTest=null;window.hintsTest=window.finishedTest=0;
       render(root,i,{draft,save:o=>window.draftTest=structuredClone(o),hint:()=>window.hintsTest++,
         finish:s=>{check(s.length>5,'missing report');window.finishedTest++},onExit:f=>window.leaveTalk=f});
     };
     const fits=()=>check(document.documentElement.scrollWidth<=361,'mobile overflow');
     Object.assign(window,{check,press,mount,find,type});
     check(tasks.length===answers.length&&new Set(tasks.map(t=>t.id)).size===tasks.length,'task ids');
     const wrong=[
       [0,1,'I can see him.'],[2,1,'90 mm'],[4,0,'It is rising fast.'],[5,0,'65 bar'],[5,0,'6.5 psi'],
       [5,1,'No, it was not.'],[5,2,'We have checked it.'],[6,2,'I did not measured it.'],
       [8,1,'The noise stopped and the vibration stopped.'],[9,2,'If it will return I will stop.']
     ];
     for(const [i,k,s] of wrong)check(!tasks[i].turns[k].accepts(s),'accepted '+s);
     mount(0,{id:tasks[0].id,answers:['Fake','fake','fake']});
     check(find('.pt-reply'),'bad draft skipped validation');
     for(const key of ['translate','tip','example'])press(key);
     check(window.hintsTest===3&&!find('[data-pt-model]').hidden,'assistance');
     type("I'm behind");
     mount(0,window.draftTest);
     check(find('textarea').value==="I'm behind",'draft lost');
     tasks.forEach((t,i)=>{
       mount(i);
       t.turns.forEach((turn,k)=>{
         const id=t.id+' '+k;
         check(turn.accepts(turn.sample),'bad sample '+id);
         check(!find('[data-pt-finish]')&&!window.finishedTest,'early finish '+id);
         type('Не понимаю');press('send');
         check(find('.pt-error')&&!find('[data-pt-next]'),'bad rejection '+id);
         type(answers[i][k]);press('send');
         check(find('.pt-ok'),'rejected '+answers[i][k]+' '+id);
         check(window.draftTest.answers.length===k+1&&!window.hintsTest,'save '+id);
         fits();
         if(k===0)mount(i,window.draftTest);else press('next');
       });
       fits();press('finish');press('finish');
       check(window.finishedTest===1,'repeat finish');
     });
   },replies);
   // No real microphone permission or speech service is used in this test.
   await page.evaluate(async()=>{
     const Recorder=window.MediaRecorder;
     const online={localService:false,lang:'en-US'},local={localService:true,lang:'en-GB'};
     const voices=[online,{localService:true,lang:'ru-RU'}];
     let said,requests=0,released=0,mode='deny',grant,deleted=[];
     const set=(o,k,value)=>Object.defineProperty(o,k,{value,configurable:true});
     set(window,'speechSynthesis',Object.assign(new EventTarget(),{getVoices:()=>voices,speak:u=>{said=u},cancel(){}}));
     set(window,'SpeechSynthesisUtterance',class{constructor(text){this.text=text}});
     set(navigator,'mediaDevices',undefined);mount(0);
     check(find('[data-pt-play]').disabled&&find('[data-pt-record]').disabled,'unavailable audio');
     check(find('textarea')&&!find('.pt-line').hidden,'missing text alternative');
     voices.push(local);speechSynthesis.dispatchEvent(new Event('voiceschanged'));press('hide');
     check(find('.pt-line').hidden&&said.voice===local&&said.text===find('.pt-line').textContent,'local voice');
     said.onerror();check(!find('.pt-line').hidden,'missing fallback on voice error');
     set(navigator,'mediaDevices',{getUserMedia:async cfg=>{
       requests++;check(cfg.audio&&!cfg.video,'capture scope');
       if(mode==='deny')throw Error('denied');
       const stream={getTracks:()=>[{stop(){released++}}]};
       if(mode==='wait')await new Promise(resolve=>{grant=resolve});
       return stream;
     }});
     set(window,'MediaRecorder',class{
       constructor(stream){this.stream=stream}
       start(){this.state='recording'}
       stop(){this.state='inactive';this.ondataavailable?.({data:new Blob(['demo'],{type:'audio/webm'})});this.onstop?.()}
     });
     const revoke=URL.revokeObjectURL.bind(URL);
     URL.revokeObjectURL=s=>{deleted.push(s);revoke(s)};
     const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
     mount(0);check(!requests,'requested mic without click');
     press('record');await tick();
     check(requests===1&&find('[data-pt-status]').textContent.includes('недоступен'),'denied');
     type('Behind the fence.');press('send');press('next');
     press('hide');check(find('.pt-line').hidden,'listening mode');
     mode='ok';press('record');await tick();press('record');
     const src=find('audio').src;
     check(!find('audio').hidden&&src.startsWith('blob:')&&released,'playback');
     type('I cannot see him.');
     check(!JSON.stringify(window.draftTest).includes('blob:'),'audio stored');
     press('delete');check(deleted.includes(src)&&find('audio').hidden,'deletion');
     press('record');await tick();press('record');
     press('send');press('replay');
     check(said.text===window.ProModules.talk.tasks[0].turns[1].sample,'model answer audio');
     press('next');check(deleted.length===2,'retained after progress');
     check(find('.pt-line').hidden&&said.text===find('.pt-line').textContent,'listening mode lost');
     mode='wait';press('record');window.leaveTalk();
     const old=released;grant();await tick();
     check(released>old,'late permission retained');
     mode='ok';mount(0);press('record');await tick();
     const prev=released;window.leaveTalk();check(released>prev,'exit kept recording');
     // Exercise the browser codec and player with a local synthetic tone.
     set(window,'MediaRecorder',Recorder);
     const ctx=new AudioContext(),tone=ctx.createOscillator();
     const bus=ctx.createMediaStreamDestination();
     tone.connect(bus);tone.start();await ctx.resume();
     set(navigator,'mediaDevices',{getUserMedia:async()=>bus.stream});
     mount(0);press('record');
     await new Promise(resolve=>setTimeout(resolve,250));
     press('record');
     for(let i=0;i<80&&find('audio').readyState<2;i++)await new Promise(resolve=>setTimeout(resolve,25));
     check(find('audio').readyState>=2&&!find('audio').error,'browser cannot play local recording');
     check(!bus.stream.active,'audio track still active');
     const url=find('audio').src;
     window.leaveTalk();check(deleted.includes(url),'recording retained on exit');
     tone.stop();await ctx.close();
   });
   assert.deepEqual(errors,[]);
   console.log('Pro talk OK',packed?'packed':'source','· 10 dialogues · 30 alternatives · drafts · 360px · voice fallback · local recording & playback');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
