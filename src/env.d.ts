interface ImportMetaEnv {
  readonly PUBLIC_GOOGLE_SITE_VERIFICATION?: string;
  readonly PUBLIC_BING_SITE_VERIFICATION?: string;
  readonly PUBLIC_VERCEL_ANALYTICS?: string;
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
