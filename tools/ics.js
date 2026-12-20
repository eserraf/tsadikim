// Calendrier d'abonnement des grandes hilloulot (deux ans à partir d'aujourd'hui), même calcul que l'appli.
// À relancer une fois par an : node tools/ics.js
const fs=require('fs');
const d=JSON.parse(fs.readFileSync(require('path').join(__dirname,'..','tsadikim.json'),'utf8'));
const URL0='https://eserraf.github.io/tsadikim/';
const FRM={Tishri:'Tichri',Heshvan:'Heshvan',Kislev:'Kislev',Tevet:'Tevet',Shevat:'Chevat',Adar:'Adar','Adar I':'Adar I','Adar II':'Adar II',Nisan:'Nissan',Iyar:'Iyar',Sivan:'Sivan',Tamuz:'Tamouz',Av:'Av',Elul:'Eloul'};
const HF=new Intl.DateTimeFormat('en-u-ca-hebrew',{day:'numeric',month:'long',year:'numeric'});
const heb=dt=>{const p=HF.formatToParts(dt),g=t=>p.find(x=>x.type==t)?.value;return{d:+g('day'),m:g('month'),y:+g('year')}};
const pad=n=>String(n).padStart(2,'0'),ymd=dt=>dt.getFullYear()+pad(dt.getMonth()+1)+pad(dt.getDate());
const mMatch=(hm,m)=>m==hm||(m=='Adar'&&/^Adar/.test(hm))||(hm=='Adar'&&m=='Adar II');
const T0=new Date();T0.setHours(0,0,0,0);
const CAL=[];for(let i=0;i<731;i++){const dt=new Date(T0);dt.setDate(dt.getDate()+i);CAL.push({dt,...heb(dt)})}
function dates(s){const out=[],yrs=new Map();for(const e of CAL){if(!mMatch(s.hm,e.m))continue;let y=yrs.get(e.y);if(!y){y={has:0,d29:null};yrs.set(e.y,y)}if(e.d==s.hd){y.has=1;out.push(e.dt)}else if(s.hd==30&&e.d==29)y.d29=e.dt}if(s.hd==30)for(const y of yrs.values())if(!y.has&&y.d29)out.push(y.d29);return out.sort((a,b)=>a-b)}
const esc=t=>String(t).replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n');
function fold(l){const res=[];let cur='',n=0,lim=75;for(const ch of l){const b=Buffer.byteLength(ch);if(n+b>lim){res.push(cur);cur='';n=0;lim=74}cur+=ch;n+=b}res.push(cur);return res.join('\r\n ')}
const place=s=>s.p&&s.p!=s.c?s.p+', '+s.c:s.c;
const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tsadikim//Hilloulot//FR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Grandes hilloulot','X-WR-CALDESC:'+esc('Les hilloulot des tsadikim les plus connus, d’après l’appli Tsadikim.'),'REFRESH-INTERVAL;VALUE=DURATION:P7D','X-PUBLISHED-TTL:P7D'];
let n=0;
for(const s of d){if(!s.hd||!(s.v||s.sl>=8))continue;for(const dt of dates(s)){const e=new Date(dt);e.setDate(e.getDate()+1);n++;
  L.push('BEGIN:VEVENT','UID:'+s.id+'-'+ymd(dt)+'@tsadikim','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+ymd(dt),'DTEND;VALUE=DATE:'+ymd(e),'SUMMARY:'+esc('Hilloula · '+s.n),
  'DESCRIPTION:'+esc(s.hd+' '+FRM[s.hm]+(s.hn?' · '+s.hn:'')+' · '+place(s)+'. La hilloula commence la veille au coucher du soleil.\n'+URL0+'#'+s.id),
  'LOCATION:'+esc(place(s)),'GEO:'+s.lat+';'+s.lng,'TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc('Ce soir commence la hilloula de '+s.n),'TRIGGER:-PT6H','END:VALARM','END:VEVENT')}}
L.push('END:VCALENDAR');
fs.writeFileSync(require('path').join(__dirname,'..','hilloulot.ics'),L.map(fold).join('\r\n')+'\r\n');
console.log('events',n,'tsadikim',d.filter(s=>s.hd&&(s.v||s.sl>=8)).length);
