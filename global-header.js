(function() {
  var path = window.location.pathname.replace(/\/$/, '');

  var groups = [
    ['Services', [
      ['/web-design/lake-charles.html', 'Websites'],
      ['/seo/lake-charles.html', 'Local SEO'],
      ['/reputation/lake-charles.html', 'Google Reviews'],
      ['/index.html#services', 'Paid Advertising']
    ]],
    ['Industries', [
      ['/free-website-offer.html', 'Contractors &amp; Home Services'],
      ['/index.html#industries', 'Professional Services'],
      ['/index.html#industries', 'Other Local Businesses']
    ]],
    ['Company', [
      ['/our-work.html', 'Our Work'],
      ['/pricing.html', 'Pricing'],
      ['/multiplyos.html', 'MultiplyOS'],
      ['/blog.html', 'Blog'],
      ['/contact.html', 'Contact']
    ]]
  ];

  var desktop = '', mobile = '';
  groups.forEach(function (g) {
    desktop += '<li class="nav-dropdown"><a href="#" onclick="return false">' + g[0] + '</a><div class="nav-dropdown-menu">';
    mobile += '<span class="mobile-nav-label">' + g[0] + '</span>';
    g[1].forEach(function (l) {
      desktop += '<a href="' + l[0] + '">' + l[1] + '</a>';
      mobile += '<a href="' + l[0] + '" onclick="toggleMobileNav()">' + l[1] + '</a>';
    });
    desktop += '</div></li>';
  });

  var html = '<header class="site-header">' +
    '<a href="/index.html" class="header-logo">MULTI<span class="x">\u00d7</span>PLY</a>' +
    '<nav><ul class="header-nav">' + desktop + '</ul></nav>' +
    '<a href="/book.html" class="header-cta">Multiply My Customers</a>' +
    '<button class="hamburger" onclick="toggleMobileNav()" aria-label="Menu"><span></span><span></span><span></span></button>' +
  '</header>' +
  '<nav class="mobile-nav" id="mobileNav">' + mobile +
    '<a href="/book.html" class="mobile-cta">Multiply My Customers</a>' +
  '</nav>';

  var el = document.getElementById('global-header');
  if (el) el.innerHTML = html;

  window.toggleMobileNav = function() {
    document.getElementById('mobileNav').classList.toggle('open');
  };
  window.addEventListener('scroll', function() {
    var nav = document.getElementById('mobileNav');
    if (nav) nav.classList.remove('open');
  });
  // Meta Pixel
  if(!window.fbq){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init','1276653241236782');
    fbq('track','PageView');
    var ns=document.createElement('noscript');
    ns.innerHTML='<img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=1276653241236782&ev=PageView&noscript=1"/>';
    document.body.appendChild(ns);
  }
})();
