// Maktabti home: places the courtyard photo so its central doorway is centred,
// fits the door into that doorway, and runs the walk-in (doors swing open, the
// library grows to fill the screen, then the usual way into study).
// Visual only: the door's action is the same one the old home screen used.
(function(){
  "use strict";
  // The courtyard photo and its inner doorway, in the photo's own pixels.
  const IMG={w:2752,h:1536};
  const DOOR={x:1279,y:815,w:207,h:340}; // left, arch apex, width, apex → threshold
  const reduced=()=>window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

  function layout(){
    const court=document.getElementById("mk-court"),stage=document.getElementById("mk-stage");
    if(!court||!stage)return;
    const W=court.clientWidth,H=court.clientHeight,phone=W<700;
    const cover=Math.max(W/IMG.w,H/IMG.h);
    // Door size: a bit over a third of a phone's width; about a tenth on a computer.
    const want=(phone?0.36*W:Math.min(0.11*W,190))/DOOR.w;
    // Leave room above for the title plaque and below for the enter button.
    const room=(H-(phone?96:92)-(phone?100:96))/DOOR.h;
    const s=Math.max(cover,Math.min(want,room));
    const iw=IMG.w*s,ih=IMG.h*s;
    const cx=DOOR.x+DOOR.w/2;
    let left=W/2-cx*s;left=Math.min(0,Math.max(W-iw,left));
    let top=(H-(phone?96:92))-(DOOR.y+DOOR.h)*s;top=Math.min(0,Math.max(H-ih,top));
    stage.style.width=iw+"px";stage.style.height=ih+"px";
    stage.style.transform=`translate(${left}px,${top}px)`;
    const cta=document.getElementById("mk-cta");
    if(cta)cta.style.top=(top+(DOOR.y+DOOR.h)*s+12)+"px";
  }
  window.mkLayout=layout;
  window.addEventListener("resize",()=>requestAnimationFrame(layout));

  // Tap the door or the enter button: doors swing in, the library grows, then go.
  let busy=false;
  function go(){
    const a=window.__mkAct;
    if(a==="review")V("review");else if(a==="ors")ORS();
  }
  window.mkEnter=function(){
    const a=window.__mkAct;if(!a||busy)return;
    if(reduced()){go();return;}
    const dw=document.getElementById("mk-doorway");if(!dw){go();return;}
    busy=true;
    dw.classList.add("open");
    setTimeout(()=>{
      const r=dw.getBoundingClientRect();
      const g=document.createElement("div");g.className="mk-grow";
      g.style.left=r.left+"px";g.style.top=r.top+"px";g.style.width=r.width+"px";g.style.height=r.height+"px";
      document.body.appendChild(g);
      requestAnimationFrame(()=>requestAnimationFrame(()=>g.classList.add("full")));
      setTimeout(()=>{
        go();window.scrollTo(0,0);
        g.classList.add("gone");
        setTimeout(()=>{g.remove();busy=false;},380);
      },900);
    },1050);
  };

  // Lawh counts: as large as the writing panel allows, shrinking for long numbers.
  function fitCounts(){
    document.querySelectorAll(".mk-lawh .mk-n").forEach(n=>{
      n.style.fontSize="";
      const box=n.parentElement,cs=getComputedStyle(box),max=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
      let f=parseFloat(getComputedStyle(n).fontSize);
      while(n.scrollWidth>max&&f>8){f-=1;n.style.fontSize=f+"px";}
    });
  }

  // Run after every render of the app.
  function afterRender(){
    const home=!!document.querySelector(".mk-home");
    document.body.classList.toggle("home-mode",home);
    document.body.classList.toggle("auth-mode",!!document.querySelector(".auth-wrap"));
    // every other signed-in screen gets the parchment skin (skin.css); the review hall keeps its photo
    document.body.classList.toggle("mk-skin",!home&&!document.querySelector(".auth-wrap")&&!document.body.classList.contains("medina-mode"));
    if(!home)return;
    layout();fitCounts();
    const bg=document.querySelector(".mk-bg");
    if(bg&&!bg.complete)bg.addEventListener("load",layout,{once:true});
  }
  const baseR=window.R;
  window.R=function(){baseR.apply(this,arguments);afterRender();};
  if(document.readyState!=="loading")afterRender();else document.addEventListener("DOMContentLoaded",afterRender);
  // Warm the walk-in images too.
  ["court.jpg","door.jpg","library.jpg"].forEach(s=>{const i=new Image();i.src=s;});
})();
// The lawh lettering font loads after first paint; refit the counts once it has.
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(document.querySelector(".mk-home"))window.R&&R();});
