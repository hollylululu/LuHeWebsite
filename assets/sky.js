/* Sets the page's sky from the visitor's local time.
   Preview a phase by adding ?sky=sunrise | day | sunset | night to the URL. */
(function () {
  var PHASES = ['sunrise', 'day', 'sunset', 'night'];

  function phaseNow() {
    var forced = new URLSearchParams(location.search).get('sky');
    if (PHASES.indexOf(forced) !== -1) return forced;
    var d = new Date(), m = d.getHours() * 60 + d.getMinutes();
    if (m >= 390 && m < 480) return 'sunrise';   // 6:30–8:00 am
    if (m >= 480 && m < 1050) return 'day';      // 8:00 am–5:30 pm
    if (m >= 1050 && m < 1170) return 'sunset';  // 5:30–7:30 pm
    return 'night';                              // 7:30 pm–6:30 am
  }

  function apply() { document.documentElement.setAttribute('data-sky', phaseNow()); }

  apply();
  setInterval(apply, 60 * 1000);
})();
