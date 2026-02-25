import { ethers } from 'hardhat';
import { saveAddresses } from './utils';

function section(title: string) {
  console.log(`\n================ ${title} ================`);
}

async function main() {
  section('VAULT DEPLOY');

  const [deployer] = await ethers.getSigners();

  const OWNER = process.env.TREASURY_OWNER_ADDRESS;
  if (!OWNER) throw new Error('TREASURY_OWNER_ADDRESS missing');

  console.log('Deployer           :', deployer.address);
  console.log('Vault Owner        :', OWNER);

  const Vault = await ethers.getContractFactory('OwnerWithdrawVault');

  console.log('\nDeploying vault...');
  const vault = await Vault.deploy(OWNER);
  const receipt = await vault.deploymentTransaction()?.wait();

  await vault.waitForDeployment();

  const vaultAddr = await vault.getAddress();
  console.log('✅ Vault deployed  :', vaultAddr);

  if (receipt) {
    console.log('Gas Used           :', receipt.gasUsed.toString());
  }

  // verify owner
  const owner = await vault.owner();
  console.log('Owner in contract  :', owner);

  if (owner.toLowerCase() !== OWNER.toLowerCase()) {
    throw new Error('❌ Owner mismatch after deployment');
  }

  saveAddresses({ vaultAddress: vaultAddr, ownerAddress: owner });

  console.log('\n🎉 Vault deployment complete\n');
}

main().catch((e) => {
  console.error('\n❌ VAULT DEPLOY FAILED');
  console.error(e);
  process.exit(1);
});