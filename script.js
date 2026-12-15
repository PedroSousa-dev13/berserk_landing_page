/* ============================================================
   BERSERK — Entre o destino e a vontade
   Interações: reveals, parallax, menu, dossiês, pranchas, temas.
   Vanilla JS (módulo). Sem dependências.
   ============================================================ */

const $ = (selector, context = document) => context.querySelector(selector);
const $$ = (selector, context = document) => [...context.querySelectorAll(selector)];

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Animações de entrada do hero ---------- */

const markLoaded = () => document.body.classList.add("is-loaded");

if (document.readyState === "complete") {
  markLoaded();
} else {
  window.addEventListener("load", markLoaded, { once: true });
  setTimeout(markLoaded, 1600); // fallback caso algum recurso demore
}

/* ---------- Revelação ao scroll ---------- */

const revealElements = $$(".reveal");

if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );
  revealElements.forEach((el) => revealObserver.observe(el));
} else {
  revealElements.forEach((el) => el.classList.add("is-visible"));
}

/* ---------- Scroll: progresso, cabeçalho, parallax ---------- */

const header = $("[data-header]");
const progressBar = $(".reading-progress span");
const hero = $(".hero");
const heroImage = $("[data-hero-image]");
const parallaxImages = $$("[data-parallax-art]").map((img) => ({
  img,
  panel: img.closest("[data-art-panel]"),
}));

let ticking = false;

function updateOnScroll() {
  const scrollY = window.scrollY;
  const viewportH = window.innerHeight;

  header.classList.toggle("is-scrolled", scrollY > 24);

  const maxScroll = document.documentElement.scrollHeight - viewportH;
  const progress = maxScroll > 0 ? Math.min(scrollY / maxScroll, 1) : 0;
  progressBar.style.transform = `scaleX(${progress})`;

  if (!reducedMotion.matches) {
    // Hero: a imagem acompanha o scroll mais lentamente
    if (heroImage && scrollY < hero.offsetHeight) {
      heroImage.style.transform = `scale(1.08) translate3d(0, ${scrollY * 0.16}px, 0)`;
    }

    // Pranchas: deslocamento vertical subtil dentro de cada painel
    parallaxImages.forEach(({ img, panel }) => {
      const rect = panel.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > viewportH) return;
      const raw = (viewportH - rect.top) / (viewportH + rect.height);
      const clamped = Math.min(Math.max(raw, 0), 1);
      img.style.transform = `translate3d(0, ${clamped * -12}%, 0)`;
    });
  }
}

function requestUpdate() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateOnScroll();
    ticking = false;
  });
}

window.addEventListener("scroll", requestUpdate, { passive: true });
window.addEventListener("resize", requestUpdate);
updateOnScroll();

reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) {
    if (heroImage) heroImage.style.transform = "";
    parallaxImages.forEach(({ img }) => (img.style.transform = ""));
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }
  requestUpdate();
});

/* ---------- Menu móvel ---------- */

const menuToggle = $(".menu-toggle");
const mobileMenu = $("#mobile-menu");

function setMenu(open) {
  menuToggle.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  document.body.classList.toggle("menu-open", open);
  mobileMenu.classList.toggle("is-open", open);
  mobileMenu.hidden = !open;
}

menuToggle.addEventListener("click", () => setMenu(mobileMenu.hidden));
$$("a", mobileMenu).forEach((link) => link.addEventListener("click", () => setMenu(false)));

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !mobileMenu.hidden) setMenu(false);
});

window.matchMedia("(min-width: 961px)").addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

/* ---------- Dossiês das personagens ---------- */

const CHARACTERS = {
  guts: {
    index: "I / III",
    role: "O ESPADACHIM NEGRO",
    name: "Guts",
    image: "./assets/guts.webp",
    alt: "Retrato em tinta de Guts, com a Marca do Sacrifício ao pescoço, armadura negra e a Dragonslayer ao ombro",
    lead: "O guerreiro que recusa ajoelhar-se perante aquilo que o mundo chama de inevitável.",
    body: [
      "Criado entre cadáveres e campos de batalha, Guts aprendeu cedo que a sobrevivência é uma linguagem que se fala com o corpo. A Dragonslayer, demasiado grande para ser chamada de espada, é a extensão dessa recusa: pesada, brutal, impossível de ignorar.",
      "Marcado pelo Eclipse, persegue os apóstolos numa guerra que parece não ter fim. Mas sob a armadura negra persiste algo mais teimoso do que o ódio — a vontade de proteger quem ainda consegue amar.",
    ],
    traits: [
      ["ARMA", "Dragonslayer"],
      ["MARCA", "O sacrifício"],
      ["ALCUNHA", "Espadachim Negro"],
      ["RECUSA", "Aceitar o destino"],
    ],
  },
  griffith: {
    index: "II / III",
    role: "O FALCÃO BRANCO",
    name: "Griffith",
    image: "./assets/griffith.webp",
    alt: "Retrato em tinta de Griffith, de cabelo claro, armadura prateada do Bando do Falcão com emblema de falcão e o Beherit ao peito",
    lead: "O homem que transformou um sonho num destino — e um destino numa sentença para todos os que o seguiram.",
    body: [
      "De origem humilde, Griffith construiu o Bando do Falcão com uma mistura rara de genialidade militar e carisma quase sobrenatural. A sua ambição nunca foi escondida: um reino próprio, custasse o que custasse.",
      "No Eclipse, essa ambição revela o seu preço. A escolha de Griffith é o momento em que Berserk pergunta, sem piedade, até onde pode ir alguém que acredita estar acima dos outros.",
    ],
    traits: [
      ["ALCUNHA", "O Falcão Branco"],
      ["LIDERANÇA", "Bando do Falcão"],
      ["SÍMBOLO", "Beherit carmesim"],
      ["PREÇO", "Tudo"],
    ],
  },
  casca: {
    index: "III / III",
    role: "A CHAMA QUE PERMANECE",
    name: "Casca",
    image: "./assets/casca.webp",
    alt: "Retrato em tinta de Casca, com cabelo curto, capa gasta e armadura de mercenária",
    lead: "A prova de que a coragem nem sempre grita. Por vezes, apenas se recusa a desaparecer.",
    body: [
      "Única mulher entre os comandantes do Bando do Falcão, Casca impôs-se pela competência e por uma lealdade feroz àqueles que escolheu proteger. A sua história é feita de escolhas que ninguém deveria ter de fazer.",
      "Depois do Eclipse, a sua presença torna-se outra espécie de resistência: frágil e inquebrável ao mesmo tempo. É através dela que Berserk mede o verdadeiro custo da ambição alheia.",
    ],
    traits: [
      ["PAPEL", "Comandante"],
      ["VÍNCULO", "Bando do Falcão"],
      ["FORÇA", "A que permanece"],
      ["CAMINHO", "A memória"],
    ],
  },
};

const characterDialog = $("#character-dialog");

function openCharacter(key) {
  const data = CHARACTERS[key];
  if (!data) return;

  $("[data-dialog-index]", characterDialog).textContent = data.index;
  $("[data-dialog-role]", characterDialog).textContent = data.role;
  $("[data-dialog-name]", characterDialog).textContent = data.name;
  $("[data-dialog-lead]", characterDialog).textContent = data.lead;

  const image = $("[data-dialog-image]", characterDialog);
  image.src = data.image;
  image.alt = data.alt;

  const body = $("[data-dialog-body]", characterDialog);
  body.replaceChildren(
    ...data.body.map((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      return p;
    })
  );

  const traits = $("[data-dialog-traits]", characterDialog);
  traits.replaceChildren(
    ...data.traits.map(([term, definition]) => {
      const group = document.createElement("div");
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = term;
      dd.textContent = definition;
      group.append(dt, dd);
      return group;
    })
  );

  openDialog(characterDialog);
}

$$("[data-character]").forEach((button) => {
  button.addEventListener("click", () => openCharacter(button.dataset.character));
});

/* ---------- Pranchas ampliadas ---------- */

const ART_PANELS = {
  eclipse: {
    index: "PRANCHA I · O ECLIPSE",
    title: "Quando o sonho revela os dentes.",
    text: "Uma figura minúscula diante de entidades que ocupam todo o céu. O sagrado torna-se grotesco e a escala deixa de oferecer refúgio: é a geometria do pesadelo, desenhada até ao último detalhe.",
    image: "./assets/eclipse.webp",
    alt: "Ilustração do Eclipse: as quatro entidades do Godhand no céu, apóstolos em enxame e duas figuras minúsculas no chão rachado",
  },
  beast: {
    index: "PRANCHA II · A BESTA",
    title: "A fúria também sabe sussurrar.",
    text: "A Besta das Trevas ergue-se sobre o espadachim como uma sombra que aprendeu a ter vontade própria. Sobreviver à escuridão pode significar aprender a habitá-la — sem deixar que ela nos habite por completo.",
    image: "./assets/beast.webp",
    alt: "Ilustração do capacete da Armadura Berserker, em forma de lobo de olhos vermelhos, sobre o espadachim",
  },
};

const artDialog = $("#art-dialog");

function openArtPanel(key) {
  const data = ART_PANELS[key];
  if (!data) return;

  $("[data-art-dialog-index]", artDialog).textContent = data.index;
  $("[data-art-dialog-title]", artDialog).textContent = data.title;
  $("[data-art-dialog-text]", artDialog).textContent = data.text;

  const image = $("[data-art-dialog-image]", artDialog);
  image.src = data.image;
  image.alt = data.alt;

  openDialog(artDialog);
}

$$("[data-art]").forEach((button) => {
  button.addEventListener("click", () => openArtPanel(button.dataset.art));
});

/* ---------- Comportamento comum dos diálogos ---------- */

function openDialog(dialog) {
  if (dialog.open) return;
  dialog.showModal();
  document.body.classList.add("dialog-open");
}

[characterDialog, artDialog].forEach((dialog) => {
  dialog.addEventListener("close", () => document.body.classList.remove("dialog-open"));

  // Fechar ao clicar fora da caixa (no backdrop)
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    const outside =
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom;
    if (outside) dialog.close();
  });
});

$("[data-close-dialog]").addEventListener("click", () => characterDialog.close());
$("[data-close-art]").addEventListener("click", () => artDialog.close());

/* ---------- Temas: apenas um aberto de cada vez ---------- */

const themes = $$(".theme");

themes.forEach((theme) => {
  theme.addEventListener("toggle", () => {
    if (!theme.open) return;
    themes.forEach((other) => {
      if (other !== theme) other.open = false;
    });
  });
});
