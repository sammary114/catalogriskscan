import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";

export const loader = () => {
  return {
    apiKey: process.env.SHOPIFY_API_KEY || "6f8e4907361e57b89b2cc5a459b87de2",
  };
};

export default function App() {
  const data = useLoaderData();
  const apiKey = data?.apiKey || "6f8e4907361e57b89b2cc5a459b87de2";

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* App Bridge CDN 与 密钥配置 */}
        <meta name="shopify-api-key" content={apiKey} />
        <script src="https://cdn.shopify.com/shopifycloud/app-bridge.js"></script>
        <Meta />
        <Links />
      </head>
      <body>
        <Outlet />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}