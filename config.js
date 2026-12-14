/* ============================================================
   SITE MONEY SWITCHES  (the only file you need to edit)
   ------------------------------------------------------------
   Everything below is OFF until you fill it in. While it is off,
   visitors see no ad space and no book box at all.
   Edit this file on GitHub (pencil icon), then "Commit changes".
   ============================================================ */
window.SITE_CONFIG = {

  /* --- Google AdSense ---------------------------------------
     1. Get approved at https://adsense.google.com
     2. Paste your publisher ID (looks like ca-pub-1234567890123456)
     3. Paste a display ad-unit slot ID (10 digits) to fill the ad
        spaces on each page. Leave slot empty to use "Auto ads" only.
     4. Change enabled to true.                                  */
  adsense: {
    enabled: false,
    client: '',      // e.g. 'ca-pub-1234567890123456'
    slot: ''         // e.g. '1234567890'
  },

  /* --- Paperback book box -----------------------------------
     "Love these? Get 100 large-print puzzles in a paperback"
     TODO: once the Cozy Afternoon Puzzles books are live on
     Amazon, paste the link to the book (or to the series /
     author page) below. The box appears on every page as soon
     as amazonUrl starts with https://                           */
  book: {
    amazonUrl: '',   // TODO: e.g. 'https://www.amazon.com/dp/XXXXXXXXXX'
    heading: 'Love these? Get 100 large-print puzzles in a paperback',
    text: 'Big, clear letters on bright white pages, one puzzle per page, with every answer in the back. A cozy gift for anyone who loves word searches.',
    buttonText: 'See the books on Amazon',
    // If amazonUrl is an Amazon Associates link, keep this note (Amazon requires it):
    note: 'As an Amazon Associate this site earns from qualifying purchases.',
    showNote: false
  }
};
