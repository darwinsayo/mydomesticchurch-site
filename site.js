/* Edit these to change what the pages show. */
var SITE = { monthly: "$10", email: "hello@mydomesticchurch.org" };
var m = document.getElementById("price-monthly"); if (m) m.textContent = SITE.monthly;
var href = "mailto:" + SITE.email + "?subject=My%20Domestic%20Church";
["contact-btn","mail"].forEach(function(id){var e=document.getElementById(id); if(e) e.href=href;});
Array.prototype.forEach.call(document.querySelectorAll('[data-mail]'),function(e){e.href="mailto:"+SITE.email+"?subject=Help%20with%20My%20Domestic%20Church";});
/* Header: mark the page you're on, and close the Menu when you tap elsewhere or press Escape. */
(function(){
  var here = location.pathname.replace(/\.html$/,"").replace(/\/$/,"") || "/";
  if (here.indexOf("/blog/") === 0) here = "/blog";
  Array.prototype.forEach.call(document.querySelectorAll(".mnav a:not(.hbtn)"), function(a){
    if (a.getAttribute("href") === here) a.setAttribute("aria-current","page");
  });
  var menu = document.querySelector(".menu");
  if (!menu) return;
  document.addEventListener("click", function(e){ if (menu.open && !menu.contains(e.target)) menu.open = false; });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape" && menu.open){ menu.open = false; menu.querySelector("summary").focus(); } });
})();
/* Google Analytics events. Only the event name and where it happened; never names, emails or anything typed. */
function track(name, params){ try { if (typeof gtag === "function") gtag("event", name, params || {}); } catch (e) {} }
/* Count taps on any "Start your free 30 days" button, with which button it was. */
document.addEventListener("click", function(e){
  var a = e.target.closest && e.target.closest('a[href$="#waitlist"], a[href$="#quick"]'); if (!a) return;
  var where = a.closest(".menu-panel") ? "menu" : a.closest(".mnav") ? "header" : "page";
  track("waitlist_click", { link_location: where });
});
/* Waitlist forms (the short box under the top of the page, and the full one at the bottom): both send to /api/waitlist and say thank you in place. */
function wireWaitlist(f, msgId, btnId){
  if (!f) return;
  var msg = document.getElementById(msgId), btn = document.getElementById(btnId), opened = Date.now();
  function say(t, bad){ msg.textContent = t; msg.className = "wl-msg" + (bad ? " err" : ""); }
  f.addEventListener("submit", function(e){
    e.preventDefault();
    var d = {}; Array.prototype.forEach.call(f.elements, function(el){ if (el.name) d[el.name] = el.type === "checkbox" ? el.checked : el.value.trim(); });
    if (!d.name || !d.email) { say("Please fill in your name and email.", true); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) { say("That email address doesn't look right. Please check it.", true); return; }
    d.ms = Date.now() - opened; d.source = leadSource();
    btn.disabled = true; say("Sending...");
    fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ return { ok: r.ok, j: j }; }); })
      .then(function(res){
        if (res.ok) {
          track("sign_up", { method: "tester_waitlist", source: leadSource() });
          try { if (typeof fbq === "function") fbq("track", "Lead"); } catch (e) {}
          btn.disabled = false;
          f.innerHTML = '<h3 class="wl-thanks">Thank you! I\'ll email you your setup link personally, usually within a day.</h3>'; f.scrollIntoView({ block: "center" }); return;
        }
        btn.disabled = false;
        say(res.j.error || ("Sorry, that didn't go through. Please write to " + SITE.email + " instead."), true);
      })
      .catch(function(){ btn.disabled = false; say("Sorry, that didn't go through. Check your connection, or write to " + SITE.email + ".", true); });
  });
}
wireWaitlist(document.getElementById("wl-form"), "wl-msg", "wl-send");
wireWaitlist(document.getElementById("wl-quick"), "ql-msg", "ql-send");

/* Where did this visitor come from? Keep the UTM tags from the link for this visit, and send them with the sign-up. */
var SRC_KEY = "mdc_src";
(function(){
  try {
    var q = new URLSearchParams(location.search), keep = [];
    ["utm_source","utm_medium","utm_campaign","utm_content"].forEach(function(k){ var v = q.get(k); if (v) keep.push(k + "=" + v.slice(0,40)); });
    if (keep.length) sessionStorage.setItem(SRC_KEY, keep.join("&"));
  } catch (e) {}
})();
function leadSource(){ try { return sessionStorage.getItem(SRC_KEY) || ""; } catch (e) { return ""; } }
/* Meta (Facebook) pixel. Sends page views and a Lead event when someone signs up; never names or emails. Switched on by setting the ID below. */
var META_PIXEL_ID = "";
if (META_PIXEL_ID) {
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", META_PIXEL_ID); fbq("track", "PageView");
}
