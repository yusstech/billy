import { initMotion } from './motion.js'
import './providers.js'
import './navigation.js'
import { tasks } from './tasks.js'
import { mountDetails } from './detail.js'
import { initStories } from "./story.js"
const find = selector => document.querySelector(selector)
const direction = new URLSearchParams(location.search).get('style') === 'b' ? 'B' : 'A'
const scene = find('.scene')
scene.dataset.direction = direction
const poster = size => '/art/BLY_H01_' + direction + '_' + size + '_v01.webp'
find('picture source').srcset = poster('mobile')
find('picture img').src = poster('desktop')

const tablist = find('[role=tablist]')
const panel = find('#panel')
const advance = find('#advance')
const status = find('[role=status]')
mountDetails(scene, direction)
const portrait = find('.demo-portrait')
function selectTask(index) {
  const task = tasks[index]
  portrait.classList.remove('confirmed')
  find('.task-icon').innerHTML = task.icon
  Array.from(tablist.children).forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(index === i))
    tab.tabIndex = index === i ? 0 : -1
  })
  panel.setAttribute('aria-labelledby', tablist.children[index].id)
  find('.request').textContent = task.request
  find('.reply').textContent = task.review
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const bubble of panel.querySelectorAll('.bubble')) {
      for (const animation of bubble.getAnimations()) {
        animation.currentTime = 0
        animation.play()
      }
    }
  }
  status.textContent = ''
  advance.textContent = task.action || 'Confirm in demo'
  advance.onclick = () => {
    portrait.classList.add('confirmed')
    status.textContent = task.receipt
    const symbol = document.querySelectorAll('.rail svg')[index].cloneNode(true)
    status.prepend(symbol)
    advance.textContent = 'Try again'
    advance.onclick = () => selectTask(index)
  }
}

const chapters = ['send','data','power','tv','crypto','wallet']
tasks.forEach(({tab}, index) => {
  const button = document.createElement('button')
  button.id = 'task-' + index
  button.textContent = tab
  button.setAttribute('role', 'tab')
  button.setAttribute('aria-controls', 'panel')
  button.onclick = () => selectTask(index)
  tablist.append(button)
})
tablist.onkeydown = event => {
  const tabs = Array.from(tablist.children)
  const index = tabs.indexOf(event.target)
  const next = {
    ArrowRight: (index + 1) % tabs.length, ArrowLeft: (index - 1 + tabs.length) % tabs.length,
    Home: 0, End: tabs.length - 1
  }[event.key]
  if (next === undefined) return
  event.preventDefault()
  tabs[next].focus()
  selectTask(next)
}
const initial = new URLSearchParams(location.search).get('task')
selectTask(Math.max(0, chapters.indexOf(initial)))

const authorise = find('#authorise')
const outcome = find('#outcome')
authorise.onclick = () => {
  const done = find('.slip').classList.toggle('complete')
  outcome.disabled = done
  const result = outcome.value === 'Successful' ? 'Receipt · Successful' : 'Transfer · ' + outcome.value
  find('#slip-title').textContent = done ? result : 'Review transfer'
  find('.slip').dataset.outcome = done ? outcome.value : ''
  authorise.textContent = done ? 'Reset' : 'Authorise in demo'
}

const invitation = find('#referral-demo')
const referralSteps = [
  ['View referral demo', ''],
  ['Show a qualifying referral', 'Friend invited. No reward yet.'],
  ['Reset', 'Referral qualified. Reward earned.']
]
let step = 0
invitation.onclick = () => {
  step = (step + 1) % referralSteps.length
  invitation.dataset.stage = ['ready','invited','qualified'][step]
  const [action, message] = referralSteps[step]
  invitation.textContent = action
  find('#invite-state').textContent = message
}

function openHelp() {
  if (location.hash === '#status-help') find('#status-help').open = true
}
window.addEventListener('hashchange', openHelp)
openHelp()

// Keep everything visible when motion or IntersectionObserver is unavailable.
if ('IntersectionObserver' in window) {
  const chapter = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      const link = find('.index a[href="#' + target.id + '"]')
      if (isIntersecting) {
        find('.index [aria-current]')?.removeAttribute('aria-current')
        link.setAttribute('aria-current','location')
      }
      else link.removeAttribute('aria-current')
    }
  }, {rootMargin:'-44% 0px -55%'})
  document.querySelectorAll('#services article').forEach(el => chapter.observe(el))
}

initStories()
initMotion()
