const find = selector => document.querySelector(selector)
const menu = find('#menu')
const services = find('#services-button')
const options = find('#options')
const header = find('header')
const expanded = button => button.getAttribute('aria-expanded') === 'true'
function setOpen(button, open) {
  button.setAttribute('aria-expanded', String(open))
  if (button === services) options.hidden = !open
  else header.classList.toggle('open', open)
}
function closeMenus() {
  setOpen(services, false)
  setOpen(menu, false)
}
for (const button of [menu, services]) {
  button.onclick = () => {
    if (button === menu && expanded(menu)) closeMenus()
    else setOpen(button, !expanded(button))
  }
}
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  const current = expanded(services) ? services : menu
  if (expanded(current)) {
    setOpen(current, false)
    current.focus()
  }
})
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) closeMenus()
})
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) closeMenus()
  else if (!event.target.closest('.services')) setOpen(services, false)
})

// Keep the selected illustration study when returning from a guide.
if (new URLSearchParams(location.search).get('style') === 'b') {
  for (const link of document.querySelectorAll('a[href^="/"]')) {
    const target = new URL(link.href)
    if (target.origin !== location.origin) continue
    target.searchParams.set('style', 'b')
    link.href = target.href
  }
}
