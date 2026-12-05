(function () {
  'use strict';

  var self = document.currentScript || document.querySelector('script[src$="main.js"]');
  var root = self.getAttribute('src').replace(/js\/main\.js.*$/, '');
  var THEME_KEY = 'can-site-theme';
  var MAX_RESULTS = 20;

  function storedTheme() {
    try {
      return window.localStorage.getItem(THEME_KEY);
    } catch (e) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (e) {
      // Storage may be blocked; the theme still applies for this page view.
    }
  }

  function systemTheme() {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function currentTheme() {
    var stored = storedTheme();
    return stored === 'light' || stored === 'dark' ? stored : systemTheme();
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
  }

  function isCurrentPage(file) {
    var path = window.location.pathname;
    if (file === 'index.html') {
      return path.slice(-1) === '/' || path.slice(-'/index.html'.length) === '/index.html';
    }
    return path.slice(-('/' + file).length) === '/' + file;
  }

  function clear(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function buildNav(layout) {
    var nav = document.getElementById('site-nav');
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = 'site-nav';
      nav.className = 'sidebar';
      nav.setAttribute('aria-label', 'Site navigation');
      layout.insertBefore(nav, layout.firstChild);
    }

    var heading = document.createElement('h2');
    heading.className = 'site-title';
    heading.textContent = 'CAN Bus Study';
    nav.appendChild(heading);

    var groups = [];
    var byName = {};
    window.SITE_PAGES.forEach(function (page) {
      if (!byName[page.group]) {
        byName[page.group] = { name: page.group, pages: [] };
        groups.push(byName[page.group]);
      }
      byName[page.group].pages.push(page);
    });

    groups.forEach(function (group) {
      var h3 = document.createElement('h3');
      h3.textContent = group.name;
      nav.appendChild(h3);

      var ul = document.createElement('ul');
      group.pages.forEach(function (page) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = root + page.file;
        a.textContent = page.title;
        if (isCurrentPage(page.file)) {
          a.setAttribute('aria-current', 'page');
        }
        li.appendChild(a);
        ul.appendChild(li);
      });
      nav.appendChild(ul);
    });

    return nav;
  }

  function search(query) {
    var results = [];
    var seen = {};

    function add(href, label) {
      if (results.length >= MAX_RESULTS || seen[href]) {
        return;
      }
      seen[href] = true;
      results.push({ href: href, label: label });
    }

    window.SITE_PAGES.forEach(function (page) {
      if (page.title.toLowerCase().indexOf(query) !== -1) {
        add(root + page.file, page.title);
      }
    });

    (window.SITE_SEARCH || []).forEach(function (entry) {
      if (entry.title && entry.title.toLowerCase().indexOf(query) !== -1) {
        add(root + entry.file, entry.title);
      }
      (entry.headings || []).forEach(function (heading) {
        if (!heading || !heading.id || !heading.text) {
          return;
        }
        if (heading.text.toLowerCase().indexOf(query) !== -1) {
          add(root + entry.file + '#' + heading.id, heading.text + ' (' + entry.title + ')');
        }
      });
    });

    return results;
  }

  function init() {
    var layout = document.querySelector('.layout') || document.body;
    buildNav(layout);

    var main = document.querySelector('main.content') || layout;

    var topbar = document.createElement('div');
    topbar.className = 'topbar';

    var navToggle = document.createElement('button');
    navToggle.type = 'button';
    navToggle.className = 'nav-toggle';
    navToggle.textContent = 'Menu';
    navToggle.setAttribute('aria-controls', 'site-nav');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    topbar.appendChild(navToggle);

    var searchBox = document.createElement('div');
    searchBox.className = 'search';

    var input = document.createElement('input');
    input.type = 'search';
    input.placeholder = 'Search topics and headings';
    input.setAttribute('aria-label', 'Search topics and headings');
    searchBox.appendChild(input);

    var list = document.createElement('ul');
    list.className = 'search-results';
    list.hidden = true;
    searchBox.appendChild(list);

    topbar.appendChild(searchBox);

    var themeButton = document.createElement('button');
    themeButton.type = 'button';
    themeButton.className = 'theme-toggle';
    topbar.appendChild(themeButton);

    main.insertBefore(topbar, main.firstChild);

    function renderTheme(theme) {
      themeButton.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
    }

    var theme = currentTheme();
    applyTheme(theme);
    renderTheme(theme);

    themeButton.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      saveTheme(next);
      renderTheme(next);
    });

    function hideResults() {
      clear(list);
      list.hidden = true;
    }

    function showResults(query) {
      var matches = search(query);
      clear(list);
      if (matches.length === 0) {
        var empty = document.createElement('li');
        empty.className = 'search-empty';
        empty.textContent = 'No matches';
        list.appendChild(empty);
      }
      matches.forEach(function (match) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = match.href;
        a.textContent = match.label;
        li.appendChild(a);
        list.appendChild(li);
      });
      list.hidden = false;
    }

    input.addEventListener('input', function () {
      var query = input.value.trim().toLowerCase();
      if (!query) {
        hideResults();
        return;
      }
      showResults(query);
    });

    input.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        input.value = '';
        hideResults();
      }
    });
  }

  applyTheme(currentTheme());

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
