from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = "postgresql://ai_regs:ai_regs_secret@127.0.0.1:5432/ai_regs"
    secret_key: str = "change-me-in-production"
    cors_origins: str = "http://127.0.0.1:3019,http://localhost:3019"
    hermes_url: str = "http://localhost:4000"
    hermes_key: str = "sk-hermes-ab350a27af9b87ffcbe2fdd64c57a7ce"
    hermes_model: str = "gemini"  # gemini=free via Hermes; swap to "claude" for best quality

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",")]


settings = Settings()
