// 密码只在本次解密时使用，不写入命令历史或浏览器存储。
function requestAccess(onSuccess, onCancel) {
  const modal = document.createElement('dialog')
  modal.id = 'unlock'
  modal.setAttribute('aria-label', 'Unlock .secrets')
  modal.innerHTML = `
    <h2>.secrets</h2>
    <form>
      <label>Password<input type="password" required autofocus autocomplete="off"></label>
      <div class="error" role="alert"></div>
      <button type="submit">[ Unlock ]</button>
      <button type="button">[ Cancel ]</button>
    </form>`
  document.body.append(modal)
  const field = modal.querySelector('input')
  const submit = modal.querySelector('[type=submit]')
  modal.querySelector('[type=button]').onclick = () => modal.close()
  modal.onclose = () => {
    field.value = ''
    modal.remove()
    if (modal.returnValue !== 'ok') onCancel()
  }
  modal.querySelector('form').onsubmit = async event => {
    event.preventDefault()
    if (submit.disabled) return
    const error = modal.querySelector('.error')
    if (!globalThis.crypto?.subtle) {
      error.textContent = 'Use HTTPS, localhost or a local file.'
      return
    }
    submit.disabled = true
    error.textContent = ''
    const password = new TextEncoder().encode(field.value)
    field.value = ''
    let files
    try {
      const [salt, iv, data] = sealedHome.map(s => Uint8Array.from(atob(s), c => c.charCodeAt(0)))
      const source = await crypto.subtle.importKey('raw', password, 'PBKDF2', false, ['deriveKey'])
      const key = await crypto.subtle.deriveKey(
        {name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256'},
        source, {name: 'AES-GCM', length: 256}, false, ['decrypt'])
      const plain = await crypto.subtle.decrypt({name: 'AES-GCM', iv}, key, data)
      files = JSON.parse(new TextDecoder().decode(plain))
    } catch {
      error.textContent = '[ ERROR ] Incorrect password or damaged data.'
      submit.disabled = false
      field.focus()
      return
    }
    if (!modal.open) return
    modal.close('ok')
    onSuccess(files)
  }
  modal.showModal()
}
