// Page transitions shared by Carnet and Household. Forms and the navigation bar
// remain outside the animated layer. The data and event handlers stay on the live app.
window.pageStack = function (keys, current, select) {
  const app = document.querySelector('.app');
  const nav = document.querySelector('.nav');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let drag;
  function marker() {
    nav.style.setProperty('--index', keys.indexOf(current()));
  }
  function move(to) {
    if (!keys.includes(to)) return;

    const from = current();
    if (to === from) {
      window.scrollTo({top: 0, behavior: reduced() ? 'instant' : 'smooth'});
      return;
    }
    select(to);
    marker();
    window.scrollTo({top:0,behavior:'instant'});
  }
  // A deliberate second gesture at a boundary changes page. A normal scroll
  // that happens to reach an edge never triggers navigation.
  app.addEventListener('touchstart', e => {
    drag = null;
    if (e.touches.length !== 1 || reduced() ||
        e.target.closest('input,textarea,select,.sw,.scroll,.alog,[contenteditable]')) return;
    const node = document.scrollingElement;
    const top = node.scrollTop <= 1, bottom = node.scrollTop+node.clientHeight >= node.scrollHeight-2;
    if (top || bottom) drag = {top,bottom,x:e.touches[0].clientX,y:e.touches[0].clientY};
  },{passive:true});
  app.addEventListener('touchmove', e => {
    if (!drag) return;
    if (e.touches.length !== 1) { drag = null; return; }
    const dx = e.touches[0].clientX-drag.x, dy = e.touches[0].clientY-drag.y;
    if (Math.hypot(dx,dy)<10) return;
    const dir = dy < 0 ? 1 : -1;
    const dest = keys[keys.indexOf(current())+dir];
    if (!dest || Math.abs(dx) > Math.abs(dy)*.7 || !(dir>0 ? drag.bottom : drag.top)) {drag=null;return}
    if (e.cancelable) e.preventDefault();
    drag.to = Math.abs(dy) >= 64 ? dest : null;
  },{passive:false});
  app.addEventListener('touchend',()=>{if (drag?.to) move(drag.to);drag=null});
  app.addEventListener('touchcancel',()=>{drag=null});
  marker();
  return move;
};
