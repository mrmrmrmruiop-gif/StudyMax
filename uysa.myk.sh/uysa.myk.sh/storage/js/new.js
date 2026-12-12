(function () {
    const skip = localStorage.getItem("skiploading") === "true";
    const targets = [
        "/home.html",
        "/settings.html",
        "/apps.html",
        "/credits.html"
    ];
    const path = window.location.pathname;
    const matchesTarget = targets.some(t => path.endsWith(t));
    if (skip || !matchesTarget) return;
    if (window.__loadingInjected) return;
    window.__loadingInjected = true;
    const iframe = document.createElement("iframe");
    iframe.src = "loading.html";
    iframe.style.position = "fixed";
    iframe.style.top = "0";
    iframe.style.left = "0";
    iframe.style.width = "100vw";
    iframe.style.height = "100vh";
    iframe.style.border = "none";
    iframe.style.zIndex = "999999999";
    iframe.style.background = "#000";
    iframe.style.opacity = "1";
    document.documentElement.appendChild(iframe);
    let loaded = 0;
    let total = 0;
    function sendProgress() {
        const percent = total === 0 ? 0 : (loaded / total) * 100;
        iframe.contentWindow?.postMessage({
            type: "progress",
            value: percent
        }, "*");
    }
    function setupTracking() {
        const resources = performance.getEntriesByType("resource");
        loaded = resources.length;
        const scripts = document.querySelectorAll("script[src]");
        const styles = document.querySelectorAll("link[rel='stylesheet'], link[rel='preload']");
        const bgImages = Array.from(document.querySelectorAll(".study-card"))
            .map(card => {
                const bg = card.style.backgroundImage;
                if (!bg || !bg.startsWith("url(")) return null;
                const url = bg.slice(5, -2);
                return new Promise(res => {
                    const img = new Image();
                    img.onload = img.onerror = res;
                    img.src = url;
                });
            })
            .filter(Boolean);
        const imgs = document.querySelectorAll("img[src]");
        total = scripts.length + styles.length + imgs.length + bgImages.length;
        sendProgress();
        const observer = new PerformanceObserver(list => {
            list.getEntries().forEach(() => {
                loaded++;
                if (loaded > total) total = loaded;
                sendProgress();
            });
        });
        try { observer.observe({ entryTypes: ["resource"] }); } catch(e){}
        const allBgLoaded = Promise.all(bgImages).then(() => {
            loaded += bgImages.length;
            sendProgress();
        });
        if (document.readyState === "complete") {
            loaded = total;
            sendProgress();
        } else {
            window.addEventListener("load", () => {
                loaded = total;
                sendProgress();
            });
        }
    }
    iframe.onload = () => {
        setupTracking();
    };
    window.addEventListener("message", (e) => {
        if (e.data === "xylora-loading-done") {
            iframe.style.transition = "opacity 0.25s ease";
            iframe.style.opacity = "0";
            setTimeout(() => {
                iframe.remove();
            }, 250);
        }
    });
})();

(function () {
  var oldBg = localStorage.getItem("customBg");
  var themeMap = {
    "/images/themes/totoro-background.png": "/images/themes/xylora.webp",
    "/images/themes/xylora.jpg": "/images/themes/xylora.webp",
    "/images/themes/forest_v2.png": "/images/themes/forest_v2.jpg",
    "/images/themes/sunrise.png": "/images/themes/sunrise.jpg",
    "/images/themes/fog.png": "/images/themes/fog.jpg",
    "/images/themes/tulips.png": "/images/themes/tulips.jpg",
    "/images/themes/water.png": "/images/themes/water.jpg",
    "/images/themes/pikachu.png": "/images/themes/pikachu.jpg",
    "/images/themes/bulbasaur.png": "/images/themes/bulbasaur.jpg"
  };
  if (!oldBg) {
    localStorage.setItem("customBg", "/images/themes/xylora.webp");
  } else if (themeMap[oldBg]) {
    localStorage.setItem("customBg", themeMap[oldBg]);
  }
  if (!localStorage.getItem("bgThemeVersion")) {
    if (localStorage.getItem("customBg") === "/images/themes/pikachu.webp") {
      localStorage.setItem("customBg", "/images/themes/xylora.webp");
    }
    localStorage.setItem("bgThemeVersion", "2");
  }
})();

(function () {
  if (document.documentElement.dataset.shell) return;
  var bg = localStorage.getItem("customBg");
  if (!bg) return;
  var bgUrl = (bg.charAt(0) === "/" && bg.indexOf("http") !== 0 && bg.indexOf("data:") !== 0) ? location.origin + bg : bg;
  var s = document.createElement("style");
  s.id = "__bgSheet";
  s.textContent = 'body{background-image:url("' + bgUrl + '")!important;background-size:cover!important;background-position:center!important;background-attachment:fixed!important}';
  document.head.appendChild(s);
})();

(function () {
  let icon = document.querySelector("link[rel='icon']");
  if (!icon) {
    icon = document.createElement("link");
    icon.rel = "icon";
    icon.href = "/images/icons/googleclassroom.ico";
    document.head.appendChild(icon);
  }
})();

document.addEventListener("DOMContentLoaded", () => {
  (function () {
    const PRESETS = {
      google: { icon: "/images/icons/google.ico", title: "Google" },
      bing: { icon: "/images/icons/bing.ico", title: "Bing" },
      gmail: { icon: "/images/icons/gmail.ico", title: "Gmail" },
      desmos: { icon: "/images/icons/desmos.ico", title: "Desmos | Graphing Calculator" },
      googleclassroom: { icon: "/images/icons/googleclassroom.ico", title: "Home - Classroom" },
      wikipedia: { icon: "/images/icons/wikipedia.ico", title: "Wikipedia" },
      chrometab: { icon: "/images/icons/chromenewtab.ico", title: "New Tab" },
      googledrive: { icon: "/images/icons/googledrive.ico", title: "My Drive - Google Drive" },
      clever: { icon: "/images/icons/clever.ico", title: "Clever | Portal" },

    };
    const K = "tabcloak";
    const key = localStorage.getItem("tabCloakPreset");
    const p = PRESETS[key] || PRESETS.googleclassroom;
    if (p.title) document.title = p.title;
    const applyCloak = (doc) => {
      doc.querySelectorAll("link[rel~='icon'],link[rel='shortcut icon']").forEach(n => {
        if (n.getAttribute("data-" + K) !== "1") n.remove();
      });
      const l1 = doc.createElement("link");
      l1.rel = "icon";
      l1.href = p.icon;
      l1.type = "image/x-icon";
      l1.setAttribute("data-" + K, "1");
      const l2 = doc.createElement("link");
      l2.rel = "shortcut icon";
      l2.href = p.icon;
      l2.type = "image/x-icon";
      l2.setAttribute("data-" + K, "1");
      doc.head.appendChild(l1);
      doc.head.appendChild(l2);
      if (p.title) doc.title = p.title;
    };

    const observeHeadChanges = (doc) => {
      const head = doc.head || doc.querySelector("head");
      if (!head) return;
      const observer = new MutationObserver(() => {
        if (!head.querySelector("link[data-" + K + "='1']")) applyCloak(doc);
      });
      observer.observe(head, { childList: true });
      return observer;
    };
    applyCloak(document);
    const obs = observeHeadChanges(document);
    const overrideOpen = window.open;
    window.open = function (...args) {
      const win = overrideOpen.apply(this, args);
      try {
        if (win && win.document) {
          win.document.title = p.title;
          const link = win.document.createElement("link");
          link.rel = "icon";
          link.href = p.icon;
          win.document.head.appendChild(link);
        }
      } catch {}
      return win;
    };
    window.addEventListener("beforeunload", () => { try { if (obs) obs.disconnect(); } catch {} });
  })();
});

(function(){
    const k=localStorage.getItem("panicKey"),
    u=localStorage.getItem("panicUrl")||"https://www.google.com/";
    if(!k)return;
    const keys=new Set(k.split("+")),pressed=new Set();
    function down(e){
        pressed.add(e.key);
        for(let key of keys)if(!pressed.has(key))return;
        document.body.innerHTML="",window.top.location.href=u;
    }
    function up(e){pressed.delete(e.key);}
    document.addEventListener("keydown",down);
    document.addEventListener("keyup",up);
})();

let warn = localStorage.getItem("warningonclose") === "true";
let allowRedirect = false;
document.addEventListener("click", function(e) {
    if (e.target.tagName === "BUTTON" || e.target.closest("button") || e.target.tagName === "A") {
        allowRedirect = true;
        setTimeout(() => { allowRedirect = false; }, 250);
    }
}, true);
window.addEventListener("beforeunload", (e) => {
    if (!allowRedirect && warn && window.top === window.self) {
        e.preventDefault();
        e.returnValue = "";
    }
});

function openAbout() {
    const newWin = window.open("about:blank", "_blank");
    if (!newWin) return;

    newWin.document.write(`
        <html>
        <head></head>
        <body style="margin:0;overflow:hidden">
            <iframe id="xyloraframe" src="index.html" style="width:100vw;height:100vh;border:none"></iframe>
        </body>
        <script>
            const inBlank = true;
            let warn = ${localStorage.getItem("warningonclose") === "true"};
            let allowRedirect = false;
            document.addEventListener("click", function(e) {
                if (e.target.tagName === "BUTTON" || e.target.closest("button") || e.target.tagName === "A") {
                    allowRedirect = true;
                    setTimeout(() => { allowRedirect = false; }, 250);
                }
            }, true);
            window.addEventListener("beforeunload", (e) => {
                if (!allowRedirect && warn && window.top === window.self) {
                    e.preventDefault();
                    e.returnValue = "";
                }
            });
        </script>
        </html>
    `);
    newWin.document.close();
    const key = localStorage.getItem("tabCloakPreset");
    const PRESETS = {
      google: { icon: "/images/icons/google.ico", title: "Google" },
      bing: { icon: "/images/icons/bing.ico", title: "Bing" },
      gmail: { icon: "/images/icons/gmail.ico", title: "Gmail" },
      desmos: { icon: "/images/icons/desmos.ico", title: "Desmos | Graphing Calculator" },
      googleclassroom: { icon: "/images/icons/googleclassroom.ico", title: "Home" },
      wikipedia: { icon: "/images/icons/wikipedia.ico", title: "Wikipedia" },
      chrometab: { icon: "/images/icons/chromenewtab.ico", title: "New Tab" },
      googledrive: { icon: "/images/icons/googledrive.ico", title: "My Drive" },
      clever: { icon: "/images/icons/clever.ico", title: "Clever | Portal" },

    };
    const p = PRESETS[key] || PRESETS.googleclassroom;
    if (p.title) newWin.document.title = p.title;
    const link = newWin.document.createElement("link");
    link.rel = "shortcut icon";
    link.href = p.icon;
    link.type = "image/x-icon";
    newWin.document.head.appendChild(link);

    window.top.location.replace("https://google.com");
}
function openBlob() {
    const src = window.location.origin + "/index.html";

    const html = `
        <html>
        <head></head>
        <body style="margin:0;overflow:hidden">
            <iframe id="xyloraframe" src="${src}" style="width:100vw;height:100vh;border:none"></iframe>
        </body>
        <script>
            const inBlank = true;
            let warn = ${localStorage.getItem("warningonclose") === "true"};
            let allowRedirect = false;
            document.addEventListener("click", function(e) {
                if (e.target.tagName === "BUTTON" || e.target.closest("button") || e.target.tagName === "A") {
                    allowRedirect = true;
                    setTimeout(() => { allowRedirect = false; }, 250);
                }
            }, true);
            window.addEventListener("beforeunload", (e) => {
                if (!allowRedirect && warn && window.top === window.self) {
                    e.preventDefault();
                    e.returnValue = "";
                }
            });
        </script>
        </html>
    `;

    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const newWin = window.open(url, "_blank");
    if (!newWin) return;
    const key = localStorage.getItem("tabCloakPreset");
    const PRESETS = {
        google: { icon: "/images/icons/google.ico", title: "Google" },
        bing: { icon: "/images/icons/bing.ico", title: "Bing" },
        gmail: { icon: "/images/icons/gmail.ico", title: "Gmail" },
        desmos: { icon: "/images/icons/desmos.ico", title: "Desmos | Graphing Calculator" },
        googleclassroom: { icon: "/images/icons/googleclassroom.ico", title: "Home" },
        wikipedia: { icon: "/images/icons/wikipedia.ico", title: "Wikipedia" },
        chrometab: { icon: "/images/icons/chromenewtab.ico", title: "New Tab" },
        googledrive: { icon: "/images/icons/googledrive.ico", title: "My Drive" },
        clever: { icon: "/images/icons/clever.ico", title: "Clever | Portal" },
    };
    const p = PRESETS[key] || PRESETS.googleclassroom;
    if (p.title) newWin.document.title = p.title;
    const link = newWin.document.createElement("link");
    link.rel = "shortcut icon";
    link.href = p.icon;
    link.type = "image/x-icon";
    newWin.document.head.appendChild(link);
    
    window.top.location.replace("https://google.com");
}

function loadCustomBg() {
    const bg = localStorage.getItem("customBg")
    if (!bg) return
    const url = bg.charAt(0) === "/" && !bg.startsWith("http") && !bg.startsWith("data:")
        ? location.origin + bg
        : bg
    let style = document.getElementById("__bgSheet")
    if (!style) {
        style = document.createElement("style")
        style.id = "__bgSheet"
        document.head.appendChild(style)
    }
    style.textContent = `body::before { background-image: url("${url.replace(/"/g, '\\"')}") !important }`
}

loadCustomBg();

(function w(){
    if (typeof io === "undefined") {
        const script = document.createElement("script");
        script.src = "/xylora-socket/socket.io.js";
        script.onload = () => {
            if (typeof io === "undefined") {
                console.error("Socket.IO client loaded without exposing io");
                return;
            }
            w();
        };
        script.onerror = () => console.error("Failed to load Socket.IO client");
        document.head.appendChild(script);
        return;
    }

    const s=io({path:"/xylora-socket"});
    window.__onlineUsersSocket = s;

    s.on("connect",()=>{
        let id=localStorage.deviceId||crypto.randomUUID();
        localStorage.deviceId=id;
        s.emit("register-device",id);
    });

    s.on("online-users",c=>{
        const message = {
            type:"online-users",
            count:c
        };
        const counter = document.getElementById("online-count");
        if (counter) counter.textContent = String(c);
        window.postMessage(message, window.location.origin);
        window.parent?.postMessage(message,"*");
        document.getElementById("frame")?.contentWindow?.postMessage(message,"*");
        document.getElementById("browser")?.contentWindow?.postMessage(message,"*");
    });
})();