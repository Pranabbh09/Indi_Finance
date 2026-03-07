import asyncio
import json
import time
from datetime import datetime
from typing import Set, Dict, List
import pytz
from services.market_data import get_quote_fast, get_indices

IST = pytz.timezone("Asia/Kolkata")


class PriceManager:
    def __init__(self):
        self.prices: Dict[str, dict] = {}
        self.index_prices: Dict[str, dict] = {}
        self.watched_symbols: Set[str] = set()
        self.subscribers: List[asyncio.Queue] = []
        self.index_subscribers: List[asyncio.Queue] = []
        self._price_task = None
        self._index_task = None
        self._running = False

    def is_market_open(self) -> bool:
        now = datetime.now(IST)
        # Mon=0 ... Fri=4
        if now.weekday() > 4:
            return False
        market_open = now.replace(hour=9, minute=15, second=0, microsecond=0)
        market_close = now.replace(hour=15, minute=30, second=0, microsecond=0)
        return market_open <= now <= market_close

    def get_market_status(self) -> dict:
        is_open = self.is_market_open()
        now = datetime.now(IST)

        if is_open:
            close_time = now.replace(hour=15, minute=30, second=0, microsecond=0)
            diff = close_time - now
            hours, remainder = divmod(int(diff.total_seconds()), 3600)
            minutes = remainder // 60
            next_event = f"Closes in {hours}h {minutes}m"
        else:
            if now.weekday() >= 5:
                days_until_monday = 7 - now.weekday()
                next_event = f"Opens Monday 9:15 AM IST"
            elif now.hour >= 15 or (now.hour == 15 and now.minute > 30):
                next_event = "Opens tomorrow 9:15 AM IST"
            else:
                next_event = "Opens at 9:15 AM IST"

        return {"is_open": is_open, "next_event": next_event}

    def add_symbols(self, symbols: list):
        self.watched_symbols.update(symbols)

    def remove_symbols(self, symbols: list):
        self.watched_symbols -= set(symbols)

    async def subscribe(self) -> asyncio.Queue:
        queue = asyncio.Queue()
        self.subscribers.append(queue)
        return queue

    def unsubscribe(self, queue: asyncio.Queue):
        if queue in self.subscribers:
            self.subscribers.remove(queue)

    async def subscribe_indices(self) -> asyncio.Queue:
        queue = asyncio.Queue()
        self.index_subscribers.append(queue)
        return queue

    def unsubscribe_indices(self, queue: asyncio.Queue):
        if queue in self.index_subscribers:
            self.index_subscribers.remove(queue)

    async def _broadcast(self, event: str, data: dict, subscribers: list):
        message = f"event: {event}\ndata: {json.dumps(data)}\n\n"
        dead_queues = []
        for queue in subscribers:
            try:
                queue.put_nowait(message)
            except asyncio.QueueFull:
                dead_queues.append(queue)
        for q in dead_queues:
            if q in subscribers:
                subscribers.remove(q)

    async def _fetch_symbol(self, symbol: str):
        """Fetch a single symbol's price and broadcast it."""
        try:
            data = await asyncio.get_event_loop().run_in_executor(
                None, get_quote_fast, symbol
            )
            self.prices[symbol] = data
            await self._broadcast("price_update", data, self.subscribers)
        except Exception as e:
            print(f"Error fetching {symbol}: {e}")

    async def fetch_now(self, symbols: list):
        """Immediately fetch prices for the given symbols (used for new additions)."""
        await asyncio.gather(*[self._fetch_symbol(s) for s in symbols])

    async def _fetch_prices_loop(self):
        while self._running:
            try:
                symbols = list(self.watched_symbols)
                if symbols:
                    # Fetch all symbols in parallel instead of sequentially
                    await asyncio.gather(*[self._fetch_symbol(s) for s in symbols])


                await self._broadcast(
                    "market_status", self.get_market_status(), self.subscribers
                )
                await self._broadcast(
                    "heartbeat", {"time": int(time.time())}, self.subscribers
                )

                delay = 5 if self.is_market_open() else 60
                await asyncio.sleep(delay)
            except Exception as e:
                print(f"Price loop error: {e}")
                await asyncio.sleep(5)

    async def _fetch_indices_loop(self):
        while self._running:
            try:
                indices = await asyncio.get_event_loop().run_in_executor(
                    None, get_indices
                )
                for idx in indices:
                    data = idx.model_dump()
                    self.index_prices[idx.symbol] = data
                    await self._broadcast("index_update", data, self.index_subscribers)

                await self._broadcast(
                    "heartbeat", {"time": int(time.time())}, self.index_subscribers
                )

                delay = 10 if self.is_market_open() else 120
                await asyncio.sleep(delay)
            except Exception as e:
                print(f"Index loop error: {e}")
                await asyncio.sleep(10)

    async def start(self):
        self._running = True
        self._price_task = asyncio.create_task(self._fetch_prices_loop())
        self._index_task = asyncio.create_task(self._fetch_indices_loop())
        print("PriceManager started")

    async def stop(self):
        self._running = False
        if self._price_task:
            self._price_task.cancel()
        if self._index_task:
            self._index_task.cancel()
        print("PriceManager stopped")


price_manager = PriceManager()
