// 게임 만들기 (윈도우·맥·리눅스 모두): 소스를 합쳐 dist/index.html 한 장으로
import {readFileSync as rd,writeFileSync as wr,mkdirSync,rmSync,existsSync,cpSync} from 'fs';
import {build} from 'esbuild';
const src=['head.js','map.js','sfx_part.js','main_body.js','ui.js','yard.js','wide.js','scene.js','kr.js','camp.js'].map(f=>rd(f,'utf8')).join('\n');
wr('main.js',src);
await build({entryPoints:['main.js'],bundle:true,minify:true,loader:{'.png':'dataurl','.webp':'dataurl','.mp3':'dataurl','.woff2':'dataurl'},outfile:'o.js',logLevel:'warning'});
const js=rd('o.js','utf8').replace(/<\/script/g,'<\\/script');
/* 화면 구석 버전: Vercel이면 커밋 앞 7자리, 아니면 날짜·시각 */const d=new Date(Date.now()+9*3600e3),p=n=>String(n).padStart(2,'0'),sha=(process.env.VERCEL_GIT_COMMIT_SHA||'').slice(0,7),ver='v'+p(d.getUTCMonth()+1)+p(d.getUTCDate())+'-'+p(d.getUTCHours())+p(d.getUTCMinutes())+(sha?' '+sha:'');
mkdirSync('dist',{recursive:true});wr('dist/index.html',rd('head.html','utf8').replace('__VER__',ver)+js+'</script></body></html>');wr('dist/version.json',JSON.stringify({v:ver}))/* 게임이 30초마다 보고 새 버전이면 새로고침 */;
{/* 맵 만들기 화면 (map.html): 그림 묶음과 지금 맵을 한 장에 넣는다 */const t=f=>rd(f,'utf8'),A=JSON.parse(t('maps_wide.json'));delete A.yard;for(const k in A){delete A[k].seats;delete A[k].bush}const R={__ICONS__:t('map_ed/icons.js').replace(/^export /gm,''),__ATLASJ__:t('map_ed/atlas.json').trim(),__MAPS__:JSON.stringify(A),__OBJS__:t('art/map_objs.json').trim(),__ATLAS__:'data:image/png;base64,'+rd('map_ed/atlas.png').toString('base64')};wr('dist/map.html',t('map_ed/edit.html').replace(/__(ICONS|ATLASJ|MAPS|OBJS|ATLAS)__/g,m=>R[m]))}
if(existsSync('bgm'))cpSync('bgm','dist/bgm',{recursive:true})/* 배경음은 따로 (게임 파일에 안 넣음) */;rmSync('main.js');rmSync('o.js');console.log('완성: dist/index.html');
