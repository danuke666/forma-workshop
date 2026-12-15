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
  script.onerror = () => {
    document.getElementById('status').textContent =
      'Не удалось загрузить трекер ' + new URL(url).hostname
  }
  document.head.append(script)
}
function enableAnalytics() {
  if (enabled || !configActive) return
  enabled = true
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
  }
}
