import os
from typing import Optional
import psycopg2
from psycopg2.extras import RealDictCursor
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv

from app.queries import (
    QUERY_LIST_STATIONS,
    QUERY_LIST_STATIONS_BY_VILLE,
    QUERY_GET_STATION_BY_ID,
    QUERY_LIST_BORNES_BY_STATION,
    QUERY_NETWORK_STATS,
)

load_dotenv(os.path.join(os.path.dirname(__file__), "..", "infra", ".env"))

app = FastAPI(title="URBANWATT API")

# Sert les fichiers du dossier app/static (CSS, JS, HTML)
static_dir = os.path.join(os.path.dirname(__file__), "static")
if os.path.isdir(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")


def get_connection():
    try:
        return psycopg2.connect(
            host=os.getenv("DB_HOST", "localhost"),
            port=os.getenv("DB_PORT", "5432"),
            database=os.getenv("DB_NAME"),
            user=os.getenv("DB_USER"),
            password=os.getenv("DB_PASSWORD"),
        )
    except psycopg2.OperationalError as erreur:
        print("ERREUR POSTGRESQL :", erreur)
        raise HTTPException(
            status_code=503,
            detail="Base de données temporairement indisponible",
        )


@app.get("/")
def read_index():
    return FileResponse(os.path.join(static_dir, "index.html"))


@app.get("/api/stats")
def get_stats():
    conn = get_connection()
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(QUERY_NETWORK_STATS)
            return cur.fetchone()
    finally:
        conn.close()


@app.get("/api/stations")
def list_stations(ville: Optional[str] = None):
    conn = get_connection()
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            if ville and ville.strip():
                cur.execute(QUERY_LIST_STATIONS_BY_VILLE, (f"%{ville.strip()}%",))
            else:
                cur.execute(QUERY_LIST_STATIONS)
            return cur.fetchall()
    finally:
        conn.close()


@app.get("/api/stations/{station_id}/bornes")
def list_bornes_by_station(station_id: int):
    conn = get_connection()
    try:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(QUERY_GET_STATION_BY_ID, (station_id,))
            station = cur.fetchone()
            if not station:
                raise HTTPException(
                    status_code=404,
                    detail=f"Station #{station_id} introuvable.",
                )

            cur.execute(QUERY_LIST_BORNES_BY_STATION, (station_id,))
            bornes = cur.fetchall()
            return {"station": station, "bornes": bornes}
    finally:
        conn.close()