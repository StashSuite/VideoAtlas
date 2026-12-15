const captions = [
  document.querySelector('#caption').textContent,
  '2,400作品を48の島に分けた表示例です。中央に「ライブ」の島が見えます。',
  'グループごとに四角く並べる「整列」表示。Motionで全作品が同時に動きます。',
  '「ライブ」の島に集まった74作品。ライブ映像に寄ってみます。',
  'ライブ映像が全画面に。ホイールを手前に回すとマップへ戻れます。'
]
const modes = [...document.querySelectorAll('.modes button')]
const shots = [...document.querySelectorAll('#screens img')]
const video = document.querySelector('#screens video')
const still = document.querySelector('#screens .shot')
const muteBtn = document.querySelector('#mute-toggle')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
video.poster = shots[0].src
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
