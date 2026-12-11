const { createServer, get } = require("node:http");
const { readFile } = require("node:fs");
const { join } = require("node:path");
const { spawn } = require("node:child_process");

const host = "127.0.0.1";
const port = 8000;
const url = "http://" + host + ":" + port + "/";
const openOnStart = process.argv.includes("--open");
const pages = new Map([
  ["/", "index.html"],
  ["/index.html", "index.html"],
  ["/styles.css", "styles.css"],
  ["/account.js", "account.js"],
  ["/app.js", "app.js"],
  ["/lessons.js", "lessons.js"],
  ["/store.js", "store.js"],
  ["/typing.js", "typing.js"]
]);
const contentTypes = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8"
};

function openBrowser() {
  if (!openOnStart || process.platform !== "win32") return;
  const browser = spawn("explorer.exe", [url], {
    detached: true,
    stdio: "ignore",
    windowsHide: true
  });
  browser.on("error", () => console.log("Open " + url + " in your browser."));
  browser.unref();
}

const server = createServer((request, response) => {
  const method = request.method;
  if (method !== "GET" && method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    response.end();
    return;
  }

  const pathname = request.url.split("?")[0];
  const file = pages.get(pathname);
  if (!file) {
    response.writeHead(404);
    response.end();
    return;
  }

  readFile(join(__dirname, "code", file), (error, contents) => {
    if (error) {
      response.writeHead(500);
      response.end("Typin could not read " + file + ".");
      return;
    }
    const extension = file.split(".").pop();
    response.writeHead(200, {
      "Content-Type": contentTypes[extension],
      "Content-Length": contents.length,
      "Cache-Control": "no-cache",
      "X-Typin-Server": "Node.js"
    });
    response.end(method === "HEAD" ? undefined : contents);
  });
});

function showServerError(error) {
  console.error("Typin could not start at " + url + "\n" + error.message);
  process.exitCode = 1;
}

server.on("error", error => {
  if (error.code !== "EADDRINUSE") {
    showServerError(error);
    return;
  }
  const check = get(url, response => {
    response.resume();
    if (response.headers["x-typin-server"] === "Node.js") {
      console.log("Typin is already running at " + url);
      openBrowser();
    } else {
      showServerError(error);
    }
  });
  check.on("error", () => showServerError(error));
  check.setTimeout(2000, () => check.destroy());
});

server.listen(port, host, () => {
  console.log("Typin is running at " + url);
  console.log("Keep this window open while you practice.");
  openBrowser();
});
