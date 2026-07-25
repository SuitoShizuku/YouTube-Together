const WS_URL = "wss://youtube-together-host.example.com";

let socket = null;

function connectWebSocket() {
  socket = new WebSocket(WS_URL);

  socket.onopen = () => {
    console.log("[YouTube Sync] WebSocket 接続成功！");
  };

  socket.onclose = () => {
    setTimeout(connectWebSocket, 5000);
  };

  socket.onerror = (err) => {};
}

function getCategoryName() {
  if (location.hostname === "music.youtube.com") {
    return "Music";
  }

  const metaGenre = document.querySelector('meta[itemprop="genre"]');
  if (metaGenre) {
    return metaGenre.getAttribute("content");
  }

  return "Unknown";
}

async function checkAndSendState() {
  const video = document.querySelector("video");
  if (!video) return;

  const urlParams = new URLSearchParams(window.location.search);
  const videoId = urlParams.get("v");
  if (!videoId) return;

  let masterEnabled = true;
  let categorySettings = {};
  let authToken = "";

  try {
    if (chrome.runtime?.id) {
      const settings = await chrome.storage.local.get(["masterEnabled", "categorySettings", "authToken"]);
      masterEnabled = settings.masterEnabled !== undefined ? settings.masterEnabled : true;
      categorySettings = settings.categorySettings || {};
      authToken = settings.authToken || "";
    }
  } catch (e) {
    return;
  }

  const currentCategory = getCategoryName();

  const isCategoryAllowed = categorySettings[currentCategory] !== undefined 
    ? categorySettings[currentCategory] 
    : true;

  const isAllowed = masterEnabled && isCategoryAllowed;

  const currentState = {
    token: authToken,
    videoId: videoId,
    currentTime: video.currentTime,
    isPlaying: !video.paused,
    category: currentCategory,
    isAllowed: isAllowed
  };

  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      type: "update_state",
      data: currentState
    }));
  }
}

setInterval(checkAndSendState, 1000);
connectWebSocket();