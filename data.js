/* ═════ 데이터 읽기 ═════
   숫자와 글은 모두 파일에 있다. 여기는 그 쉬운 이름을 싸움 코드가 쓰는 짧은 이름으로 바꿔 주기만 한다.
   지신 jisin.json · 요괴 yogoe.json · 장승 jangseung.json · 날 kr_stage.json. 길과 터 kr_maps.json */
import JISIN from './jisin.json';import YOGOE from './yogoe.json';import NAL from './kr_stage.json';
const DATA=(()=>{
/* 이름 바꾸기. '_'로 시작하는 것은 설명이라 뺀다 */
const ren=(o,m={})=>{const r={};for(const k in o)if(k[0]!='_')r[m[k]||k]=o[k]===true?1:o[k];return r},pick=(o,...no)=>{const r={...o};for(const k of no)delete r[k];return r};
/* ── 요괴 ── EN[글자] */
const FN={name:'n',speed:'sp',armor:'ar',damage:'D',gold:'m',height:'h',bodyRadius:'r',hitAt:'A',attackTime:'T',walkFrames:'M',walkFps:'wf',walkStep:'ws',barTop:'top',throw:'sh',wispHp:'pot',jumpOver:'jump',blockRadius:'gd',boss:'big',dust:'c'};
const EN={},FTX={},FST={},SP={},SIEGE={n:YOGOE.common.stoneMax,cd:YOGOE.common.stoneCooldown,D:{}};
for(const o of YOGOE.list){const e=EN[o.id]=ren(pick(o,'id','text','lore','stoneDamage','special'),FN);if(e.sh)e.sh=ren(e.sh,{range:'R',cooldown:'cd',sprite:'k'});FTX[o.id]=o.text;FST[o.id]=o.lore;SIEGE.D[o.id]=o.stoneDamage;if(o.special)SP[o.id]=ren(o.special)}
/* ── 지신 ── 차례가 곧 지신 번호 */
const C=JISIN.common,HN={damage:'D',range:'R',cooldown:'cd',respawn:'rs',reach:'W',halfHeight:'H',targets:'N',armor:'ar',guard:'eg',speed:'sp'},L=JISIN.list,god={},skill={};
for(const o of L){god[o.id]={...ren(pick(o,'id','name','text','armor','guard','melee','start','tune','skill','summon','saveSlot'),HN),sp:C.walk};skill[o.id]=ren(pick(o.skill,'key','name','text','button'),{damage:'D',range:o.id=='yu'?'range':'R',cooldown:'cd'})}
/* ── 날 ── */
const DN={name:'n',goldRate:'m',enemyHp:'hp',redHp:'rh',bossHp:'bh',enemySpeed:'sp',jisinCount:'nf',jangseungSlots:'slot',jangseung:'kit',waves:'wv',jisinTune:'kh',roads:'rt',sky:'day',plots:'pl',fixedJisin:'fix',prebuilt:'pre',jisin:'us'},SN={label:'t',center:'c',shadow:'sun',shadowAlpha:'sa',groundTint:'gr',allTint:'ac',light:'top',weather:'w',night:'nt'};
const STG={};for(const n in NAL.days){const d=STG[n]=ren(NAL.days[n],DN);if(d.day)d.day=ren(d.day,SN);if(d.kh)d.kh=L.map(o=>d.kh[o.name])}
/* 붉은 달 */const RED={k:NAL.red.count,day:ren(NAL.red.sky,SN)};
return{RED,EN,FKS:YOGOE.list.map(o=>o.id),FTX,FST,SP,SIEGE,AT:YOGOE.common.attackTime,L,C,god,skill,summon:ren(L.find(o=>o.summon).summon,HN),STG}})();
