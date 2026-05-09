# Node.js Web Push Notifications (Without Firebase)

## Overview

This project demonstrates how to send real browser/device push notifications using:

- Node.js
- Express.js
- Service Workers
- Web Push API
- HTML/CSS/JavaScript frontend

No Firebase Cloud Messaging (FCM) is used.

These notifications work even when:
- website is closed
- tab is closed
- browser is minimized

---

# Technologies Used

- Node.js
- Express.js
- web-push
- Service Workers
- Push API
- HTML
- CSS
- JavaScript

---

# Project Structure

```txt
project/
│
├── backend/
│   │
│   ├── server.js
│   ├── generateKeys.js
│   ├── package.json
│
├── frontend/
│   │
│   ├── index.html
│   ├── app.js
│   ├── sw.js
│   ├── icon.png
│
└── README.md
```

---

# Step 1 — Install Backend Packages

Open terminal inside backend folder:

```bash
npm init -y
```

Install packages:

```bash
npm install express web-push cors
```

---

# Step 2 — Generate VAPID Keys

## What are VAPID Keys?

VAPID keys are used to identify your server with browser push services.

They are required for push notifications.

---

## Create generateKeys.js

```js
import webpush from "web-push";

console.log(
    webpush.generateVAPIDKeys()
);
```

---

## Run File

```bash
node generateKeys.js
```

---

## Output Example

```js
{
  publicKey: 'BPxxxxxxxx',
  privateKey: 'mKxxxxxxxx'
}
```

Save these keys carefully.

---

# Step 3 — Backend Server

## backend/server.js

```js
import express from "express";
import cors from "cors";
import webpush from "web-push";

const app = express();

app.use(express.json());
app.use(cors());


// Replace with your generated keys
const vapidKeys = {
    publicKey: "YOUR_PUBLIC_KEY",
    privateKey: "YOUR_PRIVATE_KEY"
};


// Important
webpush.setVapidDetails(
    "mailto:test@test.com",
    vapidKeys.publicKey,
    vapidKeys.privateKey
);


// Store subscriptions
let subscriptions = [];


// Save subscription
app.post("/subscribe", (req, res) => {

    subscriptions.push(req.body);

    console.log("New Subscriber");

    res.json({
        success: true
    });
});


// Send notification
app.post("/send-notification", async (req, res) => {

    const payload = JSON.stringify({
        title: "Chat App",
        body: "New message received",
        icon: "icon.png",
        url: "http://localhost:5500"
    });

    try {

        await Promise.all(

            subscriptions.map(sub =>
                webpush.sendNotification(
                    sub,
                    payload
                )
            )

        );

        res.json({
            success: true
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false
        });
    }
});


app.listen(5000, () => {
    console.log("Server Started");
});
```

---

# Step 4 — Frontend HTML

## frontend/index.html

```html
<!DOCTYPE html>
<html>

<head>
    <title>Push Notifications</title>
</head>

<body>

    <button onclick="subscribeUser()">
        Enable Push Notifications
    </button>

    <button onclick="sendNotification()">
        Send Notification
    </button>

    <script src="app.js"></script>

</body>

</html>
```

---

# Step 5 — Frontend JavaScript

## frontend/app.js

```js
const publicKey = "YOUR_PUBLIC_VAPID_KEY";


async function subscribeUser() {

    // Register service worker
    const register =
        await navigator.serviceWorker.register(
            "./sw.js"
        );

    console.log("Service Worker Registered");


    // Ask notification permission
    const permission =
        await Notification.requestPermission();

    if (permission !== "granted") {

        alert("Permission denied");

        return;
    }


    // Create subscription
    const subscription =
        await register.pushManager.subscribe({

            userVisibleOnly: true,

            applicationServerKey:
                urlBase64ToUint8Array(
                    publicKey
                )

        });

    console.log(subscription);


    // Send subscription to backend
    await fetch(
        "http://localhost:5000/subscribe",
        {

            method: "POST",

            body: JSON.stringify(subscription),

            headers: {
                "Content-Type":
                    "application/json"
            }

        }
    );

    alert("Push Notifications Enabled");
}



async function sendNotification() {

    await fetch(
        "http://localhost:5000/send-notification",
        {
            method: "POST"
        }
    );
}



function urlBase64ToUint8Array(
    base64String
) {

    const padding = "=".repeat(
        (4 - base64String.length % 4) % 4
    );

    const base64 = (
        base64String + padding
    )
        .replace(/-/g, "+")
        .replace(/_/g, "/");

    const rawData =
        window.atob(base64);

    return Uint8Array.from(
        [...rawData].map(char =>
            char.charCodeAt(0)
        )
    );
}
```

---

# Step 6 — Service Worker

## frontend/sw.js

```js
self.addEventListener(
    "push",
    event => {

        if (!event.data) return;

        const data =
            event.data.json();

        self.registration.showNotification(
            data.title,
            {
                body: data.body,

                icon:
                    data.icon || "icon.png",

                data: {
                    url: data.url
                }
            }
        );
    }
);



self.addEventListener(
    "notificationclick",
    event => {

        event.notification.close();

        event.waitUntil(

            clients.openWindow(
                event.notification.data.url
            )

        );
    }
);
```

---

# What is sw.js?

`sw.js` is a Service Worker.

It runs in the background and allows:
- push notifications
- offline support
- caching
- background sync

Without `sw.js`, push notifications will not work.

---

# Step 7 — Run Frontend

Install serve globally:

```bash
npm install -g serve
```

Run frontend:

```bash
serve .
```

OR

```bash
npx serve .
```

---

# Step 8 — Run Backend

Inside backend folder:

```bash
node server.js
```

---

# Step 9 — Test Notifications

1. Open website
2. Click "Enable Push Notifications"
3. Allow notification permission
4. Close browser tab
5. Trigger `/send-notification`

Notification should appear.

---

# Important Notes

## HTTPS Required

Push notifications require HTTPS in production.

Allowed during development:
- localhost
- 127.0.0.1

---

# What Does This Mean?

```js
webpush.setVapidDetails(
    "mailto:test@test.com",
    publicKey,
    privateKey
);
```

`mailto:test@test.com`

This is a contact email used by browser push services.

It is required by the VAPID protocol.

Production example:

```js
"mailto:support@myapp.com"
```

---

# Save Subscriptions in MongoDB

Instead of:

```js
let subscriptions = [];
```

Use database storage:

```js
{
   userId,
   subscription
}
```

---

# Send Notification to Specific User

```js
await webpush.sendNotification(
    user.subscription,

    JSON.stringify({
        title: "New Message",
        body: "Hello User"
    })
);
```

---

# Common Errors

## 1. Notifications Not Showing

Possible reasons:
- Permission denied
- HTTPS missing
- Service worker not registered

---

## 2. Service Worker Failed

Make sure:
- sw.js is in root folder
- using localhost or HTTPS

---

## 3. PushManager Error

Check:
- VAPID public key
- service worker registration
- browser support

---

# Browser Support

Supported:
- Chrome
- Edge
- Brave
- Firefox

Safari support is limited.

---

# Real Apps Using This

- WhatsApp Web
- Facebook
- Discord
- Telegram Web

---

# API Endpoints

## Subscribe User

```txt
POST /subscribe
```

Stores push subscription.

---

## Send Notification

```txt
POST /send-notification
```

Triggers push notification.

---

# Future Improvements

You can add:
- MongoDB storage
- user authentication
- notification history
- custom sounds
- images
- chat integration
- Socket.IO integration

