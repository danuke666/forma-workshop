// В открытом коде хранятся только публичные параметры трекеров.
const trackers = {
  yandex: 115109254,
  matomoBase: 'https://forma-danuke666.matomo.cloud/',
  matomoSite: 1,
  webMetrics: 'dcabd80b-4d0e-4d4e-9093-fc202d07abcc'
}
const configActive = Boolean(trackers.yandex || trackers.webMetrics ||
  (trackers.matomoBase && trackers.matomoSite))
let enabled = false
function loadTracker(url, attrs={}) {
  const script = document.createElement('script')
  script.async = true
  script.src = url
  for (const [k,v] of Object.entries(attrs)) script.setAttribute(k,v)
  const host = new URL(url).hostname
  const label = host === 'mc.yandex.ru' ? 'Яндекс Метрика' :
    host === 'cdn.matomo.cloud' ? 'Matomo' : 'WebMetrics'
  const line = document.createElement('li')
  document.querySelector('#trackerInfo').append(line)
  line.textContent = label + ' — загрузка…'
  script.onerror = () => { line.textContent = label + ' — ошибка загрузки' }
  script.onload = () => {
    line.textContent = label + ' — скрипт загружен'
  }
  document.head.append(script)
}
function enableAnalytics() {
  if (enabled || !configActive) return
  enabled = true
  if ('PerformanceObserver' in window) {
    const seen = new Map()
    const observer = new PerformanceObserver(batch => {
      for (const entry of batch.getEntries()) {
        const u = new URL(entry.name)
        if (!['mc.yandex.ru','app.web-metrics.ru','forma-danuke666.matomo.cloud'].includes(u.hostname)) continue
        if (entry.initiatorType === 'script') continue
        const destination = u.hostname + u.pathname.replace(/\/watch\/.*/, '/watch')
        seen.set(destination,(seen.get(destination)||0)+1)
      }
      document.querySelector('#requests').textContent =
        Array.from(seen, ([url,n]) => url+' × '+n).join(' · ')
    })
    observer.observe({entryTypes:['resource']})
  }
  if (trackers.yandex) {
    window.ym = window.ym || function(){ (ym.a = ym.a || []).push(arguments) }
    ym.l = Date.now()
    ym(trackers.yandex,'init',{defer:true,clickmap:false,webvisor:false})
    loadTracker('https://mc.yandex.ru/metrika/tag.js?id='+trackers.yandex)
  }
  if (trackers.matomoBase && trackers.matomoSite) {
    const base = trackers.matomoBase.replace(/\/+$/,'')+'/'
    window._paq = window._paq || []
    _paq.push(['setTrackerUrl', base+'matomo.php'])
    _paq.push(['setSiteId', String(trackers.matomoSite)])
    loadTracker('https://cdn.matomo.cloud/forma-danuke666.matomo.cloud/matomo.js')
  }
  if (trackers.webMetrics) {
    loadTracker('https://app.web-metrics.ru/em.js',
      {'data-website-id':trackers.webMetrics})
  }
  track('Просмотр')
}
let previousUrl = document.referrer
function track(action) {
  if (!enabled) return
  if (action === 'Просмотр') {
    if (trackers.yandex) ym(trackers.yandex,'hit',location.href,
      {title:document.title,referer:previousUrl})
    if (window._paq) {
      if (previousUrl) _paq.push(['setReferrerUrl',previousUrl])
      _paq.push(['setCustomUrl',location.href])
      _paq.push(['setDocumentTitle',document.title])
      _paq.push(['trackPageView'])
    }
    previousUrl = location.href
  } else if (action === 'training_cta_click') {
    if (trackers.yandex) ym(trackers.yandex,'reachGoal',action)
    if (window._paq) _paq.push(['trackEvent','Workshop',action])
    if (trackers.webMetrics && typeof window.umami?.track === 'function') {
      window.umami.track(action)
    }
  }
}
