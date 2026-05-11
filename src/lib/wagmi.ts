import { sdk } from "@farcaster/miniapp-sdk";
import { configureChains, createConfig } from "wagmi";
import { InjectedConnector } from "wagmi/connectors/injected";
import { MetaMaskConnector } from "wagmi/connectors/metaMask";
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

let farcasterProviderEnabled = false;

export const setFarcasterProviderEnabled = (enabled: boolean) => {
  farcasterProviderEnabled = enabled;
};

export const getBrowserEthereumProvider = () => {
  if (typeof window === "undefined") return undefined;

  const ethereum = (window as any).ethereum;
  if (Array.isArray(ethereum?.providers) && ethereum.providers.length > 0) {
    return ethereum.providers.find((provider: any) => provider?.isMetaMask) || ethereum.providers[0];
  }

  return ethereum;
};

const getFarcasterProvider = () => {
  if (!farcasterProviderEnabled) return undefined;

  try {
    const farcasterProvider = (sdk as any)?.wallet?.ethProvider;
    return farcasterProvider?.request ? farcasterProvider : undefined;
  } catch {
    return undefined;
  }
};

const metaMaskConnector = new MetaMaskConnector({
  chains,
  options: {
    shimDisconnect: true,
    UNSTABLE_shimOnConnectSelectAccount: true
  }
});

const farcasterConnector = new InjectedConnector({
  chains,
  options: {
    name: "Farcaster Wallet",
    shimDisconnect: true,
    getProvider: getFarcasterProvider
  }
});

export const wagmiConfig = createConfig({
  autoConnect: false,
  connectors: [metaMaskConnector, farcasterConnector],
  publicClient,
  webSocketPublicClient
});
