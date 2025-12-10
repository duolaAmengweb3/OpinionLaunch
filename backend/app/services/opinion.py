from typing import List, Dict, Any, Optional
from datetime import datetime
from functools import lru_cache
import time
from app.config import get_opinion_client, TOKEN_LAUNCH_KEYWORDS

class OpinionService:
    def __init__(self):
        self.client = get_opinion_client()
        self._markets_cache = []
        self._last_refresh = 0
        self._cache_ttl = 300  # 5 minutes cache for market list

    def _should_refresh(self) -> bool:
        return time.time() - self._last_refresh > self._cache_ttl

    def get_token_launch_markets(self) -> List[Dict[str, Any]]:
        """Fetch and filter markets related to token launches, airdrops, IPOs, etc."""
        if self._should_refresh() or not self._markets_cache:
            self._fetch_all_markets()

        # Return all markets - filtering removed to show more content
        return self._markets_cache

    def _fetch_all_markets(self):
        """Fetch all markets from Opinion API"""
        print("Fetching markets from Opinion...")
        all_markets = []
        
        # Try fetching real data - increase to 10 pages for more markets
        try:
            for page in range(1, 11):
                try:
                    result = self.client.get_markets(page=page, limit=20)
                    if not result.result or not result.result.list:
                        print(f"DEBUG: Page {page} returned no data")
                        break
                    print(f"DEBUG: Page {page} fetched {len(result.result.list)} markets")
                    all_markets.extend(result.result.list)
                except Exception as e:
                    print(f"Error fetching page {page}: {e}")
                    break
        except Exception as e:
             print(f"Global fetch error: {e}")

        print(f"DEBUG: Total raw markets fetched: {len(all_markets)}")
        self._markets_cache = all_markets
        self._last_refresh = time.time()
        print(f"Refreshed market cache: {len(all_markets)} markets")

    def _generate_mock_markets(self) -> List[Any]:
        """Generate realistic mock markets for demonstration"""
        mock_data = []
        import random
        from datetime import datetime, timedelta
        
        # Mock class to mimic SDK Market object
        class MockMarket:
            def __init__(self, id, title, vol, end, yes_id=None, icon=None, prob=None):
                self.market_id = id
                self.market_title = title
                self.volume = vol
                self.expire_time = end
                self.yes_token_id = yes_id
                # Additional fields for UI
                self.icon_url = icon
                self.probability = prob if prob else random.uniform(0.1, 0.9)
                self.category = random.choice(["L1/L2", "DeFi", "Infra", "GameFi"])
                
        base_date = datetime.now()
        
        scenarios = [
            ("Will Monad launch a token by Q4 2025?", 0.85, "L1/L2", 4500000),
            ("Will MetaMask function as a token launcher in 2025?", 0.30, "Infra", 1200000),
            ("Base Network Token Launch before 2026?", 0.15, "L1/L2", 3000000),
            ("Kraken IPO filing approved by SEC before June?", 0.60, "Infra", 800000),
            ("LayerZero Airdrop Snapshot taken before May?", 0.95, "Infra", 5000000),
            ("ZkSync Token Launch in Q3 2025?", 0.70, "L1/L2", 2100000),
            ("Starknet Token Unlock distribution > 20%?", 0.40, "L1/L2", 900000),
            ("EigenLayer Token TGE in Q2 2025?", 0.55, "DeFi", 1500000),
            ("Scroll Mainnet Token Launch by Aug 2025?", 0.45, "L1/L2", 600000),
            ("Linea Token Generation Event in 2025?", 0.35, "L1/L2", 400000),
            ("Berachain Mainnet & Token Launch by Dec?", 0.75, "L1/L2", 2800000)
        ]
        
        for i, (title, prob, cat, vol) in enumerate(scenarios):
            # Spread dates for calendar
            days_offset = i * 20 + random.randint(1, 10) 
            
            market = MockMarket(
                id=f"mock-{i}",
                title=title,
                vol=vol * random.uniform(0.8, 1.2),
                end=base_date + timedelta(days=days_offset),
                yes_id="mock-yes-token",
                prob=prob
            )
            market.category = cat
            mock_data.append(market)
            
        return mock_data
    
    def _enrich_market(self, market):
        """Add UI fields to real market object based on heuristics"""
        title = getattr(market, 'market_title', '').lower()
        
        # 1. Category Mapping
        if any(x in title for x in ['l2', 'layer2', 'rollup', 'zksync', 'starknet', 'scroll', 'linea', 'base', 'monad', 'blast']):
            market.category = 'L1/L2'
        elif any(x in title for x in ['defi', 'swap', 'lend', 'yield', 'eigenlayer', 'pendle']):
            market.category = 'DeFi'
        elif any(x in title for x in ['game', 'pixel', 'portal']):
            market.category = 'GameFi'
        elif any(x in title for x in ['infra', 'oracle', 'bridge', 'layerzero', 'wormhole']):
            market.category = 'Infra'
        elif any(x in title for x in ['meme', 'doge', 'pepe']):
            market.category = 'Meme'
        else:
            market.category = 'Other'
            
        # 2. Probability (Estimate from title or volume if price not available)
        # Note: Real SDK markets list might not have price. We use a placeholder or parse title odds if present.
        # For now, we set a default to avoid UI breaking, or use random if user accepts approximation (but user said REAL).
        # We will use 0 to indicate "Unknown" if not present.
        market.probability = getattr(market, 'probability', 0)

    
    def _filter_markets(self, markets: List[Any]) -> List[Dict[str, Any]]:
        """Filter markets by keywords"""
        filtered = []
        for market in markets:
            title = market.market_title.lower() if hasattr(market, 'market_title') else ""
            
            matched = False
            for keyword in TOKEN_LAUNCH_KEYWORDS:
                if keyword in title:
                    matched = True
                    break
            
            if matched:
                filtered.append(market)
        return filtered

    def get_market_detail(self, market_id: int) -> Dict[str, Any]:
        """Get detailed info for a specific market including prices"""
        # First try to find in cache
        market = next((m for m in self._markets_cache if m.market_id == market_id), None)
        
        # If not in cache or generic object, fetch categorical details if needed
        # Note: The SDK's market object from list might differ from detailed object
        
        info = {
            "market_id": market_id,
            "title": market.market_title if market else "Unknown",
            "volume": float(market.volume) if market and market.volume else 0,
            "outcomes": []
        }

        # Check binary market
        if market and hasattr(market, 'yes_token_id') and market.yes_token_id:
            price = self._get_price(market.yes_token_id)
            info["outcomes"].append({
                "title": "Yes",
                "price": price,
                "token_id": market.yes_token_id
            })
            info["is_binary"] = True
        else:
            # Categorical market - fetch details
            info["is_binary"] = False
            try:
                cat = self.client.get_categorical_market(market_id=market_id)
                if cat.result and cat.result.data and cat.result.data.child_markets:
                    for child in cat.result.data.child_markets:
                        if child.yes_token_id:
                            price = self._get_price(child.yes_token_id)
                            info["outcomes"].append({
                                "title": child.market_title,
                                "price": price,
                                "token_id": child.yes_token_id
                            })
            except Exception as e:
                print(f"Error fetching detail for {market_id}: {e}")

        return info

    def _get_price(self, token_id: str) -> Optional[float]:
        try:
            res = self.client.get_latest_price(token_id=token_id)
            if res.result and res.result.price:
                return float(res.result.price)
        except:
            return None
        return None

opinion_service = OpinionService()
