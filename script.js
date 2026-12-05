/* ==========================================================================
   CONFIGURAÇÃO
   Troque pelo número real com DDI + DDD, somente dígitos. Ex.: 5541999999999
   ========================================================================== */
const WHATSAPP_NUMBER = '5541991457534';
const WHATSAPP_DEFAULT_MSG = 'Olá! Gostaria de agendar uma consulta nutricional online.';

/* Mensagens personalizadas por página. A chave é o nome do arquivo da página. */
const WA_MESSAGES_BY_PAGE = {
  'index.html': 'Olá! Vi o site e gostaria de saber mais sobre a consulta nutricional online.',
  'emagrecimento.html': 'Olá! Quero emagrecer de forma sustentável com acompanhamento nutricional online.',
  'saude-da-mulher.html': 'Olá! Gostaria de agendar uma consulta para saúde da mulher (SOP/endometriose).',
  'hipertrofia.html': 'Olá! Quero um acompanhamento nutricional esportivo para hipertrofia e performance.',
  'como-funciona.html': 'Olá! Vi como funciona o atendimento e quero começar.',
  'sobre.html': 'Olá! Conheci seu trabalho pelo site e gostaria de agendar uma conversa.',
  'politica-de-privacidade.html': 'Olá! Tenho uma dúvida sobre a consulta online.'
};

/* ==========================================================================
   UTILIDADES
   ========================================================================== */
function getCurrentPage() {
  const file = window.location.pathname.split('/').pop();
  return file === '' ? 'index.html' : file;
}

function buildWhatsAppUrl(message) {
  const text = encodeURIComponent(message || WHATSAPP_DEFAULT_MSG);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

/* ==========================================================================
   LINKS DINÂMICOS DO WHATSAPP
   Qualquer elemento com a classe .js-wa recebe href com mensagem personalizada.
   Use data-wa-msg="..." para uma mensagem específica do botão.
   Sem JavaScript, o href padrão do HTML continua funcionando.
   ========================================================================== */
function initWhatsAppLinks() {
  const pageMessage = WA_MESSAGES_BY_PAGE[getCurrentPage()] || WHATSAPP_DEFAULT_MSG;

  document.querySelectorAll('.js-wa').forEach((el) => {
    const customMsg = el.dataset.waMsg;
    const message = customMsg || pageMessage;
    el.setAttribute('href', buildWhatsAppUrl(message));
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener noreferrer');

    el.addEventListener('click', () => {
      // Ponto de extensão para analytics, por exemplo: gtag('event', 'whatsapp_click', {...})
      el.dataset.waLastClick = new Date().toISOString();
    });
  });
}

/* ==========================================================================
   MENU MOBILE E DROPDOWN DE ESPECIALIDADES
   ========================================================================== */
function initNavigation() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('main-nav');
  if (!toggle || !nav) return;

  const setMenuState = (open) => {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.textContent = open ? 'Fechar' : 'Menu';
  };

  toggle.addEventListener('click', () => {
    setMenuState(!nav.classList.contains('open'));
  });

  // Dropdown de Especialidades (funciona em desktop por clique e no mobile)
  document.querySelectorAll('.dropdown-toggle').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      const menu = btn.nextElementSibling;
      const isOpen = menu.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  // Fecha o dropdown ao clicar fora
  document.addEventListener('click', (event) => {
    document.querySelectorAll('.dropdown.open').forEach((menu) => {
      if (!menu.parentElement.contains(event.target)) {
        menu.classList.remove('open');
        menu.previousElementSibling.setAttribute('aria-expanded', 'false');
      }
    });
  });

  // Fecha com a tecla Esc
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setMenuState(false);
      document.querySelectorAll('.dropdown.open').forEach((menu) => {
        menu.classList.remove('open');
        menu.previousElementSibling.setAttribute('aria-expanded', 'false');
      });
    }
  });

  // Marca o link da página atual
  const current = getCurrentPage();
  nav.querySelectorAll('a[href]').forEach((link) => {
    if (link.getAttribute('href') === current) {
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* ==========================================================================
   BANNER DE COOKIES (LGPD)
   Escolha salva em localStorage. Sem escolha, o banner aparece.
   ========================================================================== */
const COOKIE_KEY = 'consentimento-cookies';

function getCookieConsent() {
  try {
    return localStorage.getItem(COOKIE_KEY);
  } catch (error) {
    return null; // navegadores com storage bloqueado
  }
}

function saveCookieConsent(value) {
  try {
    localStorage.setItem(COOKIE_KEY, value);
  } catch (error) {
    /* storage indisponível: o banner será exibido novamente na próxima visita */
  }
}

function initCookieBanner() {
  const banner = document.getElementById('cookie-banner');
  if (!banner) return;

  if (getCookieConsent()) {
    banner.hidden = true;
    return;
  }

  banner.hidden = false;

  banner.querySelector('[data-cookie="aceitar"]').addEventListener('click', () => {
    saveCookieConsent('aceito');
    banner.hidden = true;
  });

  banner.querySelector('[data-cookie="recusar"]').addEventListener('click', () => {
    saveCookieConsent('recusado');
    banner.hidden = true;
  });
}

/* ==========================================================================
   INICIALIZAÇÃO
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initWhatsAppLinks();
  initNavigation();
  initCookieBanner();
});
