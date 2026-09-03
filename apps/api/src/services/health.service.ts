import { env } from "../config/env";

export function getHealthStatus() {
  return {
    status: "ok",
    service: "bolsa-empleo-api",
    environment: env.nodeEnv,
  };
}
