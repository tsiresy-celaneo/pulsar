/** Current date. `PULSAR_NOW` freezes it so demos and tests are reproducible. */
export function now(): Date {
  const simulated = process.env.PULSAR_NOW;
  return simulated ? new Date(simulated) : new Date();
}
