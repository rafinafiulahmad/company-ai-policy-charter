import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = "postgresql://autopilot_user:autopilot_pass123@localhost:5435/autopilot_db"
    JWT_SECRET: str = "change-this-to-a-32-char-random-secret"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    OPENAI_API_KEY: str = ""

    class Config:
        env_file = ".env"

settings = Settings()
