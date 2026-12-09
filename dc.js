/*
  Tiny renderer for the portfolio pages.
  Each page keeps its markup in <template id="tpl"> using:
    {{ path }}            text or attribute holes
    <sc-for list as>      repeat children for each item
    <sc-if value>         show children when the value is truthy
    onClick="{{ fn }}"    click handlers
  and a `Component` class with renderVals() and setState().
*/
(function () {
  class DCLogic {
    setState(patch) {
      this.state = Object.assign({}, this.state || {}, patch);
      if (this._render) this._render();
    }
  }
  window.DCLogic = DCLogic;

  const HOLE = /\{\{\s*([\w.]+)\s*\}\}/g;
  const ONLY = /^\s*\{\{\s*([\w.]+)\s*\}\}\s*$/;

  function lookup(path, scopes) {
    if (path === 'true') return true;
    if (path === 'false') return false;
    const parts = path.split('.');
    for (let i = scopes.length - 1; i >= 0; i--) {
      const s = scopes[i];
      if (s && Object.prototype.hasOwnProperty.call(s, parts[0])) {
        let v = s[parts[0]];
        for (let j = 1; j < parts.length && v != null; j++) v = v[parts[j]];
        return v;
      }
    }
    return undefined;
  }
  const fill = (str, scopes) => str.replace(HOLE, (_, p) => {
    const v = lookup(p, scopes);
    return v == null ? '' : String(v);
  });

  function build(node, scopes, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(fill(node.data, scopes))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toLowerCase();
    if (tag === 'sc-for') {
      const wrap = document.createElement('sc-for');
      const list = lookup((node.getAttribute('list').match(ONLY) || [])[1] || '', scopes) || [];
      const as = node.getAttribute('as');
      list.forEach((item) => {
        const sc = scopes.concat([{ [as]: item }]);
        node.childNodes.forEach((c) => build(c, sc, wrap));
      });
      out.appendChild(wrap);
      return;
    }
    if (tag === 'sc-if') {
      const wrap = document.createElement('sc-if');
      const v = lookup((node.getAttribute('value').match(ONLY) || [])[1] || '', scopes);
      if (v && v !== 'false') node.childNodes.forEach((c) => build(c, scopes, wrap));
      out.appendChild(wrap);
      return;
    }
    const el = document.createElementNS(node.namespaceURI, node.localName);
    for (const a of Array.from(node.attributes)) {
      const name = a.name.toLowerCase();
      if (name.startsWith('hint-placeholder')) continue;
      const m = a.value.match(ONLY);
      if (name.startsWith('on') && m) { el._onclick = lookup(m[1], scopes); continue; }
      el.setAttribute(a.name, a.value.indexOf('{{') >= 0 ? fill(a.value, scopes) : a.value);
    }
    const kids = node.content ? node.content.childNodes : node.childNodes;
    kids.forEach((c) => build(c, scopes, el));
    out.appendChild(el);
  }

  // Patch the live DOM to match a freshly built tree, keeping unchanged nodes
  // so their animations don't replay.
  function same(a, b) {
    return a.nodeType === b.nodeType && (a.nodeType !== 1 || a.tagName === b.tagName);
  }
  function morph(oldP, newP) {
    const o = Array.from(oldP.childNodes), n = Array.from(newP.childNodes);
    for (let i = 0; i < n.length; i++) {
      const a = o[i], b = n[i];
      if (!a) { oldP.appendChild(b); continue; }
      if (!same(a, b)) { oldP.replaceChild(b, a); continue; }
      if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; continue; }
      if (a.nodeType !== 1) continue;
      for (const at of Array.from(a.attributes)) if (!b.hasAttribute(at.name)) a.removeAttribute(at.name);
      for (const at of Array.from(b.attributes)) if (a.getAttribute(at.name) !== at.value) a.setAttribute(at.name, at.value);
      a._onclick = b._onclick;
      morph(a, b);
    }
    for (let i = n.length; i < o.length; i++) oldP.removeChild(o[i]);
  }

  window.mountPage = function (Component) {
    const tpl = document.getElementById('tpl');
    const app = document.getElementById('app');
    const comp = new Component();
    comp._render = () => {
      const frag = document.createElement('div');
      tpl.content.childNodes.forEach((c) => build(c, [comp.renderVals()], frag));
      morph(app, frag);
    };
    comp._render();
    app.addEventListener('click', (e) => {
      let t = e.target;
      while (t && t !== app) {
        if (typeof t._onclick === 'function') { t._onclick(e); return; }
        t = t.parentNode;
      }
    });
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView();
    }
  };
})();
