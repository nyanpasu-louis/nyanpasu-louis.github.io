const fs = require('node:fs')
const path = require('node:path')
const root = path.join(__dirname, '..')
function scan(dir) {
  return Object.fromEntries(fs.readdirSync(dir,{withFileTypes:true})
    .filter(e=>e.isDirectory() || e.isFile())
    .sort((a,b)=>a.isDirectory()-b.isDirectory() || a.name.localeCompare(b.name))
    .map(e=>{
      const p=path.join(dir,e.name)
      if(e.name==='.secrets') return [e.name,{}]
      return [e.name,e.isDirectory()?scan(p):fs.readFileSync(p,'utf8')]
    }))
}
fs.writeFileSync(path.join(root,'scripts/home.js'),'const home = '+JSON.stringify(scan(path.join(root,'home')),null,2)+';\n')
