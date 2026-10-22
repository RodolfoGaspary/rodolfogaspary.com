(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Each group reveals once, its parts staggered so they arrive in reading order.
  // `step` is the delay between items; `per` restarts the stagger every N items (one row of cards).
  var groups = [
    { selector: ".section-head", step: 0 },
    { selector: ".works > .work", step: 80, per: 2 },
    { selector: ".track h2, .role, .track-more", step: 70 },
    { selector: ".capabilities h2, .cap", step: 70 },
    { selector: ".closing > *", step: 70 },
    // case studies: each block reveals on its own as it scrolls in
    { selector: ".study-facts, .study-standfirst, .study-body > *, .study-back-row", step: 0 }
  ];

  if (!reduce) {
    var pending = [];

    groups.forEach(function (group) {
      var items = document.querySelectorAll(group.selector);
      Array.prototype.forEach.call(items, function (item, i) {
        var index = group.per ? i % group.per : i;
        item.style.setProperty("--reveal-delay", index * group.step + "ms");
        item.classList.add("reveal");
        pending.push(item);
      });
    });

    // Reveal anything that has reached the lower edge of the screen, including blocks the
    // visitor jumped past (End key, anchor links, fast flicks), so nothing is left invisible above.
    var ticking = false;
    var check = function () {
      ticking = false;
      var limit = window.innerHeight * 0.92;
      pending = pending.filter(function (item) {
        if (item.getBoundingClientRect().top < limit) {
          item.classList.add("is-in");
          return false;
        }
        return true;
      });
      if (!pending.length) window.removeEventListener("scroll", onScroll);
    };
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(check);
      // rAF is paused in hidden or embedded views; the timer makes sure content still reveals
      setTimeout(check, 120);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    check();
  }

  // The demo clip plays only while on screen, and never under reduced motion (the poster stays).
  var clips = document.querySelectorAll("video[data-inview-play]");
  if (reduce || !clips.length || !("IntersectionObserver" in window)) return;

  var player = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var video = entry.target;
      if (entry.isIntersecting) {
        var playing = video.play();
        if (playing && playing.catch) playing.catch(function () {});
      } else {
        video.pause();
      }
    });
  }, { threshold: 0.4 });

  Array.prototype.forEach.call(clips, function (video) { player.observe(video); });
})();
