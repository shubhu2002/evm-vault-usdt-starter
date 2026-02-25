import { run } from 'hardhat';

function section(title: string) {
  console.log(`\n================ ${title} ================`);
}

async function main() {
  const start = Date.now();

  section('BUILD');

  console.log('🧱 Compiling contracts...');
  await run('compile');
  console.log('✅ Compile complete');

  section('TOKEN');

  console.log('🪙 Deploying USDT...');
  await run('run', { script: 'scripts/deployToken.ts' });
  console.log('✅ Token deployed');

  section('VAULT');

  console.log('🏦 Deploying Vault...');
  await run('run', { script: 'scripts/deployVault.ts' });
  console.log('✅ Vault deployed');

  const end = Date.now();

  section('DONE');
  console.log('🎉 Full setup complete');
  console.log('⏱️ Total time:', ((end - start) / 1000).toFixed(2), 's\n');
}

main().catch((e) => {
  console.error('\n❌ MASTER SCRIPT FAILED');
  console.error(e);
  process.exit(1);
});