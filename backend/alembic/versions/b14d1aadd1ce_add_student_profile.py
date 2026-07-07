"""add student profile

Revision ID: b14d1aadd1ce
Revises: 8496ecf0a327
"""

from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

revision = "b14d1aadd1ce"
down_revision = "8496ecf0a327"
branch_labels = None
depends_on = None


def upgrade():

    op.create_table(
        "student_profiles",

        sa.Column("id", sa.Integer(), primary_key=True),

        sa.Column(
            "user_id",
            sa.Integer(),
            sa.ForeignKey("users.id"),
            nullable=False,
            unique=True,
        ),

        sa.Column("full_name", sa.String(), nullable=False),

        sa.Column("graduation", sa.String(), nullable=True),

        sa.Column("attempt", sa.String(), nullable=True),
    )


def downgrade():

    op.drop_table("student_profiles")