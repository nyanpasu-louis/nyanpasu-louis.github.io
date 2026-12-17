const $ = selector => document.querySelector(selector)
const input=$('input'), log=$('#log'), screenBox=$('#screen'), dialog=$('dialog')
const base='/home/nyanpasulouis'
const privatePath=base+'/.secrets'
let unlocked=false
function unlock(next) {
  requestAccess(files=>{
    home.nyanpasulouis['.secrets']=files
    unlocked=true
    treeRows.clear()
    $('nav').replaceChildren()
    buildTree()
    next()
  },ready)
}
let cwd=base, selected=base, historyIndex=0
const expanded=new Set(['/home',base,base+'/motd',base+'/works'])
const commands=[]
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
// 按本地公历日期划分常用的西方十二星座。
function zodiac(date) {
  const signs = ['Capricorn', 'Aquarius', 'Pisces', 'Aries', 'Taurus', 'Gemini',
    'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius']
  const boundaries = [20, 19, 21, 20, 21, 21, 23, 23, 23, 23, 22, 22]
  const month = date.getMonth()
  return signs[(month + Number(date.getDate() >= boundaries[month])) % 12]
}

// 只替换变化的数字，让每次进位同时触发方块遮罩。
const clockTime = $('time')
function renderClock(value) {
  const initial = !clockTime.childElementCount
  for (const [index, char] of [...value].entries()) {
    const previous = clockTime.children[index]
    if (previous?.textContent === char) continue
    const digit = document.createElement('span')
    digit.textContent = char
    if (initial) clockTime.append(digit)
    else {
      digit.className = 'tick'
      previous.replaceWith(digit)
    }
  }
}

let calendarKey = ''
function updateTime() {
  const now = new Date()
  renderClock(now.toTimeString().slice(0, 8))
  setTimeout(updateTime, 1000 - now.getMilliseconds())
  const key = now.toDateString() + now.getTimezoneOffset()
  if (key === calendarKey) return
  calendarKey = key

  // 使用浏览器时区的代表城市，偏移量随夏令时更新。
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const city = zone === 'UTC' ? 'Reykjavik' : zone.split('/').pop().replaceAll('_', ' ')
  const offset = -now.getTimezoneOffset()
  const pad = n => String(n).padStart(2, '0')
  const hours = pad(Math.floor(Math.abs(offset) / 60))
  const minutes = pad(Math.abs(offset) % 60)
  $('#zone').textContent = 'UTC' + (offset < 0 ? '-' : '+') + hours + ':' + minutes + ' (' + city + ')'
  $('#date').textContent = now.toLocaleDateString('en-US', {dateStyle: 'full'})
  $('#zodiac').textContent = zodiac(now)
}

const greetings = [
  ['en', 'Hello'], ['fr', 'Bonjour'], ['ja', 'こんにちは'],['sc', '你好'], ['tc', '哈囉'], 
  ['ko', '안녕하세요'], ['es', 'Hola'],
  ['de', 'Hallo'], ['ar', 'مرحبا'], ['it', 'Ciao'],
  ['pt', 'Olá'], ['ru', 'Привет'], ['hi', 'नमस्ते'],
  ['tr', 'Merhaba'], ['vi', 'Xin chào'], ['el', 'Γεια σου'],
  ['he', 'שלום'], ['sv', 'Hej'], ['pl', 'Cześć']
]
const greeting = $('#greeting')
const greetingText = greeting.querySelector('span')
let greetingIndex = 0

function showGreeting() {
  const [lang, text] = greetings[greetingIndex]
  greetingText.lang = lang
  greetingText.textContent = text
  const segments = Intl.Segmenter
    ? new Intl.Segmenter(lang, {granularity: 'grapheme'}).segment(text)
    : text
  greeting.style.setProperty('--cells', [...segments].length)
}

// 仅在文字完全露出后开始计时，两段动画不占用停留时间。
function holdGreeting() {
  setTimeout(() => greeting.classList.add('cover'), 1200)
}

greeting.addEventListener('animationend', event => {
  if (event.animationName === 'cover-text') {
    greetingIndex = (greetingIndex + 1) % greetings.length
    showGreeting()
    greeting.classList.replace('cover', 'reveal')
  } else if (event.animationName === 'reveal-text') {
    greeting.classList.remove('reveal')
    holdGreeting()
  }
})

const helpLines = [
  'ls [path]        List files',
  'cd [path]        Change directory',
  'pwd              Show current path',
  'cat <file>       Read a file',
  'whoami           Show nyanpasulouis',
  'motd [-zh|-en]   Random message in motd (all, Chinese or English)',
  'fastfetch        Show system information',
  'neofetch         Alias for fastfetch',
  'theme            Toggle light / dark theme',
  'clear            Clear terminal screen',
  'power            Open power menu',
  'help             Show commands'
]
const keywords = new Set(helpLines.map(line => line.split(' ')[0]))

function keyword(line) {
  const match = /^ *(\S+)/.exec(line)
  return match && keywords.has(match[1]) ? match : null
}

function highlight(line) {
  const match = keyword(line)
  if (!match) return escapeText(line)
  const [prefix, cmd] = match
  return prefix.slice(0, -cmd.length) + '<span class="command">' + cmd +
    '</span>' + escapeText(line.slice(prefix.length))
}

function promptHTML(){
  return '[<b>nyanpasulouis</b>@<span class="path">NyanOS '+cwd.replace(base,'~')+'</span>] #'
}
function ready(){
  $('#prompt').innerHTML=promptHTML()
  input.focus({preventScroll:true})
  screenBox.scrollTop=screenBox.scrollHeight
  cursor()
}
function cursor(){
  const match = keyword(input.value)
  input.classList.toggle('has-command', !!match)
  if (match) {
    input.style.setProperty('--command-end', 'calc('+match[0].length+'ch - '+input.scrollLeft+'px)')
  }
  $('i').hidden=input.selectionStart!==input.value.length
  $('i').style.left='min('+input.value.length+'ch, 100% - 1ch)'
}
document.addEventListener('selectionchange',cursor)
input.oninput=cursor
input.onscroll=cursor
screenBox.onclick=e=>{
  const link=e.target.closest('a.terminal-link')
  if(link){
    e.preventDefault()
    if(e.ctrlKey || e.metaKey) window.open(link.href,'_blank','noopener,noreferrer')
    return
  }
  if(!window.getSelection().toString() && !e.target.closest('a')) input.focus()
}

// 只解析新增输出中的文本节点，避免改写已有标签和高亮样式。
function linkify(fragment) {
  const walker = document.createTreeWalker(fragment, NodeFilter.SHOW_TEXT)
  const nodes = []
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (/https?:\/\/|www\./i.test(node.data) && !node.parentElement?.closest('a')) nodes.push(node)
  }
  for (const node of nodes) {
    const parts = document.createDocumentFragment()
    let start = 0
    for (const match of node.data.matchAll(/(?:https?:\/\/|\bwww\.)[^\s<>"'《》「」【】，。！？；：、（）]+/gi)) {
      let text = match[0].replace(/[.,;:!?\]}]+$/, '')
      while (text.endsWith(')') && text.split(')').length > text.split('(').length) {
        text = text.slice(0, -1)
      }
      let url
      try {
        url = new URL(/^www\./i.test(text) ? 'https://' + text : text)
      } catch {
        continue
      }
      const link = document.createElement('a')
      link.className = 'terminal-link'
      link.href = url.href
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      link.title = 'Ctrl / Command + Click to open'
      link.textContent = text
      parts.append(node.data.slice(start, match.index), link)
      start = match.index + text.length
    }
    if (start) {
      parts.append(node.data.slice(start))
      node.replaceWith(parts)
    }
  }
}

function print(html){
  const cells = {'■':'filled', '☒':'crossed', '☐':'empty'}
  const output = html.replace(/[■☒☐]/g, symbol =>
    '<span class="cell '+cells[symbol]+'">'+symbol+'</span>')
  const template = document.createElement('template')
  template.innerHTML = output+'\n'
  linkify(template.content)
  log.append(template.content)
}
// 每个字母占 5×7 像素，用上下半块字符将两行像素合成一行。
function pixelWord(word) {
  const glyphs = {
    N: [17, 25, 25, 21, 19, 19, 17],
    Y: [17, 17, 10, 4, 4, 4, 4],
    A: [14, 17, 17, 31, 17, 17, 17],
    P: [30, 17, 17, 30, 16, 16, 16],
    S: [15, 16, 16, 14, 1, 1, 30],
    U: [17, 17, 17, 17, 17, 17, 14],
    L: [16, 16, 16, 16, 16, 16, 31],
    O: [14, 17, 17, 17, 17, 17, 14],
    I: [31, 4, 4, 4, 4, 4, 31]
  }
  return [0, 2, 4, 6].map(y => [...word].map(letter => {
    const rows = glyphs[letter]
    return [4, 3, 2, 1, 0].map(x => {
      const top = (rows[y] >> x) & 1
      const bottom = ((rows[y + 1] ?? 0) >> x) & 1
      return ' ▀▄█'[top + 2 * bottom]
    }).join('')
  }).join(' ')).join('\n')
}

function showSystemInfo() {
  const fields = [
    ['OS', 'NyanOS 6.12.0 arm64'],
    ['Kernel', 'Meow 6.12.0'],
    ['Shell', 'catsh 5.9'],
    ['Theme', 'Sakura-Begonia'],
    ['Pkgs', '67'],
    ['Font', 'Cascadia Code'],
    ['Locale', 'UTF-8']
  ]
  const info = fields.map(([key, value]) =>
    '<span class="path">'+key+'</span><span class="muted">:</span> '+value
  ).join('\n')
  // 两行共用同一列坐标，较短的 LOUIS 居中取色。
  const lines = (pixelWord('NYANPASU')+'\n'+pixelWord('LOUIS')).split('\n')
  const width = Math.max(...lines.map(line => line.length))
  const art = lines.map(line => line.replace(/[█▀▄]/g, (block, index) => {
    const column = index + (width - line.length) / 2
    const position = (100 * column / (width - 1)).toFixed(3)
    return '<span style="--x:'+position+'%">'+block+'</span>'
  })).join('\n')
  print('<div class="fetch"><div class="fetch-logo" role="img" aria-label="NYANPASU LOUIS">'+
    art+'</div><div>'+info+'</div></div>')
}

function login(){
  log.replaceChildren()
  print('<b>NyanOS</b> <span class="service">6.12.0</span> <span class="path">(tty1)</span>')
  print('<span class="path">OS</span> login: <b>nyanpasulouis</b>')
  print('<span class="path">Type "'+highlight('help')+'" to see available commands.</span> \n')
  ready()
}
// 保留目录节点，让连续点击可以从当前动画位置反向切换。
const treeRows = new Map()
function tree(){
  for (const [path, button] of treeRows) {
    button.classList.toggle('active', selected === path)
    if (!button.classList.contains('dir')) continue
    const open = expanded.has(path)
    button.setAttribute('aria-expanded', open)
    button.nextElementSibling.inert = !open
  }
}

function buildTree(){
  function row(parent,name,data,path,prefix,last){
    const dir=typeof data==='object'
    const button=document.createElement('button')
    treeRows.set(path, button)
    if(dir) button.className='dir'
    const branch=prefix+(path==='/home'?'':last?'└─':'├─')
    button.innerHTML='<span class="branch">'+branch+'</span>'+(dir?'<span class="arrow" aria-hidden="true"></span> ':'  ')+escapeText(name)
    button.onclick=()=>{
      if(path===privatePath && !unlocked) return unlock(()=>treeRows.get(path).click())
      selected=path
      if(dir){
        expanded.has(path)?expanded.delete(path):expanded.add(path)
        cwd=path
        tree()
        ready()
      }else run('cat '+path)
    }
    parent.append(button)
    if(!dir) return
    const group=document.createElement('div')
    const children=document.createElement('div')
    group.className='subtree'
    group.append(children)
    parent.append(group)
    Object.entries(data).forEach(([key,value],i,list)=>{
      row(children,key,value,path+'/'+key,prefix+(path==='/home'?'':last?'  ':'│ '),i===list.length-1)
    })
  }
  row($('nav'),'/home',home,'/home','',true)
  tree()
}
function resolvePath(arg){
  const parts=arg.startsWith('/')?[]:cwd.split('/').filter(Boolean)
  for(const part of arg.replace(/^~(?=\/|$)/,base).split('/')){
    if(arg.startsWith('~') && part==='' ) parts.length=0
    if(part==='..') parts.pop()
    else if(part && part!=='.') parts.push(part)
  }
  if(parts[0]==='home' && parts[1]==='nyanpasulouis' && parts[2]==='.secret') parts[2]='.secrets'
  const path='/'+parts.join('/')
  if(!unlocked && (path===privatePath || path.startsWith(privatePath+'/'))) return [path,null]
  let node={home}
  for(const key of parts){
    if(typeof node!=='object'||!Object.hasOwn(node,key)) return []
    node=node[key]
  }
  return [path,node]
}
// 从固定的 motd 目录递归收集文本，每个文件的抽取概率相同。
function showMotd(option, fail) {
  const folders = {'': '', '-zh': 'zh-cn', '-en': 'en-us'}
  if (!Object.hasOwn(folders, option)) return fail('Usage: motd [-zh|-en]')
  const root = home.nyanpasulouis.motd
  const messages = []
  function collect(folder) {
    for (const [name, entry] of Object.entries(folder ?? {})) {
      if (typeof entry === 'object') collect(entry)
      else if (/\.txt$/i.test(name)) messages.push(entry)
    }
  }
  collect(option ? root?.[folders[option]] : root)
  if (!messages.length) return fail('No matching .txt files in motd')
  const message = messages[Math.floor(Math.random() * messages.length)]
  print(escapeText(message.trimEnd()))
}

function run(line, echo=true){
  if(echo) print(promptHTML()+' '+highlight(line))
  const [cmd,...args]=line.trim().split(/\s+/)
  const arg=args.join(' ')
  const [path,node]=resolvePath(arg || (cmd==='cd'?base:'.'))
  if(node===null && ['ls','cd','cat'].includes(cmd)) return unlock(()=>run(line,false))
  const fail=msg=>print('<span class="error">[ ERROR ]</span> '+escapeText(msg))
  switch(cmd){
    case '':break
    case 'help':print(helpLines.map(highlight).join('\n'));break
    case 'fastfetch':
    case 'neofetch':showSystemInfo();break
    case 'pwd':print(cwd);break
    case 'whoami':print('nyanpasulouis');break
    case 'motd':showMotd(arg, fail);break
    case 'ls':
      if(!path) fail('No such path')
      else print(typeof node==='string'?escapeText(path):Object.keys(node).map(k=>typeof node[k]==='object'?'<span class="path">'+k+'/</span>':k).join('  '))
      break
    case 'cd':
    case 'cat':
      if(!path || (cmd==='cd'?typeof node!=='object':typeof node!=='string')){fail(cmd==='cd'?'Directory not found':'Expected a file');break}
      selected=path
      if(cmd==='cd') cwd=path
      else if(path.startsWith(privatePath+'/') && /\.html?$/i.test(path)){
        const page=new DOMParser().parseFromString(node,'text/html')
        const origin=page.createElement('base')
        origin.href=new URL('.'+path,location.href).href
        page.head.prepend(origin)
        const tab=window.open('about:blank','_blank')
        if(tab){
          tab.opener=null
          tab.document.documentElement.replaceWith(page.documentElement)
        }else fail('Allow pop-ups and open the file again.')
      }
      else if(/\.html?$/i.test(path)) window.open('.'+path,'_blank','noopener,noreferrer')
      else print(node?escapeText(node.trimEnd()):'<span class="muted">(empty file)</span>')
      for(let p=cmd==='cd'?path:path.slice(0,path.lastIndexOf('/'));p;p=p.slice(0,p.lastIndexOf('/'))) expanded.add(p)
      tree()
      break
    case 'theme':
      const root=document.documentElement
      root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
      break
    case 'clear':log.replaceChildren();break
    case 'power':dialog.returnValue='';dialog.showModal();return
    default:print('<span class="error">[ ERROR ]</span> '+escapeText(cmd)+': command not found. Type "'+highlight('help')+'" to see available commands.')
  }
  ready()
}
$('form').onsubmit=e=>{
  e.preventDefault()
  const line=input.value
  input.value=''
  if(line.trim()) commands.push(line)
  historyIndex=commands.length
  run(line)
}
input.onkeydown=e=>{
  if(['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault()
    historyIndex=Math.max(0,Math.min(commands.length,historyIndex+(e.key==='ArrowUp'?-1:1)))
    input.value=commands[historyIndex]||''
    cursor()
  }
}
document.querySelectorAll('footer button').forEach(btn=>btn.onclick=()=>run(btn.dataset.command))
// 命令行为空时启用数字快捷键，避免干扰路径、密码和输入法。
document.addEventListener('keydown', event => {
  if (document.body.classList.contains('booting')) return
  if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey ||
      event.altKey || event.shiftKey || !/^[1-4]$/.test(event.key)) return
  if (input.value || document.querySelector('dialog[open]')) return
  if (event.target !== input && event.target.closest('input, textarea, [contenteditable]')) return
  event.preventDefault()
  if (!event.repeat) document.querySelector(`footer [aria-keyshortcuts="${event.key}"]`).click()
})
// 上下键循环移动焦点，回车由原生按钮确认。
dialog.onkeydown = event => {
  if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return
  event.preventDefault()
  const buttons = [...dialog.querySelectorAll('div:not([hidden]) button')]
  const index = buttons.indexOf(document.activeElement)
  const step = event.key === 'ArrowDown' ? 1 : -1
  buttons[(index + step + buttons.length) % buttons.length].focus()
}

function setSuspended(suspended) {
  document.body.classList.toggle('suspended', suspended)
  $('#power-title').textContent = suspended ? 'Suspended' : 'Power'
  $('#options').hidden = suspended
  $('#resume').hidden = !suspended
  if (suspended) $('#resume button').focus()
}

dialog.onclick = event => {
  if (!event.target.matches('button')) return
  dialog.close(event.target.value)
}
dialog.onclose = async () => {
  if (dialog.returnValue === 'restart') return playConsole('shutdown')
  if (dialog.returnValue === 'suspend') {
    await playConsole('suspend')
    setSuspended(true)
    dialog.returnValue = 'resume'
    dialog.showModal()
    return
  }
  if (document.body.classList.contains('suspended')) {
    setSuspended(false)
    await playConsole('resume')
  }
  ready()
}
function startDesktop() {
  updateTime()
  showGreeting()
  holdGreeting()
  buildTree()
  login()
}
