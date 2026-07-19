"""Add relevance_score and relevance_reason to news_articles

Revision ID: 003
Revises: 002
Create Date: 2026-06-18
"""
from alembic import op
import sqlalchemy as sa

revision = "003"
down_revision = "002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column("news_articles", sa.Column("relevance_score", sa.Float, nullable=True))
    op.add_column("news_articles", sa.Column("relevance_reason", sa.Text, nullable=True))
    op.create_index("ix_news_articles_relevance_score", "news_articles", ["relevance_score"])


def downgrade() -> None:
    op.drop_index("ix_news_articles_relevance_score", table_name="news_articles")
    op.drop_column("news_articles", "relevance_reason")
    op.drop_column("news_articles", "relevance_score")
