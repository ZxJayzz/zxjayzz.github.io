/* 로노믹스 서비스워커(2026-12-01, lawnomics-tools web/site/patch_pwa.py가 사이트 생성기를 거쳐 씀).
   쪽을 기기에 저장하지 않는다. 늘 네트워크에서 받고, 받지 못할 때(인터넷 끊김)만 아래 안내 쪽을 보여 준다.
   쪽 이동 밖의 요청(그림·스크립트·법령 검색 API·통계)에는 손대지 않는다. */
'use strict';
const OFFLINE_HTML = '<!doctype html><html lang="ko"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1"><title>인터넷 연결 없음 - 로노믹스</title><style>' +
  'body{margin:0;padding:0 20px;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;background:#F6F7F8;color:#111827}' +
  'main{max-width:420px;margin:18vh auto 0;padding:32px 28px;background:#FFFFFF;border:1px solid #E5E7EB;border-radius:12px}' +
  '.brand{margin:0 0 20px;font-weight:700;color:#B94700}h1{margin:0 0 10px;font-size:21px;line-height:1.4}' +
  'p{margin:0 0 22px;font-size:16px;line-height:1.6;color:#374151}' +
  'button{font:inherit;font-weight:700;color:#FFFFFF;background:#B94700;border:0;border-radius:8px;min-height:44px;padding:0 20px;cursor:pointer}' +
  '</style></head><body><main><p class="brand">로노믹스</p><h1>인터넷에 연결되어 있지 않습니다</h1>' +
  '<p>연결되면 다시 시도해 주세요.</p><button type="button" onclick="location.reload()">다시 시도</button></main></body></html>';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (event) => {
  if (event.request.mode !== 'navigate') return;
  event.respondWith((async () => {
    try {
      const preloaded = await event.preloadResponse;
      if (preloaded) return preloaded;
      return await fetch(event.request);
    } catch (err) {
      return new Response(OFFLINE_HTML, {headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}});
    }
  })());
});
