(function () {
  let e = document.createElement(`link`).relList;
  if (e && e.supports && e.supports(`modulepreload`)) return;
  for (let e of document.querySelectorAll(`link[rel="modulepreload"]`)) n(e);
  new MutationObserver((e) => {
    for (let t of e)
      if (t.type === `childList`)
        for (let e of t.addedNodes)
          e.tagName === `LINK` && e.rel === `modulepreload` && n(e);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(e) {
    let t = {};
    return (
      e.integrity && (t.integrity = e.integrity),
      e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy),
      (t.credentials =
        e.crossOrigin === `use-credentials`
          ? `include`
          : e.crossOrigin === `anonymous`
            ? `omit`
            : `same-origin`),
      t
    );
  }
  function n(e) {
    if (e.ep) return;
    e.ep = !0;
    let n = t(e);
    fetch(e.href, n);
  }
})();
var e = `printSolutions.cart.v1`;
function t() {
  let t = localStorage.getItem(e);
  if (!t) return [];
  try {
    let e = JSON.parse(t);
    if (!Array.isArray(e)) throw Error(`Cart data is not a list.`);
    return e;
  } catch (e) {
    throw Error(`Could not read your saved cart: ${e.message}`);
  }
}
function n() {
  let e = t().length;
  document.querySelectorAll(`[data-cart-count]`).forEach((t) => {
    ((t.textContent = String(e)),
      t.setAttribute(`aria-label`, `${e} items in cart`));
  });
}
function r() {
  try {
    n();
  } catch (e) {
    console.error(`Could not display the saved cart count.`, e);
  }
}
(window.addEventListener(`cart:change`, r),
  window.addEventListener(`storage`, r),
  r(),
  (document.getElementById(`currentYear`).textContent =
    new Date().getFullYear()),
  (document.getElementById(`lastModified`).innerHTML = document.lastModified));
