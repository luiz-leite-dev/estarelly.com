interface CloudflareEnv {
  APP_ENV: 'production'
  HYPERDRIVE: { connectionString: string }
}
declare namespace Cloudflare {
  interface Env extends CloudflareEnv {}
}
