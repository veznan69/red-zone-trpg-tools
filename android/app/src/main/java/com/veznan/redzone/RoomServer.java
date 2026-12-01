package com.veznan.redzone;

import android.content.Context;
import android.content.res.AssetManager;
import android.util.Log;

import org.java_websocket.WebSocket;
import org.java_websocket.handshake.ClientHandshake;
import org.java_websocket.server.WebSocketServer;
import org.json.JSONObject;

import java.io.IOException;
import java.io.InputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import fi.iki.elonen.NanoHTTPD;

public class RoomServer {
    public static final int HTTP_PORT = 8787;
    public static final int WS_PORT = 8788;
    private static final String TAG = "RoomServer";
    private static RoomServer instance;

    private final Context context;
    private final String pin;
    private final Set<WebSocket> clients = ConcurrentHashMap.newKeySet();
    private final Set<WebSocket> authenticated = ConcurrentHashMap.newKeySet();
    private volatile String snapshot = "{}";
    private final HttpServer httpServer;
    private final WsServer wsServer;

    private RoomServer(Context context, String pin) {
        this.context = context.getApplicationContext();
        this.pin = pin;
        this.httpServer = new HttpServer(HTTP_PORT, this.context.getAssets());
        this.wsServer = new WsServer(new InetSocketAddress(WS_PORT));
    }

    public static synchronized RoomServer getInstance(Context context, String pin) {
        if (instance == null || !instance.pin.equals(pin)) {
            if (instance != null) instance.stop();
            instance = new RoomServer(context, pin);
        }
        return instance;
    }

    public static RoomServer get() {
        return instance;
    }

    public void start() {
        try {
            httpServer.start();
            wsServer.start();
        } catch (IOException error) {
            Log.e(TAG, "启动房间服务失败", error);
        }
    }

    public void stop() {
        httpServer.stop();
        try {
            wsServer.stop();
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            Log.e(TAG, "停止 WebSocket 服务失败", error);
        }
        clients.clear();
        authenticated.clear();
    }

    public boolean isRunning() {
        return httpServer.isAlive() && wsServer.getPort() == WS_PORT;
    }

    public String getPin() {
        return pin;
    }

    public void updateSnapshot(String next) {
        snapshot = next == null || next.isEmpty() ? "{}" : next;
        broadcastSnapshot();
    }

    private void broadcastSnapshot() {
        JSONObject message = new JSONObject();
        try {
            message.put("type", "snapshot");
            message.put("version", 1);
            message.put("snapshot", new JSONObject(snapshot));
        } catch (Exception error) {
            Log.e(TAG, "广播快照失败", error);
            return;
        }
        for (WebSocket client : authenticated) broadcast(client, message.toString());
    }

    private void handleMessage(WebSocket client, String text) {
        try {
            JSONObject message = new JSONObject(text);
            String type = message.optString("type");
            if ("hello".equals(type)) {
                if (!pin.equals(message.optString("pin"))) {
                    JSONObject error = new JSONObject();
                    error.put("type", "error");
                    error.put("message", "房间 PIN 不正确");
                    broadcast(client, error.toString());
                    return;
                }
                authenticated.add(client);
                JSONObject welcome = new JSONObject();
                welcome.put("type", "welcome");
                welcome.put("version", 1);
                welcome.put("role", message.optString("role", "player"));
                welcome.put("snapshot", new JSONObject(snapshot));
                broadcast(client, welcome.toString());
                return;
            }
            if (!authenticated.contains(client)) return;
            if ("op".equals(type) || "requestSnapshot".equals(type)) {
                for (WebSocket peer : authenticated) broadcast(peer, text);
            }
        } catch (Exception error) {
            Log.e(TAG, "处理房间消息失败", error);
        }
    }

    private void broadcast(WebSocket client, String text) {
        if (client != null && client.isOpen()) client.send(text);
    }

    private static class HttpServer extends NanoHTTPD {
        private final AssetManager assets;

        HttpServer(int port, AssetManager assets) {
            super(port);
            this.assets = assets;
        }

        @Override
        public Response serve(IHTTPSession session) {
            String uri = session.getUri();
            String path = uri == null || uri.equals("/") ? "index.html" : uri.substring(1);
            String mime = mimeFor(path);
            try {
                InputStream stream = assets.open("public/" + path);
                return newChunkedResponse(Response.Status.OK, mime, stream);
            } catch (IOException error) {
                try {
                    InputStream fallback = assets.open("public/index.html");
                    return newChunkedResponse(Response.Status.OK, "text/html", fallback);
                } catch (IOException fallbackError) {
                    return newFixedLengthResponse(Response.Status.NOT_FOUND, "text/plain", "Not found");
                }
            }
        }

        private String mimeFor(String path) {
            String lower = path.toLowerCase(Locale.ROOT);
            if (lower.endsWith(".html")) return "text/html";
            if (lower.endsWith(".js") || lower.endsWith(".mjs")) return "text/javascript";
            if (lower.endsWith(".css")) return "text/css";
            if (lower.endsWith(".json")) return "application/json";
            if (lower.endsWith(".svg")) return "image/svg+xml";
            if (lower.endsWith(".png")) return "image/png";
            if (lower.endsWith(".wasm")) return "application/wasm";
            return "application/octet-stream";
        }
    }

    private class WsServer extends WebSocketServer {
        WsServer(InetSocketAddress address) {
            super(address);
        }

        @Override
        public void onOpen(WebSocket client, ClientHandshake handshake) {
            clients.add(client);
        }

        @Override
        public void onClose(WebSocket client, int code, String reason, boolean remote) {
            clients.remove(client);
            authenticated.remove(client);
        }

        @Override
        public void onMessage(WebSocket client, String message) {
            handleMessage(client, message);
        }

        @Override
        public void onError(WebSocket client, Exception error) {
            Log.e(TAG, "房间连接错误", error);
        }

        @Override
        public void onStart() {
            Log.i(TAG, "WebSocket 房间服务已启动，端口 " + WS_PORT);
        }
    }
}
