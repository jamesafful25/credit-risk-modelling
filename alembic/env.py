
from logging.config import fileConfig
from pathlib import Path

from alembic import context
from sqlalchemy import engine_from_config, pool

from backend.database.connection import Base, DATABASE_URL
from backend.models import LoanApplication


# --------------------------------------------------
# 1. ALEMBIC CONFIGURATION
# --------------------------------------------------

config = context.config


# --------------------------------------------------
# 2. CONFIGURE LOGGING
# --------------------------------------------------

if config.config_file_name is not None:
    fileConfig(config.config_file_name)


# --------------------------------------------------
# 3. REGISTER SQLALCHEMY METADATA
# --------------------------------------------------

target_metadata = Base.metadata


# --------------------------------------------------
# 4. DATABASE CONNECTION URL
# --------------------------------------------------

config.set_main_option(
    "sqlalchemy.url",
    DATABASE_URL.render_as_string(hide_password=False).replace("%", "%%")
)


# --------------------------------------------------
# 5. RUN MIGRATIONS WITHOUT DATABASE CONNECTION
# --------------------------------------------------

def run_migrations_offline():

    url = config.get_main_option("sqlalchemy.url")

    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True
    )

    with context.begin_transaction():
        context.run_migrations()


# --------------------------------------------------
# 6. RUN MIGRATIONS WITH DATABASE CONNECTION
# --------------------------------------------------

def run_migrations_online():

    connectable = engine_from_config(
        config.get_section(config.config_ini_section),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool
    )

    with connectable.connect() as connection:

        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            compare_type=True
        )

        with context.begin_transaction():
            context.run_migrations()


# --------------------------------------------------
# 7. SELECT MIGRATION MODE
# --------------------------------------------------

if context.is_offline_mode():
    run_migrations_offline()

else:
    run_migrations_online()
