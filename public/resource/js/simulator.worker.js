self.addEventListener("install", event => {
   console.log("HylonIG simulator service worker installed");
});
self.addEventListener("activate", event => {
   console.log("HylonIG simulator service worker activated");
});