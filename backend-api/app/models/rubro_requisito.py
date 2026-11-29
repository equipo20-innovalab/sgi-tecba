#from sqlite3 import Date

from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Date
from sqlalchemy.sql import func

from app.core.database import Base

class RubroRequisito(Base):
    """
    Checklist de requisitos para abrir un local por rubro.
    Fuente: vista requisitos_por_smp de Data.
    Los campos que tiene la vista y que se necesitan para el modelo.
    READ-ONLY: no crear ni modificar desde el backend.
    """
    __tablename__ = "requisitos_por_smp"; #"rubros_requisitos"

    smp = Column(String, primary_key=True)
    codigo_rubro = Column(String, primary_key=True)
    requisito_id = Column(String, primary_key=True)
    descripcion_rubro = Column(String)
    titulo = Column(String)
    etapa = Column(String)
    tag_familia = Column(String)
    obligatoriedad = Column(String)
    condicion_superficie_min = Column(Integer)
    condicion_tipo_tramite = Column(String)
    nota_condicion = Column(String)
    url_oficial = Column(String)
    tipo_accion = Column(String)
    organismo_emisor = Column(String)
    fuente_normativa = Column(String)
    fecha_actualizacion = Column(Date)
    smp_en_codigo_urbanistico = Column(String)

