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
  render();
})();
