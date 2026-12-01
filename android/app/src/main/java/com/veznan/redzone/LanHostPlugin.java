package com.veznan.redzone;

import android.content.Context;
import android.content.Intent;
import android.net.nsd.NsdManager;
import android.net.nsd.NsdServiceInfo;
import android.os.Build;
import android.util.Log;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.net.InetAddress;
import java.net.NetworkInterface;
import java.util.Collections;
import java.util.Locale;

@CapacitorPlugin(name = "LanHost")
public class LanHostPlugin extends Plugin {
    private static final String TAG = "LanHostPlugin";
    private NsdManager discoveryManager;
    private NsdManager.DiscoveryListener discoveryListener;

    @PluginMethod
    public void startHost(PluginCall call) {
        String pin = call.getString("pin", "2468");
        if (pin.length() < 4) pin = "2468";
        RoomServer.getInstance(getContext(), pin);
        Intent intent = new Intent(getContext(), LanHostService.class);
        intent.setAction(LanHostService.ACTION_START);
        intent.putExtra(LanHostService.EXTRA_PIN, pin);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) getContext().startForegroundService(intent);
        else getContext().startService(intent);
        JSObject result = status();
        call.resolve(result);
    }

    @PluginMethod
    public void stopHost(PluginCall call) {
        Intent intent = new Intent(getContext(), LanHostService.class);
        intent.setAction(LanHostService.ACTION_STOP);
        getContext().startService(intent);
        stopDiscovery();
        call.resolve(status());
    }

    @PluginMethod
    public void updateSnapshot(PluginCall call) {
        String snapshot = call.getString("snapshot", "{}");
        RoomServer server = RoomServer.get();
        if (server != null) server.updateSnapshot(snapshot);
        call.resolve();
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        call.resolve(status());
    }

    @PluginMethod
    public void discoverRooms(PluginCall call) {
        stopDiscovery();
        discoveryManager = (NsdManager) getContext().getSystemService(Context.NSD_SERVICE);
        if (discoveryManager == null) {
            call.reject("设备不支持网络服务发现");
            return;
        }
        final JSArray rooms = new JSArray();
        discoveryListener = new NsdManager.DiscoveryListener() {
            @Override
            public void onDiscoveryStarted(String serviceType) {
                Log.i(TAG, "开始扫描房间");
            }

            @Override
            public void onServiceFound(NsdServiceInfo service) {
                if (!"_trpg._tcp".equals(service.getServiceType())) return;
                JSObject room = new JSObject();
                room.put("name", service.getServiceName());
                room.put("host", service.getHost() == null ? "" : service.getHost().getHostAddress());
                room.put("port", service.getPort());
                rooms.put(room);
                JSObject data = new JSObject();
                data.put("rooms", rooms);
                notifyListeners("roomsFound", data);
            }

            @Override
            public void onServiceLost(NsdServiceInfo service) {
                Log.i(TAG, "房间消失: " + service.getServiceName());
            }

            @Override
            public void onDiscoveryStopped(String serviceType) {
                Log.i(TAG, "停止扫描房间");
            }

            @Override
            public void onStartDiscoveryFailed(String serviceType, int errorCode) {
                call.reject("扫描启动失败: " + errorCode);
            }

            @Override
            public void onStopDiscoveryFailed(String serviceType, int errorCode) {
                Log.e(TAG, "扫描停止失败: " + errorCode);
            }
        };
        try {
            discoveryManager.discoverServices("_trpg._tcp", NsdManager.PROTOCOL_DNS_SD, discoveryListener);
            JSObject result = new JSObject();
            result.put("started", true);
            call.resolve(result);
        } catch (IllegalArgumentException error) {
            call.reject("扫描已在进行中");
        }
    }

    @PluginMethod
    public void stopDiscovery(PluginCall call) {
        stopDiscovery();
        call.resolve();
    }

    private void stopDiscovery() {
        if (discoveryManager != null && discoveryListener != null) {
            try {
                discoveryManager.stopServiceDiscovery(discoveryListener);
            } catch (IllegalArgumentException error) {
                Log.e(TAG, "扫描未启动", error);
            }
        }
        discoveryManager = null;
        discoveryListener = null;
    }

    private JSObject status() {
        JSObject result = new JSObject();
        RoomServer server = RoomServer.get();
        result.put("running", server != null && server.isRunning());
        result.put("pin", server == null ? "" : server.getPin());
        result.put("ip", getLocalIpAddress());
        result.put("httpPort", RoomServer.HTTP_PORT);
        result.put("wsPort", RoomServer.WS_PORT);
        return result;
    }

    private String getLocalIpAddress() {
        try {
            for (NetworkInterface networkInterface : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                if (!networkInterface.isUp() || networkInterface.isLoopback() || networkInterface.isVirtual()) continue;
                for (InetAddress address : Collections.list(networkInterface.getInetAddresses())) {
                    if (address.isSiteLocalAddress() && !address.isLoopbackAddress()) return address.getHostAddress();
                }
            }
        } catch (Exception error) {
            Log.e(TAG, "获取局域网地址失败", error);
        }
        return "127.0.0.1";
    }
}
