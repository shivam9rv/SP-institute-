"""Student portal and catalogue tables.

Revision ID: 0002_student_and_catalogue
Revises: 0001_slice1_foundation
Create Date: 2026-12-22
"""

from typing import Sequence, Union

from alembic import op

from app.db.base import Base
from app.models import *  # noqa: F401,F403

revision: str = "0002_student_and_catalogue"
down_revision: Union[str, None] = "0001_slice1_foundation"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    bind = op.get_bind()
    Base.metadata.create_all(bind)


def downgrade() -> None:
    bind = op.get_bind()
    for table in reversed(Base.metadata.sorted_tables):
        if table.name not in {
            "users",
            "roles",
            "permissions",
            "user_roles",
            "role_permissions",
            "refresh_sessions",
            "website_media",
            "site_settings",
            "website_pages",
            "website_page_sections",
            "navigation_items",
            "announcements",
        }:
            table.drop(bind, checkfirst=True)
