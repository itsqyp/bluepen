from sqlalchemy import text

from app.db.database import engine


def test_database_connection():
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT version()"))

            version = result.scalar_one()

            print("\nSuccessfully connected to PostgreSQL!")
            print(f"\nPostgreSQL version:\n{version}")

    except Exception as error:
        print("\nDatabase connection failed!")
        print(error)

        raise

    finally:
        engine.dispose()


if __name__ == "__main__":
    test_database_connection()