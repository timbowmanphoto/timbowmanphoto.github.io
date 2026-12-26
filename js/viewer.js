// Click a photo in the grid to see it large. The address (#1, #2, ...) keeps
// track of the photo, so the browser's back button returns to the grid.
// To add a caption, put data-caption="Newtown, 2025" on the photo's link.
(function () {
  var grid = document.querySelector('.photos');
  var viewer = document.querySelector('.viewer');
  var links = Array.prototype.slice.call(grid.querySelectorAll('a'));
  var big = viewer.querySelector('.frame');
  var count = viewer.querySelector('.count');
  var caption = viewer.querySelector('.caption');
  var current = 0; // 0 means the grid is showing
  var gridScroll = 0;

  function render() {
    var n = parseInt(location.hash.slice(1), 10);
    var last = current;
    current = n >= 1 && n <= links.length ? n : 0;
    if (current && !last) gridScroll = window.scrollY;
    grid.hidden = !!current;
    viewer.hidden = !current;

    if (!current) {
      if (last) {
        window.scrollTo(0, gridScroll);
        links[last - 1].focus({ preventScroll: true });
      }
      return;
    }

    var link = links[current - 1];
    big.src = link.href;
    big.alt = link.querySelector('img').alt;
    count.textContent = '(' + current + ' of ' + links.length + ')';
    caption.textContent = link.dataset.caption || '';
    new Image().src = links[current % links.length].href; // load the next one early
    if (!last) {
      window.scrollTo(0, 0);
      if (document.activeElement !== document.body) viewer.querySelector('.next').focus({ preventScroll: true });
    }
  }

  // Moving between photos replaces the address, so Back goes to the grid
  function go(n) {
    history.replaceState(null, '', '#' + ((n - 1 + links.length) % links.length + 1));
    render();
  }

  function showAll() {
    history.pushState(null, '', location.pathname + location.search);
    render();
  }

  links.forEach(function (link, i) {
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      history.pushState(null, '', '#' + (i + 1));
      render();
    });
  });
  viewer.querySelector('.previous').addEventListener('click', function () { go(current - 1); });
  viewer.querySelector('.next').addEventListener('click', function () { go(current + 1); });
  viewer.querySelector('.all').addEventListener('click', showAll);
  big.addEventListener('click', function () { go(current + 1); });
  document.addEventListener('keydown', function (e) {
    if (!current || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowLeft') go(current - 1);
    if (e.key === 'ArrowRight') go(current + 1);
    if (e.key === 'Escape') showAll();
  });
  window.addEventListener('popstate', render);
  render();
})();
