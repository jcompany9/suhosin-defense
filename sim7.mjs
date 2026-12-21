// 물결 난이도 + 지면 앞 판 반복 시뮬. 인자: 시간 XPE WV(쉼표) WV20
import * as R from './rule.js';
const H=+process.argv[2]||4,XE=+process.argv[3]||1.25;R.setS(R.fresh());R.setX(10,25,XE);
if(process.argv[4])R.setWV(process.argv[4].split(',').map(Number),+process.argv[5]||1.9);
const S=R.S;S.m.bauto=true;S.au={p:1};R.idleUnits();
const ORDER=[0,3,1,10,2,5,4,9,6,7,8,11];
const fill=()=>{for(const k of ORDER)if(!S.m.pick.includes(k)&&S.m.pick.length<R.shCap())R.togglePick(k)};
let t=0,lose=0;const log=[],seen={};const lv=()=>(R.placed().reduce((a,u)=>a+S.lv[u.t],0)/Math.max(1,R.placed().length)+1).toFixed(1);
while(t<H*3600){
 if(!process.env.AUTO){while(R.shUp()===1){}fill();}
 for(const u of R.placed())for(const k of['dmg','cd','dmg','cd','dmg','cd'])if((S.scr2||0)>=1&&R.ugBuy(u.t,k)===1)break;
 if(!process.env.AUTO)for(const u of R.placed())for(let i=1;i<4;i++)if(!R.pOpen(u.t,i)&&S.gold>=R.PCOST[i]+R.shCost()*.5){R.buyP(u.t,i);break}
 const ch=`${S.m.map+1}-${R.MS().st}`,farm=R.MS().farm;
 R.begin();let sk=0;while(!R.B.over&&R.B.t<900){R.step(1/30);t+=1/30;if(process.env.AUTO)R.autoSG(1/30);if(process.env.SK&&(sk+=1/30)>1){sk=0;if(R.B.es.filter(e=>!e.dead).length>=6)for(const k of['w','c','b'])if(R.sgCast(k)===1)break}}const w=R.B.over==1;R.idleDay(w);if(!w)lose++;
 if(w&&!farm&&!seen[ch]){seen[ch]=1;log.push(`${(t/60).toFixed(0)}분 ${ch} 첫 클리어 (진 횟수 ${lose}) 평균Lv${lv()} 자리${R.shCap()} 혼불${S.gold|0}`)}
 if(S.m.map>=1&&!process.env.ALL)break;
}
console.log(log.filter(l=>/-(1|4|5|6|9|10|11|14|15|16|19|20) /.test(l)).join('\n'));console.log('끝',(t/60).toFixed(0)+'분','진 횟수',lose);
