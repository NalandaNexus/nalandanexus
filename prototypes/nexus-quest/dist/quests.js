"use strict";
// Share the same content model between the Quest Manager and the game runner.
(function(root){
 const key="nalanda-quest-library-v1";
 const seed={id:"alphabet",title:"Alphabet Adventure",stage:"PRARAMBH",subject:"English & Communication",lesson:"Alphabets",next:"Greetings & Introductions",badge:"Alphabet Master",xp:100,pass:80,date:"2026-12-21",status:"Published",video:"",revision:1,questions:[
 {name:"Letter order",letter:"A",q:"Which letter comes after G?",options:["F","H","I","J"],answer:1,explain:"G is followed by H."},
 {name:"Vowel grove",letter:"E",q:"Which of these letters is a vowel?",options:["B","D","E","T"],answer:2,explain:"The vowels are A, E, I, O and U."},
 {name:"Sequence bridge",letter:"N",q:"Complete the sequence: L, M, __, O",options:["P","K","Q","N"],answer:3,explain:"The alphabet runs L, M, N, O."},
 {name:"Case ruins",letter:"R",q:"Which is the lowercase form of R?",options:["r","p","n","b"],answer:0,explain:"Uppercase R matches lowercase r."},
 {name:"Final shrine",letter:"Z",q:"How many letters are in the English alphabet?",options:["24","25","26","28"],answer:2,explain:"There are 26 letters, from A to Z."}]};
 const copy=o=>JSON.parse(JSON.stringify(o));
 const stages=["PRARAMBH","GARUD","YODDHA"],subjects=["English & Communication","Computer Skills","Cybersecurity"];
 function validate(x){
   if(!x||typeof x!=="object")throw Error("Import must contain a quest object.");
   const string=(v,label,max=160)=>{if(typeof v!=="string"||!v.trim()||v.length>max)throw Error(label+" must be 1–"+max+" characters.");return v.trim()};
   const clean={title:string(x.title,"Title"),stage:string(x.stage,"Stage"),subject:string(x.subject,"Subject"),lesson:string(x.lesson,"Lesson"),next:string(x.next,"Next lesson"),badge:string(x.badge,"Badge",80),xp:Number(x.xp),pass:Number(x.pass),date:string(x.date,"Release date"),status:x.status||"Draft",video:typeof x.video==="string"?x.video.trim():""};
   if(!stages.includes(clean.stage)||!subjects.includes(clean.subject))throw Error("Select a valid stage and subject.");
   if(![20,40,60,80,100].includes(clean.pass)||!Number.isInteger(clean.xp)||clean.xp<0||clean.xp>10000)throw Error("Invalid passing score or XP.");
   if(!/^\d{4}-\d{2}-\d{2}$/.test(clean.date)||Number.isNaN(Date.parse(clean.date)))throw Error("Choose a valid release date.");
   if(!["Draft","Published","Archived"].includes(clean.status))throw Error("Invalid status.");
   if(clean.video){try{const u=new URL(clean.video);if(u.protocol!=="https:"||!["youtube.com","www.youtube.com","youtu.be","www.youtube-nocookie.com"].includes(u.hostname))throw Error()}catch{throw Error("Use a valid HTTPS YouTube URL or leave the field blank.")}}
   if(!Array.isArray(x.questions)||x.questions.length!==5)throw Error("The adventure template needs exactly five questions.");
   clean.questions=x.questions.map((q,i)=>{if(!q||!Array.isArray(q.options)||q.options.length!==4||!Number.isInteger(Number(q.answer))||Number(q.answer)<0||Number(q.answer)>3)throw Error("Shrine "+(i+1)+": enter four options and a correct answer.");
     const options=q.options.map((v,j)=>string(v,"Option "+(j+1),120));
     if(new Set(options).size!==4)throw Error("Shrine "+(i+1)+": answer options must be distinct.");
     return {name:string(q.name||"Shrine "+(i+1),"Shrine name",28),letter:string(q.letter||String(i+1),"Shrine symbol",2),q:string(q.q,"Question",200),options,answer:Number(q.answer),explain:string(q.explain,"Explanation",240)}});
   return clean;
 }
 function list(){try{const raw=JSON.parse(localStorage.getItem(key));if(Array.isArray(raw))return raw}catch{}return [copy(seed)]}
 function save(data){localStorage.setItem(key,JSON.stringify(data))}
 function today(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}
 function state(q){return q.status==="Published"?(q.date>today()?"Scheduled":"Published"):q.status}
 function get(id){return list().find(x=>x.id===id)}
 root.NexusQuests={seed,copy,validate,list,save,today,state,get,stages,subjects};
})(typeof window!=="undefined"?window:globalThis);
