R=lambda f:open(f,encoding='utf8').read()
open('scene.js','w',encoding='utf8').write(R('eng.js').replace('//UTIL',R('util.part'))+R('man.part')+'\n'+R('hn.part')+'\n'+R('parts.js')+R('act.js')+'\n'+R('parts2.js')+R('act2.js'))
