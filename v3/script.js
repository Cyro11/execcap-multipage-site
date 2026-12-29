(() => {
  document.documentElement.classList.add('js');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#primary-nav');
  const setMenu = open => { toggle.setAttribute('aria-expanded', String(open)); toggle.querySelector('span').textContent = open ? 'Close' : 'Menu'; nav.classList.toggle('open', open); };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.header-inner')) setMenu(false); });
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  window.addEventListener('pageshow', () => setMenu(false));
  window.matchMedia('(min-width: 1101px)').addEventListener('change', e => { if(e.matches) setMenu(false); });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.header-inner') && nav.classList.contains('open')) setMenu(false);
  });
  const stages = [...document.querySelectorAll('.process-index a, .reading-index a')];
  if (stages.length) {
    const sections = stages.map(a => document.querySelector(a.hash));
    let pending = false;
    function update() {
      pending = false;
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
      const current = bottom ? stages.length - 1 : Math.max(0, sections.findLastIndex(s => s.getBoundingClientRect().top <= Math.max(145, innerHeight * .32)));
      stages.forEach((a, i) => {
        if (i === current) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }
    function schedule() {
      if (!pending) requestAnimationFrame(update);
      pending = true;
    }
    addEventListener('scroll', schedule, {passive:true});
    addEventListener('resize', schedule);
    addEventListener('load', schedule);
    schedule();
  }
  const inquiry = document.querySelector('[data-inquiry-form]');
  let draft = '';
  if (inquiry) {
    const topics = new Map([
      ['capital','Capital partnership'], ['owner','A business transition'],
      ['internships','Internships or training'], ['accelerator','ECA Accelerator'],
      ['target','Evaluating an acquisition target']
    ]);
    const initial = topics.get(new URLSearchParams(location.search).get('topic'));
    if (initial) inquiry.elements.role.value = initial;
    inquiry.addEventListener('input', () => {
      inquiry.querySelector('.draft-actions').hidden = true;
      inquiry.querySelector('.form-status').hidden = true;
      inquiry.querySelector('[data-open-mail]').removeAttribute('href');
      inquiry.querySelector('.email-draft').value = draft = '';
    });
  }
  inquiry?.addEventListener('submit', e => {
    e.preventDefault();
    if(!inquiry.reportValidity()) return;
    const data = new FormData(inquiry);
    draft = 'Name: ' + data.get('name') + '\nEmail: ' + data.get('email') + '\nTopic: ' + data.get('role') + '\n\n' + data.get('message');
    const url = 'mailto:jtolbert@ExecCapAdvisors.com?subject=' + encodeURIComponent('ExecCap inquiry: ' + data.get('role')) + '&body=' + encodeURIComponent(draft);
    inquiry.querySelector('.draft-actions').hidden = false;
    inquiry.querySelector('.email-draft').value = draft;
    const status = inquiry.querySelector('.form-status');
    status.hidden = false;
    status.textContent = 'Review your draft below. Nothing has been sent.';
    inquiry.querySelector('[data-open-mail]').href = url;
    inquiry.querySelector('.email-draft').focus();
  });
  document.querySelector('[data-copy-inquiry]')?.addEventListener('click', async () => {
    const status = inquiry.querySelector('.form-status');
    try { await navigator.clipboard.writeText(draft); status.textContent = 'Email text copied. Paste it into your email app, review it, and send it to jtolbert@ExecCapAdvisors.com.'; }
    catch { const text = inquiry.querySelector('.email-draft'); text.focus(); text.select(); status.textContent = 'The draft is selected. Copy it and paste it into your email app.'; }
  });
document.querySelectorAll('[data-requires-script]').forEach(button => { button.disabled = false; });
})();
