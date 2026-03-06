// BotForge Widget v1.0 — Vanilla JS, zéro dépendance
;(function (window) {
  'use strict'

  // Auto-détection de l'URL API depuis l'attribut src du script
  var scriptEl = document.currentScript || (function () {
    var scripts = document.getElementsByTagName('script')
    return scripts[scripts.length - 1]
  })()
  var scriptSrc = scriptEl ? scriptEl.src : ''
  var API_BASE = scriptSrc
    ? scriptSrc.replace(/\/public\/widget\.js.*$/, '')
    : 'http://localhost:3001'

  var BotForge = {
    _initialized: false,
    _button: null,
    _container: null,
    _iframe: null,
    _open: false,
    _iframeUrl: '',

    init: function (config) {
      if (this._initialized) return
      this._initialized = true

      var botId    = (config && config.botId)    || ''
      var position = (config && config.position) || 'bottom-right'
      var color    = (config && config.color)    || '#6366f1'
      var offset   = (config && config.offset)   || 20

      if (!botId) {
        console.warn('[BotForge] botId est requis')
        return
      }

      this._iframeUrl = API_BASE + '/public/chat.html?botId=' + encodeURIComponent(botId)

      // --- Styles ---
      var style = document.createElement('style')
      style.textContent =
        '#bf-btn{' +
          'position:fixed;width:56px;height:56px;border-radius:50%;' +
          'border:none;cursor:pointer;' +
          'display:flex;align-items:center;justify-content:center;' +
          'box-shadow:0 4px 20px rgba(0,0,0,.28);' +
          'transition:transform .2s,box-shadow .2s;' +
          'z-index:2147483647;' +
        '}' +
        '#bf-btn:hover{transform:scale(1.08);box-shadow:0 6px 28px rgba(0,0,0,.36)}' +
        '#bf-frame{' +
          'position:fixed;width:380px;height:560px;' +
          'border:none;border-radius:16px;overflow:hidden;' +
          'box-shadow:0 8px 40px rgba(0,0,0,.28);' +
          'z-index:2147483646;' +
          'transition:opacity .2s,transform .2s;' +
        '}' +
        '#bf-frame.bf-closed{opacity:0;pointer-events:none;transform:translateY(12px) scale(.97)}' +
        '#bf-frame iframe{width:100%;height:100%;border:none}'
      document.head.appendChild(style)

      var isRight = position !== 'bottom-left'
      var edgeProp = isRight ? 'right' : 'left'

      // Responsive : plein écran sur mobile
      var frameWidth = window.innerWidth < 420 ? (window.innerWidth - offset * 2) + 'px' : '380px'
      var frameLeft  = (!isRight || window.innerWidth < 420) ? offset + 'px' : 'auto'
      var frameRight = (isRight && window.innerWidth >= 420) ? offset + 'px' : 'auto'

      // --- Bouton flottant ---
      var btn = document.createElement('button')
      btn.id = 'bf-btn'
      btn.setAttribute('aria-label', 'Ouvrir le chat')
      btn.style.cssText =
        'bottom:' + offset + 'px;' +
        edgeProp + ':' + offset + 'px;' +
        'background:' + color + ';'
      btn.innerHTML = _iconChat()
      document.body.appendChild(btn)
      this._button = btn

      // --- Conteneur iframe ---
      var container = document.createElement('div')
      container.id = 'bf-frame'
      container.className = 'bf-closed'
      container.style.cssText =
        'bottom:' + (offset + 56 + 12) + 'px;' +
        'left:' + frameLeft + ';' +
        'right:' + frameRight + ';' +
        'width:' + frameWidth + ';'

      var iframe = document.createElement('iframe')
      iframe.setAttribute('title', 'BotForge Chat')
      iframe.setAttribute('allow', 'clipboard-write')
      container.appendChild(iframe)
      document.body.appendChild(container)

      this._container = container
      this._iframe = iframe

      // --- Événements ---
      var self = this
      btn.addEventListener('click', function () {
        if (self._open) self.close(); else self.open()
      })
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && self._open) self.close()
      })
    },

    open: function () {
      // Lazy-load : src chargé seulement au premier clic
      if (!this._iframe.src || this._iframe.src === window.location.href) {
        this._iframe.src = this._iframeUrl
      }
      this._container.classList.remove('bf-closed')
      this._button.innerHTML = _iconClose()
      this._button.setAttribute('aria-label', 'Fermer le chat')
      this._open = true
    },

    close: function () {
      this._container.classList.add('bf-closed')
      this._button.innerHTML = _iconChat()
      this._button.setAttribute('aria-label', 'Ouvrir le chat')
      this._open = false
    },
  }

  function _iconChat() {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>'
  }

  function _iconClose() {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
  }

  window.BotForge = BotForge
})(window)
