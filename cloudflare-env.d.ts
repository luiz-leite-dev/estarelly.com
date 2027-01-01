interface CloudflareEnv {
  APP_ENV: 'production' | 'staging'
  HYPERDRIVE: { connectionString: string }
}
declare namespace Cloudflare {
  interface Env extends CloudflareEnv {}
}
