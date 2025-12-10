from opinion_clob_sdk import Client
import os
from dotenv import load_dotenv

load_dotenv()

# Opinion API Configuration
OPINION_API_HOST = os.getenv("OPINION_API_HOST", "https://proxy.opinion.trade:8443")
OPINION_API_KEY = os.getenv("OPINION_API_KEY", "")  # Set in .env file
BSC_CHAIN_ID = 56
BSC_RPC_URL = os.getenv("BSC_RPC_URL", "https://bsc-dataseed.binance.org")

# Placeholder private key for read-only access (all zeros + 1)
READ_ONLY_PRIVATE_KEY = os.getenv("READ_ONLY_PRIVATE_KEY", "0x0000000000000000000000000000000000000000000000000000000000000001")
MULTI_SIG_ADDR = os.getenv("MULTI_SIG_ADDR", "0x2f0c9ba178c669b8a21173bd83b267bd9200ad6d")

# Token Launch Keywords for filtering
TOKEN_LAUNCH_KEYWORDS = [
    "token", "launch", "airdrop", "ipo", "fdv", "tge", 
    "monad", "metamask", "base", "kraken", "polymarket",
    "stable", "backpack", "megaeth", "starknet", "zksync",
    "layerzero", "eigenlayer", "scroll", "linea", "blast"
]

def get_opinion_client():
    if not OPINION_API_KEY:
        raise ValueError("OPINION_API_KEY not set. Please set it in .env file or environment variable.")
    
    return Client(
        host=OPINION_API_HOST,
        apikey=OPINION_API_KEY,
        chain_id=BSC_CHAIN_ID,
        rpc_url=BSC_RPC_URL,
        private_key=READ_ONLY_PRIVATE_KEY,
        multi_sig_addr=MULTI_SIG_ADDR
    )
