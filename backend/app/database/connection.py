from sqlalchemy import create_engine

DATABASE_URL = 'sqlite:///./shikshapulse.db'
engine = create_engine(DATABASE_URL, echo=False)
