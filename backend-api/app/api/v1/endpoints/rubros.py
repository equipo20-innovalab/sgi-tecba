from email.mime import text

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.sql import func

from app.core.database import get_db
from app.models.rubro_requisito import RubroRequisito
from app.schemas.rubro import ChecklistResponse

router = APIRouter()

@router.get("/rubros", response_model=list[str])
def listar_rubros(db: Session = Depends(get_db)):
    """Lista todos los rubros disponibles."""
    rubros = (
        db.query(RubroRequisito.descripcion_rubro)
        .filter(RubroRequisito.descripcion_rubro.isnot(None))
        .distinct()
        .order_by(RubroRequisito.descripcion_rubro)
        .all()
    )
  
    return [r[0] for r in rubros]



@router.get("/rubros/{rubro}/requisitos", response_model=ChecklistResponse)
def get_requisitos(rubro: str, db: Session = Depends(get_db)):
    """Devuelve el checklist para abrir un local del rubro dado."""
    rubro_normalizado = rubro.strip().upper()
    requisitos = (
        db.query(RubroRequisito)
        .filter(func.upper(func.trim(RubroRequisito.descripcion_rubro)) == rubro_normalizado)
        .order_by(RubroRequisito.descripcion_rubro)
        .all()
    )
    
    if not requisitos:
        raise HTTPException(status_code=404, detail=f"No hay requisitos para '{rubro}'")
    
    return ChecklistResponse(rubro=rubro_normalizado, total=len(requisitos), requisitos=requisitos)