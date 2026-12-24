/* Local-only simulation. The live site will obtain these records from email intake and sort by server receipt time. */
(() => {
  "use strict";
  const photos = [
    {title:"Leather binding",sender:"Sample member 1",received:3},
    {title:"Book restoration",sender:"Sample member 2",received:2},
    {title:"Contemporary artist's book",sender:"Sample member 3",received:1}
  ];
  const $ = id => document.getElementById(id);
  let current = 0;
  const media = (photo, thumbnail = false) => {
    if(photo.url) {
      const img = document.createElement("img");
      img.src = photo.url; img.alt = thumbnail ? "" : "Work submitted by " + photo.sender;
      return img;
    }
    const div = document.createElement("div"); div.className = "image-slot";
    const title = document.createElement("strong"); title.textContent = photo.title; div.append(title);
    if(!thumbnail) { const small = document.createElement("small"); small.textContent = "Sample photograph placeholder"; div.append(small); }
    return div;
  };
  function render() {
    const photo = photos[current];
    $("work-image").replaceChildren(media(photo));
    $("work-sender").textContent = "Submitted by: " + photo.sender;
    $("work-position").textContent = (current+1) + " of " + photos.length;
    $("work-prev").disabled = current === 0;
    $("work-next").disabled = current === photos.length-1;
    const thumbs = photos.map((p,i) => {
      const b = document.createElement("button"); b.type="button"; b.className="work-thumb";
      b.setAttribute("aria-label","Photo "+(i+1)+", submitted by "+p.sender);
      if(i===current) b.setAttribute("aria-current","true");
      b.append(media(p,true));
      b.addEventListener("click",()=>{current=i;render();$("work-thumbnails").children[i].focus();});
      return b;
    });
    $("work-thumbnails").replaceChildren(...thumbs);
  }
  $("work-prev").addEventListener("click",()=>{if(current>0){current--;render();}});
  $("work-next").addEventListener("click",()=>{if(current<photos.length-1){current++;render();}});
  $("work-demo").addEventListener("submit",e=>{
    e.preventDefault();
    const sender=$("work-name").value.trim(), files=Array.from($("work-files").files);
    const types=["image/jpeg","image/png","image/webp","image/gif"];
    if(!sender || !files.length || files.length>10 || files.some(f=>!types.includes(f.type)||f.size>10*1024*1024)){
      $("work-status").textContent="Enter a sender name and 1–10 supported photos, up to 10 MB each."; return;
    }
    const received=Date.now();
    const incoming=files.map(f=>({sender,received,url:URL.createObjectURL(f)}));
    photos.unshift(...incoming);
    current=0; render(); e.target.reset();
    $("work-status").textContent=files.length+" photo(s) added at the front of this local preview. Nothing was published.";
  });
  window.addEventListener("pagehide",e=>{if(!e.persisted)photos.forEach(p=>{if(p.url)URL.revokeObjectURL(p.url);});});
  render();
})();
