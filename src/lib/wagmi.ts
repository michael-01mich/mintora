import { sdk } from "@farcaster/miniapp-sdk";
import { configureChains, createConfig } from "wagmi";
import { InjectedConnector } from "wagmi/connectors/injected";
import { jsonRpcProvider } from "wagmi/providers/jsonRpc";
import { publicProvider } from "wagmi/providers/public";
import { base, baseSepolia } from "wagmi/chains";

const mintMode = process.env.NEXT_PUBLIC_MINT_MODE || "backend";
const targetChainId = Number(
  process.env.NEXT_PUBLIC_TARGET_CHAIN_ID || (mintMode === "wallet" ? 8453 : 84532)
);

export const targetChain = targetChainId === base.id ? base : baseSepolia;

const { chains, publicClient, webSocketPublicClient } = configureChains(
  [targetChain],
  [
    jsonRpcProvider({
      rpc: (chain) => {
        const rpcUrl =
          chain.rpcUrls.default.http[0] || chain.rpcUrls.public.http[0] || chain.rpcUrls.default.webSocket?.[0];
        if (!rpcUrl) return null;
        return { http: rpcUrl };
      }
    }),
    publicProvider()
  ]
);

const getInjectedProvider = () => {
  if (typeof window === "undefined") return undefined;

  try {
    const farcasterProvider = (sdk as any)?.wallet?.ethProvider;
    if (farcasterProvider?.request) return farcasterProvider;
  } catch {
    // Fall back to the browser injected provider outside Farcaster.
  }

  const ethereum = (window as any).ethereum;
  if (Array.isArray(ethereum?.providers) && ethereum.providers.length > 0) {
    return ethereum.providers.find((provider: any) => provider?.isMetaMask) || ethereum.providers[0];
  }

  return ethereum;
};

const farcasterConnector = new InjectedConnector({
  chains,
  options: {
    name: "Injected Wallet",
    shimDisconnect: true,
    getProvider: getInjectedProvider
  }
});

export const wagmiConfig = createConfig({
  autoConnect: true,
  connectors: [farcasterConnector],
  publicClient,
  webSocketPublicClient
});
