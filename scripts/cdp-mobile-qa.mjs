import { writeFile } from "node:fs/promises";

const target = (await fetch("http://127.0.0.1:9223/json/list").then((response) => response.json()))
  .find((item) => item.type === "page");

if (!target) throw new Error("No Chrome page target found");

const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let nextId = 0;
const pending = new Map();
const eventWaiters = new Map();

socket.addEventListener("message", (event) => {
  const message = JSON.parse(String(event.data));
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
    return;
  }

  const waiter = eventWaiters.get(message.method);
  if (waiter) {
    eventWaiters.delete(message.method);
    waiter(message.params);
  }
});

function send(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
}

function waitForEvent(method) {
  return new Promise((resolve) => eventWaiters.set(method, resolve));
}

await send("Page.enable");
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: 390,
  height: 844,
  deviceScaleFactor: 1,
  mobile: true,
});

const loaded = waitForEvent("Page.loadEventFired");
await send("Page.navigate", { url: "http://localhost:3000" });
await Promise.race([loaded, new Promise((resolve) => setTimeout(resolve, 5000))]);
await new Promise((resolve) => setTimeout(resolve, 500));

const evaluation = await send("Runtime.evaluate", {
  expression: `(() => {
    const describe = (element) => {
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return {
        tag: element.tagName.toLowerCase(),
        className: typeof element.className === 'string' ? element.className : '',
        text: (element.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 90),
        left: Math.round(rect.left * 10) / 10,
        right: Math.round(rect.right * 10) / 10,
        width: Math.round(rect.width * 10) / 10,
      };
    };
    const overflowing = [...document.querySelectorAll('*')]
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        return rect.width > 0 && (rect.left < -0.5 || rect.right > window.innerWidth + 0.5);
      })
      .map(describe)
      .slice(0, 30);
    return {
      location: location.href,
      title: document.title,
      bodyText: (document.body?.innerText || '').slice(0, 180),
      viewport: {
        innerWidth: window.innerWidth,
        clientWidth: document.documentElement.clientWidth,
        bodyScrollWidth: document.body.scrollWidth,
        documentScrollWidth: document.documentElement.scrollWidth,
      },
      header: describe(document.querySelector('.header-inner')),
      language: describe(document.querySelector('.language-picker')),
      heading: describe(document.querySelector('h1')),
      hero: describe(document.querySelector('.hero-grid')),
      overflowing,
    };
  })()`,
  returnByValue: true,
});

const screenshot = await send("Page.captureScreenshot", {
  format: "png",
  fromSurface: true,
  captureBeyondViewport: false,
});
await writeFile("artifacts/mobile-cdp.png", Buffer.from(screenshot.data, "base64"));
console.log(JSON.stringify(evaluation, null, 2));
socket.close();
