(function () {
  "use strict";

  if (!("IntersectionObserver" in window)) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Each group reveals once, its parts staggered so they arrive in reading order.
  // `step` is the delay between items; `per` restarts the stagger every N items (one row of cards).
  var groups = [
    { selector: ".section-head", step: 0 },
    { selector: ".works > .work", step: 80, per: 2 },
    { selector: ".track h2, .role, .track-more", step: 70 },
    { selector: ".capabilities h2, .cap", step: 70 },
    { selector: ".closing > *", step: 70 }
  ];

  if (!reduce) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px" });

    groups.forEach(function (group) {
      var items = document.querySelectorAll(group.selector);
      Array.prototype.forEach.call(items, function (item, i) {
        var index = group.per ? i % group.per : i;
        item.style.setProperty("--reveal-delay", index * group.step + "ms");
        item.classList.add("reveal");
        revealer.observe(item);
      });
    });
  }

  // The demo clip plays only while on screen, and never under reduced motion (the poster stays).
  var clips = document.querySelectorAll("video[data-inview-play]");
  if (reduce || !clips.length) return;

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
