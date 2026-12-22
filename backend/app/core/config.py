from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=(".env", "../.env"), extra="ignore")

    app_env: str = "development"
    app_name: str = "SP Institute of Technology"
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    frontend_origin: str = "http://localhost:5173"

    database_url: str = "postgresql+psycopg://spit:spit@localhost:5432/spit"
    redis_url: str = "redis://localhost:6379/0"

    jwt_secret: str = "change-me"
    jwt_access_minutes: int = 15
    jwt_refresh_days: int = 7

    super_admin_email: str = "xena.w@example.org"
    super_admin_password: str = "ChangeMeDemo!23"
    super_admin_name: str = "Super Admin"

    smtp_host: str = "localhost"
    smtp_port: int = 1025
    smtp_from: str = "noreply@example.edu"

    storage_backend: str = "local"
    storage_local_path: str = "./uploads"
    cloudinary_url: str = ""

    payment_gateway: str = "manual"
    razorpay_key_id: str = ""
    razorpay_key_secret: str = ""

    seed_demo: bool = True


@lru_cache
def get_settings() -> Settings:
    return Settings()
