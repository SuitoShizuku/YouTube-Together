export class SyncServer {
  constructor(state, env) {
    this.state = state;
    this.currentState = {
      videoId: "",
      currentTime: 0,
      isPlaying: false,
      category: "",
      isAllowed: false,
      updatedAt: Date.now()
    };
    this.SECRET_TOKEN = "YOUR_PASSWORD";
  }

  async fetch(request) {
    const upgradeHeader = request.headers.get("Upgrade");
    if (!upgradeHeader || upgradeHeader !== "websocket") {
      return new Response("Expected Upgrade: websocket", { status: 426 });
    }

    const webSocketPair = new WebSocketPair();
    const [client, server] = Object.values(webSocketPair);

    this.state.acceptWebSocket(server);

    let calculatedTime = this.currentState.currentTime;
    if (this.currentState.isPlaying) {
      const elapsed = (Date.now() - this.currentState.updatedAt) / 1000;
      calculatedTime += elapsed;
    }

    server.send(JSON.stringify({
      type: "sync_state",
      data: {
        videoId: this.currentState.videoId,
        currentTime: calculatedTime,
        isPlaying: this.currentState.isPlaying,
        category: this.currentState.category,
        isAllowed: this.currentState.isAllowed
      }
    }));

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  async webSocketMessage(ws, message) {
    try {
      const parsed = JSON.parse(message);
      
      if (parsed.type === "update_state") {
        if (!parsed.data || parsed.data.token !== this.SECRET_TOKEN) {
          console.log("[Unauthorized] 認証失敗: 不正な送信をブロックしました。");
          return;
        }

        this.currentState = {
          videoId: parsed.data.videoId,
          currentTime: parsed.data.currentTime,
          isPlaying: parsed.data.isPlaying,
          category: parsed.data.category,
          isAllowed: parsed.data.isAllowed,
          updatedAt: Date.now()
        };

        const broadcastData = {
          videoId: this.currentState.videoId,
          currentTime: this.currentState.currentTime,
          isPlaying: this.currentState.isPlaying,
          category: this.currentState.category,
          isAllowed: this.currentState.isAllowed
        };

        const responseMessage = JSON.stringify({
          type: "sync_state",
          data: broadcastData
        });

        for (const socket of this.state.getWebSockets()) {
          socket.send(responseMessage);
        }
      }
    } catch (e) {
      console.log(e)
    }
  }

  async webSocketClose(ws, code, reason, wasClean) {}
}

export default {
  async fetch(request, env) {
    const id = env.SYNC_SERVER.idFromName("global_room");
    const stub = env.SYNC_SERVER.get(id);
    return stub.fetch(request);
  }
};