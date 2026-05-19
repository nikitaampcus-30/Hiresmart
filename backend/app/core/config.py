from urllib.parse import quote_plus
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str | None = None
    database_name: str = "hiresmart"
    database_user: str = "postgres"
    database_password: str = "password"
    database_host: str = "localhost"
    database_port: int = 5432

    secret_key: str = "please-change-this-secret"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    groq_api_key: str | None = None
    groq_model: str = "llama-3.3-70b-versatile"
    groq_base_url: str = "https://api.groq.ai/v1"

    model_config = {
        "env_file": ".env",
        "extra": "ignore",
    }

    def __init__(self, **values):
        super().__init__(**values)
        if not self.database_url:
            self.database_url = (
                f"postgresql+asyncpg://{self.database_user}:"
                f"{quote_plus(self.database_password)}@{self.database_host}:"
                f"{self.database_port}/{self.database_name}"
            )


settings = Settings()
