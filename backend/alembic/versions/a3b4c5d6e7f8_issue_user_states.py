"""issue user states (starred / recently viewed)"""

import sqlalchemy as sa
from alembic import op

# revision identifiers, used by Alembic.
revision = 'a3b4c5d6e7f8'
down_revision = 'f2a3b4c5d6e7'
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        'issue_user_states',
        sa.Column('id', sa.Uuid(), nullable=False),
        sa.Column('issue_id', sa.Uuid(), nullable=False),
        sa.Column('user_id', sa.Uuid(), nullable=False),
        sa.Column('is_starred', sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column('last_viewed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['issue_id'], ['issues.id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id'),
        sa.UniqueConstraint('issue_id', 'user_id', name='uq_issue_user_states'),
    )
    op.create_index('ix_issue_user_states_issue_id', 'issue_user_states', ['issue_id'])
    op.create_index('ix_issue_user_states_user_id', 'issue_user_states', ['user_id'])


def downgrade() -> None:
    op.drop_index('ix_issue_user_states_user_id', table_name='issue_user_states')
    op.drop_index('ix_issue_user_states_issue_id', table_name='issue_user_states')
    op.drop_table('issue_user_states')
