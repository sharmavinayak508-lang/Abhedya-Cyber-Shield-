import * as TaskManager from "expo-task-manager";
import * as Location from "expo-location";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

export const LOCATION_TASK = "cyber-shield-background-location";

TaskManager.defineTask(LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.log("Location task error", error.message);
    return;
  }
  const location = data?.locations?.[0];
  const uid = auth.currentUser?.uid;
  if (!location || !uid) return;

  await updateDoc(doc(db, "users", uid), {
    location: {
      lat: location.coords.latitude,
      lng: location.coords.longitude,
      accuracy: location.coords.accuracy,
      speed: location.coords.speed,
      heading: location.coords.heading,
      updatedAt: serverTimestamp()
    },
    tracking: true,
    trackingUpdatedAt: serverTimestamp()
  });
});

export async function startTracking() {
  const foreground = await Location.requestForegroundPermissionsAsync();
  if (foreground.status !== "granted") throw new Error("Foreground location permission denied.");

  const background = await Location.requestBackgroundPermissionsAsync();
  if (background.status !== "granted") throw new Error("Background location permission denied. Choose 'Allow all the time'.");

  const started = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);
  if (started) return;

  await Location.startLocationUpdatesAsync(LOCATION_TASK, {
    accuracy: Location.Accuracy.High,
    timeInterval: 60000,
    distanceInterval: 25,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: "Cyber Shield is on duty",
      notificationBody: "Your work location is being shared with your admin.",
      notificationColor: "#18b7a0"
    },
    activityType: Location.LocationActivityType.Other
  });
}

export async function stopTracking() {
  const started = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK);
  if (started) await Location.stopLocationUpdatesAsync(LOCATION_TASK);
  if (auth.currentUser) {
    await updateDoc(doc(db, "users", auth.currentUser.uid), {
      tracking: false, trackingUpdatedAt: serverTimestamp()
    });
  }
}