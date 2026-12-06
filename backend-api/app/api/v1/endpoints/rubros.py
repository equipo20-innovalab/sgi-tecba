import unicodedata
from email.mime import text

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text, case

from app.core.database import get_db
from app.models.rubro_requisito import RubroRequisito
from app.schemas.rubro import ChecklistResponse, RequisitoListItem
from app.models.dim_requisito import DimRequisito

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



def normalizar(texto: str) -> str:
    sin_tildes = "".join(
        c for c in unicodedata.normalize("NFD", texto)
        if unicodedata.category(c) != "Mn"
    )
    return " ".join(sin_tildes.strip().split()).upper()


#@router.get("/rubros/{rubro}/requisitos", response_model=ChecklistResponse)
@router.get("/rubros/{rubro:path}/requisitos", response_model=ChecklistResponse)
def get_requisitos(rubro: str, db: Session = Depends(get_db)):
    """Devuelve el checklist para abrir un local del rubro dado."""
    rubro_normalizado = normalizar(rubro)

    codigo_rubro = db.execute(
        text("""
            SELECT codigo_rubro
            FROM habilitaciones
            WHERE UPPER(TRIM(unaccent(descripcion_rubro))) = :rubro_normalizado
              AND codigo_rubro IS NOT NULL
            LIMIT 1
        """),
        {"rubro_normalizado": rubro_normalizado},
    ).scalar()

    if codigo_rubro is None:
        raise HTTPException(status_code=404, detail=f"No se encontró el rubro '{rubro}'")

    orden_etapas = case(
        (RubroRequisito.etapa == "previa", 1),
        (RubroRequisito.etapa == "habilitacion", 2),
        (RubroRequisito.etapa == "rubro", 3),
        (RubroRequisito.etapa == "tributaria", 4),
        (RubroRequisito.etapa == "operativa", 5),
        else_=6,
    )

    requisitos = (
        db.query(
            RubroRequisito.etapa,
            orden_etapas.label("orden_etapa"),
            RubroRequisito.titulo.label("tramite"),
            RubroRequisito.obligatoriedad.label("obligatorio"),
            RubroRequisito.nota_condicion.label("aplica_cuando"),
            DimRequisito.documentacion_necesaria.label("documentacion_requerida"),
            RubroRequisito.organismo_emisor.label("organismo"),
            RubroRequisito.url_oficial.label("link_oficial"),
            DimRequisito.pasos_a_seguir.label("pasos_a_seguir"),
            RubroRequisito.tipo_accion.label("tipo_accion"),
            RubroRequisito.fuente_normativa.label("fuente_normativa"),
        )
        .join(
            DimRequisito,
            DimRequisito.requisito_id == RubroRequisito.requisito_id,
        )
        .filter(RubroRequisito.codigo_rubro == codigo_rubro)
        .distinct()
        .order_by(orden_etapas, RubroRequisito.titulo)
        .all()
    )

    if not requisitos:
        raise HTTPException(status_code=404, detail=f"No hay requisitos para '{rubro}'")

    items = [
        RequisitoListItem(
            etapa=r.etapa,
            orden=idx,
            tramite=r.tramite,
            obligatorio=r.obligatorio,
            aplica_cuando=r.aplica_cuando,
            documentacion_requerida=r.documentacion_requerida,
            organismo=r.organismo,
            link_oficial=r.link_oficial,
            pasos_a_seguir=r.pasos_a_seguir,
            tipo_accion=r.tipo_accion,
            fuente_normativa=r.fuente_normativa,
        )
        for idx, r in enumerate(requisitos, start=1)
    ]

    return ChecklistResponse(
        rubro=rubro_normalizado,
        total=len(items),
        requisitos=items,
    )
