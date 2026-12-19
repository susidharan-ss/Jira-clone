"""case-insensitive unique index on users.email"""

from alembic import op

# revision identifiers, used by Alembic.
revision = 'e1f2a3b4c5d6'
down_revision = 'cdaa7eee6c81'
branch_labels = None
depends_on = None


def upgrade() -> None:
    conn = op.get_bind()
    dupes = conn.exec_driver_sql(
        "SELECT count(*) FROM (SELECT lower(email) FROM users "
        "GROUP BY lower(email) HAVING count(*) > 1) d"
    ).scalar()
    if dupes:
        raise RuntimeError(
            "Cannot add unique index on lower(email): %d email(s) differ only by "
            "case. Resolve these duplicates and re-run." % dupes
        )
    op.execute("CREATE UNIQUE INDEX uq_users_email_lower ON users (lower(email))")


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS uq_users_email_lower")
