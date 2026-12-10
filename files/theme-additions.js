/* ===== Instructor placeholders for district Canvas templates =====
   Add to the END of the existing theme JavaScript file. Do not replace the file.
   1. Shows .instructor-placeholder boxes only to teachers, TAs, designers and
      admins in the current course (checked per course, not account-wide).
   2. Marks a .template-heading as .template-empty when nothing real has been
      added under it, so theme-additions.css can hide it from students. */
(function () {
  'use strict';

  var EDITOR_TYPES = ['teacher', 'ta', 'designer'];

  function courseId() {
    var m = window.location.pathname.match(/^\/courses\/(\d+)/);
    return m ? m[1] : null;
  }

  function showPlaceholdersIfAllowed() {
    var id = courseId();
    if (!id) return;
    if (document.body.classList.contains('is-masquerading-or-student-view')) return;

    var roles = (window.ENV && window.ENV.current_user_roles) || [];
    if (roles.indexOf('admin') !== -1 || roles.indexOf('root_admin') !== -1) {
      document.body.classList.add('show-instructor-placeholders');
      return;
    }

    fetch('/api/v1/courses/' + id, {
      credentials: 'same-origin',
      headers: { 'Accept': 'application/json' }
    })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (t) {
        if (!t) return;
        var course = JSON.parse(t.replace(/^while\(1\);/, ''));
        var canSee = (course.enrollments || []).some(function (e) {
          return EDITOR_TYPES.indexOf(e.type) !== -1;
        });
        if (canSee) document.body.classList.add('show-instructor-placeholders');
      })
      .catch(function () { /* on any failure, placeholders stay hidden */ });
  }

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

  /* A section runs from a .template-heading to the next heading of the same
     or higher level, so a teacher's own subheadings count as content. */
  function markEmptySections(root) {
    root.querySelectorAll('.template-heading').forEach(function (heading) {
      var level = headingLevel(heading) || 6;
      var el = heading.nextElementSibling;
      var filled = false;
      while (el) {
        var l = headingLevel(el);
        if (l && l <= level) break;
        if (hasRealContent(el)) { filled = true; break; }
        el = el.nextElementSibling;
      }
      heading.classList.toggle('template-empty', !filled);
    });
  }

  function run() {
    showPlaceholdersIfAllowed();
    var content = document.getElementById('content');
    if (!content) return;
    markEmptySections(content);
    /* Re-check briefly in case Canvas renders page content after load */
    var obs = new MutationObserver(function () { markEmptySections(content); });
    obs.observe(content, { childList: true, subtree: true });
    setTimeout(function () { obs.disconnect(); }, 10000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
