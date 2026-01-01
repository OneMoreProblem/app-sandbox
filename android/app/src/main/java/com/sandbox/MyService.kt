package com.sandbox

import android.app.*
import android.content.Intent
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.util.Log
import androidx.core.app.NotificationCompat

class LoggingService : Service() {

    private val TAG = "AutoKit"
    private val CHANNEL_ID = "ForegroundServiceChannel"
    
    private val handler = Handler(Looper.getMainLooper())
    private var runnable: Runnable? = null
    private var counter = 0

    override fun onCreate() {
        super.onCreate()
        Log.d(TAG, "Service onCreate")
        createNotificationChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        Log.d(TAG, "Service onStartCommand")

        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Logging Service")
            .setContentText("Сервис запущен и пишет логи каждые 5 сек")
            .setSmallIcon(android.R.drawable.ic_menu_info_details)
            .build()

        startForeground(1, notification)

        // Запускаем цикл логирования, если он еще не запущен
        if (runnable == null) {
            startLoggingCycle()
        }

        return START_STICKY
    }

    private fun startLoggingCycle() {
        runnable = object : Runnable {
            override fun run() {
                counter++
                Log.d(TAG, "Service Heartbeat #$counter: Работаю уже ${counter * 5} сек.")
                
                // Планируем следующий запуск через 5000 мс (5 секунд)
                handler.postDelayed(this, 5000)
            }
        }
        handler.post(runnable!!)
    }

    override fun onBind(intent: Intent?): IBinder? {
        return null
    }

    override fun onDestroy() {
        super.onDestroy()
        Log.d(TAG, "Service onDestroy")
        // ОБЯЗАТЕЛЬНО останавливаем цикл при удалении сервиса
        runnable?.let { handler.removeCallbacks(it) }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val serviceChannel = NotificationChannel(
                CHANNEL_ID, "Foreground Service Channel",
                NotificationManager.IMPORTANCE_DEFAULT
            )
            val manager = getSystemService(NotificationManager::class.java)
            manager?.createNotificationChannel(serviceChannel)
        }
    }
}