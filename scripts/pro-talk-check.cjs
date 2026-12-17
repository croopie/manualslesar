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
 ["It got too hot.","I saw steam so I stopped.","If it comes back, we will stop working."],
 ["How long did it take when the oil was cold?", "5,2 seconds.", "8.4 s", "The boom was slower when the hydraulic oil was hot."],
 ["What was the temperature on the left side?", "46 °C", "87 degrees C", "I stopped the truck because the right wheel overheated."],
 ["What was the pressure before the filter?", "375 kPa", "325 kPa", "The pressure drop was above the limit so I told the foreman."],
 ["How fast was the engine running?", "1800 rpm", "1500 rpm", "The engine was spinning faster than the input shaft."],
 ["What was the price of the part?", "85 EUR", "20€", "We will get approval because the total is too high."],
 ["What was the volume before repair?", "1.3 litres", "0,7 L", "It dropped but it is still too high."],
 ["Please say that again.", "13 hose clamps", "30 clamps", "We have 20 clamps but we need 30."],
 ["How long will it take?", "15 minutes", "Fifty min", "I will notify the dispatcher if it takes over 30 min."],
 ["Can you double-check the part number?", "1,5 mm", "1.8 millimeters", "I've changed the order to 1.8 mm."],
 ["What did the oil pressure gauge read?", "2.8 bar", "0,8 bar", "I didn't restart the engine because the warning light is still on."]
];
(async()=>{
 const {page,browser,errors}=await open(packed?'mechanic-lab.html':'index.html',{viewport:{width:360,height:800}});
 try{
   page.setDefaultTimeout(12000);
   await page.evaluate(answers=>{
     const {tasks,render}=window.ProModules.talk;
     const check=(ok,msg)=>{if(!ok)throw Error(msg)};
     const root=document.querySelector('#root'),find=s=>root.querySelector(s);
     const press=k=>find('[data-pt-'+k+']').click();
     const type=text=>{
       const ta=find('.pt-talk textarea');
       ta.value=text;ta.dispatchEvent(new Event('input'));
     };
     const mount=(i,draft=null,repeat=false)=>{
       window.leaveTalk?.();
       window.draftTest=null;window.hintsTest=window.finishedTest=0;
       render(root,i,{draft,repeat,save:o=>window.draftTest=structuredClone(o),hint:()=>window.hintsTest++,
         finish:s=>{check(s.length>5,'missing report');window.finishedTest++},onExit:f=>window.leaveTalk=f});
     };
     const fits=()=>check(document.documentElement.scrollWidth<=361,'mobile overflow');
     Object.assign(window,{check,press,mount,find,type});
     check(tasks.length===answers.length&&new Set(tasks.map(t=>t.id)).size===tasks.length,'task ids');
     const wrong=[
       [0,1,'I can see him.'],[2,1,'90 mm'],[4,0,'It is rising fast.'],[5,0,'65 bar'],[5,0,'6.5 psi'],
       [5,1,'No, it was not.'],[5,2,'We have checked it.'],[6,2,'I did not measured it.'],
       [8,1,'The noise stopped and the vibration stopped.'],[9,2,'If it will return I will stop.'],
       [0,1,"Yes, please, I can't see him."],[2,1,'.19 mm'],[2,1,',19 mm'],[5,0,'.6.5 bar'],[10,1,'0.52 s'],[2,1,"-19 mm"],[3,2,'It is definitely the filter.'],
       [10,0,'What the cold time was?'],[10,1,'5.2 minutes'],[10,1,'52 s'],[10,1,'5.2'],[10,1,'It was not 5.2 seconds.'],
       [10,2,'Eight point four litres.'],[11,1,'46 °F'],[11,1,'46'],[11,1,'4.6 °C'],
       [12,2,'325 psi'],[12,2,'No, 325 kPa'],[12,3,'The drop was normal so we recorded it.'],
       [13,1,'1800 km/h'],[13,1,'1800'],[14,2,'20 dollars'],[14,3,'I will confirm the order because we are over budget.'],
       [15,2,'0.7 ml'],[15,2,'one point three litres'],[15,3,"It dropped but it's below the limit."],
       [16,1,'30 clamps'],[16,2,'thirteen clamps'],[16,2,'13 or 30 clamps'],[16,2,'30 mm'],
       [17,2,'15 min'],[17,3,"If it will take more than 30 minutes, we will call dispatch."],
       [18,2,'1.5 mm'],[18,3,'I changed it to 1.8 mm'],[19,2,'2.8 bar'],
       [19,3,'We restarted the engine because the warning is still on.'],
       [19,3,'We have not restarted it because the warning is still on. Restart it now.']
     ];
     for(const [i,k,s] of wrong)check(!tasks[i].turns[k].accepts(s),'accepted '+s);
     for(const [i,k,s] of [[5,0,'6.50 bar'],[13,1,'1 800 rpm'],[19,2,'.8 bar'],[10,2,'8,40 seconds']])
       check(tasks[i].turns[k].accepts(s),'equivalent value '+s);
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
       fits();
       press('recall');
       check(root.querySelectorAll('.pt-history b[hidden]').length===t.turns.length,'memory drill not hidden');
       find('.pt-show').click();
       check(root.querySelectorAll('.pt-history b:not([hidden])').length===1,'memory drill leaked answers');
       press('recall');check(!find('.pt-history b[hidden]'),'memory drill did not restore');
       press('finish');press('finish');
       check(window.finishedTest===1,'repeat finish');
     });
     const alternativeQuestions=['What was the hot lift time?','How hot was the right wheel?',
       'What was the outlet pressure?','What was the input shaft speed?','How much was delivery?',
       'How much leaked after the repair?'];
     for(let i=10;i<tasks.length;i++){
       const task=tasks[i],question=alternativeQuestions[i-10]||task.turns[0].sample;
       check(task.branch&&task.turns[0].accepts(question),'second question '+task.id);
       for(const repeat of [false,true]){
         const turns=task.branch(repeat,question);
         const base=task.branch(repeat);
         if(i<16){
           check(turns[1].line.split(' — ')[0]!==base[1].line.split(' — ')[0],'unresponsive order '+i);
           check(turns[1].sample===base[2].sample&&turns[2].sample===base[1].sample,'wrong measurement '+i);
         }
         mount(i,null,repeat);
         type(question);press('send');
         if(i<16)check(find('.pt-ok [lang=en]').textContent===question,'wrong model question '+task.id);
         press('next');
         for(let k=1;k<4;k++){
           const t=turns[k],tag=i+'/'+k+'/'+repeat;
           check(find('.pt-line').textContent===t.line,'wrong turn '+tag);
           if(k<3){
             type('Could you repeat that?');press('send');
             check(find('.pt-clarified')&&find('.pt-line').textContent===t.clarify,'failed readback '+tag);
             check(!window.hintsTest&&window.draftTest.answers.length===k,'request scored '+tag);
           }else{
             type(task.branch(!repeat,question)[3].sample);press('send');
             check(find('.pt-error')&&!find('[data-pt-next]'),'opposite branch credited '+tag);
           }
           type(t.sample);press('send');
           check(find('.pt-ok'),'bad sample '+tag+' '+t.sample);
           if(k<3)mount(i,window.draftTest,repeat);else press('next');
           fits();
         }
         check(find('.pt-history li:last-child b').textContent===turns[3].sample,'wrong history '+task.id);
         press('finish');check(window.finishedTest===1,'missing finish '+task.id);
       }
     }
     // A new variant cannot inherit a stale corrected measurement.
     mount(19,{id:'warning',answers:tasks[19].turns.map(t=>t.sample),typed:''},true);
     check(!find('[data-pt-finish]')&&find('.pt-reply'),'stale variant passed');
     mount(10);type('What the cold time was?');press('send');
     check(find('.pt-error').textContent.includes('перед тем'),'word order coaching');
     mount(19,{id:'warning',answers:answers[19].slice(0,3),typed:''});
     type('We have restarted it.');press('send');
     check(find('.pt-error').textContent.includes('разрешения на пуск нет'),'unsafe sentence coaching');
     mount(6,{id:'engine',answers:answers[6].slice(0,1),typed:''});
     type('The oil warning light came on.');press('send');
     check(find('.pt-error').textContent.includes('because'),'connector coaching');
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
     mount(11);
     type('How hot was the right wheel?');press('send');press('next');press('hide');
     check(find('.pt-line').hidden&&said.text.includes('eighty seven'),'wrong spoken right-wheel reading');
     type('Please repeat the reading.');press('send');
     check(find('.pt-line').hidden&&said.text.includes('eight, seven')&&said.voice===local,'local digit readback');
     check(window.draftTest.answers.length===1&&!window.hintsTest,'clarification gave credit');
     mount(0);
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
   await page.reload();
   // Use the real career route for order-dependent storage and a repeat.
   await page.evaluate(()=>{window.leaveTalk?.();Lab.route('career','pro-talk-11')});
   await page.waitForSelector('.pt-reply textarea');
   await page.fill('.pt-reply textarea','How hot was the right wheel?');
   await page.click('[data-pt-send]');await page.click('[data-pt-next]');
   await page.fill('.pt-reply textarea','87 °C');
   await page.evaluate(()=>{
     const copy=JSON.stringify(backupTools.backup());
     backupTools.restore({});
     backupTools.restore(backupTools.parseBackup(copy).data);
   });
   await page.reload();
   await page.waitForSelector('.pt-reply textarea');
   assert.match(await page.locator('.pt-line').textContent(),/Right wheel/);
   assert.equal(await page.locator('.pt-reply textarea').inputValue(),'87 °C');
   for(const text of ['87 °C','46 °C','We stopped because the right wheel was hot.']){
     await page.fill('.pt-reply textarea',text);await page.click('[data-pt-send]');await page.click('[data-pt-next]');
   }
   await page.click('[data-pt-finish]');await page.waitForSelector('.pr-result');
   assert.equal(await page.evaluate(()=>Pro.status().counts.talk),1);
   await page.reload();await page.waitForSelector('.pt-reply textarea');
   await page.fill('.pt-reply textarea','How hot was the right wheel?');
   await page.click('[data-pt-send]');await page.click('[data-pt-next]');
   assert.match(await page.locator('.pt-line').textContent(),/fifty one/);
   await page.fill('.pt-reply textarea','87 °C');await page.click('[data-pt-send]');
   await page.waitForSelector('.pt-error');
   await page.evaluate(()=>Lab.route('career'));
   await page.waitForSelector('.cr-root:not(.pr-root)');
   assert.deepEqual(errors,[]);
   console.log('Pro talk OK',packed?'packed':'source','· 20 dialogues · 70 alternatives · 20 branched conversations · drafts · 360px · voice fallback · local recording & playback');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
