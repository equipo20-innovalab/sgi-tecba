from pydantic import BaseModel, Field

class RequisitoResponse(BaseModel):
    id: str = Field(validation_alias="requisito_id")
    rubro: str = Field(validation_alias="descripcion_rubro")
    tramite: str = Field(validation_alias="titulo")
    etapa: str | None = Field(validation_alias="etapa")
    orden: int | None = None
    obligatorio: str | None = Field(default=None, validation_alias="obligatoriedad")
    aplica_cuando: str | None = Field(default=None, validation_alias="nota_condicion")
    documentacion_requerida: str | None = None
    organismo: str | None = Field(default=None, validation_alias="organismo_emisor")
    link_oficial: str | None = Field(default=None, validation_alias="url_oficial")

    class Config:
        from_attributes = True

class ChecklistResponse(BaseModel):
    rubro: str
    total: int
    requisitos: list[RequisitoResponse]