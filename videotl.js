
const DEFAULT_VIDEO = "https://to.cliphot.top/";
const DEFAULT_AFFILIATE = "https://s.shopee.vn/6fjnddy72p";

function encodeData(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let binary = "";
  bytes.forEach(b => binary += String.fromCharCode(b));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeData(value) {
  if (!value || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error("Invalid data");
  }

  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - base64.length % 4) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));

  return JSON.parse(new TextDecoder().decode(bytes));
}

function safeUrl(s) {
  try {
    return new URL(s).protocol === "https:";
  } catch {
    return false;
  }
}

function getData(url) {
  let data;
  const encoded = url.searchParams.get("d");

  if (encoded) {
    data = decodeData(encoded);
  } else {
    data = {
      video: url.searchParams.get("video") || DEFAULT_VIDEO,
      title: url.searchParams.get("title") || "AVBOY Video",
      affiliate: url.searchParams.get("affiliate") || DEFAULT_AFFILIATE
    };
  }

  const video = String(data.video || DEFAULT_VIDEO);
  const title = String(data.title || "AVBOY Video");
  const affiliate = String(data.affiliate || DEFAULT_AFFILIATE);

  if (!safeUrl(video) || !safeUrl(affiliate)) {
    throw new Error("Invalid URL");
  }

  return { video, title, affiliate };
}

function generator() {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AVBOY Video Player Generator</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#0b0b14;color:white;font-family:Arial;padding:24px 16px}
main{max-width:520px;margin:30px auto}
h1{color:#b99aff}
p{color:#aaa;line-height:1.5}
label{display:block;margin:20px 0 8px;font-weight:bold}
input{width:100%;padding:14px;border:1px solid #39314e;border-radius:9px;background:#171322;color:white;font-size:14px}
button{width:100%;padding:15px;margin-top:22px;border:0;border-radius:9px;background:#8055dc;color:white;font-weight:bold;font-size:16px}
.result{display:none;margin-top:24px;padding:16px;border:1px solid #49366d;border-radius:10px;overflow-wrap:anywhere}
.small{font-size:12px;color:#999}
</style>
</head>
<body>
<main>
<h1>AVBOY Video Player</h1>
<p>Create a direct video player link.</p>

<label>Video MP4 URL</label>
<input id="video" value="${DEFAULT_VIDEO}">

<label>Video title</label>
<input id="title" value="AVBOY Video">

<label>Affiliate URL</label>
<input id="affiliate" value="${DEFAULT_AFFILIATE}">

<button onclick="makeLink()">CREATE VIDEO LINK</button>

<div class="result" id="result">
<strong>Player link:</strong>
<p id="output"></p>
<button onclick="copyLink()">COPY LINK</button>
<p class="small">Direct video player URL.</p>
</div>
</main>

<script>
function encodeData(obj){
 const bytes=new TextEncoder().encode(JSON.stringify(obj));
 let binary="";
 bytes.forEach(b=>binary+=String.fromCharCode(b));
 return btoa(binary).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"");
}

function makeLink(){
 const video=document.getElementById("video").value.trim();
 const title=document.getElementById("title").value.trim();
 const affiliate=document.getElementById("affiliate").value.trim();

 try{
  if(new URL(video).protocol!=="https:" || new URL(affiliate).protocol!=="https:"){
   alert("Video và affiliate phải là URL HTTPS hợp lệ.");
   return;
  }
 }catch(e){
  alert("Vui lòng kiểm tra lại URL.");
  return;
 }

 const data={video,title:title || "AVBOY Video",affiliate};
 const encoded=encodeData(data);
 const link=location.origin+"/player?d="+encoded;

 document.getElementById("output").textContent=link;
 document.getElementById("result").style.display="block";
}

function copyLink(){
 const text=document.getElementById("output").textContent;
 navigator.clipboard.writeText(text)
 .then(()=>alert("Đã copy link!"))
 .catch(()=>alert("Hãy nhấn giữ link để copy."));
}
</script>
</body>
</html>`;
}

function playerPage(data) {
  const video = data.video
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;");

  const title = data.title.replace(/[&<>"']/g, "");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>

<style>
*{box-sizing:border-box}

html,body{
 margin:0;
 width:100%;
 height:100%;
 background:#000;
 overflow:hidden;
}

main{
 width:100%;
 height:100%;
 display:flex;
 align-items:center;
 justify-content:center;
}

.player{
 position:relative;
 width:100%;
 height:100%;
 background:#000;
 overflow:hidden;
}

video{
 display:block;
 width:100%;
 height:100%;
 object-fit:contain;
 background:#000;
}

.play-overlay{
 position:absolute;
 inset:0;
 display:flex;
 align-items:center;
 justify-content:center;
 background:transparent;
 z-index:5;
 cursor:pointer;
 -webkit-tap-highlight-color:transparent;
}

.play-button{
 width:78px;
 height:78px;
 border-radius:50%;
 background:rgba(0,0,0,.58);
 display:flex;
 align-items:center;
 justify-content:center;
 border:1px solid rgba(255,255,255,.22);
 box-shadow:0 3px 18px rgba(0,0,0,.35);
}

.play-icon{
 width:0;
 height:0;
 margin-left:6px;
 border-top:15px solid transparent;
 border-bottom:15px solid transparent;
 border-left:23px solid #fff;
}

.play-overlay.hidden{
 display:none;
}

/* Thanh thời lượng video */
.video-timeline{
 position:absolute;
 left:0;
 right:0;
 bottom:0;
 z-index:4;
 padding:30px 14px 12px;
 background:linear-gradient(transparent,rgba(0,0,0,.78));
 pointer-events:none;
}

.time-row{
 display:flex;
 justify-content:space-between;
 align-items:center;
 margin-bottom:7px;
 color:#fff;
 font-family:Arial,sans-serif;
 font-size:12px;
 font-weight:500;
 text-shadow:0 1px 3px #000;
}

.progress-track{
 width:100%;
 height:3px;
 border-radius:10px;
 background:rgba(255,255,255,.38);
 overflow:hidden;
}

.progress-fill{
 width:0%;
 height:100%;
 border-radius:10px;
 background:#fff;
 transition:width .15s linear;
}
</style>
</head>

<body>
<main>
<div class="player">

<video id="video"
 muted
 loop
 playsinline
 webkit-playsinline
 preload="auto">
 <source src="${video}" type="video/mp4">
</video>

<div class="play-overlay" id="playOverlay">
 <div class="play-button">
  <div class="play-icon"></div>
 </div>
</div>

<div class="video-timeline">
 <div class="time-row">
  <span id="currentTime">00:00</span>
  <span id="duration">00:00</span>
 </div>
 <div class="progress-track">
  <div class="progress-fill" id="progressFill"></div>
 </div>
</div>

</div>
</main>

<script>
(function(){

 const video = document.getElementById("video");
 const player = document.querySelector(".player");
 const overlay = document.getElementById("playOverlay");

 const currentTimeEl = document.getElementById("currentTime");
 const durationEl = document.getElementById("duration");
 const progressFill = document.getElementById("progressFill");

 const affiliateUrl = ${JSON.stringify(data.affiliate)};

 const storageKey = "avboy_aff_clicked_" +
   encodeURIComponent(${JSON.stringify(data.video)});

 const INTERVAL = 8000;

 let affiliateClicked = false;
 let elapsed = 0;
 let lastTime = null;
 let readyForAnyClick = false;
 let openingAffiliate = false;
 let started = false;
 let frameWarmupDone = false;

 function formatTime(seconds){
   if(!Number.isFinite(seconds) || seconds < 0) return "00:00";

   seconds = Math.floor(seconds);

   const hours = Math.floor(seconds / 3600);
   const minutes = Math.floor((seconds % 3600) / 60);
   const secs = seconds % 60;

   if(hours > 0){
     return String(hours).padStart(2,"0") + ":" +
       String(minutes).padStart(2,"0") + ":" +
       String(secs).padStart(2,"0");
   }

   return String(minutes).padStart(2,"0") + ":" +
     String(secs).padStart(2,"0");
 }

 function updateTimeline(){
   const current = video.currentTime || 0;
   const duration = video.duration;

   currentTimeEl.textContent = formatTime(current);
   durationEl.textContent = formatTime(duration);

   if(Number.isFinite(duration) && duration > 0){
     const percent = Math.min(100,(current / duration) * 100);
     progressFill.style.width = percent + "%";
   } else {
     progressFill.style.width = "0%";
   }
 }

 video.addEventListener("loadedmetadata", updateTimeline);
 video.addEventListener("durationchange", updateTimeline);
 video.addEventListener("timeupdate", updateTimeline);
 video.addEventListener("seeked", updateTimeline);

 function readState(){
   try {
     return sessionStorage.getItem(storageKey) === "1";
   } catch(e) {
     return false;
   }
 }

 function saveState(){
   try {
     sessionStorage.setItem(storageKey, "1");
   } catch(e) {}
 }

 function unlockControls(){
   affiliateClicked = true;
   video.setAttribute("controls", "");
 }

 // Chuẩn bị frame đầu tiên rồi dừng video.
 function prepareFirstFrame(){

   if(frameWarmupDone || started || readState()) return;

   frameWarmupDone = true;
   video.muted = true;

   video.play().then(function(){

     if(started) return;

     if(typeof video.requestVideoFrameCallback === "function"){

       video.requestVideoFrameCallback(function(){

         if(!started){
           video.pause();
           video.currentTime = 0;
           updateTimeline();
         }

       });

     } else {

       const pauseAfterFrame = function(){
         if(!started){
           video.pause();
           video.currentTime = 0;
           updateTimeline();
         }
       };

       video.addEventListener("timeupdate", pauseAfterFrame, {once:true});

       setTimeout(function(){
         if(!started && !video.paused){
           video.pause();
           video.currentTime = 0;
           updateTimeline();
         }
       },250);

     }

   }).catch(function(){});
 }

 function updateTimer(){
   const now = Date.now();

   if(started && lastTime !== null &&
      !video.paused && !video.ended &&
      document.visibilityState === "visible"){
     elapsed += now - lastTime;
   }

   lastTime = now;

   if(elapsed >= INTERVAL){
     readyForAnyClick = true;
   }
 }

 function resetTimer(){
   elapsed = 0;
   lastTime = Date.now();
   readyForAnyClick = false;
 }

 function startVideo(){
   if(started) return;

   started = true;
   overlay.classList.add("hidden");

   video.play().then(function(){
     lastTime = Date.now();
     updateTimeline();
   }).catch(function(){
     started = false;
     overlay.classList.remove("hidden");
   });
 }

 function openAffiliate(){
   if(openingAffiliate) return;

   openingAffiliate = true;
   saveState();

   const link = document.createElement("a");
   link.href = affiliateUrl;
   link.target = "_top";
   link.rel = "noopener noreferrer";

   document.body.appendChild(link);
   link.click();
   link.remove();

   unlockControls();
   startVideo();
   resetTimer();
 }

 function handleInitialTap(){
   if(!started){
     openAffiliate();
   }
 }

 video.addEventListener("loadeddata", function(){
   if(!started){
     video.pause();
     updateTimeline();
   }
 });

 video.addEventListener("loadedmetadata", function(){
   updateTimeline();
   prepareFirstFrame();
 });

 video.addEventListener("play", function(){
   if(started){
     lastTime = Date.now();
   }
 });

 video.addEventListener("pause", function(){
   if(started){
     updateTimer();
     lastTime = null;
   }
 });

 setInterval(updateTimer,200);

 overlay.addEventListener("click", function(event){
   event.preventDefault();
   event.stopPropagation();
   handleInitialTap();
 });

 player.addEventListener("click", function(event){

   if(!started){
     handleInitialTap();
     return;
   }

   if(!affiliateClicked) return;

   updateTimer();

   if(readyForAnyClick){
     openAffiliate();
     return;
   }

   const rect = video.getBoundingClientRect();
   const x = event.clientX - rect.left;
   const y = event.clientY - rect.top;
   const width = rect.width;
   const height = rect.height;

   const safeTop =
     y >= 0 &&
     y <= height * 0.25 &&
     x >= width * 0.18 &&
     x <= width * 0.82;

   const safeLeft =
     x >= 0 &&
     x <= width * 0.18 &&
     y >= height * 0.25 &&
     y <= height - 110;

   const safeRight =
     x >= width * 0.82 &&
     x <= width &&
     y >= height * 0.25 &&
     y <= height - 110;

   if(safeTop || safeLeft || safeRight){
     openAffiliate();
   }

 },true);

 function restoreState(){

   if(readState()){
     unlockControls();
     started = true;
     overlay.classList.add("hidden");
     video.play().catch(function(){});
   } else {
     prepareFirstFrame();
   }
 }

 restoreState();

 window.addEventListener("pageshow", function(){

   openingAffiliate = false;

   if(affiliateClicked || readState()){
     unlockControls();
     started = true;
     overlay.classList.add("hidden");
     resetTimer();

     if(document.visibilityState === "visible"){
       video.play().catch(function(){});
     }
   }

 });

 document.addEventListener("visibilitychange", function(){

   if(document.visibilityState === "visible"){

     openingAffiliate = false;

     if(affiliateClicked || readState()){
       unlockControls();
       started = true;
       overlay.classList.add("hidden");
       resetTimer();
       video.play().catch(function(){});
     }

   } else {
     updateTimer();
     lastTime = null;
   }

 });

})();
</script>

</body>
</html>`;
}

export default {
 async fetch(request) {
  const url = new URL(request.url);

  if (request.method !== "GET") {
   return new Response("Method not allowed",{status:405});
  }

  if (url.pathname === "/mni") {
   return new Response(generator(),{
    headers:{
     "Content-Type":"text/html;charset=UTF-8",
     "Cache-Control":"no-store"
    }
   });
  }

  if (url.pathname === "/player") {
   try {
    const data = getData(url);
    const html = playerPage(data);

    return new Response(html,{
     headers:{
      "Content-Type":"text/html;charset=UTF-8",
      "Cache-Control":"no-store",
      "X-Content-Type-Options":"nosniff"
     }
    });

   } catch(e) {
    return new Response("Invalid video or affiliate URL.",{
     status:400
    });
   }
  }

  return new Response("Not found",{status:404});
 }
};
