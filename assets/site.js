/* Reads config.js and switches on the ad slots and the book box. */
(function () {
  var cfg = window.SITE_CONFIG || {};

  var ads = cfg.adsense || {};
  if (ads.enabled && /^ca-pub-\d+$/.test(ads.client || '')) {
    var s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ads.client;
    document.head.appendChild(s);
    if (/^\d+$/.test(ads.slot || '')) {
      document.querySelectorAll('.ad-slot').forEach(function (box) {
        box.innerHTML = '<span class="ad-label">Advertisement</span><ins class="adsbygoogle" style="display:block" data-ad-client="' +
          ads.client + '" data-ad-slot="' + ads.slot + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
        box.hidden = false;
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      });
    }
  }

  var book = cfg.book || {};
  if (/^https:\/\/\S+$/.test(book.amazonUrl || '')) {
    document.querySelectorAll('[data-book]').forEach(function (box) {
      var link = box.querySelector('[data-book-link]');
      link.href = book.amazonUrl;
      if (/amazon\.|amzn\./i.test(book.amazonUrl)) link.rel = 'sponsored noopener';
      if (book.buttonText) link.textContent = book.buttonText;
      if (book.heading) box.querySelector('[data-book-heading]').textContent = book.heading;
      if (book.text) box.querySelector('[data-book-text]').textContent = book.text;
      var note = box.querySelector('[data-book-note]');
      if (book.showNote && book.note) { note.textContent = book.note; note.hidden = false; }
      box.hidden = false;
    });
  }
})();
