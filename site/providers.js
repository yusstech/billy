// Only owner-supplied, public service lists may appear alongside a service.
for (const [section, label, value] of [
  ['data', 'Supported networks', import.meta.env.VITE_BILLY_NETWORKS],
  ['tv', 'Supported TV subscriptions', import.meta.env.VITE_BILLY_TV]
]) {
  const action = document.querySelector('#' + section + ' :is(.action,.actions)')
  if (!value || !action) continue
  const providers = value.split(',').map(name => name.trim())
  if (providers.length > 24 || !providers.every(name => /^[\p{L}\p{M}\d .&+’'()-]{1,60}$/u.test(name))) continue
  const summary = document.createElement('p')
  summary.textContent = label + ' · ' + [...new Set(providers)].join(', ')
  const actions = action.closest('.actions') || action
  actions.before(summary)
}
