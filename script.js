const scenes = Array.from(document.querySelectorAll("[data-scene]"));
const progressBar = document.getElementById("progressBar");
const dotsNav = document.getElementById("sceneDots");
const btnComenzar = document.getElementById("btnComenzar");
const btnVolver = document.getElementById("btnVolver");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

let currentIndex = 0;

/* ---------- Ir a una escena ---------- */
function goTo(index) {
  const target = scenes[Math.max(0, Math.min(scenes.length - 1, index))];
  if (!target) return;
  target.scrollIntoView({
    behavior: reduceMotion.matches ? "auto" : "smooth",
    block: "start",
  });
}

/* ---------- Puntos de progreso ---------- */
const dots = scenes.map((_, i) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "dot";
  dot.setAttribute("aria-label", `Ir a la escena ${i + 1} de ${scenes.length}`);
  dot.addEventListener("click", () => goTo(i));
  if (dotsNav) dotsNav.appendChild(dot);
  return dot;
});

function setCurrent(index) {
  currentIndex = index;
  dots.forEach((dot, i) => {
    if (i === index) dot.setAttribute("aria-current", "step");
    else dot.removeAttribute("aria-current");
  });
}

/* ---------- Aparición animada de cada escena ---------- */
function reveal(scene) {
  scene.classList.add("is-visible");
}

if (scenes.length > 0) reveal(scenes[0]);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          reveal(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );
  scenes.forEach((scene) => observer.observe(scene));
} else {
  scenes.forEach(reveal);
}

/* ---------- Barra de progreso y escena actual ---------- */
let ticking = false;

function update() {
  ticking = false;
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  if (progressBar) {
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
  }

  // La escena actual es la que ocupa la mitad de la pantalla
  const middle = window.innerHeight / 2;
  let index = 0;
  scenes.forEach((scene, i) => {
    if (scene.getBoundingClientRect().top <= middle) index = i;
  });
  if (index !== currentIndex || !dots[index]?.hasAttribute("aria-current")) {
    setCurrent(index);
  }
}

function requestUpdate() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(update);
  }
}

window.addEventListener("scroll", requestUpdate, { passive: true });
window.addEventListener("resize", requestUpdate);
update();

/* ---------- Teclado: flechas, AvPág/RePág, espacio, Inicio/Fin ---------- */
document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;

  // No interferir cuando el foco está en un botón (espacio/Enter lo activan)
  const onButton = event.target instanceof HTMLElement && event.target.closest("button");
  if (onButton && (event.key === " " || event.key === "Enter")) return;

  let next = null;
  switch (event.key) {
    case "ArrowDown":
    case "ArrowRight":
    case "PageDown":
      next = currentIndex + 1;
      break;
    case "ArrowUp":
    case "ArrowLeft":
    case "PageUp":
      next = currentIndex - 1;
      break;
    case " ":
      next = event.shiftKey ? currentIndex - 1 : currentIndex + 1;
      break;
    case "Home":
      next = 0;
      break;
    case "End":
      next = scenes.length - 1;
      break;
    default:
      return;
  }

  event.preventDefault();
  goTo(next);
});

/* ---------- Botones de inicio y cierre ---------- */
if (btnComenzar) {
  btnComenzar.addEventListener("click", () => goTo(1));
}

if (btnVolver) {
  btnVolver.addEventListener("click", () => goTo(0));
}
