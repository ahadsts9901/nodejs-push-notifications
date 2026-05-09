const publicKey = "BC0D-SW5gpJxqg85zi459TzUw775woS768yFYlCC0G5_OEKUDscC66fqA4QWfeAJUmu35vpiJRhqKMOz8Aof5yw";

async function subscribeUser() {

    // Register Service Worker
    const register = await navigator.serviceWorker.register("./sw.js");

    console.log("SW Registered");


    // Ask permission
    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
        alert("Permission denied");
        return;
    }


    // Subscribe
    const subscription = await register.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
    });


    console.log(subscription);


    // Send subscription to backend
    await fetch("http://localhost:5000/subscribe", {
        method: "POST",
        body: JSON.stringify(subscription),
        headers: {
            "Content-Type": "application/json"
        }
    });


    alert("Push Enabled");
}



async function sendNotification() {

    await fetch("http://localhost:5000/send-notification", {
        method: "POST"
    });

}



function urlBase64ToUint8Array(base64String) {

    const padding = "=".repeat((4 - base64String.length % 4) % 4);

    const base64 = (base64String + padding)
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData = window.atob(base64);

    return Uint8Array.from([...rawData].map(char =>
        char.charCodeAt(0)
    ));
}