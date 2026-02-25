import type { HardhatUserConfig } from 'hardhat/config';
import '@nomicfoundation/hardhat-toolbox';

import * as dotenv from 'dotenv';
dotenv.config();

const config: HardhatUserConfig = {
	solidity: '0.8.28',
	networks: {
		ethereum: {
			url: process.env.HTTP_RPC_URL!,
			chainId: Number(process.env.CHAIN_ID) || 31337,
			accounts: [process.env.TREASURY_OWNER_PK!],
		},
	},
	etherscan: {
		enabled: true,
	},
	sourcify: {
		enabled: true,
	},
};

export default config;
