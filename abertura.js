(function () {
  const CHAVE_SESSAO = 'abertura_1quarto_exibida_v1';
  const DURACAO_FINAL = 1.5;
  const CAMINHO_LOCAL = 'imgs/abertura-logo.mp4.mp4';
  const CAMINHO_RAW = 'https://raw.githubusercontent.com/ALEXLUCASQTO555/ecc1quarto/main/imgs/abertura-logo.mp4.mp4';

  function jaRodouNestaSessao() {
    try {
      return sessionStorage.getItem(CHAVE_SESSAO) === '1';
    } catch (_) {
      return false;
    }
  }

  function marcarComoExibida() {
    try {
      sessionStorage.setItem(CHAVE_SESSAO, '1');
    } catch (_) {}
  }

  function veioDaIndexParaInicio() {
    try {
      const pagAtual = (window.location.pathname.split('/').pop() || '').toLowerCase();
      const ref = (document.referrer || '').toLowerCase();
      const ehInicio = pagAtual === 'inicio.html';
      const veioDaRaizOuIndex =
        ref.endsWith('/') ||
        ref.endsWith('/index.html') ||
        ref.includes('index.html');
      return ehInicio && veioDaRaizOuIndex;
    } catch (_) {
      return false;
    }
  }

  if (jaRodouNestaSessao() || veioDaIndexParaInicio()) {
    marcarComoExibida();
    return;
  }

  marcarComoExibida();

  function ocultarElementosVlibras(ocultar) {
    try {
      const alvos = document.querySelectorAll('[vw], [vw-access-button], [vw-plugin-wrapper]');
      alvos.forEach((el) => {
        if (ocultar) {
          el.dataset.prevDisplay1quarto = el.style.display || '';
          el.dataset.prevVisibility1quarto = el.style.visibility || '';
          el.dataset.prevOpacity1quarto = el.style.opacity || '';
          el.style.setProperty('display', 'none', 'important');
          el.style.setProperty('visibility', 'hidden', 'important');
          el.style.setProperty('opacity', '0', 'important');
        } else {
          el.style.removeProperty('display');
          el.style.removeProperty('visibility');
          el.style.removeProperty('opacity');
          if (el.dataset.prevDisplay1quarto) el.style.display = el.dataset.prevDisplay1quarto;
          if (el.dataset.prevVisibility1quarto) el.style.visibility = el.dataset.prevVisibility1quarto;
          if (el.dataset.prevOpacity1quarto) el.style.opacity = el.dataset.prevOpacity1quarto;
        }
      });
    } catch (_) {}
  }

  function montarOverlay() {
    if (!document.body) return;

    document.body.classList.add('abertura-ativa-1quarto');
    ocultarElementosVlibras(true);

    const estilo = document.createElement('style');
    estilo.id = 'estilo-abertura-1quarto';
    estilo.textContent = `
      body.abertura-ativa-1quarto [vw],
      body.abertura-ativa-1quarto div[vw],
      body.abertura-ativa-1quarto [vw-access-button],
      body.abertura-ativa-1quarto [vw-plugin-wrapper] {
        display: none !important;
        opacity: 0 !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
      #overlay-abertura-1quarto {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        background: #000000;
        z-index: 2147483647;
        overflow: hidden;
        opacity: 1;
        transition: opacity 0.35s ease;
      }
      #overlay-abertura-1quarto.saindo {
        opacity: 0;
        pointer-events: none;
      }
      #video-overlay-1quarto {
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        object-fit: contain;
        transform: scale(0.92);
        transform-origin: center center;
        display: block;
        background: #000000;
      }
    `;

    const overlay = document.createElement('div');
    overlay.id = 'overlay-abertura-1quarto';
    overlay.setAttribute('aria-hidden', 'true');

    const video = document.createElement('video');
    video.id = 'video-overlay-1quarto';
    video.playsInline = true;
    video.muted = true;
    video.autoplay = true;
    video.preload = 'auto';

    const srcLocal = document.createElement('source');
    srcLocal.src = CAMINHO_LOCAL;
    srcLocal.type = 'video/mp4';

    const srcRaw = document.createElement('source');
    srcRaw.src = CAMINHO_RAW;
    srcRaw.type = 'video/mp4';

    video.appendChild(srcLocal);
    video.appendChild(srcRaw);
    overlay.appendChild(video);

    (document.head || document.documentElement).appendChild(estilo);
    document.body.appendChild(overlay);

    const vigiaVlibras = setInterval(() => {
      if (document.body && document.body.classList.contains('abertura-ativa-1quarto')) {
        ocultarElementosVlibras(true);
      }
    }, 120);

    let fechado = false;
    let posicionado = false;

    function fecharOverlay() {
      if (fechado) return;
      fechado = true;
      clearInterval(vigiaVlibras);
      document.body.classList.remove('abertura-ativa-1quarto');
      ocultarElementosVlibras(false);
      overlay.classList.add('saindo');
      setTimeout(() => {
        overlay.remove();
        estilo.remove();
      }, 380);
    }

    function iniciarTrechoFinal() {
      if (posicionado) return;
      const duracao = video.duration;
      if (!Number.isFinite(duracao) || duracao <= 0) return;

      posicionado = true;
      const pontoInicial = Math.max(0, duracao - DURACAO_FINAL);

      const tocar = () => {
        const p = video.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => setTimeout(fecharOverlay, 1200));
        }
      };

      try {
        video.currentTime = pontoInicial;
      } catch (_) {}

      video.addEventListener('seeked', tocar, { once: true });
      setTimeout(tocar, 200);
    }

    video.addEventListener('loadedmetadata', iniciarTrechoFinal);
    video.addEventListener('durationchange', iniciarTrechoFinal);
    video.addEventListener('ended', fecharOverlay);
    video.addEventListener('error', () => setTimeout(fecharOverlay, 300));

    if (video.readyState >= 1) {
      iniciarTrechoFinal();
    }

    setTimeout(fecharOverlay, 5500);
  }

  if (document.body) {
    montarOverlay();
  } else {
    document.addEventListener('DOMContentLoaded', montarOverlay, { once: true });
  }
})()