(() => {
  const search = document.querySelector('#hub-search');
  const filter = document.querySelector('#hub-filter');
  const count = document.querySelector('#hub-result-count');
  const random = document.querySelector('#hub-random');
  const empty = document.querySelector('#hub-empty');
  if (!search) return;
  const normalize = value => value.toLocaleLowerCase('hu').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const entries = [...document.querySelectorAll('#jatekhub .hub-card')].map(card => ({
    card, text:normalize(card.querySelector('.hub-content').textContent),
    added:card.hasAttribute('data-new-game')
  }));
  function apply() {
    const terms = normalize(search.value.trim()).split(/\s+/);
    let visible = 0;
    for (const {card,text,added} of entries) {
      const selected = filter.value === 'all' || (filter.value === 'new') === added;
      card.hidden = !selected || !terms.every(term => text.includes(term));
      if (!card.hidden) visible++;
    }
    count.textContent = visible === entries.length ? visible+' játszható cím' : visible+' / '+entries.length+' játék';
    empty.hidden = visible !== 0;
    random.disabled = visible === 0;
  }
  search.addEventListener('input',apply);
  filter.addEventListener('change',apply);
  random.addEventListener('click',() => {
    const pool = entries.filter(({card}) => !card.hidden);
    if (pool.length) pool[Math.floor(Math.random()*pool.length)].card.querySelector('a').click();
  });
  apply();
})();
