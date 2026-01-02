package com.sandbox

import android.content.Context
import android.hardware.camera2.CameraManager
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise

class FlashlightModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {
    
    override fun getName(): String {
        return "FlashlightModule"
    }
    
    @ReactMethod
    fun setTorchMode(enabled: Boolean, promise: Promise) {
        try {
            val cameraManager = reactApplicationContext.getSystemService(Context.CAMERA_SERVICE) as CameraManager
            val cameraId = cameraManager.cameraIdList[0]
            cameraManager.setTorchMode(cameraId, enabled)
            promise.resolve(null)
        } catch (e: Exception) {
            promise.reject("FLASHLIGHT_ERROR", e.message)
        }
    }
}