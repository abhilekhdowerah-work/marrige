import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
const withNextIntl = createNextIntlPlugin("./i18n/request.ts");
const config: NextConfig = { poweredByHeader: false, reactStrictMode: true };
export default withNextIntl(config);