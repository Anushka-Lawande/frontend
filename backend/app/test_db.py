from app.core.database import engine
from app.core.config import settings

print(settings.DATABASE_URL)

try:
    connection = engine.connect()
    print("Database Connected Successfully")
    connection.close()

except Exception as e:
    print("Database Connection Failed")
    print(e)