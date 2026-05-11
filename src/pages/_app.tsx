import type { AppProps } from "next/app";
import Head from "next/head";
import { useEffect } from "react";
import { sdk } from "@farcaster/miniapp-sdk";
import { WagmiConfig } from "wagmi";
import { wagmiConfig } from "../lib/wagmi";

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    try {
      sdk.actions.ready().catch(() => {
        // Best-effort: outside the Farcaster host this can fail silently.
      });
    } catch {
      // Best-effort: outside the Farcaster host this can fail silently.
    }
  }, []);

  return (
    <>
      <Head>
        <meta name="base:app_id" content="6a01752c9ee68cd142d1b14f" />
      </Head>
      <WagmiConfig config={wagmiConfig}>
        <Component {...pageProps} />
      </WagmiConfig>
    </>
  );
}
