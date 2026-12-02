/* MaxPower - Nexa Digital | JavaScript ES6 */
'use strict';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- Menu responsivo (RF16) ---------- */
const burger = $('#burger'), menu = $('#menu');
const setMenu = open => {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  document.body.style.overflow = open ? 'hidden' : '';
};
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
$$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') { setMenu(false); closeModal(); } });

/* ---------- Seção ativa (RF19) e voltar ao topo (RF17) ---------- */
const links = $$('.menu__list a');
const obs = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('main section[id]').forEach(s => obs.observe(s));
const totop = $('#totop');
addEventListener('scroll', () => { totop.hidden = scrollY < 500; }, { passive: true });

/* ---------- Seleção de plano (RF08) ---------- */
$$('[data-plan]').forEach(b => b.addEventListener('click', () => { $('#plano').value = b.dataset.plan; }));

/* ---------- Carrossel de depoimentos (RF10) ---------- */
const slides = $$('.slide'), dotsNav = $('#dotsNav');
let idx = 0, timer;
slides.forEach((_, i) => {
  const d = document.createElement('button');
  d.type = 'button'; d.setAttribute('aria-label', `Ir para o depoimento ${i + 1}`);
  d.addEventListener('click', () => { show(i); restart(); });
  dotsNav.appendChild(d);
});
function show(i) {
  idx = (i + slides.length) % slides.length;
  slides.forEach((s, n) => s.classList.toggle('active', n === idx));
  $$('button', dotsNav).forEach((d, n) => d.toggleAttribute('aria-current', n === idx) || d.removeAttribute('aria-current'));
  $$('button', dotsNav).forEach((d, n) => d.setAttribute('aria-current', n === idx));
}
const restart = () => { clearInterval(timer); timer = setInterval(() => show(idx + 1), 6000); };
$('#prev').addEventListener('click', () => { show(idx - 1); restart(); });
$('#next').addEventListener('click', () => { show(idx + 1); restart(); });
show(0); restart();

/* ---------- Máscara de telefone (RF12) ---------- */
const tel = $('#tel');
tel.addEventListener('input', () => {
  const d = tel.value.replace(/\D/g, '').slice(0, 11);
  tel.value = d.length > 10 ? d.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3')
    : d.length > 6 ? d.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3')
    : d.length > 2 ? d.replace(/(\d{2})(\d+)/, '($1) $2') : d;
});

/* ---------- Validação e envio (RF11, RF12, RF13) ---------- */
const form = $('#form');
const sanitize = v => v.replace(/[<>]/g, '').trim();   // evita injeção de código (RNF08)
const rules = {
  nome: v => sanitize(v).split(/\s+/).filter(Boolean).length >= 2 || 'Informe seu nome completo.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Informe um e-mail válido.',
  tel: v => /^\(\d{2}\) \d{4,5}-\d{4}$/.test(v) || 'Informe um telefone com DDD.',
  lgpd: (v, el) => el.checked || 'É necessário concordar com o uso dos dados.'
};
function check(name) {
  const el = form.elements[name], res = rules[name](el.value, el);
  const box = el.closest('.field'), msg = $('#e-' + name);
  box.classList.toggle('invalid', res !== true);
  msg.textContent = res === true ? '' : res;
  el.setAttribute('aria-invalid', res !== true);
  return res === true;
}
Object.keys(rules).forEach(n => form.elements[n].addEventListener('blur', () => check(n)));
form.addEventListener('submit', e => {
  e.preventDefault();
  const ok = Object.keys(rules).map(check).every(Boolean);
  if (!ok) { const bad = $('.invalid input', form); if (bad) bad.focus(); return; }
  openModal();
  form.reset();
});

/* ---------- Modal de confirmação ---------- */
const modal = $('#modal');
function openModal() { modal.hidden = false; $('#modalOk').focus(); }
function closeModal() { modal.hidden = true; }
$('#modalOk').addEventListener('click', closeModal);
$('#modalX').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
