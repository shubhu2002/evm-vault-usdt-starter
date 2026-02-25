import { ethers } from "hardhat";
import fs from "fs";
import path from "path";
import * as dotenv from "dotenv";

dotenv.config();

function section(title: string) {
  console.log(`\n================ ${title} ================`);
}

function logTx(label: string, hash: string) {
  console.log(`✅ ${label} tx: ${hash}`);
}

function fmt(value: bigint) {
  return Number(ethers.formatEther(value)).toFixed(2);
}

async function main() {
  const provider = ethers.provider;

  section("WALLETS");

  /* ---------------- OWNER WALLET ---------------- */
  const owner = new ethers.Wallet(process.env.TREASURY_OWNER_PK!, provider);
  console.log("Owner Address     :", owner.address);

  /* ---------------- USER WALLET ---------------- */
  const user = new ethers.Wallet(process.env.TEST_USER_PK!, provider);
  console.log("Test User Address :", user.address);

  /* ---------------- LOAD CONTRACT ---------------- */
  section("LOAD CONTRACT");

  const file = path.join(__dirname, "../deployments/addresses.json");
  const { vaultAddress } = JSON.parse(fs.readFileSync(file, "utf-8"));

  console.log("Vault Address     :", vaultAddress);

  const abi = [
    "function depositETH() payable",
    "function withdrawETH(address to, uint256 amount)",
  ];

  const vaultOwner = new ethers.Contract(vaultAddress, abi, owner);

  /* ---------------- BALANCE BEFORE ---------------- */
  section("BALANCE BEFORE");

  let vaultBalance = await provider.getBalance(vaultAddress);
  let userBalance = await provider.getBalance(user.address);

  console.log("Vault Balance     :", fmt(vaultBalance), "ETH");
  console.log("User Balance      :", fmt(userBalance), "ETH");

  /* ---------------- DEPOSIT TEST ---------------- */
  section("USER DEPOSIT");

  const depositAmount = ethers.parseEther("1");
  console.log("Depositing        :", fmt(depositAmount), "ETH");

  const depositTx = await user.sendTransaction({
    to: vaultAddress,
    value: depositAmount,
  });

  const depositReceipt = await depositTx.wait();
  logTx("Deposit", depositTx.hash);

  if (depositReceipt) {
    console.log("Gas Used (deposit):", depositReceipt.gasUsed.toString());
  }

  vaultBalance = await provider.getBalance(vaultAddress);
  userBalance = await provider.getBalance(user.address);

  console.log("Vault After Dep   :", fmt(vaultBalance), "ETH");
  console.log("User After Dep    :", fmt(userBalance), "ETH");

  /* ---------------- WITHDRAW TEST ---------------- */
  section("OWNER WITHDRAW");

  const withdrawAmount = ethers.parseEther("0.4");
  console.log("Withdrawing       :", fmt(withdrawAmount), "ETH → user");

  const withdrawTx = await vaultOwner.withdrawETH(
    user.address,
    withdrawAmount,
  );

  const withdrawReceipt = await withdrawTx.wait();
  logTx("Withdraw", withdrawTx.hash);

  if (withdrawReceipt) {
    console.log("Gas Used (withdraw):", withdrawReceipt.gasUsed.toString());
  }

  vaultBalance = await provider.getBalance(vaultAddress);
  userBalance = await provider.getBalance(user.address);

  console.log("Vault After Wd    :", fmt(vaultBalance), "ETH");
  console.log("User After Wd     :", fmt(userBalance), "ETH");

  section("COMPLETE");
  console.log("🎉 Full ETH flow test complete\n");
}

main().catch((err) => {
  console.error("\n❌ SCRIPT FAILED");
  console.error(err);
  process.exit(1);
});