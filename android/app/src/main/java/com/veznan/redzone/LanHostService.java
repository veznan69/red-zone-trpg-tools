package com.veznan.redzone;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.net.nsd.NsdManager;
import android.net.nsd.NsdServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.util.Log;

import androidx.core.app.NotificationCompat;

import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;

public class LanHostService extends Service {
    public static final String ACTION_START = "com.veznan.redzone.START_HOST";
    public static final String ACTION_STOP = "com.veznan.redzone.STOP_HOST";
    public static final String EXTRA_PIN = "pin";
    private static final String TAG = "LanHostService";
    private static final String CHANNEL_ID = "red-zone-room";
    private static final int NOTIFICATION_ID = 1001;

    private NsdManager nsdManager;
    private NsdManager.RegistrationListener registrationListener;

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent == null ? ACTION_START : intent.getAction();
        if (ACTION_STOP.equals(action)) {
            stopSelf();
            return START_NOT_STICKY;
        }
        String pin = intent == null ? "" : intent.getStringExtra(EXTRA_PIN);
        if (pin == null || pin.length() < 4) pin = "2468";
        createChannel();
        startForeground(NOTIFICATION_ID, buildNotification(pin));
        RoomServer.getInstance(this, pin).start();
        registerService();
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        unregisterService();
        RoomServer server = RoomServer.get();
        if (server != null) server.stop();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        NotificationChannel channel = new NotificationChannel(CHANNEL_ID, "跑团房间", NotificationManager.IMPORTANCE_LOW);
        channel.setDescription("局域网房间正在运行");
        manager.createNotificationChannel(channel);
    }

    private Notification buildNotification(String pin) {
        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(R.mipmap.ic_launcher)
                .setContentTitle("红区跑团房间运行中")
                .setContentText("端口 8787 / 8788 · PIN " + maskPin(pin))
                .setOngoing(true)
                .setPriority(NotificationCompat.PRIORITY_LOW);
        return builder.build();
    }

    private String maskPin(String pin) {
        if (pin == null || pin.length() <= 2) return "****";
        return pin.substring(0, 2) + "**";
    }

    private void registerService() {
        nsdManager = (NsdManager) getSystemService(Context.NSD_SERVICE);
        if (nsdManager == null) return;
        NsdServiceInfo serviceInfo = new NsdServiceInfo();
        serviceInfo.setServiceName("RedZoneRoom");
        serviceInfo.setServiceType("_trpg._tcp");
        serviceInfo.setPort(RoomServer.HTTP_PORT);
        serviceInfo.setAttribute("app", "red-zone");
        registrationListener = new NsdManager.RegistrationListener() {
            @Override
            public void onRegistrationFailed(NsdServiceInfo info, int errorCode) {
                Log.e(TAG, "NSD 注册失败: " + errorCode);
            }

            @Override
            public void onUnregistrationFailed(NsdServiceInfo info, int errorCode) {
                Log.e(TAG, "NSD 注销失败: " + errorCode);
            }

            @Override
            public void onServiceRegistered(NsdServiceInfo info) {
                Log.i(TAG, "NSD 已注册: " + info.getServiceName());
            }

            @Override
            public void onServiceUnregistered(NsdServiceInfo info) {
                Log.i(TAG, "NSD 已注销");
            }
        };
        try {
            nsdManager.registerService(serviceInfo, NsdManager.PROTOCOL_DNS_SD, registrationListener);
        } catch (IllegalArgumentException error) {
            Log.e(TAG, "NSD 注册重复", error);
        }
    }

    private void unregisterService() {
        if (nsdManager != null && registrationListener != null) {
            try {
                nsdManager.unregisterService(registrationListener);
            } catch (IllegalArgumentException error) {
                Log.e(TAG, "NSD 注销时服务未注册", error);
            }
        }
        nsdManager = null;
        registrationListener = null;
    }
}
