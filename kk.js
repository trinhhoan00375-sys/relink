
const DEFAULT_VIDEO = "https://to.avboy.top/Mjq81yp4LH5ZW-UT.mp4";
const DEFAULT_AFFILIATE = "https://s.shopee.vn/6fjnddy72p";

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[c]);
}

function encodeData(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let binary = "";
  bytes.forEach(b => binary += String.fromCharCode(b));
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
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
    const u = new URL(s);
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

function getData(url) {
  let data;

  // Link mới: đọc dữ liệu từ một tham số d duy nhất.
  const encoded = url.searchParams.get("d");

  if (encoded) {
    data = decodeData(encoded);
  } else {
    // Tương thích với các link cũ đã tạo trước đây.
    data = {
      video: url.searchParams.get("video") || DEFAULT_VIDEO,
      image: url.searchParams.get("image") || "",
      title: url.searchParams.get("title") || "AVBOY Video",
      affiliate: url.searchParams.get("affiliate") || DEFAULT_AFFILIATE
    };
  }

  const video = String(data.video || DEFAULT_VIDEO);
  const image = String(data.image || "");
  const title = String(data.title || "AVBOY Video");
  const affiliate = String(data.affiliate || DEFAULT_AFFILIATE);

  if (!safeUrl(video) || !safeUrl(image) || !safeUrl(affiliate)) {
    throw new Error("Invalid URL");
  }

  return { video, image, title, affiliate };
}

function generator() {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AVBOY Video Card Generator</title>
<style>
*{box-sizing:border-box}
body{
 margin:0;background:#0b0b14;color:white;
 font-family:Arial;padding:24px 16px
}
main{max-width:520px;margin:30px auto}
h1{color:#b99aff}
p{color:#aaa;line-height:1.5}
label{display:block;margin:20px 0 8px;font-weight:bold}
input{
 width:100%;padding:14px;
 border:1px solid #39314e;border-radius:9px;
 background:#171322;color:white;font-size:14px
}
button{
 width:100%;padding:15px;margin-top:22px;
 border:0;border-radius:9px;
 background:#8055dc;color:white;
 font-weight:bold;font-size:16px
}
.result{
 display:none;margin-top:24px;padding:16px;
 border:1px solid #49366d;border-radius:10px;
 overflow-wrap:anywhere
}
.small{font-size:12px;color:#999}
</style>
</head>
<body>
<main>
<h1>AVBOY Video Card</h1>
<p>Create an X Player Card with affiliate click-through.</p>

<label>Video MP4 URL</label>
<input id="video" value="${DEFAULT_VIDEO}">

<label>Poster / Thumbnail URL</label>
<input id="image" placeholder="https://example.com/poster.jpg">

<label>Video title</label>
<input id="title" value="AVBOY Video">

<label>Affiliate URL</label>
<input id="affiliate" value="${DEFAULT_AFFILIATE}">

<button onclick="makeLink()">CREATE VIDEO LINK</button>

<div class="result" id="result">
<strong>Link đăng lên X:</strong>
<p id="output"></p>
<button onclick="copyLink()">COPY LINK</button>
<p class="small">Dán link này vào bài đăng X.</p>
</div>
</main>

<script>
function encodeData(obj){
 const bytes=new TextEncoder().encode(JSON.stringify(obj));
 let binary="";
 bytes.forEach(b=>binary+=String.fromCharCode(b));

 return btoa(binary)
  .replace(/\\+/g,"-")
  .replace(/\\//g,"_")
  .replace(/=+$/,"");
}

function makeLink(){
 const video=document.getElementById("video").value.trim();
 const image=document.getElementById("image").value.trim();
 const title=document.getElementById("title").value.trim();
 const affiliate=document.getElementById("affiliate").value.trim();

 try{
  if(
   new URL(video).protocol!=="https:" ||
   !image ||
   new URL(image).protocol!=="https:" ||
   new URL(affiliate).protocol!=="https:"
  ){
   alert("Video, thumbnail và affiliate phải là URL HTTPS hợp lệ.");
   return;
  }
 }catch(e){
  alert("Vui lòng kiểm tra lại URL.");
  return;
 }

 const data={
  video,
  image,
  title:title || "AVBOY Video",
  affiliate
 };

 const encoded=encodeData(data);
 const link=location.origin+"/card?d="+encoded;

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

function cardPage(request, data) {
  const url = new URL(request.url);

  // Giữ nguyên tham số d khi chuyển từ card sang player.
  const player = new URL("/player" + url.search, url.origin).href;

  const title = esc(data.title);
  const image = esc(data.image);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">

<title>${title}</title>

<meta name="twitter:card" content="player">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="Watch video">
<meta name="twitter:image" content="${image}">

<meta name="twitter:player" content="${esc(player)}">
<meta name="twitter:player:width" content="640">
<meta name="twitter:player:height" content="360">

<meta property="og:type" content="video.other">
<meta property="og:title" content="${title}">
<meta property="og:image" content="${image}">

</head>
<body>
<img src="${image}" alt="${title}">
</body>
</html>`;
}


function playerPage(data) {
  const video = esc(data.video);
  const title = esc(data.title);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>

<style>
*{box-sizing:border-box}
html,body{
 margin:0;width:100%;height:100%;
 background:#000;overflow:hidden;
}
main{
 width:100%;height:100%;
 display:flex;align-items:center;justify-content:center;
}
.player{
 position:relative;width:100%;height:100%;
 background:#000;
}
video{
 display:block;width:100%;height:100%;
 object-fit:contain;background:#000;
}
</style>
</head>

<body>
<main>
<div class="player">
<video id="video"
 autoplay muted loop playsinline webkit-playsinline preload="auto">
 <source src="${video}" type="video/mp4">
</video>
</div>
</main>

<script>
(function(){

 const video = document.getElementById("video");
 const player = document.querySelector(".player");
 const affiliateUrl = ${JSON.stringify(data.affiliate)};

 const storageKey = "avboy_aff_clicked_" +
   encodeURIComponent(${JSON.stringify(data.video)});

 const INTERVAL = 8000;

 let affiliateClicked = false;
 let elapsed = 0;
 let lastTime = null;
 let readyForAnyClick = false;
 let openingAffiliate = false;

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

 function resetTimer(){
   elapsed = 0;
   lastTime = Date.now();
   readyForAnyClick = false;
 }

 function updateTimer(){
   const now = Date.now();

   if(lastTime !== null && !video.paused &&
      !video.ended && document.visibilityState === "visible"){
     elapsed += now - lastTime;
   }

   lastTime = now;

   if(elapsed >= INTERVAL){
     readyForAnyClick = true;
   }
 }

 function openAffiliateFromClick(){
   if(openingAffiliate) return;

   openingAffiliate = true;
   saveState();

   const link = document.createElement("a");
   link.href = affiliateUrl;
   link.target = "_blank";
   link.rel = "noopener noreferrer";

   document.body.appendChild(link);
   link.click();
   link.remove();

   unlockControls();
   resetTimer();

   openingAffiliate = false;
 }

 // Thử mở AFF tự động khi Player vừa tải.
 // Nếu trình duyệt chặn popup, lần chạm đầu vẫn mở AFF như cơ chế cũ.
 function autoOpenAffiliate(){
   if(readState()){
     unlockControls();
     resetTimer();
     return;
   }

   let popup = null;

   try {
     popup = window.open(affiliateUrl, "_blank");
   } catch(e) {}

   if(popup){
     saveState();
     unlockControls();
     resetTimer();
   }
 }

 setInterval(updateTimer, 200);

 video.addEventListener("play", function(){
   lastTime = Date.now();
 });

 video.addEventListener("pause", function(){
   updateTimer();
   lastTime = null;
 });

 player.addEventListener("click", function(event){

   if(!affiliateClicked){
     openAffiliateFromClick();
     return;
   }

   updateTimer();

   if(readyForAnyClick){
     openAffiliateFromClick();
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
     openAffiliateFromClick();
   }

 }, true);

 function restoreState(){
   if(readState()){
     unlockControls();
   }
 }

 restoreState();

 // Thử bật AFF ngay khi Player tải xong.
 window.addEventListener("load", function(){
   autoOpenAffiliate();
 });

 window.addEventListener("pageshow", function(){
   restoreState();
   openingAffiliate = false;

   if(affiliateClicked){
     resetTimer();

     if(document.visibilityState === "visible"){
       video.play().catch(function(){});
     }
   }
 });

 document.addEventListener("visibilitychange", function(){

   if(document.visibilityState === "visible"){
     restoreState();
     openingAffiliate = false;

     if(affiliateClicked){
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

  // Trang tạo link chuyển sang /mni
  if (url.pathname === "/mni") {
   return new Response(generator(),{
    headers:{
     "Content-Type":"text/html;charset=UTF-8",
     "Cache-Control":"no-store"
    }
   });
  }

  // Giữ nguyên các route hoạt động của Player Card
  if (
   url.pathname === "/card" ||
   url.pathname === "/player"
  ) {
   try {
    const data = getData(url);

    const html = url.pathname === "/card"
     ? cardPage(request,data)
     : playerPage(data);

    return new Response(html,{
     headers:{
      "Content-Type":"text/html;charset=UTF-8",
      "Cache-Control":"public,max-age=300",
      "X-Content-Type-Options":"nosniff"
     }
    });
   } catch {
    return new Response("Invalid video, thumbnail or affiliate URL.",{
     status:400
    });
   }
  }

  return new Response("Not found",{status:404});
 }
};
