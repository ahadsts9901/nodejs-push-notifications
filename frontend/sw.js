self.addEventListener("push", event => {

    const data = event.data.json();

    self.registration.showNotification(data.title, {
        body: data.body,
        icon: "https://cdn-icons-png.flaticon.com/512/1827/1827392.png",
        data: {
            url: data.url
        }
    });

});



self.addEventListener("notificationclick", event => {

    event.notification.close();

    event.waitUntil(
        clients.openWindow(event.notification.data.url)
    );

});