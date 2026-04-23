import { ethers } from "ethers";
import contractABI from "./contractABI.json";

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const getProvider = () => {
  if (typeof window !== "undefined" && (window as any).ethereum) {
    return new ethers.BrowserProvider((window as any).ethereum);
  }
  throw new Error("MetaMask not installed");
};

export const getContract = async () => {
  const provider = getProvider();
  const signer = await provider.getSigner();
  return new ethers.Contract(CONTRACT_ADDRESS, contractABI, signer);
};

export const connectWallet = async () => {
  if (!(window as any).ethereum) {
    alert("Please install MetaMask!");
    return;
  }

  const accounts = await (window as any).ethereum.request({
    method: "eth_requestAccounts",
  });

  return accounts[0];
};

export const donateOnBlockchain = async (
  campaignId: number,
  amountInEth: string
) => {
  const contract = await getContract();

  const tx = await contract.donate(campaignId, {
    value: ethers.parseEther(amountInEth),
  });

  await tx.wait();
  return tx.hash;
};