import { ethers } from 'hardhat';
import { saveAddresses } from './utils';

function section(title: string) {
  console.log(`\n================ ${title} ================`);
}

async function main() {
  section('USDT DEPLOY');

  const [deployer] = await ethers.getSigners();
  const TEST_USER = process.env.TEST_USER_ADDRESS;

  if (!TEST_USER) throw new Error('TEST_USER_ADDRESS missing');

  console.log('Deployer           :', deployer.address);
  console.log('Mint Receiver      :', TEST_USER);

  const Token = await ethers.getContractFactory('MockUSDT');

  console.log('\nDeploying MockUSDT...');
  const token = await Token.deploy(deployer.address);
  const deployReceipt = await token.deploymentTransaction()?.wait();

  await token.waitForDeployment();

  const tokenAddr = await token.getAddress();
  console.log('✅ USDT deployed   :', tokenAddr);

  if (deployReceipt) {
    console.log('Gas Used           :', deployReceipt.gasUsed.toString());
  }

  // mint
  const amount = ethers.parseUnits('10000000', 6); // 10M

  console.log('\nMinting to test user...');
  console.log('Amount             :', ethers.formatUnits(amount, 6), 'USDT');

  const mintTx = await token.mint(TEST_USER, amount);
  const mintReceipt = await mintTx.wait();

  console.log('✅ Mint tx         :', mintTx.hash);
  if (mintReceipt) {
    console.log('Gas Used           :', mintReceipt.gasUsed.toString());
  }

  saveAddresses({ usdtToken: tokenAddr });

  console.log('\n🎉 USDT setup complete\n');
}

main().catch((err) => {
  console.error('\n❌ TOKEN DEPLOY FAILED');
  console.error(err);
  process.exit(1);
});