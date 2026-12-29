// Shows one of our own pages: headings, lists, bold and links. Text only ever goes in as text, never as HTML.
(async () => {
  const page = document.getElementById('page'), doc = new URLSearchParams(location.search).get('doc');
  const names = { terms: 'Terms of Service', privacy: 'Privacy Policy', credits: 'Credits' };
  const inline = (to, text) => {
    for (const part of text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(https:[^)]+\))/)) {
      const a = part.match(/^\[([^\]]+)\]\((https:[^)]+)\)$/);
      if (a) { const l = document.createElement('a'); l.href = a[2]; l.textContent = a[1]; l.onclick = (e) => { e.preventDefault(); window.zip('open', a[2]); }; to.append(l); }
      else if (part.startsWith('**')) { const b = document.createElement('b'); b.textContent = part.slice(2, -2); to.append(b); }
      else to.append(part);
    }
    return to;
  };
  const add = (tag, text, cls) => { const n = inline(document.createElement(tag), text); if (cls) n.className = cls; page.append(n); return n; };
  try {
    if (!names[doc]) throw new Error();
    document.title = `Zip Cut ${names[doc]}`;
    const text = await (await fetch(`${doc}.md`)).text();
    for (const block of text.trim().split(/\n\s*\n/)) {
      const head = block.match(/^(#{1,2}) ([^\n]+)$/);
      if (head) add(`h${head[1].length}`, head[2]);
      else if (/^- /.test(block)) { const list = document.createElement('ul'); page.append(list); for (const item of block.split(/\n(?=- )/)) list.append(inline(document.createElement('li'), item.slice(2).replace(/\n/g, ' '))); }
      else add('p', block.replace(/\n/g, ' '), /^Version /.test(block) ? 'version' : '');
    }
  } catch { add('p', "This page didn't open. You can also read it at [markadamsaz.com](https://markadamsaz.com)."); }
})();
