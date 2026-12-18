export async function solveOn(p, t) {
  await p.evaluate(async (t) => {
    const flush = () => new Promise((r) => queueMicrotask(r))
    const el = (s) => document.querySelector(s)
    const find = (s, test) => [...document.querySelectorAll(s)].find(test)
    const press = async (e) => {
      if (!e || e.disabled) throw Error('Unusable control ' + t.q + ',' + e?.textContent)
      e.click()
      await flush()
    }
    if (t.type === 'pick') await press(find('.option', (e) => e.lastElementChild.textContent === t.options[0]))
    if (t.type === 'fill') {
      const entry = el('.fill')
      entry.value = t.answers[0]
      entry.dispatchEvent(new Event('input', { bubbles: true }))
      await flush()
    }
    if (t.type === 'order') for (const s of t.items) await press(find('.tiles .tile', (e) => e.textContent === s))
    if (t.type === 'match')
      for (const [a, b] of t.pairs) {
        await press(find('.pairs button:nth-child(odd)', (e) => e.lastElementChild.textContent === a))
        await press(find('.pairs button:nth-child(even)', (e) => e.lastElementChild.textContent === b))
      }
    await press(el('.foot button:last-child'))
    if (!el('.success')) throw Error('Failed ' + t.q + document.body.innerText)
    await press(el('.foot button:last-child'))
  }, t)
}
