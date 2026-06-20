import os

class Settings:
    PROJECT_NAME: str = "Koko Brain Daemon"
    PORT: int = 4949
    HOST: str = "127.0.0.1"
    
    # Database
    DB_NAME: str = "experience_graph.db"
    DB_PATH: str = os.path.join(os.getcwd(), DB_NAME)
    
    # API Configurations
    API_KEY_ENV_NAME: str = "KOKO_API_KEY"
    
    @property
    def api_key(self) -> str:
        return os.getenv(self.API_KEY_ENV_NAME, "")

settings = Settings()
