from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.core.database import get_db

router = APIRouter()

@router.get("/health")
def health_check(db: Session = Depends(get_db)):
    """Verifica el estado del backend y las tablas de la DB."""
    try:
        total_rubros = db.execute(text("""
            SELECT COUNT(DISTINCT descripcion_rubro) 
            FROM requisitos_por_smp 
            WHERE descripcion_rubro IS NOT NULL
        """)).scalar()
 
        total_hab = db.execute(text("SELECT count(*) FROM habilitaciones")).scalar()
        total_epok = db.execute(text("SELECT count(*) FROM epok_fichas")).scalar()
        total_codigo = db.execute(text("SELECT count(*) FROM codigo_urbanistico")).scalar()
        return {
            "status": "ok",
            "database": "connected",
            "tablas": {
                "requisitos_por_smp": total_rubros,
                "habilitaciones": total_hab,
                "epok_fichas": total_epok,
                "codigo_urbanistico": total_codigo,
            }
        }
    except Exception as e:
        return {"status": "error", "detail": str(e)}