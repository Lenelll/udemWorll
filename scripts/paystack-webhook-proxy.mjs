import { createServer, request } from "node:http";

const listenHost = "127.0.0.1";
const listenPort = Number(process.env.PAYSTACK_WEBHOOK_PROXY_PORT ?? 3100);
const targetPort = Number(process.env.PORT ?? 3000);
const webhookPath = "/api/webhooks/paystack";
const maxBodyBytes = 1024 * 1024;

const server = createServer((incoming, outgoing) => {
  const url = new URL(incoming.url ?? "/", `http://${incoming.headers.host}`);

  if (incoming.method !== "POST" || url.pathname !== webhookPath) {
    outgoing.writeHead(404, { "content-type": "application/json" });
    outgoing.end(JSON.stringify({ error: "Not found." }));
    return;
  }

  const chunks = [];
  let bodyBytes = 0;

  incoming.on("data", (chunk) => {
    bodyBytes += chunk.length;

    if (bodyBytes > maxBodyBytes) {
      outgoing.writeHead(413, { "content-type": "application/json" });
      outgoing.end(JSON.stringify({ error: "Payload too large." }));
      incoming.destroy();
      return;
    }

    chunks.push(chunk);
  });

  incoming.on("end", () => {
    if (outgoing.writableEnded) {
      return;
    }

    const body = Buffer.concat(chunks);
    const proxyRequest = request(
      {
        hostname: "127.0.0.1",
        port: targetPort,
        path: webhookPath,
        method: "POST",
        headers: {
          "content-type": incoming.headers["content-type"] ??
            "application/json",
          "content-length": body.length,
          "x-paystack-signature":
            incoming.headers["x-paystack-signature"] ?? "",
        },
      },
      (proxyResponse) => {
        outgoing.writeHead(proxyResponse.statusCode ?? 502, {
          "content-type":
            proxyResponse.headers["content-type"] ?? "application/json",
        });
        proxyResponse.pipe(outgoing);
      },
    );

    proxyRequest.on("error", () => {
      if (!outgoing.headersSent) {
        outgoing.writeHead(502, { "content-type": "application/json" });
      }

      outgoing.end(JSON.stringify({ error: "Webhook target unavailable." }));
    });

    proxyRequest.end(body);
  });
});

server.listen(listenPort, listenHost, () => {
  console.log(
    `Paystack webhook proxy listening at http://${listenHost}:${listenPort}${webhookPath}`,
  );
});
