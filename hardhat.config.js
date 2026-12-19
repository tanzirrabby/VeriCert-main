require('@nomicfoundation/hardhat-ethers');
require('@nomicfoundation/hardhat-chai-matchers');
require('@nomicfoundation/hardhat-verify');
require('dotenv').config();
module.exports={solidity:{version:'0.8.24',settings:{optimizer:{enabled:true,runs:200}}},networks:{sepolia:{url:process.env.SEPOLIA_RPC_URL||'http://127.0.0.1:8545',accounts:process.env.DEPLOYER_PRIVATE_KEY?[process.env.DEPLOYER_PRIVATE_KEY]:[]}},etherscan:{apiKey:process.env.ETHERSCAN_API_KEY||''}};
