from pathlib import Path
from typing import List

from pydantic import field_validator
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "TECBA - Sistema de Gestión Inteligente"
    VERSION: str = "0.1.0"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "development"
    
    # Base de datos (viene del .env o de Railway)
    DATABASE_URL: str
    
    # CORS
    CORS_ORIGINS: str = "http://localhost:5173"

    # Chat conversacional (Groq)
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"

    # Directorio de datos locales usado por las rutas del mapa.
    INNOVALAB_DATA_DIR: Path | None = None

    @field_validator("DATABASE_URL")
    @classmethod
    def fix_database_url(cls, v: str) -> str:
        # 1. Limpiamos espacios, saltos de línea o comillas que se cuelan al copiar/pegar
        v = v.strip().strip('"').strip("'")
        
        # 2. Corregimos el esquema para SQLAlchemy + psycopg v3
        if v.startswith("postgres://"):
            return v.replace("postgres://", "postgresql+psycopg://", 1)
        if v.startswith("postgresql://") and "+psycopg" not in v:
            return v.replace("postgresql://", "postgresql+psycopg://", 1)
        return v
    
    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"

settings = Settings()