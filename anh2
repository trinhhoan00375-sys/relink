const BRAND = "AVBOY";
const PLAY_BUTTON_URL = "https://cdn.upanhlaylink.com/i/sutO4nqg.png";

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({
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

function validHttps(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function generatorPage(origin) {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>AVBOY Link Generator</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#0b0b14;color:#fff;font-family:Arial,sans-serif;padding:24px 16px}
.wrap{max-width:520px;margin:30px auto}
h1{color:#b99aff;margin-bottom:8px}
.sub{color:#aaa;margin-bottom:28px}
label{display:block;margin:18px 0 8px;font-weight:bold}
input{width:100%;padding:14px;border:1px solid #39314e;border-radius:9px;background:#171322;color:white;font-size:15px}
button{width:100%;margin-top:24px;padding:15px;border:0;border-radius:9px;background:#8055dc;color:white;font-size:16px;font-weight:bold}
.result{display:none;margin-top:25px;padding:16px;border:1px solid #49366d;border-radius:10px;overflow-wrap:anywhere}
.result input{margin:10px 0}
.small{font-size:12px;color:#999;line-height:1.6}
</style>
</head>
<body>
<div class="wrap">
<h1>AVBOY Link Generator</h1>
<p class="sub">Tạo link thumbnail và affiliate cho bài đăng X</p>

<label>Thumbnail URL</label>
<input id="image" placeholder="https://example.com/image.jpg">

<label>Affiliate URL</label>
<input id="affiliate" placeholder="https://...">

<label>Dòng hiển thị</label>
<input id="label" value="From avboy.top" placeholder="From avboy.top">

<button onclick="generate()">CREATE LINK</button>

<div class="result" id="result">
<strong>Link đã tạo:</strong>
<input id="output" readonly>
<button onclick="copyLink()">COPY LINK</button>
<p class="small">Dán link này vào bài đăng X.</p>
</div>
</div>

<script>
function encode(obj){
 const bytes=new TextEncoder().encode(JSON.stringify(obj));
 let binary="";
 bytes.forEach(b=>binary+=String.fromCharCode(b));
 return btoa(binary).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"");
}

function generate(){
 const image=document.getElementById("image").value.trim();
 const affiliate=document.getElementById("affiliate").value.trim();
 const label=document.getElementById("label").value.trim();

 if(!image||!affiliate){
   alert("Hãy nhập thumbnail và affiliate URL.");
   return;
 }

 try{
   if(new URL(image).protocol!=="https:" ||
      new URL(affiliate).protocol!=="https:"){
     alert("Hai đường dẫn phải bắt đầu bằng https://");
     return;
   }
 }catch(e){
   alert("URL không hợp lệ.");
   return;
 }

 const data={image,affiliate,label:label||"AVBOY"};
 const link=location.origin+"/go?d="+encode(data);

 document.getElementById("output").value=link;
 document.getElementById("result").style.display="block";
}

function copyLink(){
 const output=document.getElementById("output");
 output.select();
 output.setSelectionRange(0,99999);
 navigator.clipboard.writeText(output.value)
 .then(()=>alert("Đã copy link!"))
 .catch(()=>alert("Hãy nhấn giữ link để copy."));
}
</script>
</body>
</html>`;
}

// Tạo thumbnail 16:9, nền mờ và ảnh gốc nằm trọn bên trong.
async function thumbnailImage(data) {
  const response = await fetch(data.image, {
    cf: {
      image: {
        width: 1200,
        height: 675,
        fit: "cover",
        blur: 30,
        quality: 85,
        format: "jpeg",

        draw: [
          {
            url: data.image,
            width: 1200,
            height: 675,
            fit: "contain"
          },
          {
            url: PLAY_BUTTON_URL,
            width: "24p",
            height: "42p",
            fit: "contain"
          }
        ]
      }
    }
  });

  if (!response.ok) {
    throw new Error("Image transformation failed");
  }

  return new Response(response.body, {
    headers: {
      "Content-Type": response.headers.get("Content-Type") || "image/jpeg",
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff"
    }
  });
}

function redirectPage(request, data) {
  const url = new URL(request.url);
  const label = escapeHTML(data.label || BRAND);
  const destination = JSON.stringify(data.affiliate);

  const thumbnail = escapeHTML(
    url.origin + "/thumb" + url.search
  );

  const currentURL = escapeHTML(request.url);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">

<title>${label}</title>

<meta property="og:type" content="website">
<meta property="og:title" content="${label}">
<meta property="og:description" content="${label}">
<meta property="og:image" content="${thumbnail}">
<meta property="og:url" content="${currentURL}">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${label}">
<meta name="twitter:description" content="${label}">
<meta name="twitter:image" content="${thumbnail}">

<style>
html,body{
 margin:0;
 padding:0;
 width:100%;
 height:100%;
 background:#000;
 overflow:hidden;
}
</style>

<script>
window.location.replace(${destination});
</script>
</head>
<body></body>
</html>`;
}

export default {
  async fetch(request) {
    const url = new URL(request.url);

    if (request.method !== "GET") {
      return new Response("Method not allowed", {status:405});
    }

    if (url.pathname === "/mni") {
      return new Response(generatorPage(url.origin), {
        headers: {
          "Content-Type":"text/html;charset=UTF-8",
          "Cache-Control":"no-store"
        }
      });
    }

    if (url.pathname === "/") {
      return new Response("", {status:404});
    }

    if (url.pathname === "/thumb") {
      try {
        const data = decodeData(url.searchParams.get("d") || "");

        if (!data.image || !validHttps(data.image)) {
          throw new Error("Invalid image URL");
        }

        return await thumbnailImage(data);

      } catch {
        return new Response("Unable to generate thumbnail.", {
          status: 400
        });
      }
    }

    if (url.pathname === "/go") {
      try {
        const data = decodeData(url.searchParams.get("d") || "");

        if (
          !data.image ||
          !data.affiliate ||
          !validHttps(data.image) ||
          !validHttps(data.affiliate)
        ) {
          throw new Error("Invalid URL");
        }

        return new Response(redirectPage(request, data), {
          headers: {
            "Content-Type":"text/html;charset=UTF-8",
            "Cache-Control":"no-store",
            "X-Content-Type-Options":"nosniff"
          }
        });

      } catch {
        return new Response("Invalid or incomplete link.", {
          status:400
        });
      }
    }

    return new Response("Not found", {status:404});
  }
};
