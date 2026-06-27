import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { Serwist, CacheFirst, NetworkOnly } from "serwist";

declare global {
  interface ServiceWorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      matcher: /^\/api\/routes/,
      handler: new CacheFirst({
        cacheName: "routes-cache",
        plugins: [],
      }),
    },
    {
      matcher: /^\/api\/timetable/,
      handler: new CacheFirst({
        cacheName: "timetable-cache",
        plugins: [],
      }),
    },
    {
      matcher: /^\/api\/trip/,
      handler: new CacheFirst({
        cacheName: "trip-cache",
        plugins: [],
      }),
    },
    {
      matcher: /^\/api\/vehicles/,
      handler: new NetworkOnly(),
    },
    ...defaultCache,
  ],
});

serwist.addEventListeners();
