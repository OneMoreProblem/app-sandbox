package com.sandbox

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.util.Log

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        // Проверяем, что пришел именно нужный нам экшен
        if (intent.action == Intent.ACTION_BOOT_COMPLETED) {
            Log.d("AutoKit", "BootReceiver: Система загружена!")
            
            // Здесь обычно запускают сервис, который мы писали ранее
            val serviceIntent = Intent(context, LoggingService::class.java)
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
                context.startForegroundService(serviceIntent)
            } else {
                context.startService(serviceIntent)
            }
        }
    }
}