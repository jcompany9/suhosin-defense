// 챕터 진행 시뮬: 처음부터, 수호신당 먼저 올리고 남는 골드로 패시브를 산다
import * as R from './rule.js';
const H=+process.argv[2]||3;R.setS(R.fresh());if(process.argv[3])R.setHPK(+process.argv[3]);if(process.argv[5])R.setCHG(+process.argv[5]);const S=R.S;S.m.bauto=true;R.idleUnits();
const ORDER=[0,3,1,10,2,5,4,9,6,7,8,11];
const fill=()=>{for(const k of ORDER)if(!S.m.pick.includes(k)&&S.m.pick.length<R.shCap())R.togglePick(k)};
let t=0,tries=0;const log=[];const lv=()=>(R.placed().reduce((a,u)=>a+S.lv[u.t],0)/Math.max(1,R.placed().length)+1).toFixed(1);
while(t<H*3600){
 while(!process.env.NOSH&&R.shUp()===1){}fill();
 for(let k=0;k<15;k++){if(R.soOf(R.mapOf()).length>=S.m.pick.length)break;let b=-1;R.seats().forEach((_,i)=>{if(b<0&&!R.seatOpen(i))b=i});if(b<0||S.gold<R.seatCost(b))break;R.buySeat(b)}
 for(const u of R.placed())for(const k of['dmg','cd','dmg','cd','dmg','cd'])if((S.scr2||0)>=1&&R.ugBuy(u.t,k)===1)break;
 for(const u of R.placed())for(let i=1;i<4;i++)if(!R.pOpen(u.t,i)&&S.gold>=R.PCOST[i]+R.shCost()*.5){R.buyP(u.t,i);break}
 R.begin();let en0=R.B.enm;while(!R.B.over&&R.B.t<900){R.step(1/30);t+=1/30}tries++;const w=R.B.over==1,en=R.B.en,bw=R.B.bw;const ch=`${S.m.map+1}-${R.MS().st}`;const o=R.idleDay(w);
 log.push(`${(t/60).toFixed(1)}분 ${ch} ${w?'클리어':'실패'+(bw?'(보스)':'(기운)')} 기운${en}/${en0} 산신령Lv${S.sh} 지신${R.placed().length} 평균Lv${lv()} 골드${S.gold|0} 두루마리${S.scr2|0}`);
 if(w)tries=0;
 if(S.m.map>=2&&R.MS().st>=20&&w)break;
}
console.log(process.argv[4]?log.join('\n'):log.filter(l=>l.includes('클리어')&&/-(5|10|15|20) /.test(l)).join('\n'));
