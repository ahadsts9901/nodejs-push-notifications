import express from "express";
import cors from "cors";
import webpush from "web-push";

const app = express();

app.use(express.json());
app.use(cors());


// VAPID Keys
const vapidKeys = {
    publicKey: 'BC0D-SW5gpJxqg85zi459TzUw775woS768yFYlCC0G5_OEKUDscC66fqA4QWfeAJUmu35vpiJRhqKMOz8Aof5yw',
    privateKey: 'kuhbDqU3WmcLI3SvBOLwNOX4oUKuV6UKsn1QGaORp-s'
}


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

    console.log("Subscribed");

    res.json({
        success: true
    });
});


// Send push notification
app.post("/send-notification", async (req, res) => {

    const payload = JSON.stringify({
        title: "Chat App",
        body: "New message received",
        url: "http://localhost:5500"
    });


    try {

        await Promise.all(
            subscriptions.map(sub =>
                webpush.sendNotification(sub, payload)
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