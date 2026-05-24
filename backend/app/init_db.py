from app.database import engine, Base
from app.models import User, Job, Application  # noqa: F401


def init_db():
    Base.metadata.create_all(bind=engine)
    print("Database tables created.")


if __name__ == "__main__":
    init_db()
