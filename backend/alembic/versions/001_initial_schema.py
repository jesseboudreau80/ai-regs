"""initial schema

Revision ID: 001
Revises:
Create Date: 2026-06-05
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import ARRAY

revision = "001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "frameworks",
        sa.Column("id", sa.String(64), primary_key=True),
        sa.Column("name", sa.String(256), nullable=False),
        sa.Column("jurisdiction", sa.String(128), nullable=False),
        sa.Column("region", sa.String(64), nullable=False),
        sa.Column("category", sa.String(64), nullable=False),
        sa.Column("status", sa.String(32), nullable=False),
        sa.Column("effective_date", sa.Date, nullable=True),
        sa.Column("compliance_deadline", sa.Date, nullable=True),
        sa.Column("applies_to", sa.Text, nullable=False, server_default=""),
        sa.Column("key_requirements", sa.Text, nullable=False, server_default=""),
        sa.Column("penalties", sa.Text, nullable=False, server_default=""),
        sa.Column("summary", sa.Text, nullable=False, server_default=""),
        sa.Column("source_url", sa.Text, nullable=False, server_default=""),
        sa.Column("last_updated", sa.Date, nullable=True),
        sa.Column("tags", ARRAY(sa.String), nullable=True),
        sa.Column("created_at", sa.DateTime, server_default=sa.func.now()),
        sa.Column("updated_at", sa.DateTime, server_default=sa.func.now()),
    )

    op.create_table(
        "rss_sources",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("name", sa.String(128), unique=True, nullable=False),
        sa.Column("url", sa.Text, nullable=False),
        sa.Column("jurisdiction", sa.String(128), nullable=False, server_default=""),
        sa.Column("keyword_filter", sa.Text, nullable=True),
        sa.Column("active", sa.Boolean, nullable=False, server_default="true"),
    )

    op.create_table(
        "news_articles",
        sa.Column("id", sa.Integer, primary_key=True, autoincrement=True),
        sa.Column("source_id", sa.Integer, sa.ForeignKey("rss_sources.id"), nullable=False),
        sa.Column("title", sa.Text, nullable=False),
        sa.Column("url", sa.Text, nullable=False, unique=True),
        sa.Column("published_at", sa.DateTime, nullable=True),
        sa.Column("summary", sa.Text, nullable=False, server_default=""),
        sa.Column("jurisdiction", sa.String(128), nullable=False, server_default=""),
        sa.Column("ingested_at", sa.DateTime, server_default=sa.func.now()),
    )

    op.create_index("ix_news_articles_published_at", "news_articles", ["published_at"])
    op.create_index("ix_news_articles_source_id", "news_articles", ["source_id"])
    op.create_index("ix_frameworks_status", "frameworks", ["status"])
    op.create_index("ix_frameworks_region", "frameworks", ["region"])


def downgrade() -> None:
    op.drop_table("news_articles")
    op.drop_table("rss_sources")
    op.drop_table("frameworks")
