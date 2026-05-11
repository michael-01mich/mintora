import type { Connector } from "wagmi";
import { getBrowserEthereumProvider } from "./wagmi";

const getProviderLabel = (provider: any): string => {
  if (!provider) return "none";
  if (provider.isMetaMask) return "MetaMask";
  if (provider.isCoinbaseWallet) return "Coinbase Wallet";
  if (provider.isBraveWallet) return "Brave Wallet";
  if (provider.isRabby) return "Rabby";
  return "Injected provider";
};

export const logWalletDiagnostics = (label: string, connectors: Connector[], selectedConnector?: Connector) => {
  if (typeof window === "undefined") return;

  const ethereum = (window as any).ethereum;
  const providers = Array.isArray(ethereum?.providers) ? ethereum.providers : undefined;
  const selectedProvider = getBrowserEthereumProvider();

  console.group(`[wallet] ${label}`);
  console.info("configured connectors", connectors.map((connector) => ({
    id: connector.id,
    name: connector.name,
    ready: connector.ready
  })));
  console.info("selected connector", selectedConnector ? {
    id: selectedConnector.id,
    name: selectedConnector.name,
    ready: selectedConnector.ready
  } : "none");
  console.info("window.ethereum present", Boolean(ethereum));
  console.info("window.ethereum.providers present", Boolean(providers), "count", providers?.length || 0);
  console.info("detected providers", providers?.map((provider: any) => ({
    label: getProviderLabel(provider),
    isMetaMask: Boolean(provider?.isMetaMask),
    isCoinbaseWallet: Boolean(provider?.isCoinbaseWallet),
    isBraveWallet: Boolean(provider?.isBraveWallet),
    isRabby: Boolean(provider?.isRabby)
  })) || []);
  console.info("selected browser provider", {
    label: getProviderLabel(selectedProvider),
    isMetaMask: Boolean((selectedProvider as any)?.isMetaMask),
    hasRequest: typeof (selectedProvider as any)?.request === "function"
  });
  console.groupEnd();
};
