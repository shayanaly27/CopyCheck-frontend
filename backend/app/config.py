from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_name: str = "CopyCheck API"
    database_url: str = "sqlite:///./copycheck.db"
    jwt_secret: str = "development-only-change-this-secret"
    jwt_expire_minutes: int = 480
    cors_origins: str = "http://localhost:3000"
    upload_dir: str = "./data/uploads"
    storage_backend: str = "local"
    supabase_url: str = ""
    supabase_service_role_key: str = ""
    supabase_storage_bucket: str = "copycheck-submissions"
    max_upload_mb: int = 10
    max_mpi_processes: int = 8
    mpiexec: str = "mpiexec"

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()

