import { createApp } from "./app.js";

const DEFAULT_API_PORT = 4000;

/**
 * Parses an optional PORT environment variable into a valid TCP port number.
 */
export function parsePort(rawPort: string | undefined): number {
  if (rawPort === undefined || rawPort.trim() === "") {
    return DEFAULT_API_PORT;
  }

  const parsed = Number(rawPort);
  if (!Number.isInteger(parsed) || parsed <= 0 || parsed > 65535) {
    throw new Error(`Invalid PORT environment variable: ${rawPort}`);
  }

  return parsed;
}

const port = parsePort(process.env.PORT);
const app = createApp({ corsOrigin: process.env.CORS_ORIGIN });

app.listen(port, () => {
  console.log(`Surf-inc API listening on http://localhost:${port}`);
});
