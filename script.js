(() => {
  const raiz = document.documentElement;
  if (!raiz.classList.contains('intro')) return;
  clearTimeout(window.reservaIntro);

  const bloqueados = document.querySelectorAll('.site-header, main, footer, .back-to-top, .skip-link');
  const finalizar = () => {
    raiz.classList.remove('intro', 'chegada', 'fonte-pronta');
    bloqueados.forEach((elemento) => { elemento.inert = false; });
    const nomeEntrada = document.getElementById('entradaNome');
    if (nomeEntrada) nomeEntrada.style.transform = '';
  };

  try {
    bloqueados.forEach((elemento) => { elemento.inert = true; });
    window.scrollTo(0, 0);

    const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pista = document.getElementById('entradaPista');
    const nome = document.getElementById('entradaNome');
    const titulo = document.getElementById('hero-title');
    const foto = document.querySelector('.hero-image img');
    const INTRODUCAO = reduzir ? 0 : 1600;
    const LIMITE = 4000;
    const inicio = performance.now();
    const esperas = [];
    let concluidas = 0;
    let chegou = false;

    const aguardar = (alvo, evento) => new Promise((ok) => alvo.addEventListener(evento, ok, { once: true }));

    esperas.push(foto && !foto.complete ? Promise.race([aguardar(foto, 'load'), aguardar(foto, 'error')]) : Promise.resolve());
    const fonte = document.fonts?.load ? document.fonts.load('400 1em azonix').then(() => document.fonts.ready) : Promise.resolve();
    const mostrarNome = () => raiz.classList.add('fonte-pronta');
    fonte.then(mostrarNome, mostrarNome);
    esperas.push(fonte);
    esperas.push(document.readyState === 'complete' ? Promise.resolve() : aguardar(window, 'load'));

    const concluir = () => { concluidas += 1; };
    esperas.forEach((espera) => espera.then(concluir, concluir));

    const chegar = () => {
      if (chegou) return;
      chegou = true;
      if (!raiz.classList.contains('intro')) {
        finalizar();
        return;
      }
      mostrarNome();
      pista.style.setProperty('--progresso', 1);
      setTimeout(() => {
        try {
          let destino = '';
          if (!reduzir) {
            const de = nome.getBoundingClientRect();
            const para = titulo.getBoundingClientRect();
            const escala = parseFloat(getComputedStyle(titulo).fontSize) / parseFloat(getComputedStyle(nome).fontSize);
            if (de.width && Number.isFinite(escala)) {
              destino = `translate(${para.left - de.left}px, ${para.top - de.top}px) scale(${escala})`;
            }
          }
          raiz.classList.add('chegada');
          bloqueados.forEach((elemento) => { elemento.inert = false; });
          if (destino) nome.style.transform = destino;
          setTimeout(finalizar, reduzir ? 400 : 2600);
        } catch (erro) {
          console.error(erro);
          finalizar();
        }
      }, reduzir ? 0 : 250);
    };

    const desenhar = (agora) => {
      if (chegou) return;
      if (!raiz.classList.contains('intro')) {
        finalizar();
        return;
      }
      try {
        const tempo = INTRODUCAO ? Math.min(1, (agora - inicio) / INTRODUCAO) : 1;
        const progresso = Math.min(concluidas / esperas.length, tempo);
        pista.style.setProperty('--progresso', progresso);
        pista.setAttribute('aria-valuenow', String(Math.round(progresso * 100)));
        if (progresso >= 1 || agora - inicio > LIMITE) {
          chegar();
          return;
        }
        requestAnimationFrame(desenhar);
      } catch (erro) {
        console.error(erro);
        finalizar();
      }
    };

    requestAnimationFrame(desenhar);
  } catch (erro) {
    console.error(erro);
    finalizar();
  }
})();

const root = document.documentElement;
const themeIcons = {
  sun: '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>'
};
const themeIconEl = document.getElementById('themeIcon');
const themeToggle = document.getElementById('themeToggle');
const lerTema = () => {
  try {
    return localStorage.getItem('theme');
  } catch (erro) {
    console.error(erro);
    return null;
  }
};
const savedTheme = lerTema();

const updateIcon = (theme) => {
  if (themeIconEl) themeIconEl.innerHTML = theme === 'dark' ? themeIcons.sun : themeIcons.moon;
};

const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
const initialTheme = savedTheme || (systemPrefersLight ? 'light' : 'dark');
document.documentElement.setAttribute('data-theme', initialTheme);
updateIcon(initialTheme);

themeToggle?.addEventListener('click', () => {
  const isDark = root.getAttribute('data-theme') === 'dark';
  const nextTheme = isDark ? 'light' : 'dark';
  root.setAttribute('data-theme', nextTheme);
  try {
    localStorage.setItem('theme', nextTheme);
  } catch (erro) {
    console.error(erro);
  }
  updateIcon(nextTheme);
});

document.getElementById('year').textContent = new Date().getFullYear();

const revealTargets = document.querySelectorAll('.hero-image, .section, .card, .case, .timeline-item');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!prefersReducedMotion && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0, rootMargin: '0px 0px 15% 0px' });

  revealTargets.forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
}

const backToTopBtn = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  if (window.scrollY > 300) {
    backToTopBtn.classList.add('show');
  } else {
    backToTopBtn.classList.remove('show');
  }
});
backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

const dicas = document.querySelectorAll('.dica');

dicas.forEach((dica) => {
  dica.addEventListener('pointerleave', () => dica.classList.remove('dica-oculta'));
  dica.addEventListener('focusin', () => dica.classList.remove('dica-oculta'));
});

document.addEventListener('keydown', (evento) => {
  if (evento.key !== 'Escape') return;
  dicas.forEach((dica) => {
    dica.classList.add('dica-oculta');
    dica.querySelector('.dica-gatilho')?.blur();
  });
});

const moreProjects = document.querySelector('.more-projects');
const moreProjectsToggle = document.querySelector('.more-projects-toggle');
const moreProjectsContent = document.getElementById('more-projects-content');
let moreProjectsCloseTimeout;

moreProjectsToggle?.addEventListener('click', () => {
  const isOpen = moreProjectsToggle.getAttribute('aria-expanded') === 'true';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.clearTimeout(moreProjectsCloseTimeout);
  moreProjectsToggle.setAttribute('aria-expanded', String(!isOpen));

  if (!isOpen) {
    moreProjectsContent.hidden = false;
    window.requestAnimationFrame(() => moreProjects.classList.add('is-open'));
    return;
  }

  moreProjects.classList.remove('is-open');
  if (reduceMotion) {
    moreProjectsContent.hidden = true;
    return;
  }
  moreProjectsCloseTimeout = window.setTimeout(() => {
    moreProjectsContent.hidden = true;
  }, 320);
});
