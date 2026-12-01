/** Shared by the server layout (inline script) and the client Preloader */
export const INTRO_KEY = "intro-seen";

/** Inline script (runs before paint) so returning visitors never see the preloader flash. */
export const introScript = (enabled = true) =>
  `(function(){var d=document.documentElement;d.classList.add('js');try{if(${enabled ? "" : "true||"}sessionStorage.getItem('${INTRO_KEY}')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='seen'}}catch(e){}})();`;
