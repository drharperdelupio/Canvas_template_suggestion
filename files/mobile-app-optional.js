/* ===== OPTIONAL: hide empty template headings in the Canvas mobile apps =====
   Upload in Theme Editor > Upload > Mobile app JavaScript (add to any existing file).
   UNTESTED in the apps: try it on a phone with a sandbox course before relying on it.
   Hides empty template headings for everyone in the apps, teachers included. */
(function () {
  'use strict';

  function headingLevel(el) {
    var m = /^H([1-6])$/.exec(el.tagName);
    return m ? parseInt(m[1], 10) : 0;
  }

  function hasRealContent(el) {
    if (el.classList.contains('instructor-placeholder')) return false;
    if (/^(IFRAME|IMG|VIDEO|AUDIO|TABLE|OBJECT|EMBED)$/.test(el.tagName)) return true;
    if (el.querySelector('iframe, img, video, audio, a, table, object, embed')) return true;
    return el.textContent.replace(/ /g, ' ').trim().length > 0;
  }

  function hideEmpty() {
    document.querySelectorAll('.template-heading').forEach(function (heading) {
      var level = headingLevel(heading) || 6;
      var el = heading.nextElementSibling;
      var filled = false;
      while (el) {
        var l = headingLevel(el);
        if (l && l <= level) break;
        if (hasRealContent(el)) { filled = true; break; }
        el = el.nextElementSibling;
      }
      if (!filled) heading.style.display = 'none';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hideEmpty);
  } else {
    hideEmpty();
  }
})();
