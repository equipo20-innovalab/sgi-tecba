from datetime import date

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Date
from sqlalchemy.sql import func

from app.core.database import Base

class DimRequisito(Base):
    """
    Fuente: vista dim_requisitos de Data.
    """
    __tablename__ = "dim_requisitos";
    
    requisito_id = Column(String, primary_key=True, nullable=False)
    titulo = Column(String, nullable=False)
    etapa = Column(String, nullable=False)
    tag_familia = Column(String, nullable=False)
    documentacion_necesaria = Column(String, nullable=False)
    pasos_a_seguir = Column(String, nullable=False)
    url_oficial = Column(String, nullable=True)
    tipo_accion = Column(String, nullable=False)
    organismo_emisor = Column(String, nullable=False)
    fuente_normativa = Column(String, nullable=False)
    fecha_actualizacion = Column(Date, nullable=True)
    smp_en_codigo_urbanistico = Column(String, nullable=True)
    fecha_actualizacion = Column(Date, nullable=True)
    tipo_accion = Column(String, nullable=False)
  
