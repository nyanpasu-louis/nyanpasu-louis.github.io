const playConsole = (() => {
  const overlay = document.querySelector('#boot')
  const terminal = document.querySelector('#console')
  const canvas = overlay.querySelector('canvas')
  const events = []
  let time = 1500

  // 无时间戳的固件输出按行推进，文件读取使用日志中的实际耗时。
  for (const stage of bootLog.slice(0, 2)) {
    for (const line of stage.split('\n')) {
      const read = line.match(/bytes read in (\d+) ms/)
      if (read) time += Number(read[1])
      events.push({time, line})
      if (line !== 'Starting kernel ...') time += line ? 18 : 8
    }
    if (stage === bootLog[0]) time += 100
  }

  const kernelStart = time + 600
  for (const line of bootLog[2].split('\n')) {
    const stamp = line.match(/^\[\s*(\d+\.\d+)\]/)
    time = stamp ? kernelStart + Number(stamp[1]) * 1000 : time + 46
    events.push({time, line})
  }

  function writeLine(line, fragment) {
    console.log(line)
    const pieces = line.split(/(\[\s*\d+\.\d+\]|\bOK\b|NyanOS|U-Boot(?: SPL)?|Cat RK3588|Rockchip RK3588|arm64|ttyS2|6\.12\.0-cat|\/[^\s.]+(?:\.[a-z]+)?)/g)
    pieces.forEach((part, index) => {
      if (index % 2 === 0) return fragment.append(part)
      const token = document.createElement('span')
      token.className = part.startsWith('[') ? 'stamp' : part === 'OK' ? 'ok'
        : /^(NyanOS|U-Boot)/.test(part) ? 'system' : 'machine'
      token.textContent = part
      fragment.append(token)
    })
    fragment.append('\n')
  }

  // 方块从左上向右下铺满屏幕，在全覆盖时切换到桌面。
  const ctx = canvas.getContext('2d')
  const theme = getComputedStyle(overlay)
  const colors = ['--title', '--service', '--device', '--path'].map(key => theme.getPropertyValue(key))
  function wipe(progress) {
    const size = 24
    const cols = Math.ceil(innerWidth / size)
    const rows = Math.ceil(innerHeight / size)
    if (canvas.width !== innerWidth) canvas.width = innerWidth
    if (canvas.height !== innerHeight) canvas.height = innerHeight
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const order = (x + y + ((x * 13 + y * 7) % 9)) / (cols + rows + 8)
        if (progress < order || progress >= 1 + order) continue
        ctx.fillStyle = colors[Math.floor(x / cols * colors.length)]
        ctx.fillRect(x * size, y * size, size, size)
      }
    }
  }

  // 首条内核时间戳之前均匀排入服务日志，之后按原时间戳播放。
  function powerTimeline(source) {
    const lines = source.split('\n')
    const stamps = lines.map(line => line.match(/^\[\s*(\d+\.\d+)\]/))
    const first = stamps.findIndex(Boolean)
    const interval = first > 0 ? Number(stamps[first][1]) * 1000 / first : 46
    let time = 0
    return lines.map((line, i) => {
      if (stamps[i]) time = Number(stamps[i][1]) * 1000
      else time = i < first ? i * interval : time + 46
      return {time, line}
    })
  }

  return function play(mode) {
    const timeline = mode === 'boot' ? events : powerTimeline(powerLogs[mode])
    const transition = timeline.at(-1).time + 420
    const reveal = mode === 'boot' || mode === 'resume'
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.body.classList.add('booting')
    document.body.inert = true
    terminal.hidden = false
    terminal.replaceChildren()
    ctx?.clearRect(0, 0, canvas.width, canvas.height)
    overlay.setAttribute('aria-label', 'NyanOS ' + mode)
    if (!overlay.isConnected) document.body.append(overlay)

    return new Promise(resolve => {
      let index = 0
      let start
      function frame(now) {
        start ??= now
        const elapsed = now - start
        if (index < timeline.length && elapsed >= timeline[index].time) {
          const fragment = document.createDocumentFragment()
          while (index < timeline.length && elapsed >= timeline[index].time) {
            writeLine(timeline[index++].line, fragment)
          }
          terminal.append(fragment)
          terminal.scrollTop = terminal.scrollHeight
        }
        if (elapsed >= transition) {
          if (mode === 'shutdown') {
            location.reload()
            return
          }
          const progress = !reveal || reduced || !ctx ? 2 : (elapsed - transition) / 360
          if (reveal && progress >= 1 && !terminal.hidden) {
            terminal.hidden = true
            document.body.classList.remove('booting')
            if (mode === 'boot') startDesktop()
          }
          if (progress >= 2) {
            overlay.remove()
            document.body.inert = false
            document.body.classList.remove('booting')
            resolve()
            return
          }
          wipe(progress)
        }
        requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
  }
})()

playConsole('boot').then(ready)
