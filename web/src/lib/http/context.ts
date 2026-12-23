export type ApiUser = { id: string; name: string; email: string; roles: string[] };

/** Variables posées par le middleware de session. */
export type AppEnv = { Variables: { user: ApiUser } };
