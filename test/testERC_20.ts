import { ethers } from 'hardhat';
import fs from 'fs';
import path from 'path';
import * as dotenv from 'dotenv';

dotenv.config();

function section(title: string) {
  console.log(`\n================ ${title} ================`);
}

function logTx(label: string, hash: string) {
  console.log(`✅ ${label} tx: ${hash}`);
}

async function main() {
  const provider = ethers.provider;

  section('WALLETS');

  /* ---------------- OWNER WALLET (treasury) ---------------- */
  const owner = new ethers.Wallet(process.env.TREASURY_OWNER_PK!, provider);
  console.log('Owner Address      :', owner.address);

  /* ---------------- USER WALLET (real user) ---------------- */
  const user = new ethers.Wallet(process.env.TEST_USER_PK!, provider);
  console.log('Test User Address  :', user.address);

  /* ---------------- LOAD CONTRACT ADDRESSES ---------------- */
  section('LOAD CONTRACTS');

  const file = path.join(__dirname, '../deployments/addresses.json');
  const { vaultAddress, usdtToken } = JSON.parse(
    fs.readFileSync(file, 'utf-8'),
  );

  console.log('Vault Address      :', vaultAddress);
  console.log('USDT Address       :', usdtToken);

  const vaultAbi = [
    'function depositERC20(address token, uint256 amount)',
    'function withdrawERC20(address token, address to, uint256 amount)',
  ];

  const erc20Abi = [
    'function name() view returns(string)',
    'function symbol() view returns(string)',
    'function decimals() view returns(uint8)',
    'function approve(address spender, uint256 amount) returns(bool)',
    'function transfer(address to, uint256 amount) returns(bool)',
    'function balanceOf(address owner) view returns(uint256)',
  ];

  const vaultOwner = new ethers.Contract(vaultAddress, vaultAbi, owner);
  const vaultUser = new ethers.Contract(vaultAddress, vaultAbi, user);
  const tokenUser = new ethers.Contract(usdtToken, erc20Abi, user);

  const name = await tokenUser.name();
  const symbol = await tokenUser.symbol();
  const decimals = await tokenUser.decimals();

  section('TOKEN INFO');
  console.log(`Token              : ${name} (${symbol})`);
  console.log(`Decimals           : ${decimals}`);

  /* ---------------- BALANCE BEFORE ---------------- */
  section('BALANCE BEFORE');

  const existing = await tokenUser.balanceOf(user.address);
  console.log(
    'User Wallet Balance:',
    ethers.formatUnits(existing, decimals),
    symbol,
  );

  /* ---------------- APPROVE ---------------- */
  section('APPROVAL');

  const approveAmount = ethers.parseUnits('10', decimals);
  console.log('Approving vault for:', ethers.formatUnits(approveAmount, decimals), symbol);

  const approveTx = await tokenUser.approve(vaultAddress, approveAmount);
  await approveTx.wait();
  logTx('Approve', approveTx.hash);

  /* ---------------- DEPOSIT ---------------- */
  section('USER DEPOSIT');

  const depositTx = await vaultUser.depositERC20(usdtToken, approveAmount);
  await depositTx.wait();
  logTx('Deposit', depositTx.hash);

  const afterDeposit = await tokenUser.balanceOf(user.address);
  console.log(
    'Balance After Deposit:',
    ethers.formatUnits(afterDeposit, decimals),
    symbol,
  );

  /* ---------------- WITHDRAW ---------------- */
  section('OWNER WITHDRAW');

  const withdrawAmount = ethers.parseUnits('4', decimals);
  console.log('Withdrawing to user:', ethers.formatUnits(withdrawAmount, decimals), symbol);

  const withdrawTx = await vaultOwner.withdrawERC20(
    usdtToken,
    user.address,
    withdrawAmount,
  );
  await withdrawTx.wait();
  logTx('Withdraw', withdrawTx.hash);

  /* ---------------- FINAL BALANCE ---------------- */
  section('FINAL BALANCE');

  const finalBalance = await tokenUser.balanceOf(user.address);
  console.log(
    'User Wallet Balance:',
    ethers.formatUnits(finalBalance, decimals),
    symbol,
  );

  console.log('\n🎉 Deterministic ERC20 test complete\n');
}

main().catch((err) => {
  console.error('\n❌ SCRIPT FAILED');
  console.error(err);
  process.exit(1);
});