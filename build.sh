#!/bin/bash
# 게임 만들기: 소스 파일을 합쳐서 dist/index.html 하나로 만든다
set -e; cd "$(dirname "$0")"
cat head.js map.js sfx_part.js main_body.js ui.js yard.js wide.js scene.js > main.js
npx esbuild main.js --bundle --minify --loader:.png=dataurl --loader:.webp=dataurl --loader:.mp3=dataurl --outfile=o.js --log-level=warning
(cat head.html; sed 's#</script#<\\/script#g' o.js; echo '</script></body></html>') > dist/index.html
rm -f main.js o.js; ls -la dist/index.html
