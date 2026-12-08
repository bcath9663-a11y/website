(function(){
  var BASE = "https://github.com/bcath9663-a11y/";
  var PROJECTS = [
    {name:"Rock Paper Scissors", type:"Games", icon:"✊", color:"#ff5c8a", repo:"rock-paper-scissors", text:"A score-based rock paper scissors game played against the computer."},
    {name:"Dice Roll Simulator", type:"Games", icon:"🎲", color:"#ffd23f", repo:"Dice-roll-simulator", text:"Roll a virtual die right in the browser."},
    {name:"Smart Age Detection", type:"Tools", icon:"🎂", color:"#3ddbd9", repo:"agecalculator", text:"Finds your exact age with a live counter, your generation and birthday details.", by:"Anjali Kumari M, Anjali Netaji Salunkhe, Yuvashree"},
    {name:"Weight Converter and BMI", type:"Tools", icon:"⚖️", color:"#a78bfa", repo:"weight_convertor", text:"Converts weight units and calculates your BMI."},
    {name:"Tip Calculator", type:"Tools", icon:"💸", color:"#7be495", repo:"tip_calculator", text:"Works out the tip and the total for any bill."},
    {name:"Tab Section", type:"UI", icon:"🗂️", color:"#ff9f5c", repo:"tab_section", text:"A tabbed section that switches between panels of content."},
    {name:"Testimonials", type:"UI", icon:"💬", color:"#5cb8ff", repo:"testimonicals", text:"A testimonials section that shows what people say."}
  ];
  var $ = function(id){ return document.getElementById(id); };
  var grid=$("grid"), empty=$("empty"), q=$("q"), sortEl=$("sort"), results=$("results");
  var tabs=document.querySelectorAll(".tabs button");
  var filter="all", favs=[], shown=[], current=0;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // safe storage
  function load(k, d){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):d; }catch(e){ return d; } }
  function save(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
  favs = load("cp-favs", []);

  function el(tag, cls, txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt) e.textContent=txt; return e; }
  function toast(msg){ var t=$("toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toast.id); toast.id=setTimeout(function(){ t.classList.remove("show"); },1800); }
  function isFav(r){ return favs.indexOf(r)!==-1; }
  function toggleFav(r){
    var i=favs.indexOf(r); if(i===-1) favs.push(r); else favs.splice(i,1);
    save("cp-favs", favs); $("favCount").textContent=favs.length;
    toast(i===-1 ? "Saved to your list" : "Removed from your list");
  }

  function render(){
    var term=q.value.trim().toLowerCase();
    var list=PROJECTS.filter(function(p){
      var okType = filter==="all" || (filter==="fav" ? isFav(p.repo) : p.type===filter);
      var hay=(p.name+" "+p.text+" "+(p.by||"")+" "+p.type).toLowerCase();
      return okType && (!term || hay.indexOf(term)!==-1);
    });
    if(sortEl.value==="az") list.sort(function(a,b){ return a.name.localeCompare(b.name); });
    if(sortEl.value==="za") list.sort(function(a,b){ return b.name.localeCompare(a.name); });
    shown=list; grid.textContent="";
    list.forEach(function(p,i){
      var li=el("li","card"); li.style.setProperty("--c",p.color); li.dataset.repo=p.repo;
      var art=el("div","art",p.icon); art.setAttribute("aria-hidden","true");
      var fav=el("button","fav", isFav(p.repo)?"♥":"♡"); fav.type="button";
      fav.setAttribute("aria-pressed", isFav(p.repo)); fav.setAttribute("aria-label","Save "+p.name);
      fav.addEventListener("click", function(e){ e.stopPropagation(); toggleFav(p.repo); if(filter==="fav") render(); else { fav.textContent=isFav(p.repo)?"♥":"♡"; fav.setAttribute("aria-pressed", isFav(p.repo)); } });
      var body=el("div","body");
      body.appendChild(el("span","tag",p.type)); body.appendChild(el("h3","",p.name)); body.appendChild(el("p","",p.text));
      if(p.by) body.appendChild(el("p","by","By "+p.by));
      var go=el("button","go"); go.type="button"; go.appendChild(document.createTextNode("See details ")); var ar=el("span","arr","→"); ar.setAttribute("aria-hidden","true"); go.appendChild(ar);
      go.setAttribute("aria-label","See details for "+p.name);
      go.addEventListener("click", function(){ openModal(i); });
      li.addEventListener("click", function(e){ if(!e.target.closest(".fav")) openModal(i); });
      body.appendChild(go); li.appendChild(art); li.appendChild(fav); li.appendChild(body); grid.appendChild(li);
    });
    empty.hidden = list.length>0;
    results.textContent = list.length+" of "+PROJECTS.length+" projects";
    $("favCount").textContent = favs.length;
  }
  tabs.forEach(function(b){ b.addEventListener("click", function(){
    tabs.forEach(function(x){ x.setAttribute("aria-pressed", x===b?"true":"false"); }); filter=b.dataset.f; render(); }); });
  q.addEventListener("input", render); sortEl.addEventListener("change", render);

  // modal
  var modal=$("modal");
  function fill(i){
    current=(i+shown.length)%shown.length; var p=shown[current];
    modal.style.setProperty("--c",p.color);
    $("mArt").textContent=p.icon; $("mTag").textContent=p.type; $("mTitle").textContent=p.name; $("mText").textContent=p.text;
    $("mBy").textContent = p.by ? "Team: "+p.by : ""; $("mBy").hidden=!p.by;
    $("mRepo").textContent="bcath9663-a11y/"+p.repo; $("mLink").href=BASE+p.repo;
    var f=$("mFav"); f.textContent=isFav(p.repo)?"♥ Saved":"♡ Save"; f.setAttribute("aria-pressed", isFav(p.repo));
  }
  function openModal(i){ if(!shown.length) return; fill(i); if(!modal.open) modal.showModal(); }
  $("mClose").addEventListener("click", function(){ modal.close(); });
  $("mPrev").addEventListener("click", function(){ fill(current-1); });
  $("mNext").addEventListener("click", function(){ fill(current+1); });
  modal.addEventListener("click", function(e){ if(e.target===modal) modal.close(); });
  modal.addEventListener("close", render);
  $("mFav").addEventListener("click", function(){ toggleFav(shown[current].repo); fill(current); });
  $("mCopy").addEventListener("click", function(){
    var cmd="git clone "+BASE+shown[current].repo+".git";
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(cmd).then(function(){ toast("Copied: "+cmd); }, function(){ toast(cmd); }); }
    else toast(cmd);
  });
  document.addEventListener("keydown", function(e){
    var typing=/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
    if(e.key==="/" && !typing && !modal.open){ e.preventDefault(); q.focus(); }
    if(modal.open && e.key==="ArrowRight") fill(current+1);
    if(modal.open && e.key==="ArrowLeft") fill(current-1);
  });

  // dice
  var die=$("die"), face=$("face"), note=$("rollNote");
  var PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
  for(var k=0;k<9;k++) face.appendChild(document.createElement("i"));
  function setFace(n){ var d=face.children; for(var i=0;i<9;i++) d[i].classList.toggle("on", PIPS[n].indexOf(i)!==-1); }
  setFace(5);
  var rolling=false;
  die.addEventListener("click", function(){
    if(rolling) return; rolling=true;
    die.classList.remove("rolling"); void die.offsetWidth; die.classList.add("rolling");
    var n=1+Math.floor(Math.random()*6);
    setTimeout(function(){ setFace(n); },350);
    setTimeout(function(){
      rolling=false; filter="all"; q.value=""; sortEl.value="default";
      tabs.forEach(function(x){ x.setAttribute("aria-pressed", x.dataset.f==="all"?"true":"false"); });
      render();
      var p=PROJECTS[(n-1)%PROJECTS.length];
      note.textContent="You rolled a "+n+". Take a look at "+p.name+".";
      var card=grid.querySelector('[data-repo="'+p.repo+'"]');
      if(card){ card.classList.add("pick"); card.scrollIntoView({behavior:reduce?"auto":"smooth",block:"center"}); setTimeout(function(){ card.classList.remove("pick"); },2600); }
    },750);
  });

  // scroll progress
  var bar=$("progress");
  function onScroll(){ var h=document.documentElement; var m=h.scrollHeight-h.clientHeight; bar.style.width=(m>0?h.scrollTop/m*100:0)+"%"; }
  window.addEventListener("scroll", onScroll, {passive:true}); onScroll();

  // count-up
  var cnt=$("count"), target=PROJECTS.length;
  if(reduce){ cnt.textContent=target; } else {
    var s=null; (function step(t){ if(!s) s=t; var p=Math.min((t-s)/900,1); cnt.textContent=Math.max(1,Math.round(p*target)); if(p<1) requestAnimationFrame(step); })(performance.now());
  }
  
  // ---- Articles ----
  var ARTICLES = [
    {title:"Progressive Web Applications", tag:"PWA", icon:"📲", color:"#3ddbd9", time:4,
     sum:"Websites that install on a phone, work offline and feel like native apps.",
     body:["A Progressive Web App is a website that behaves like an installed app. It is served over HTTPS, described by a web app manifest, and powered by a service worker that sits between the page and the network.","The manifest gives the app its name, icons and colours so the browser can offer to install it. The service worker caches files, so the app can open with no connection, and it can also support background sync and push notifications.","The result is one codebase that works on every device, loads quickly on poor networks and does not need an app store."],
     points:["Needs HTTPS, a manifest and a service worker","Caching strategies decide what works offline","Test with Lighthouse to check installability"]},
    {title:"Front End Security", tag:"Security", icon:"🛡️", color:"#ff5c8a", time:5,
     sum:"How to keep users safe from attacks that target the browser.",
     body:["Anything that runs in the browser can be attacked, so front end code needs to treat all outside data as untrusted. The biggest risk is cross-site scripting (XSS), where an attacker gets their script to run on your page.","Avoid inserting user text with innerHTML. Use textContent or a library that escapes output. Keep dependencies updated, check them for known problems and use Subresource Integrity when loading scripts from a CDN.","Protect sessions with cookies marked HttpOnly, Secure and SameSite instead of keeping tokens in localStorage, and stop other sites from framing yours with the frame-ancestors rule."],
     points:["Escape output and avoid innerHTML with user data","Audit and update dependencies regularly","Use HttpOnly, Secure and SameSite cookies"]},
    {title:"Gesture Based Web Applications", tag:"Interaction", icon:"👆", color:"#ffd23f", time:4,
     sum:"Swipes, pinches and long presses as ways to control a page.",
     body:["Gesture based interfaces let people use movements such as swiping, pinching, dragging and long pressing instead of clicking only buttons. The Pointer Events API handles mouse, touch and pen input in one set of events, which keeps the code simple.","The CSS property touch-action tells the browser which gestures your element handles, so scrolling and zooming do not fight your code. For multi-finger gestures you track several pointers and compare how they move.","Gestures are hidden, so always offer a visible alternative such as a button. This keeps the app usable with a keyboard, a screen reader or limited movement."],
     points:["Use Pointer Events for mouse, touch and pen together","Set touch-action to avoid conflicts with scrolling","Always provide a button alternative"]},
    {title:"Voice User Interfaces for Web Apps", tag:"Voice", icon:"🎙️", color:"#a78bfa", time:4,
     sum:"Talking to a web page and having it talk back.",
     body:["The Web Speech API has two parts. SpeechRecognition turns what a person says into text, and SpeechSynthesis reads text aloud. Together they let you build commands such as \u201copen projects\u201d or a page that reads an article.","Support varies between browsers, and in some browsers the audio is processed on a server, so check support first and tell people when the microphone is in use. The browser must ask for permission before listening.","Design for mistakes. Show what the app heard, let people correct it and keep a normal way to do everything without speaking."],
     points:["SpeechRecognition listens, SpeechSynthesis speaks","Check browser support and ask for permission","Show what was heard and offer a fallback"]},
    {title:"Content Security Policy", tag:"Security", icon:"📜", color:"#7be495", time:5,
     sum:"A browser rule list that blocks scripts and content you did not approve.",
     body:["A Content Security Policy (CSP) is a header that tells the browser where scripts, styles, images and frames may load from. If an attacker injects a script, the browser refuses to run it because it does not match the policy.","A good start is a strict default-src, script-src limited to your own files plus nonces or hashes for inline code, object-src set to none and frame-ancestors to control who can embed you. Avoid unsafe-inline, because it removes most of the protection.","Roll it out with Content-Security-Policy-Report-Only first. The browser then reports what would have been blocked, so you can fix problems before enforcing the policy."],
     points:["Sent as the Content-Security-Policy header","Prefer nonces or hashes over unsafe-inline","Test in report-only mode first"]},
    {title:"Micro Front Ends for Scalable Web Apps", tag:"Architecture", icon:"🧩", color:"#ff9f5c", time:5,
     sum:"Splitting a big interface into pieces that separate teams can build and ship.",
     body:["A micro front end splits one large web app into smaller parts, each owned by its own team. One team might own search, another the checkout, and each can build, test and deploy without waiting for the others.","The parts can be joined in several ways: Webpack Module Federation, tools such as single-spa, Web Components, or iframes in simple cases. A shell app decides which part to show on each route.","There are costs. Parts can end up with duplicated libraries, a different look, or slower loading. Shared design rules and shared dependencies keep the whole thing consistent."],
     points:["Each team owns and deploys its own part","Module Federation, single-spa and Web Components are common tools","Share a design system to keep the look consistent"]},
    {title:"WebGPU: Next Generation High Performance Web Graphics", tag:"Graphics", icon:"🎮", color:"#5cb8ff", time:6,
     sum:"Direct access to the graphics card for fast 3D, simulations and machine learning.",
     body:["WebGPU is a modern web API that gives pages low-level access to the computer's graphics card. It is the successor to WebGL and is designed around how current GPUs and graphics systems such as Vulkan, Metal and Direct3D 12 work.","You write programs for the GPU in WGSL, the WebGPU shading language. Besides drawing graphics with render pipelines, WebGPU supports compute shaders, which run general calculations in parallel. That makes it useful for physics simulations, image processing and running machine learning models in the browser.","Browser support is growing but not yet the same everywhere, so check current support and keep a WebGL or 2D fallback for other browsers."],
     points:["Successor to WebGL with lower overhead","WGSL shaders for both graphics and compute","Check browser support and keep a fallback"]}
  ];
  var IDEAS = [
    "Make this class projects site installable and give it an offline page.",
    "Audit one of your projects for cross-site scripting and fix every unsafe innerHTML.",
    "Add swipe left and right to move between project cards, with buttons as an alternative.",
    "Add voice commands to this site, such as saying \u201cshow games\u201d to filter the projects.",
    "Add a Content Security Policy to this site, test it in report-only mode, then enforce it.",
    "Split the projects and articles into separate modules loaded by a small shell page.",
    "Build a particle animation with WebGPU and keep a canvas 2D fallback for other browsers."
  ];
  ARTICLES.forEach(function(a,i){ a.idea = IDEAS[i]; });
  var aGrid=$("arts"), aModal=$("aModal"), aCur=0;
  ARTICLES.forEach(function(a,i){
    var li=el("li","card"); li.style.setProperty("--c",a.color);
    var art=el("div","art",a.icon); art.setAttribute("aria-hidden","true");
    var num=el("span","num",String(i+1)); num.setAttribute("aria-hidden","true");
    var body=el("div","body");
    body.appendChild(el("span","tag",a.tag)); body.appendChild(el("h3","",a.title)); body.appendChild(el("p","",a.sum));
    body.appendChild(el("p","by",a.time+" min read"));
    var pi=el("p","proj"); pi.appendChild(el("b","","Project idea: ")); pi.appendChild(document.createTextNode(a.idea)); body.appendChild(pi);
    var go=el("button","go"); go.type="button"; go.appendChild(document.createTextNode("Read article "));
    var ar=el("span","arr","→"); ar.setAttribute("aria-hidden","true"); go.appendChild(ar);
    go.setAttribute("aria-label","Read article: "+a.title);
    go.addEventListener("click", function(){ openArt(i); });
    li.addEventListener("click", function(){ openArt(i); });
    body.appendChild(go); li.appendChild(art); li.appendChild(num); li.appendChild(body); aGrid.appendChild(li);
  });
  function fillArt(i){
    aCur=(i+ARTICLES.length)%ARTICLES.length; var a=ARTICLES[aCur];
    aModal.style.setProperty("--c",a.color);
    $("aArt").textContent=a.icon; $("aTag").textContent=a.tag; $("aTitle").textContent=a.title;
    $("aMeta").textContent="Article "+(aCur+1)+" of "+ARTICLES.length+" · "+a.time+" min read";
    var b=$("aBody"); b.textContent=""; a.body.forEach(function(t){ b.appendChild(el("p","",t)); });
    $("aIdea").textContent=a.idea;
    var p=$("aPoints"); p.textContent=""; a.points.forEach(function(t){ p.appendChild(el("li","",t)); });
    aModal.scrollTop=0;
  }
  function openArt(i){ fillArt(i); if(!aModal.open) aModal.showModal(); }
  $("aClose").addEventListener("click", function(){ aModal.close(); });
  $("aPrev").addEventListener("click", function(){ fillArt(aCur-1); });
  $("aNext").addEventListener("click", function(){ fillArt(aCur+1); });
  aModal.addEventListener("click", function(e){ if(e.target===aModal) aModal.close(); });
  document.addEventListener("keydown", function(e){
    if(aModal.open && e.key==="ArrowRight") fillArt(aCur+1);
    if(aModal.open && e.key==="ArrowLeft") fillArt(aCur-1);
  });

  render();
})();
