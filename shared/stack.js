// Page transitions shared by Carnet and Household. Forms and the navigation bar
// remain outside the animated layer. The data and event handlers stay on the live app.
window.pageStack = function (keys, current, select) {
  const app = document.querySelector('.app');
  const nav = document.querySelector('.nav');
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 300 ms, courbe douce ; transform et opacity seulement (skill animations-ui).
  const curves = {duration: 300, easing: 'cubic-bezier(.2,.4,.2,1)', fill: 'both'};
  let finish, drag;
  function marker() {
    nav.style.setProperty('--index', keys.indexOf(current()));
  }
  function move(to) {
    if (!keys.includes(to)) return;
    if (finish) finish();
    const from = current();
    if (to === from) {
      window.scrollTo({top: 0, behavior: reduced() ? 'instant' : 'smooth'});
      return;
    }
    const forward = keys.indexOf(to) > keys.indexOf(from);
    const commit = () => {
      select(to);
      marker();
      window.scrollTo({top: 0, behavior: 'instant'});
    };
    if (reduced() || !app.animate) return commit();
    const frame = document.createElement('div');
    frame.className = 'departing';
    frame.inert = true;
    frame.setAttribute('aria-hidden', 'true');
    const snapshot = app.cloneNode(false);
    for (const el of app.children) {
      if (el.hidden || (el.id.startsWith('v-') && el.id !== 'v-' + from)) continue;
      snapshot.append(el.cloneNode(true));
    }
    // Prevent duplicate IDs, form names and listeners during the overlap.
    snapshot.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));
    snapshot.querySelectorAll('input, textarea, select').forEach(el => el.disabled = true);
    snapshot.style.transform = 'translateY(' + -window.scrollY + 'px)';
    frame.append(snapshot);
    document.body.append(frame);
    commit();
    const animations = [];
    // Voile sombre entre la vue qui recule et celle qui arrive.
    const veil = document.createElement('div');
    veil.className = 'stack-veil';
    document.body.append(veil);
    const clear = () => {
      if (finish !== clear) return;
      finish = null;
      frame.remove();
      veil.remove();
      animations.forEach(a => a.cancel());
      app.classList.remove('stacking');
    };
    finish = clear;
    try {
      app.classList.add('stacking');
      // Avant : ancienne vue (0) < voile (1) < nouvelle vue (.app, 2). Arrière : .app (2) < voile (3) < ancienne vue (4).
      frame.style.zIndex = forward ? 0 : 4;
      veil.style.zIndex = forward ? 1 : 3;
      const upper = [
        {transform:'translateY(100dvh)'},
        {transform:'translateY(0)'}
      ];
      const lower = [
        {transform:'none', opacity:1},
        {transform:'scale(.97)', opacity:.72}
      ];
      animations.push(veil.animate([{opacity:0},{opacity:1}], {...curves, direction: forward ? 'normal' : 'reverse'}));
      animations.push(frame.animate(forward ? lower : upper.slice().reverse(), curves));
      animations.push(app.animate(forward ? upper : lower.slice().reverse(), curves));
      const target = document.getElementById('v-' + to);
      const groups = target.querySelectorAll(':scope > .card, :scope > .project, :scope > .proj, :scope > .row, :scope > .seg, :scope > .focus, :scope > .days, :scope > .meters, :scope > .duo, :scope > .period, :scope > .shortcut, :scope > .receipt, :scope > #ag7');
      [...groups].slice(0, 6).forEach((el, i) => {
        animations.push(el.animate([
          {transform:'translateY(' + (forward ? 16 : -8) + 'px)',opacity:.6},
          {transform:'none',opacity:1}
        ], {...curves, delay: i*40, duration: 300}));
      });
      animations.push(...[...target.querySelectorAll('.prog > span, .steps, .lvl i')].slice(0,12).map(el =>
        el.animate([{transform:'scaleX(.2)'},{transform:'scaleX(1)'}], {...curves, transformOrigin:'left'})));
      Promise.allSettled(animations.map(a=>a.finished)).then(clear);
    } catch (_) { clear(); }
  }
  // A deliberate second gesture at a boundary changes page. A normal scroll
  // that happens to reach an edge never triggers navigation.
  app.addEventListener('touchstart', e => {
    drag = null;
    if (finish || e.touches.length !== 1 || reduced() ||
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
