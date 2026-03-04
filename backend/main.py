from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from routes import quote, history, search, indices, stream, watchlist, preferences, news
from services.price_manager import price_manager


@asynccontextmanager
async def lifespan(app: FastAPI):
    await price_manager.start()
    yield
    await price_manager.stop()


app = FastAPI(title="Indian Stock Market API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Public routes
app.include_router(news.router, prefix="/api")
app.include_router(quote.router, prefix="/api")
app.include_router(history.router, prefix="/api")
app.include_router(search.router, prefix="/api")
app.include_router(indices.router, prefix="/api")

# Protected + public SSE routes
app.include_router(stream.router, prefix="/api")

# Protected routes (require auth)
app.include_router(watchlist.router, prefix="/api")
app.include_router(preferences.router, prefix="/api")
