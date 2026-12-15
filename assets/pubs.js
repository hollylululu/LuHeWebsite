/* Publications from a BibTeX file.
   Usage: <ol class="pubs" data-bib="data/publications.bib" data-mode="selected" data-limit="3"></ol>
     data-mode = "selected" : entries with  keywords = {selected}  (falls back to most recent)
                 "recent"   : newest first
                 "all"      : every entry, grouped by year (add data-search to show a search box)
     data-limit = how many to show (optional)
   Names matching HIGHLIGHT are shown in bold. */
(function () {
  var HIGHLIGHT = /^(Lu He|L\.? He)$/i;   // edit if your name appears differently

  var TYPE = { article: 'Journal', inproceedings: 'Conference', conference: 'Conference',
    incollection: 'Book chapter', book: 'Book', phdthesis: 'Dissertation', mastersthesis: 'Thesis',
    techreport: 'Report', misc: 'Preprint', unpublished: 'Preprint', online: 'Online' };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // Turn common LaTeX bits into plain text.
  function clean(v) {
    var acc = { "'": '́', '`': '̀', '^': '̂', '"': '̈', '~': '̃', 'c': '̧', '=': '̄' };
    return v
      .replace(/\\([`'^"~=c])\s*(?:\{\s*([A-Za-z])\s*\}|([A-Za-z]))/g, function (_, a, c1, c2) { return ((c1 || c2) + acc[a]).normalize('NFC'); })
      .replace(/\\&/g, '&').replace(/\\%/g, '%').replace(/\\_/g, '_').replace(/\\\$/g, '$')
      .replace(/---/g, '—').replace(/--/g, '–')
      .replace(/\\[a-zA-Z]+\s*/g, '')
      .replace(/[{}]/g, '')
      .replace(/\s+/g, ' ').trim();
  }

  // Minimal BibTeX parser: handles {braced}, "quoted" and bare values, nested braces, @string/@comment skipped.
  function parse(text) {
    var out = [], i = 0, n = text.length;
    while (true) {
      var at = text.indexOf('@', i);
      if (at < 0) break;
      var m = /^@\s*([A-Za-z]+)\s*[{(]/.exec(text.slice(at, at + 40));
      if (!m) { i = at + 1; continue; }
      var type = m[1].toLowerCase(), p = at + m[0].length, depth = 1, start = p;
      while (p < n && depth > 0) { var c = text[p]; if (c === '{' || c === '(') depth++; else if (c === '}' || c === ')') depth--; p++; }
      var body = text.slice(start, p - 1);
      i = p;
      if (type === 'comment' || type === 'string' || type === 'preamble') continue;
      var comma = body.indexOf(',');
      if (comma < 0) continue;
      var e = { type: type, key: body.slice(0, comma).trim() }, s = body.slice(comma + 1), k = 0;
      while (k < s.length) {
        var fm = /^\s*([A-Za-z][\w-]*)\s*=\s*/.exec(s.slice(k));
        if (!fm) break;
        var name = fm[1].toLowerCase(); k += fm[0].length;
        var val = '';
        if (s[k] === '{') {
          var d = 0, j = k;
          for (; j < s.length; j++) { if (s[j] === '{') d++; else if (s[j] === '}') { d--; if (d === 0) break; } }
          val = s.slice(k + 1, j); k = j + 1;
        } else if (s[k] === '"') {
          var j2 = k + 1; while (j2 < s.length && !(s[j2] === '"' && s[j2 - 1] !== '\\')) j2++;
          val = s.slice(k + 1, j2); k = j2 + 1;
        } else {
          var bm = /^[^,\n]*/.exec(s.slice(k)); val = bm[0]; k += bm[0].length;
        }
        e[name] = clean(val);
        var cm = /^\s*,?/.exec(s.slice(k)); k += cm[0].length;
      }
      out.push(e);
    }
    return out;
  }

  function authors(raw) {
    if (!raw) return '';
    return raw.split(/\s+and\s+/i).map(function (a) {
      a = a.trim();
      if (a.toLowerCase() === 'others') return 'et al.';
      if (a.indexOf(',') > -1) { var parts = a.split(','); a = (parts[1] + ' ' + parts[0]).trim(); }
      return HIGHLIGHT.test(a) ? '<b>' + esc(a) + '</b>' : esc(a);
    }).join(', ');
  }

  function venue(e) {
    var v = e.journal || e.booktitle || e.howpublished || e.publisher || e.school || e.institution || '';
    return [v, e.year, TYPE[e.type] || ''].filter(Boolean).map(esc).join(' · ');
  }

  function link(e) {
    if (e.doi) return 'https://doi.org/' + e.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '');
    if (e.url) return e.url;
    return '';
  }

  function item(e) {
    var href = link(e), t = esc(e.title || '(untitled)');
    var title = href && /^https?:\/\//.test(href) ? '<a class="title" href="' + esc(href) + '">' + t + '</a>' : '<span class="title">' + t + '</span>';
    return '<li data-text="' + esc([e.title, e.author, e.journal, e.booktitle, e.year].join(' ').toLowerCase()) + '"><div>' +
      '<div class="venue">' + venue(e) + '</div>' + title + '<div class="authors">' + authors(e.author) + '</div></div></li>';
  }

  function byYear(a, b) { return (parseInt(b.year, 10) || 0) - (parseInt(a.year, 10) || 0); }

  function render(el, list) {
    var mode = el.dataset.mode || 'recent', limit = parseInt(el.dataset.limit, 10) || 0;
    list.sort(byYear);
    if (mode === 'selected') {
      var sel = list.filter(function (e) { return /\bselected\b/i.test(e.keywords || ''); });
      if (sel.length) list = sel;
    }
    if (limit) list = list.slice(0, limit);

    if (mode !== 'all') { el.innerHTML = list.map(item).join(''); return; }

    // "all": group by year, optional search
    var html = '', year = null;
    list.forEach(function (e) {
      if (e.year !== year) {
        if (year !== null) html += '</ol>';
        year = e.year;
        html += '<h3 class="year-head">' + esc(year || 'Undated') + '</h3><ol class="pubs">';
      }
      html += item(e);
    });
    if (year !== null) html += '</ol>';
    var box = document.createElement('div');
    box.innerHTML = html;
    el.replaceWith(box);

    var input = document.getElementById(el.dataset.search || '');
    var count = document.getElementById('pub-count');
    function filter() {
      var q = (input && input.value || '').trim().toLowerCase(), shown = 0;
      box.querySelectorAll('li').forEach(function (li) {
        var ok = !q || li.dataset.text.indexOf(q) > -1; li.hidden = !ok; if (ok) shown++;
      });
      box.querySelectorAll('ol.pubs').forEach(function (ol) {
        var any = ol.querySelector('li:not([hidden])');
        ol.hidden = !any; ol.previousElementSibling.hidden = !any;
      });
      if (count) count.textContent = shown + ' of ' + list.length;
    }
    if (input) input.addEventListener('input', filter);
    filter();
  }

  document.querySelectorAll('[data-bib]').forEach(function (el) {
    fetch(el.dataset.bib)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (t) { render(el, parse(t)); })
      .catch(function () {
        el.innerHTML = '<li class="msg">Publications could not be loaded. They appear once the site is on GitHub Pages ' +
          '(or a local server, see README). Opening the file directly from your computer blocks them.</li>';
      });
  });

  // exposed for testing
  window.__bib = { parse: parse, authors: authors };
})();
