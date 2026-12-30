import * as Q from './rule.js';
import {TIP,FR} from './data.js';
import ATL from './sp_atlas.png';import ROARMP3 from './roar.mp3';import BELLMP3 from './bell.mp3'/* 미 무음참 방울 (사용자) */;import HUNTMP3 from './hunt.mp3';import SLASH2MP3 from './slash2.mp3';import GROWLMP3 from './tgrowl.mp3';import GLAREMP3 from './glare.mp3';import CHUFFMP3 from './chuff.mp3';import SLASHMP3 from './slash.mp3';import ELECMP3 from './elec.mp3'/* 번개 소리 (사용자가 준 전기 소리) */;import THAMP3 from './thA.mp3';import THBMP3 from './thB.mp3';import THCMP3 from './thC.mp3';import RAINMP3 from './rain.mp3';import SWDMP3 from './swd.mp3';import GKBMP3 from './gkb.mp3';import ICEMP3 from './ice.mp3';import RCASTMP3 from './rcast.mp3'/* 토끼 시전 바람 소리 (사용자 wind magic) */;import RSTEPMP3 from './rstep.mp3'/* 토끼 바람 덫 발소리 (사용자 footsteps) */;import TBLOWMP3 from './tblow.mp3'/* 회오리 끝 '펑' 바람 터짐 (사용자 blow-into-microphone) */;import RPINGMP3 from './rping.mp3'/* 토끼 시전 '핑' (직접 만든 소리) */;import TORLMP3 from './torl.mp3'/* 회오리 바람: 점점 커짐 5초 (사용자 harsh wind) */;import TORBMP3 from './torb.mp3'/* 회오리 끝: 확 퍼짐 */;import BDRMP3 from './bdraw.mp3'/* 토끼 활 당기는 소리 (사용자 파일 0~0.9초) */;import BSHMP3 from './bshot.mp3'/* 토끼 활 놓는 소리 (같은 파일 1.55초부터) */;import CGHMP3 from './cgh.mp3'/* 천검 큰 칼이 땅에 박힘 *//* 양: 칼 날아감·검기 터짐·얼음 (사용자 파일) *//* 사용자가 준 천둥 3가지·빗소리 (잘라서 작게) */; // 호랑이 기본 베기 소리 // 호랑이 포효 소리 (사용자가 준 소리에서 앞 2.2초)
import FIREPNG from './fire.png';import POLEPNG from './polearm.png'
import RRUN_PNG from './hub/rb_run.png'
import TIGER_PNG from './hub/tiger_south.png';import GOBG_PNG from './hub/gob_g.png'/* 큰 초록 도깨비 (사용자 그림 40칸 8장) */;
import GOBLW_PNG from './hub/gob_lie_w.png'/* 체력 도깨비 누운 그림 (머리 오른쪽, 32칸) */;
import GOBS_PNG from './hub/gob_stand.png'/* 체력 도깨비 일어나 선 그림 (오른쪽 보기, 32칸) */;
import SSR_PNG from './hub/ssr_throw.png'/* 씨름꾼(힘센) 도깨비: 걷기 8장 + 들어 올림 + 던짐 (132칸, 오른쪽 보기) */;
import DG0_PNG from './hub/dg0.png'/* 단검 회오리 단검 (가로) */;
import DG45_PNG from './hub/dg45.png'/* 단검 회오리 단검 (대각) */;
import SMKP_PNG from './hub/smoke_puffs.png'/* 연막 연기 덩어리 6개 (큰 것→작은 것) */;
import SMKB_PNG from './hub/smoke_bomb.png'/* 연막탄 */;
import GOBI_PNG from './hub/gob_idle.png'/* 체력 도깨비 숨쉬는 대기 (40칸 8장, 오른쪽 보기) */;
import PF0_PNG from './hub/pf/0.png';import PF1_PNG from './hub/pf/1.png';import PF2_PNG from './hub/pf/2.png';import PF3_PNG from './hub/pf/3.png';import PF4_PNG from './hub/pf/4.png';import PF5_PNG from './hub/pf/5.png';import PF6_PNG from './hub/pf/6.png';import PF7_PNG from './hub/pf/7.png';import PF8_PNG from './hub/pf/8.png';import PF9_PNG from './hub/pf/9.png';import PF10_PNG from './hub/pf/10.png';import PF11_PNG from './hub/pf/11.png';/* 지신 프로필 (0 쥐 … 11 돼지) */
import GOBLE_PNG from './hub/gob_lie_e.png'/* 체력 도깨비 누운 그림 (머리 왼쪽, 32칸) */;const PIM=new Image();PIM.src=POLEPNG;/* 말 필살기 폴암 그림 */const FIM=new Image();FIM.src=FIREPNG; // 닭 불길 그림
const $=i=>document.getElementById(i),box=$('w'),calm=false/* 예전엔 컴퓨터의 '움직임 줄이기(애니메이션 효과 끄기)' 설정을 따라 흔들림·멈칫·먼지를 껐는데, 그 설정이 켜진 PC에서 천둥 흔들림이 안 보여서 항상 켜 둠. 되돌리려면 matchMedia('(prefers-reduced-motion:reduce)').matches */,rnd=(a,b)=>a+Math.random()*(b-a),K=Q.KU,TAU=6.283;
const cv=document.createElement('canvas');let G=cv.getContext('2d',{alpha:false})/* 돌 그림 만들 때 잠깐 다른 도화지로 바꾼다 */;box.prepend(cv);
let T=0,shake=0,stop=0,SNAP3=1,QK=0/* 큰 지진 흔들림(칸 수): 천둥 같은 큰 한 방용, 1초에 14칸씩 잦아든다 */; // SNAP3: 공격을 세 장으로
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const FIRE=['#fff4c0','#ffc04a','#ff7a1e','#c8321c'],hx=c=>typeof c=='number'?'#'+c.toString(16).padStart(6,'0'):c;
const WD=!!globalThis.WIDE/* 가로 시험판 (주소 뒤에 ?wide) */;let WREADY=0/* 가로: 싸움 전 자리 고르는 중 */;const WSW=WD&&!!globalThis.SWEEP/* 쓸기 시험 (?wide&test): 떼로 오고, 모아서 한 번에 */;const WT6=WD&&(WSW||/[?&]wide6/.test(location.search))/* 1-6 여섯 지신 시험 (?wide6) */;
