const captions = [
  document.querySelector('#caption').textContent,
  'ジャンルごとに動画をまとめた作品マップです。',
  '「整列」では、グループごとに動画が四角く並びます。',
  '「空と水」の島を拡大。虹や滝、オーロラの映像が並びます。',
  'オーロラを全画面で再生。ホイールを手前に回すとマップに戻ります。'
]
const modes = [...document.querySelectorAll('.modes button')]
const shots = [...document.querySelectorAll('#screens img')]
const video = document.querySelector('#screens video')
const still = document.querySelector('#screens .shot')
const muteBtn = document.querySelector('#mute-toggle')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

let resume = !reduced.matches

function syncSound() {
  if (!muteBtn) return
  const on = !video.muted && video.volume > 0
  muteBtn.setAttribute('aria-pressed', String(on))
  muteBtn.querySelector('span').textContent = on ? 'BGMをミュート' : 'BGMをオン'
}
if (muteBtn) {
  muteBtn.onclick = () => {
    video.muted = !video.muted
    if (!video.muted && video.volume === 0) video.volume = 0.8
    if (!video.muted && video.paused) playVideo()
    syncSound()
  }
  video.addEventListener('volumechange', syncSound)
  syncSound()
}

function playVideo() {
  video.play().catch(() => { /* Native controls remain available. */ })
}
new IntersectionObserver(([entry]) => {
  if (video.hidden) return
  if (entry.isIntersecting) {
    if (resume) playVideo()
  } else {
    resume = !video.paused
    video.pause()
  }
}).observe(video)
reduced.addEventListener('change', () => {
  if (reduced.matches) {
    resume = false
    video.pause()
  }
})
modes.forEach((button, index) => button.onclick = () => {
  modes.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)))
  video.hidden = index !== 0
  still.hidden = index === 0
  if (muteBtn) muteBtn.hidden = index !== 0
  shots.forEach((img, i) => img.hidden = i !== index - 1)
  if (index === 0) {
    video.currentTime = 0
    resume = true
    playVideo()
  } else {
    resume = false
    video.pause()
  }
  document.querySelector('#caption').textContent = captions[index]
})

const modal = document.querySelector('dialog')
const pan = modal.querySelector('.pan')
const zoom = modal.querySelector('#zoom')
function setZoom(actual) {
  pan.classList.toggle('actual', actual)
  zoom.textContent = actual ? '全体表示' : '原寸表示'
  pan.scrollTo(0, 0)
}
document.querySelectorAll('.shot').forEach(button => button.onclick = () => {
  const current = button.querySelector('img:not([hidden])')
  const image = pan.querySelector('img')
  image.src = current.src
  image.alt = current.alt
  modal.querySelector('strong').textContent = button.closest('figure')
    ? modes[shots.indexOf(current) + 1].textContent
    : button.getAttribute('aria-label').replace('を拡大', '')
  modal.showModal()
  setZoom(false)
})
zoom.onclick = () => setZoom(!pan.classList.contains('actual'))
modal.querySelector('#close').onclick = () => modal.close()
modal.onclick = event => {
  if (event.target === modal) modal.close()
}
