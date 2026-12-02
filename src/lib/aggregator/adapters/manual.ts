import type { SourceAdapter } from "../types";

/**
 * Manual sources hold listings entered by hand through the store; there is no
 * seed data, so a manual source contributes nothing by itself.
 */
export const manualAdapter: SourceAdapter = {
  async fetch() {
    return {};
  },
};
