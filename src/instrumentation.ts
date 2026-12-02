/**
 * Next compiles this file for every runtime. Only the `=== "nodejs"` branch is
 * dead-code-eliminated from the Edge and browser builds, so the Node-only
 * poller must live in a separate file and be imported inside that branch.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("./instrumentation.node");
  }
}
