import { initMotion } from './motion.js'
import './providers.js'
import './navigation.js'
import { initStories } from './story.js'

if (document.querySelector('.guide-art')) initStories()
initMotion()

const query = document.querySelector('#query')
if (query) {
  const questions = [...document.querySelectorAll('#answers details')]
  const reset = document.querySelector('#reset')
  const matches = document.querySelector('#matches')
  const topics = document.querySelectorAll('.topics a')
  query.parentElement.hidden = false

  function filter() {
    const words = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean)
    let count = 0
    for (const item of questions) {
      const text = (item.parentNode.querySelector('h2').textContent + ' ' +
        item.querySelector('summary').textContent + ' ' + item.querySelector('p').textContent).toLowerCase()
      item.hidden = !words.every(word => text.includes(word))
      if (!item.hidden) count++
    }
    for (const link of topics) {
      const section = document.querySelector(link.hash)
      section.hidden = !section.querySelector('details:not([hidden])')
      link.hidden = section.hidden
    }
    reset.hidden = !words.length
    matches.textContent = !words.length ? '' : count
      ? count + (count === 1 ? ' question found' : ' questions found')
      : 'No questions found. Try a shorter search.'
  }

  function showAnswer() {
    const item = questions.find(el => '#' + el.id === location.hash)
    if (!item) return
    if (item.hidden) {
      query.value = ''
      filter()
    }
    item.open = true
    item.scrollIntoView({block:'start', behavior:'instant'})
  }

  reset.onclick = () => {
    query.value = ''
    filter()
    query.focus()
  }
  query.addEventListener('input', filter)
  window.addEventListener('hashchange', showAnswer)
  window.addEventListener('pageshow', () => {
    filter()
    showAnswer()
  })
}
