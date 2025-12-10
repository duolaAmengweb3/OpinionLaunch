from fastapi import APIRouter, BackgroundTasks
from app.services.opinion import opinion_service
from app.config import TOKEN_LAUNCH_KEYWORDS
from typing import List, Dict, Any, Optional
from datetime import datetime
import re
import time
import threading

router = APIRouter()

# ============= CACHE LAYER =============
_enriched_cache: List[Dict] = []
_cache_timestamp: float = 0
_cache_lock = threading.Lock()
_cache_ttl = 300  # 5 minutes cache TTL
_is_refreshing = False


def get_cached_data() -> tuple[List[Dict], bool]:
    """Get cached data and whether it's stale"""
    with _cache_lock:
        is_stale = time.time() - _cache_timestamp > _cache_ttl
        return _enriched_cache.copy(), is_stale


def set_cached_data(data: List[Dict]):
    """Update the cache with new data"""
    global _cache_timestamp
    with _cache_lock:
        _enriched_cache.clear()
        _enriched_cache.extend(data)
        _cache_timestamp = time.time()
        print(f"[Cache] Updated with {len(data)} markets at {datetime.now()}")


# ============= UTILITY FUNCTIONS =============
def extract_date_from_title(title: str) -> Optional[datetime]:
    month_map = {
        'january': 1, 'february': 2, 'march': 3, 'april': 4,
        'may': 5, 'june': 6, 'july': 7, 'august': 8,
        'september': 9, 'october': 10, 'november': 11, 'december': 12
    }
    quarter_month = {'Q1': 3, 'Q2': 6, 'Q3': 9, 'Q4': 12}
    title_lower = title.lower()
    
    q_match = re.search(r'(q[1-4])\s*(\d{4})', title_lower)
    if q_match:
        q, year = q_match.groups()
        month = quarter_month.get(q.upper(), 12)
        return datetime(int(year), month, 28)
    
    date_match = re.search(r'(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{1,2})', title_lower)
    if date_match:
        month_name, day = date_match.groups()
        month = month_map.get(month_name, 1)
        year = datetime.now().year
        if month < datetime.now().month:
            year += 1
        return datetime(year, month, int(day))
    
    year_match = re.search(r'(?:in|by)\s+(\d{4})', title_lower)
    if year_match:
        return datetime(int(year_match.group(1)), 12, 31)
    
    end_match = re.search(r'end\s+of\s+(\d{4})', title_lower)
    if end_match:
        return datetime(int(end_match.group(1)), 12, 31)
    
    return None


def categorize_market(title: str) -> str:
    title_lower = title.lower() if title else ''
    if any(x in title_lower for x in ['l2', 'layer2', 'rollup', 'zksync', 'starknet', 'scroll', 'linea', 'base', 'monad', 'blast']):
        return 'L1/L2'
    elif any(x in title_lower for x in ['defi', 'swap', 'lend', 'yield', 'eigenlayer', 'pendle', 'uniswap']):
        return 'DeFi'
    elif any(x in title_lower for x in ['game', 'pixel', 'portal', 'nft']):
        return 'GameFi'
    elif any(x in title_lower for x in ['infra', 'oracle', 'bridge', 'layerzero', 'wormhole']):
        return 'Infra'
    elif any(x in title_lower for x in ['meme', 'doge', 'pepe']):
        return 'Meme'
    elif any(x in title_lower for x in ['ipo', 'kraken', 'coinbase', 'sec', 'etf']):
        return 'TradFi'
    return 'Other'


def is_active_market(m, now) -> bool:
    status = getattr(m, 'status', None)
    if status:
        status_str = str(status).lower()
        if any(x in status_str for x in ['ended', 'resolved', 'closed']):
            return False
    return True


def is_token_launch_related(title: str) -> bool:
    title_lower = title.lower()
    for keyword in TOKEN_LAUNCH_KEYWORDS:
        if keyword in title_lower:
            return True
    return False


def fetch_all_prices() -> List[Dict]:
    """Fetch complete market data with prices (expensive operation)"""
    markets = opinion_service.get_token_launch_markets()
    result = []
    now = datetime.now()
    
    for m in markets:
        if not is_active_market(m, now):
            continue
        
        title = m.market_title or ''
        if not is_token_launch_related(title):
            continue
        
        expire_time = getattr(m, 'expire_time', None)
        parsed_date = extract_date_from_title(title) if not expire_time else None
        yes_token_id = getattr(m, 'yes_token_id', None)
        
        probability = 0
        top_outcome = None
        outcomes = []
        
        if yes_token_id:
            try:
                price = opinion_service._get_price(yes_token_id)
                probability = price if price else 0
            except:
                pass
        else:
            try:
                detail = opinion_service.get_market_detail(m.market_id)
                if detail and detail.get("outcomes"):
                    outcomes = detail["outcomes"]
                    for outcome in outcomes:
                        if outcome.get("price") and (not top_outcome or outcome["price"] > top_outcome["price"]):
                            top_outcome = outcome
                    if top_outcome:
                        probability = top_outcome["price"]
            except Exception as e:
                print(f"Error fetching {m.market_id}: {e}")
        
        result.append({
            "id": m.market_id,
            "title": title,
            "volume": float(m.volume) if m.volume else 0,
            "is_binary": bool(yes_token_id),
            "expire_time": str(expire_time) if expire_time else (parsed_date.isoformat() if parsed_date else None),
            "category": categorize_market(title),
            "probability": probability,
            "yes_token_id": yes_token_id,
            "top_outcome": top_outcome["title"] if top_outcome else None,
            "outcomes": outcomes if outcomes else None
        })
    
    result.sort(key=lambda x: (-x["probability"], -x["volume"]))
    return result


def background_refresh():
    """Background task to refresh cache"""
    global _is_refreshing
    if _is_refreshing:
        return
    
    _is_refreshing = True
    try:
        print("[Cache] Background refresh starting...")
        data = fetch_all_prices()
        set_cached_data(data)
        print("[Cache] Background refresh complete!")
    except Exception as e:
        print(f"[Cache] Background refresh failed: {e}")
    finally:
        _is_refreshing = False


# ============= API ROUTES =============
@router.get("/")
async def get_markets(background_tasks: BackgroundTasks):
    """Get markets - returns cached data instantly, refreshes in background if stale"""
    cached, is_stale = get_cached_data()
    
    if cached:
        # Return cached data immediately
        if is_stale:
            background_tasks.add_task(background_refresh)
        return {"count": len(cached), "data": cached, "cached": True, "stale": is_stale}
    
    # First request - fetch synchronously
    print("[Cache] First request, fetching data...")
    data = fetch_all_prices()
    set_cached_data(data)
    return {"count": len(data), "data": data, "cached": False}


@router.get("/refresh")
async def force_refresh():
    """Force a cache refresh"""
    print("[Cache] Forced refresh...")
    data = fetch_all_prices()
    set_cached_data(data)
    return {"count": len(data), "data": data, "refreshed": True}


@router.get("/with-prices")
async def get_markets_with_prices(background_tasks: BackgroundTasks):
    """Alias for / endpoint with prices (same as cached data)"""
    return await get_markets(background_tasks)


@router.get("/{market_id}")
async def get_market_detail(market_id: int):
    return opinion_service.get_market_detail(market_id)
