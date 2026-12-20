/* Tsadikim · calendrier hébraïque et zmanim, calculés sur le téléphone, sans réseau.
   Dates : arithmétique classique du calendrier hébraïque (molad et reports).
   Fêtes : règles d'Israël et de la diaspora. Paracha : table des 14 types d'années.
   Soleil : algorithme de la NOAA (au niveau de la mer). */
(function(G){
'use strict';
const D=864e5,R=Math.PI/180,M6=6e4;
const mod=(a,b)=>((a%b)+b)%b;

/* ---------- jours civils : numéro de jour depuis le 1er janvier 1970 ---------- */
const dnOf=(y,m,d)=>Math.round(Date.UTC(y,m-1,d)/D);
const civil=dn=>{const t=new Date(dn*D);return{y:t.getUTCFullYear(),m:t.getUTCMonth()+1,d:t.getUTCDate()}};
const dow=dn=>mod(dn+4,7); // 0 dimanche … 6 chabbat
function todayIn(tz){
  try{const p=new Intl.DateTimeFormat('en-CA',{timeZone:tz||undefined,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()),g=t=>+p.find(x=>x.type==t).value;return dnOf(g('year'),g('month'),g('day'))}
  catch(e){const t=new Date();return dnOf(t.getFullYear(),t.getMonth()+1,t.getDate())}
}

/* ---------- calendrier hébraïque ---------- */
function d1(y){const m=Math.floor((235*y-234)/19),p=12084+13753*m;let d=m*29+Math.floor(p/25920);if(mod(3*(d+1),7)<3)d++;return d}
function d2(y){const l=d1(y-1),p=d1(y),n=d1(y+1);return n-p==356?2:p-l==382?1:0}
const EP=347998-2440588,RHC=new Map();
function rh(y){let v=RHC.get(y);if(v==null){v=EP+d1(y)+d2(y);RHC.set(y,v)}return v}
const leap=y=>mod(7*y+1,19)<7;
const ylen=y=>rh(y+1)-rh(y);
function mlen(y,m){ // 1 Nissan … 6 Eloul, 7 Tichri … 12 Adar (Adar I), 13 Adar II
  if(m==2||m==4||m==6||m==10||m==13)return 29;
  if(m==12&&!leap(y))return 29;
  if(m==8&&ylen(y)%10!=5)return 29;
  if(m==9&&ylen(y)%10==3)return 29;
  return 30;
}
const ORD=y=>leap(y)?[7,8,9,10,11,12,13,1,2,3,4,5,6]:[7,8,9,10,11,12,1,2,3,4,5,6];
function toH(dn){
  let y=Math.floor((dn-EP)/365.2468)+1;
  while(rh(y)>dn)y--;while(rh(y+1)<=dn)y++;
  let s=rh(y);
  for(const m of ORD(y)){const L=mlen(y,m);if(dn<s+L)return{y,m,d:dn-s+1,ml:L};s+=L}
}
function fromH(y,m,d){let s=rh(y);for(const k of ORD(y)){if(k==m)return s+d-1;s+=mlen(y,k)}return null}
const MK={1:'Nisan',2:'Iyar',3:'Sivan',4:'Tamuz',5:'Av',6:'Elul',7:'Tishri',8:'Heshvan',9:'Kislev',10:'Tevet',11:'Shevat',13:'Adar II'};
const mKey=(y,m)=>m==12?(leap(y)?'Adar I':'Adar'):MK[m];
const MFR={Tishri:'Tichri',Heshvan:'Heshvan',Kislev:'Kislev',Tevet:'Tevet',Shevat:'Chevat',Adar:'Adar','Adar I':'Adar I','Adar II':'Adar II',Nisan:'Nissan',Iyar:'Iyar',Sivan:'Sivan',Tamuz:'Tamouz',Av:'Av',Elul:'Eloul'};
const MHE={Tishri:'תשרי',Heshvan:'חשון',Kislev:'כסלו',Tevet:'טבת',Shevat:'שבט',Adar:'אדר','Adar I':'אדר א׳','Adar II':'אדר ב׳',Nisan:'ניסן',Iyar:'אייר',Sivan:'סיון',Tamuz:'תמוז',Av:'אב',Elul:'אלול'};
function nextM(y,m){const o=ORD(y),i=o.indexOf(m);return i<o.length-1?{y,m:o[i+1]}:{y:y+1,m:7}}
// nombre en lettres hébraïques : 15 → ט״ו, 5787 → תשפ״ז
function gem(n){
  n=n%1000;let s='';const H=[[400,'ת'],[300,'ש'],[200,'ר'],[100,'ק'],[90,'צ'],[80,'פ'],[70,'ע'],[60,'ס'],[50,'נ'],[40,'מ'],[30,'ל'],[20,'כ'],[10,'י'],[9,'ט'],[8,'ח'],[7,'ז'],[6,'ו'],[5,'ה'],[4,'ד'],[3,'ג'],[2,'ב'],[1,'א']];
  while(n>0){if(n%100==15){s+='טו';n-=15;continue}if(n%100==16){s+='טז';n-=16;continue}for(const [v,c] of H)if(n>=v){s+=c;n-=v;break}}
  return s.length>1?s.slice(0,-1)+'״'+s.slice(-1):s+'׳';
}

/* ---------- fêtes et jours particuliers ----------
   t : yt fête chômée, hm demi-fête, f jeûne, F grand jeûne, f2 jeûne des premiers-nés,
       rh Roch 'Hodech, x jour particulier, mod journée d'Israël, erev veille */
function events(dn,il){
  const {y,m,d,ml}=toH(dn),w=dow(dn),A=leap(y)?13:12,o=[];
  const add=(n,t,he)=>o.push({n,t,he});
  if(m==7){
    if(d<=2)add('Roch Hachana · '+(d==1?'1er':'2e')+' jour','yt','ראש השנה');
    if((d==3&&w!=6)||(d==4&&w==0))add('Jeûne de Guedalia','f','צום גדליה');
    if(d==9)add('Veille de Yom Kippour','erev','ערב יום כיפור');
    if(d==10)add('Yom Kippour','F','יום כיפור');
    if(d==14)add('Veille de Souccot','erev','ערב סוכות');
    if(d==15)add('Souccot · 1er jour','yt','סוכות');
    if(d==16)il?add('Souccot · ’Hol Hamoèd','hm','חול המועד סוכות'):add('Souccot · 2e jour','yt','סוכות');
    if(d>=17&&d<=20)add('Souccot · ’Hol Hamoèd','hm','חול המועד סוכות');
    if(d==21)add('Hochaana Rabba','hm','הושענא רבה');
    if(d==22)add(il?'Chemini Atseret · Sim’hat Torah':'Chemini Atseret','yt',il?'שמיני עצרת · שמחת תורה':'שמיני עצרת');
    if(d==23&&!il)add('Sim’hat Torah','yt','שמחת תורה');
  }
  if(d==30){const n=nextM(y,m),k=mKey(n.y,n.m);add('Roch ’Hodech '+MFR[k],'rh','ראש חודש '+MHE[k])}
  if(d==1&&m!=7){const k=mKey(y,m);add('Roch ’Hodech '+MFR[k],'rh','ראש חודש '+MHE[k])}
  const hk=dn-fromH(y,9,25);
  if(m>=9&&m<=10&&hk>=0&&hk<=7)add('Hanoucca · '+(hk+1)+(hk?'e':'er')+' jour','x','חנוכה');
  if(m==10&&d==10)add('Jeûne du 10 Tevet','f','עשרה בטבת');
  if(m==11&&d==15)add('Tou Bichvat','x','ט״ו בשבט');
  if(m==12&&A==13){if(d==14)add('Pourim Katan','x','פורים קטן');if(d==15)add('Chouchan Pourim Katan','x','שושן פורים קטן')}
  if(m==A){
    if((d==13&&w!=6)||(d==11&&w==4))add('Jeûne d’Esther','f','תענית אסתר');
    if(d==14)add('Pourim','x','פורים');
    if(d==15)add('Chouchan Pourim (Pourim à Jérusalem)','x','שושן פורים');
  }
  if(m==1){
    if((d==14&&w!=6)||(d==12&&w==4))add('Jeûne des premiers-nés','f2','תענית בכורות');
    if(d==14)add('Veille de Pessa’h','erev','ערב פסח');
    if(d==15)add('Pessa’h · 1er jour','yt','פסח');
    if(d==16)il?add('Pessa’h · ’Hol Hamoèd','hm','חול המועד פסח'):add('Pessa’h · 2e jour','yt','פסח');
    if(d>=17&&d<=20)add('Pessa’h · ’Hol Hamoèd','hm','חול המועד פסח');
    if(d==21)add('Pessa’h · 7e jour','yt','שביעי של פסח');
    if(d==22&&!il)add('Pessa’h · 8e jour','yt','אחרון של פסח');
    if((d==27&&w!=5&&w!=0)||(d==26&&w==4)||(d==28&&w==1))add('Yom HaChoah','mod','יום השואה');
  }
  if(m==2){
    const w5=dow(fromH(y,2,5)),[zk,az]=w5==5?[3,4]:w5==6?[2,3]:w5==1?[5,6]:[4,5];
    if(d==zk)add('Yom HaZikaron','mod','יום הזיכרון');
    if(d==az)add('Yom HaAtsmaout','mod','יום העצמאות');
    if(d==14)add('Pessa’h Chéni','x','פסח שני');
    if(d==18)add('Lag BaOmer','x','ל״ג בעומר');
    if(d==28)add('Yom Yeroushalayim','mod','יום ירושלים');
  }
  if(m==3){
    if(d==5)add('Veille de Chavouot','erev','ערב שבועות');
    if(d==6)add(il?'Chavouot':'Chavouot · 1er jour','yt','שבועות');
    if(d==7&&!il)add('Chavouot · 2e jour','yt','שבועות');
  }
  if(m==4&&((d==17&&w!=6)||(d==18&&w==0)))add('Jeûne du 17 Tamouz','f','שבעה עשר בתמוז');
  if(m==5){
    if((d==8&&w!=5)||(d==9&&w==6))add('Veille de Tich’a BeAv','erev','ערב תשעה באב');
    if((d==9&&w!=6)||(d==10&&w==0))add('Tich’a BeAv','F','תשעה באב');
    if(d==15)add('Tou BeAv','x','ט״ו באב');
  }
  if(m==6&&d==29)add('Veille de Roch Hachana','erev','ערב ראש השנה');
  void ml;return o;
}
const isYT=(dn,il)=>events(dn,il).some(e=>e.t=='yt'||(e.t=='F'&&toH(dn).m==7));
const rest=(dn,il)=>dow(dn)==6||isYT(dn,il);
// bougies de Hanoucca allumées ce soir (0 si aucune)
function hanukkahTonight(dn){const {y,m}=toH(dn);if(m!=9&&m!=10)return 0;const k=dn-fromH(y,9,25);return k>=-1&&k<=6?k+2:0}

/* ---------- paracha : table par type d'année (jour de Roch Hachana, longueur), diaspora puis Israël ----------
   n = paracha n (0 Béréchit … 53 Vezot Haberakha), n+100 = paracha n jointe à la suivante, -1 = lecture de fête */
const PAR=[['Béréchit','בראשית'],['Noa’h','נח'],['Lekh Lekha','לך לך'],['Vayéra','וירא'],['’Hayé Sarah','חיי שרה'],['Toledot','תולדות'],['Vayétsé','ויצא'],['Vayichla’h','וישלח'],['Vayéchev','וישב'],['Mikets','מקץ'],['Vayigach','ויגש'],['Vay’hi','ויחי'],['Chemot','שמות'],['Vaéra','וארא'],['Bo','בא'],['Bechala’h','בשלח'],['Yitro','יתרו'],['Michpatim','משפטים'],['Terouma','תרומה'],['Tetsavé','תצוה'],['Ki Tissa','כי תשא'],['Vayakhel','ויקהל'],['Pekoudé','פקודי'],['Vayikra','ויקרא'],['Tsav','צו'],['Chemini','שמיני'],['Tazria','תזריע'],['Metsora','מצורע'],['A’haré Mot','אחרי מות'],['Kedochim','קדושים'],['Emor','אמור'],['Behar','בהר'],['Be’houkotaï','בחוקותי'],['Bamidbar','במדבר'],['Nasso','נשא'],['Beha’alotekha','בהעלותך'],['Chela’h Lekha','שלח לך'],['Kora’h','קרח'],['’Houkat','חוקת'],['Balak','בלק'],['Pin’has','פינחס'],['Matot','מטות'],['Masse’é','מסעי'],['Devarim','דברים'],['Vaèt’hanan','ואתחנן'],['Ekev','עקב'],['Reé','ראה'],['Choftim','שופטים'],['Ki Tetsé','כי תצא'],['Ki Tavo','כי תבוא'],['Nitsavim','נצבים'],['Vayélekh','וילך'],['Haazinou','האזינו'],['Vezot Haberakha','וזאת הברכה']];
const PT={"1353":[[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,25,126,128,30,131,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,150],[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,25,126,128,30,131,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,150]],"1355":[[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,25,126,128,30,131,33,-1,34,35,36,37,138,40,141,43,44,45,46,47,48,49,150],[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,25,126,128,30,131,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,150]],"1383":[[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,-1,28,29,30,31,32,33,-1,34,35,36,37,138,40,141,43,44,45,46,47,48,49,150],[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,-1,28,29,30,31,32,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,150]],"1385":[[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,-1,-1,28,29,30,31,32,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,50],[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,-1,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50]],"2354":[[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,25,126,128,30,131,33,-1,34,35,36,37,138,40,141,43,44,45,46,47,48,49,150],[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,25,126,128,30,131,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,150]],"2384":[[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,-1,-1,28,29,30,31,32,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,50],[51,52,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,-1,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50]],"4354":[[52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,-1,25,126,128,30,131,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,50],[52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,25,126,128,30,31,32,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,50]],"4355":[[52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,-1,25,126,128,30,131,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,50],[52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,-1,25,126,128,30,131,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,50]],"4383":[[52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,-1,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50],[52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,-1,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50]],"4385":[[52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,-1,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,150],[52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,-1,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,150]],"6353":[[-1,52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,25,126,128,30,131,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,50],[-1,52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,25,126,128,30,131,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,50]],"6355":[[-1,52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,25,126,128,30,131,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,150],[-1,52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,121,23,24,-1,25,126,128,30,131,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,150]],"6383":[[-1,52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,-1,28,29,30,31,32,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,150],[-1,52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,-1,28,29,30,31,32,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,150]],"6385":[[-1,52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,-1,28,29,30,31,32,33,-1,34,35,36,37,138,40,141,43,44,45,46,47,48,49,150],[-1,52,-1,-1,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,-1,28,29,30,31,32,33,34,35,36,37,38,39,40,141,43,44,45,46,47,48,49,150]]};
function parasha(dn,il){ // paracha lue le Chabbat dn (ou le Chabbat qui suit)
  const s=dn+mod(6-dow(dn),7),{y}=toH(s),r=rh(y),f=r+mod(6-dow(r),7),i=(s-f)/7;
  const t=PT&&PT[dow(r)+''+ylen(y)];if(!t)return null;
  const c=t[il?1:0][i];if(c==null)return null;
  if(c<0){const e=events(s,il).find(e=>e.t=='yt'||e.t=='hm'||e.t=='F');return{chag:true,s,n:e?e.n:'Fête',he:e?e.he:''}}
  const a=c%100,two=c>=100;
  return{s,i:two?[a,a+1]:[a],n:two?PAR[a][0]+' – '+PAR[a+1][0]:PAR[a][0],he:two?PAR[a][1]+'–'+PAR[a+1][1]:PAR[a][1]};
}
// chabbatot particuliers (dn doit être un chabbat)
function shabbatName(dn,il){
  const {y,m,d}=toH(dn),A=leap(y)?13:12,o=[],inR=(a,b)=>dn>=a&&dn<=b;
  if(m==7&&d>=3&&d<=9)o.push('Chabbat Chouva');
  const ra=fromH(y,A,1),pu=fromH(y,A,14),rn=fromH(y,1,1),pe=fromH(y,1,15),av=fromH(y,5,9);
  if(inR(ra-6,ra))o.push('Chabbat Chekalim');
  if(inR(pu-7,pu-1))o.push('Chabbat Zakhor');
  if(inR(rn-13,rn-7))o.push('Chabbat Para');
  if(inR(rn-6,rn))o.push('Chabbat Ha’Hodech');
  if(inR(pe-7,pe-1))o.push('Chabbat HaGadol');
  if(inR(av-6,av))o.push('Chabbat ’Hazon');
  if(inR(av+1,av+7))o.push('Chabbat Na’hamou');
  const p=parasha(dn,il);if(p&&!p.chag&&p.i[0]==15)o.push('Chabbat Chira');
  if(events(dn,il).some(e=>e.t=='rh'))o.push('Chabbat Roch ’Hodech');
  else if(events(dn+1,il).some(e=>e.t=='rh'))o.push('Chabbat Ma’har ’Hodech');
  return o;
}
// molad du mois (y, m) : jour de la semaine, heure, minutes et ’halakim (heure de Jérusalem, comptée à la manière traditionnelle)
function molad(y,m){
  const M=Math.floor((235*y-234)/19)+ORD(y).indexOf(m),P=12084+13753*M,days=29*M+Math.floor(P/25920),rem=mod(P,25920);
  // instant : jour EP+days à minuit, moins 12 h, plus rem parts (1 080 parts par heure)
  let h=rem/1080-12,dd=EP+days;while(h<0){h+=24;dd--}
  const hr=Math.floor(h),parts=Math.round((h-hr)*1080),mi=Math.floor(parts/18),ch=parts%18;
  return{dn:dd,dow:dow(dd),h:hr,min:mi,ch};
}
// Chabbat Mevarekhim : le mois qui sera annoncé (sauf Tichri), sinon null
function mevarchim(dn){
  if(dow(dn)!=6)return null;const {y,m}=toH(dn),n=nextM(y,m);if(n.m==7)return null;
  const first=fromH(n.y,n.m,1)-(mlen(y,m)==30?1:0);
  if(first>dn&&first<=dn+7){const k=mKey(n.y,n.m);return{k,fr:MFR[k],he:MHE[k],first,molad:molad(n.y,n.m)}}
  return null;
}

/* ---------- Omer ---------- */
function omer(dn){const {m,d}=toH(dn);return m==1&&d>=16?d-15:m==2?d+15:m==3&&d<=5?d+44:0} // jour du Omer de la date hébraïque (commencée la veille au soir)
function omerText(n,ak){
  const U=['','אחד','שנים','שלשה','ארבעה','חמשה','ששה','שבעה','שמונה','תשעה'];
  const days=n==1?'יום אחד':n==2?'שני ימים':n<=10?['','','','שלשה','ארבעה','חמשה','ששה','שבעה','שמונה','תשעה','עשרה'][n]+' ימים'
    :n<20?(n==11?'אחד':U[n-10])+' עשר יום':(n%10?U[n%10]+' ו':'')+['','','עשרים','שלשים','ארבעים'][Math.floor(n/10)]+' יום';
  const w=Math.floor(n/7),r=n%7;
  const W=w?'שהם '+['','שבוע אחד','שני שבועות','שלשה שבועות','ארבעה שבועות','חמשה שבועות','ששה שבועות','שבעה שבועות'][w]+['',' ויום אחד',' ושני ימים',' ושלשה ימים',' וארבעה ימים',' וחמשה ימים',' וששה ימים'][r]:'';
  const he=ak?'היום '+days+(W?' '+W:'')+' בעומר':'היום '+days+' לעומר'+(W?' '+W:'');
  const fr='Aujourd’hui, '+(n==1?'un jour':n+' jours')+' du Omer'+(w?', soit '+(w==1?'une semaine':w+' semaines')+(r?' et '+(r==1?'un jour':r+' jours'):''):'')+'.';
  const S=['חסד','גבורה','תפארת','נצח','הוד','יסוד','מלכות'];
  return{he,fr,sefira:S[(n-1)%7]+' שב'+S[Math.floor((n-1)/7)]};
}

/* ---------- Daf Yomi (cycle mondial, depuis le 8e cycle de juin 1975) ---------- */
const DAF=[['Berakhot','ברכות',64],['Chabbat','שבת',157],['Erouvin','עירובין',105],['Pessa’him','פסחים',121],['Chekalim','שקלים',22],['Yoma','יומא',88],['Souccah','סוכה',56],['Beitsa','ביצה',40],['Roch Hachana','ראש השנה',35],['Taanit','תענית',31],['Méguila','מגילה',32],['Moèd Katan','מועד קטן',29],['’Haguiga','חגיגה',27],['Yevamot','יבמות',122],['Ketoubot','כתובות',112],['Nedarim','נדרים',91],['Nazir','נזיר',66],['Sota','סוטה',49],['Guittin','גיטין',90],['Kiddouchin','קידושין',82],['Baba Kama','בבא קמא',119],['Baba Metsia','בבא מציעא',119],['Baba Batra','בבא בתרא',176],['Sanhédrin','סנהדרין',113],['Makot','מכות',24],['Chevouot','שבועות',49],['Avoda Zara','עבודה זרה',76],['Horayot','הוריות',14],['Zeva’him','זבחים',120],['Mena’hot','מנחות',110],['’Houlin','חולין',142],['Bekhorot','בכורות',61],['Arakhin','ערכין',34],['Temoura','תמורה',34],['Keritot','כריתות',28],['Méïla','מעילה',22],['Kinnim','קינים',4],['Tamid','תמיד',10],['Midot','מדות',4],['Nida','נדה',73]];
const DAF0=dnOf(1975,6,24);
function daf(dn){
  if(dn<DAF0)return null;
  const k=mod(dn-DAF0,2711);let tot=0;
  for(let i=0;i<DAF.length;i++){const b=DAF[i][2];tot+=b-1;if(k<tot){let p=b+1-(tot-k);if(i==36)p+=21;else if(i==37)p+=24;else if(i==38)p+=33;return{n:DAF[i][0],he:DAF[i][1],p}}}
  return null;
}

/* ---------- soleil (NOAA) ---------- */
function sunPos(jd){
  const t=(jd-2451545)/36525;
  const L0=mod(280.46646+t*(36000.76983+0.0003032*t),360),M=357.52911+t*(35999.05029-0.0001537*t);
  const e=0.016708634-t*(0.000042037+0.0000001267*t);
  const C=Math.sin(M*R)*(1.914602-t*(0.004817+0.000014*t))+Math.sin(2*M*R)*(0.019993-0.000101*t)+Math.sin(3*M*R)*0.000289;
  const om=125.04-1934.136*t,lam=L0+C-0.00569-0.00478*Math.sin(om*R);
  const eps=23+(26+(21.448-t*(46.815+t*(0.00059-t*0.001813)))/60)/60+0.00256*Math.cos(om*R);
  const dec=Math.asin(Math.sin(eps*R)*Math.sin(lam*R));
  let v=Math.tan(eps*R/2);v*=v;const L=L0*R,Mr=M*R;
  const eot=4/R*(v*Math.sin(2*L)-2*e*Math.sin(Mr)+4*e*v*Math.sin(Mr)*Math.cos(2*L)-0.5*v*v*Math.sin(4*L)-1.25*e*e*Math.sin(2*Mr));
  return{dec,eot};
}
// instant (ms) où le soleil atteint la distance zénithale z le jour civil dn ; null si cela n'arrive pas
function sunAt(dn,lat,lng,z,rise){
  let mi=720-4*lng;
  for(let i=0;i<4;i++){
    const {dec,eot}=sunPos(dn+2440587.5+mi/1440);
    const c=Math.cos(z*R)/(Math.cos(lat*R)*Math.cos(dec))-Math.tan(lat*R)*Math.tan(dec);
    if(c>1||c<-1)return null;
    const ha=Math.acos(c)/R;mi=720-4*(lng+(rise?ha:-ha))-eot;
  }
  return dn*D+mi*M6;
}

/* ---------- méthodes de calcul ----------
   z : minutes zmaniyot (1/60 d'heure zmanit), m : minutes fixes, deg : degrés sous l'horizon */
const METH={
  cl:{n:'Classique',d:'Aube et Rabbénou Tam à 16,1°, Talith et Téfilines à 11°, sortie des étoiles à 7,08°, fin de Chabbat à 8,5°, Maguen Avraham de l’aube à 16,1° jusqu’à 16,1° le soir, horizon abaissé de 0,3°.',dl:0.295,alot:{deg:16.1},mish:{deg:11},tzeit:{deg:7.083},rt:{deg:16.1},mga:'deg',sortie:{deg:8.5}},
  sf:{n:'Séfarade (Rav Ovadia Yossef)',d:'Aube 72 minutes zmaniyot avant le lever, Talith et Téfilines à 11,5°, sortie des étoiles 13,5 minutes zmaniyot après le coucher, Rabbénou Tam 72 minutes zmaniyot, fin de Chabbat à 8,5°, au niveau de la mer.',dl:0,alot:{z:72},mish:{deg:11.5},tzeit:{z:13.5},rt:{z:72},mga:'z',sortie:{deg:8.5}},
  ak:{n:'Achkénaze',d:'Aube à 16,1°, Talith et Téfilines à 11,5°, sortie des étoiles à 8,5°, Rabbénou Tam 72 minutes, Maguen Avraham sur 72 minutes, au niveau de la mer.',dl:0,alot:{deg:16.1},mish:{deg:11.5},tzeit:{deg:8.5},rt:{m:72},mga:'m',sortie:{deg:8.5}}
};
// heures arrondies : les débuts du matin à la minute suivante, le reste à la minute précédente
const UP={alot:1,mish:1,netz:1};
function times(dn,lat,lng,mk){
  const me=METH[mk]||METH.cl,dl=me.dl||0,z0=90.833+dl;
  const sr=sunAt(dn,lat,lng,z0,true),ss=sunAt(dn,lat,lng,z0,false);
  if(sr==null||ss==null)return{polar:true};
  const sh=(ss-sr)/12,mz=sh/60;
  const at=(o,rise)=>o.deg!=null?sunAt(dn,lat,lng,90+o.deg+dl,rise):rise?sr-(o.z!=null?o.z*mz:o.m*M6):ss+(o.z!=null?o.z*mz:o.m*M6);
  let a0,a1;
  if(me.mga=='deg'){a0=sunAt(dn,lat,lng,106.1+dl,true);a1=sunAt(dn,lat,lng,106.1+dl,false)}
  else if(me.mga=='m'){a0=sr-72*M6;a1=ss+72*M6}
  if(a0==null||a1==null){a0=sr-72*mz;a1=ss+72*mz}
  const shM=(a1-a0)/12,nsr=sunAt(dn+1,lat,lng,z0,true),hz=sr+6*sh;
  return{
    alot:at(me.alot,true),mish:at(me.mish,true),netz:sr,
    shemaMGA:a0+3*shM,shemaGRA:sr+3*sh,tefMGA:a0+4*shM,tefGRA:sr+4*sh,
    hatsot:hz,mgd:hz+Math.max(sh/2,30*M6),mk:sr+9.5*sh,plag:sr+10.75*sh,
    shkia:ss,tzeit:at(me.tzeit,false),rt:at(me.rt,false),sortie:at(me.sortie,false),
    hatsotL:nsr!=null?ss+(nsr-ss)/2:null,sh,shM
  };
}
const roundZ=(k,ms)=>ms==null?null:(UP[k]?Math.ceil(ms/M6-1e-9):Math.floor(ms/M6+1e-9))*M6;
// bougies et sortie pour le jour dn : cl 'avant' (avant le coucher) ou 'apres' (après la sortie des étoiles), hav = fin de Chabbat ou de fête
function shabbatInfo(dn,il){
  const t=rest(dn,il),n=rest(dn+1,il),w=dow(dn);
  let cl=null;
  if(!t&&n)cl='avant';
  else if(t&&n)cl=dow(dn+1)==6?'avant':'apres';
  if(w!=6&&toH(dn+1).m==7&&toH(dn+1).d==10)cl='avant'; // veille de Kippour
  return{cl,hav:t&&!n};
}

G.ZM={roundZ,UP,dnOf,civil,dow,todayIn,toH,fromH,leap,ylen,mlen,mKey,MFR,MHE,gem,nextM,events,isYT,rest,hanukkahTonight,PAR,parasha,shabbatName,molad,mevarchim,omer,omerText,daf,DAF,sunAt,times,METH,shabbatInfo,rh};
})(typeof window!='undefined'?window:globalThis);
