/**
 * Where is this code running?
 *
 * A serverless host (Netlify, Vercel, plain Lambda) has a read-only filesystem
 * rooted at `/var/task` and freezes or kills the process after a response, so
 * the file store cannot persist and a 60-second aggregation loop cannot run.
 * Both checks below have to be reliable: running the loop inside a function
 * makes every request on that instance hang until the 30-second limit.
 */

export function isServerless(): boolean {
  return Boolean(
    process.env.NETLIFY ||
      process.env.NETLIFY_BLOBS_CONTEXT ||
      process.env.SITE_ID ||
      process.env.VERCEL ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.AWS_EXECUTION_ENV ||
      process.env.LAMBDA_TASK_ROOT ||
      process.cwd().startsWith("/var/task"),
  );
}

/** Polling and aggregation are a long-lived-server feature. `BACKGROUND_JOBS=off`
 * keeps them out of a host that cannot run them even when detection misses. */
export function backgroundJobsAllowed(): boolean {
  return !isServerless() && process.env.BACKGROUND_JOBS !== "off";
}
