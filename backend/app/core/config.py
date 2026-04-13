from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://user:password@localhost/hiresmart"
    secret_key: str = "please-change-this-secret"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    groq_api_key: str | None = None
    groq_model: str = "llama-3.3-70b-versatile"
    groq_base_url: str = "https://api.groq.ai/v1"

    class Config:
        env_file = ".env"


settings = Settings()
