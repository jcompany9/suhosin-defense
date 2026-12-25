/*SFX*/
let ac=null,bus=null,wet=null,noise=null,lastS={};
function wire(){ // 전체 소리를 눌러 주는 장치와 짧은 울림
 const c=ac.createDynamicsCompressor();c.threshold.value=-16;c.ratio.value=5;c.attack.value=.003;c.release.value=.16;bus=ac.createGain();bus.connect(c).connect(ac.destination);
 const n=ac.sampleRate,b=ac.createBuffer(2,n*.7,n);for(let k=0;k<2;k++){const d=b.getChannelData(k);let l=0;for(let i=0;i<d.length;i++){l+=((Math.random()*2-1)-l)*.28;d[i]=l*Math.pow(1-i/d.length,3.2)}}
 const v=ac.createConvolver();v.buffer=b;wet=ac.createGain();wet.gain.value=.5;wet.connect(v).connect(bus);
 noise=ac.createBuffer(1,n,n);const d=noise.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
const SFX=(()=>{let T=0,out,pit=1,vol=1;
 const env=(v,d,at,a)=>{const g=ac.createGain(),t=T+at;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*vol,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(out);return g};
 const O=(f,f2,d,v,at=0,ty='sine',a=.003)=>{const o=ac.createOscillator(),t=T+at;o.type=ty;o.frequency.setValueAtTime(f*pit,t);o.frequency.exponentialRampToValueAtTime(f2*pit,t+d*.8);o.connect(env(v,d,at,a));o.start(t);o.stop(t+d+.03)};
 const N=(ty,f,f2,d,v,at=0,q=.8,a=.002)=>{const b=ac.createBufferSource(),l=ac.createBiquadFilter(),t=T+at;b.buffer=noise;b.loop=true;l.type=ty;l.Q.value=q;l.frequency.setValueAtTime(f*pit,t);l.frequency.exponentialRampToValueAtTime(f2*pit,t+d);b.connect(l).connect(env(v,d,at,a));b.start(t,Math.random()*.9);b.stop(t+d+.03)};
 const M=(f,v,at,d=.55)=>{O(f,f,d,v,at);O(f*3.99,f*3.99,.09,v*.22,at);N('bandpass',2600,1800,.02,v*.3,at)}; // 나무 건반
 const K={ // [같은 소리 사이 간격, 울림 양, 만드는 법]
  sword:[.08,.12,g=>{N('bandpass',1500,4200,.07,.2,0,1.1,.02);N('bandpass',4200,2600,.035,.2,.045);O(190,58,.13,.5,.045);N('lowpass',900,220,.09,.3,.045);if(g>2)O(2350,2300,.22,.025,.05)}],
  arrow:[.08,.1,g=>{N('bandpass',2400,1300,.03,.26);O(310,105,.085,.6);N('lowpass',1500,420,.06,.3);if(g>2)O(170,60,.14,.25)}],
  fire:[.11,.2,g=>{N('lowpass',2400,170,.32,.5,0,.6,.006);O(135,40,.28,.6);N('bandpass',3200,1500,.06,.12,.05);N('bandpass',2500,1200,.05,.09,.13)}],
  water:[.11,.28,g=>{O(380,1050,.08,.34);O(560,1500,.065,.24,.055);O(440,1200,.055,.17,.105);N('bandpass',1300,420,.22,.34,0,.7,.008);O(150,62,.15,.32)}],
  zap:[.09,.12,g=>{N('highpass',6000,2200,.09,.3,0,1.2,.002);O(1400,180,.09,.22,0,'sawtooth');N('bandpass',3200,900,.12,.22,.02,2);O(90,40,.12,.35,.01)}],/* 용 여의주 번개 */
  gun1:[.05,.06,g=>{N('highpass',3800,1400,.05,.3,0,.8,.001);O(300,70,.06,.34);N('lowpass',1800,300,.09,.26)}],/* 소총 */
  gun2:[.05,.05,g=>{N('bandpass',2600,900,.045,.34,0,.9,.001);O(210,60,.05,.36);N('lowpass',1200,240,.07,.24)}],/* 기관총 */
  gun3:[.1,.22,g=>{N('lowpass',5200,260,.3,.6,0,.7,.001);O(170,38,.26,.7);N('highpass',2600,1200,.07,.3);N('bandpass',1800,2400,.04,.2,.34,3);N('bandpass',2600,1700,.04,.22,.44,3)}],/* 샷건: 쾅, 철컥 */
  pump:[.1,.06,g=>{N('bandpass',1700,2300,.04,.26,0,3);N('bandpass',2700,1700,.05,.28,.09,3)}],/* 철컥 */
  fanw:[.1,.12,g=>{N('bandpass',500,2400,.16,.5,0,.9,.02);N('lowpass',900,300,.3,.34,.05);O(180,90,.2,.2,.04)}],/* 불부채 휙 */
  phx:[.3,.4,g=>{O(700,1750,.22,.2,0,'triangle',.02);O(1750,1150,.4,.2,.2,'triangle',.02);O(1400,2300,.18,.09,.22);N('bandpass',800,2600,.6,.22,0,.8,.08)}],/* 봉황 울음 */
  metf:[.2,.3,g=>{N('bandpass',2600,260,.8,.4,0,.7,.1);O(620,70,.8,.22,0,'triangle',.1)}],/* 메테오 떨어지는 소리 */
  flash:[.1,.4,g=>{N('highpass',7000,1800,.16,.6,0,.7,.001);O(180,50,.18,.6);N('lowpass',2400,200,.3,.35);O(5200,5000,1.1,.07,.05);O(6300,6150,.9,.035,.05)}],/* 섬광탄: 팡! 삐이- */
  boom2:[.1,.34,g=>{N('lowpass',3800,120,.6,.75,0,.7,.002);O(130,28,.5,.85);N('highpass',3000,900,.1,.3);N('lowpass',700,90,.7,.35,.08)}],/* 수류탄 */
  pop:[.07,.1,g=>{O(300,640,.06,.3);N('lowpass',1400,500,.05,.2)}],
  charge:[.3,.3,g=>{O(220,880,.34,.12,0,'triangle',.12);N('bandpass',900,4200,.36,.1,0,1.4,.16)}],
  ult0:[.2,.25,g=>{N('bandpass',5200,900,.22,.34,0,.8,.004);O(240,52,.26,.6);N('lowpass',1600,200,.2,.4,.03)}],
  ult1:[.2,.35,g=>{N('lowpass',3200,140,.7,.6,0,.6,.03);O(110,34,.6,.7);N('bandpass',2800,900,.3,.14,.2)}],
  ult2:[.2,.4,g=>{N('lowpass',900,260,.6,.4,0,1.6,.06);O(180,420,.12,.22,.1);O(150,360,.12,.2,.3);O(210,480,.1,.16,.5)}],
  ult3:[.2,.7,g=>{for(const[f,v]of[[196,.5],[392,.2],[523,.14],[784,.08]])O(f,f*.995,1.5,v,.28);N('bandpass',2400,1200,.05,.3,.28)}],
  thud:[.15,.35,g=>{O(120,30,.5,.95);N('lowpass',1300,90,.4,.7);N('bandpass',2600,700,.12,.2)}],
  bossdown:[.5,.5,g=>{O(120,28,1,.8);N('lowpass',2600,90,.9,.6,0,.5,.005);N('highpass',3000,1800,.12,.2);[392,523,659,784].forEach((f,i)=>M(f,.2,.35+i*.09,.8))}],
  leak:[.12,.2,g=>{O(190,70,.3,.5);O(142,52,.34,.3,.07);N('lowpass',600,160,.18,.3)}],
  drum:[.2,.3,g=>{O(155,62,.42,.7);N('lowpass',1100,200,.12,.35);O(155,62,.3,.4,.2);N('lowpass',1100,200,.09,.2,.2)}],
  boss:[.4,.5,g=>{for(const at of[0,.26,.52]){O(105,38,.6,.85,at);N('lowpass',700,110,.22,.45,at)}O(58,52,1.4,.3,.5,'triangle',.25)}],
  draw:[.05,.25,g=>{N('bandpass',1800,3600,.06,.14,0,1,.02);M(523*Math.pow(1.122,g*2),.26,.05)}],
  great:[.2,.5,g=>{[523,659,784,1047,1319].forEach((f,i)=>M(f,.24,i*.07,.8));N('highpass',5000,8000,.7,.035,.2,.6,.25);O(131,130,.8,.2)}],
  good:[.1,.35,g=>{O(120,60,.16,.35);M(523,.24,.03);M(784,.26,.12,.7)}],
  fail:[.1,.2,g=>{M(262,.24,0,.3);M(208,.24,.13,.45);N('lowpass',700,200,.16,.14,.13)}],
  win:[.5,.5,g=>{[523,659,784,1047].forEach((f,i)=>M(f,.26,i*.11,.8));[523,659,784].forEach(f=>M(f,.14,.5,1.2));O(131,130,1,.22,.5)}],
  lose:[.5,.5,g=>{[440,349,294].forEach((f,i)=>M(f,.24,i*.2,.9));O(147,73,1,.25,.4)}],
  up:[.05,.25,g=>{M(659,.2,0,.3);M(988,.2,.07,.5);N('bandpass',1500,5000,.16,.06,0,1,.06)}],
  put:[.05,.1,g=>{O(260,120,.08,.42);N('lowpass',1200,400,.05,.22)}],
  coin:[.05,.25,g=>{M(1319,.13,0,.25);M(1760,.14,.06,.45)}]};
 return(k,x=180,g=0,when)=>{if(!K[k])return/* 없는 소리 이름은 그냥 넘김 */;const[gap,w,fn]=K[k];T=when??ac.currentTime;if(T-(lastS[k]??-9)<gap)return;lastS[k]=T;
  const hit=/sword|arrow|fire|water|pop/.test(k);pit=hit?(.93+Math.random()*.14)*(1-g*.035):1;vol=hit?.8+g*.06:.75;
  out=ac.createGain();let e=out;if(ac.createStereoPanner){e=ac.createStereoPanner();e.pan.value=Math.max(-.6,Math.min(.6,(x-180)/300));out.connect(e)}e.connect(bus);const r=ac.createGain();r.gain.value=w;e.connect(r).connect(wet);fn(g)}})();
