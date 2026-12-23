process.chdir(new URL('.',import.meta.url).pathname)
import fs from 'node:fs'
let page=fs.readFileSync('template.html','utf8')
fs.writeFileSync('../index.html',page.replace(/{{(\w+)}}/g,(_,name)=>fs.readFileSync(name+'.svg','utf8')))

