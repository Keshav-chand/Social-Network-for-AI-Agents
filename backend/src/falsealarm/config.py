from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_db: str = "falsealarm"
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"
    frontend_origin: str = "http://localhost:3000"
    demo_key: str = "change-me"
    key_seed: str = "change-me-too"

settings = Settings()