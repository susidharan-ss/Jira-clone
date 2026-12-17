# TaskFlow - Database Design

## 1. Design Principles

- Normalized relational schema (PostgreSQL).
- Proper primary keys (UUIDs) and foreign keys.
- Unique constraints on business keys (project key, issue key within project, email, username).
- Indexes on foreign keys, lookup columns, and commonly filtered/sorted columns.
- Cascading rules to maintain referential integrity.
- `created_at` / `updated_at` on all core tables; `deleted_at` for soft deletion where appropriate.
- Transactions used for multi-table mutations (issue create, sprint start, status transition).
- JSONB only for genuinely flexible configuration (custom field values, board config, filter config, preferences).
- No entire application state in JSON columns.

## 2. Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    organizations ||--o{ users : "contains"
    organizations ||--o{ projects : "owns"
    organizations ||--o{ teams : "owns"
    organizations ||--o{ issue_types : "defines"
    organizations ||--o{ priorities : "defines"
    organizations ||--o{ issue_statuses : "defines"
    organizations ||--o{ workflows : "owns"
    organizations ||--o{ saved_filters : "owns"
    organizations ||--o{ dashboards : "owns"
    organizations ||--o{ releases : "owns"
    organizations ||--o{ notification_preferences : "defines"
    organizations ||--o{ audit_logs : "records"

    users ||--o{ user_sessions : "has"
    users ||--o{ teams : "creates"
    users ||--o{ team_members : "member of"
    users ||--o{ projects : "created"
    users ||--o{ project_members : "member of"
    users ||--o{ issues : "reported"
    users ||--o{ issues : "assigned to"
    users ||--o{ issue_comments : "wrote"
    users ||--o{ issue_worklogs : "logged"
    users ||--o{ issue_watchers : "watches"
    users ||--o{ notifications : "receives"
    users ||--o{ audit_logs : "performed"

    teams ||--o{ team_members : "has"
    projects ||--o{ project_members : "has"
    projects ||--o{ issues : "contains"
    projects ||--o{ boards : "has"
    projects ||--o{ epics : "has"
    projects ||--o{ sprints : "has"
    projects ||--o{ releases : "has"
    projects ||--o{ components : "has"
    projects ||--o{ issue_versions : "has"
    projects ||--o{ workflows : "uses"
    projects ||--o{ issue_links : "scoped"
    projects ||--o{ issue_labels : "has"
    projects ||--o{ audit_logs : "records"

    boards ||--o{ board_columns : "has"
    board_columns ||--o{ issues : "maps status"   // via board_column.status_id

    epics ||--o{ issues : "grouped under"

    sprints ||--o{ sprint_issues : "contains"
    issues ||--o{ sprint_issues : "assigned to"

    issues ||--o{ issue_comments : "has"
    issues ||--o{ issue_attachments : "has"
    issues ||--o{ issue_worklogs : "has"
    issues ||--o{ issue_watchers : "has"
    issues ||--o{ issue_history : "records"
    issues ||--o{ issue_links : "source"
    issues ||--o{ issue_links : "target"
    issues ||--o{ issue_labels : "tagged"
    issues ||--o{ custom_field_values : "values"

    issue_types 1..* ||--o{ issues : "classifies"
    issue_statuses 1..* ||--o{ issues : "status of"
    priorities 1..* ||--o{ issues : "priority of"
    issue_versions ||--o{ issues : "fix version"
    components ||--o{ issues : "component of"

    workflows ||--o{ workflow_statuses : "defines"
    workflow_statuses ||--o{ workflow_transitions : "from"
    workflow_transitions ||--o{ workflow_statuses : "to"
    issue_statuses ||--o{ board_columns : "mapped to"

    custom_fields ||--o{ custom_field_values : "values for"
    saved_filters ||--o{ dashboards : "widget source"
    dashboards ||--o{ dashboard_widgets : "contains"
    notification_preferences ||--o{ notifications : "governs"

    roles ||--o{ role_permissions : "has"
    permissions ||--o{ role_permissions : "granted by"
    users ||--o{ user_roles : "assigned"
    user_roles ||--o{ roles : "assigned"
    project_roles ||--o{ project_member_project_roles : "used"
```

## 3. Schema (Core Tables)

### organizations
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK, gen_random_uuid() |
| name | VARCHAR(255) | NOT NULL |
| slug | VARCHAR(100) | NOT NULL, UNIQUE |
| description | TEXT | |
| created_at | TIMESTAMPTZ | NOT NULL, default now() |
| updated_at | TIMESTAMPTZ | NOT NULL, default now() |
| deleted_at | TIMESTAMPTZ | soft delete |

### users
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| email | VARCHAR(255) | NOT NULL, UNIQUE, INDEX |
| username | VARCHAR(100) | NOT NULL, UNIQUE, INDEX |
| password_hash | VARCHAR(255) | NOT NULL |
| full_name | VARCHAR(255) | |
| avatar_url | VARCHAR(500) | |
| is_active | BOOLEAN | NOT NULL default true |
| is_verified | BOOLEAN | NOT NULL default false |
| time_zone | VARCHAR(100) | default 'UTC' |
| locale | VARCHAR(10) | default 'en' |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |
| deleted_at | TIMESTAMPTZ | soft delete |

### user_sessions
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| user_id | UUID | FK users(id), CASCADE |
| refresh_token_hash | VARCHAR(255) | NOT NULL |
| expires_at | TIMESTAMPTZ | NOT NULL |
| revoked_at | TIMESTAMPTZ | |
| created_at | TIMESTAMPTZ | NOT NULL |
| user_agent | TEXT | |
| ip_address | VARCHAR(45) | |

### roles
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| name | VARCHAR(100) | NOT NULL (e.g. Super Admin, Project Admin) |
| scope | VARCHAR(20) | NOT NULL ('global' or 'project') |
| is_system | BOOLEAN | NOT NULL default false |
| created_at | TIMESTAMPTZ | NOT NULL |

### permissions
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| key | VARCHAR(100) | NOT NULL, UNIQUE (e.g. 'project:create') |
| description | TEXT | |
| scope | VARCHAR(20) | NOT NULL |

### role_permissions
| Column | Type | Constraints |
|--------|------|-------------|
| role_id | UUID | FK roles(id) CASCADE, PK (composite) |
| permission_id | UUID | FK permissions(id) CASCADE, PK (composite) |

### user_roles
| Column | Type | Constraints |
|--------|------|-------------|
| user_id | UUID | FK users(id) CASCADE |
| role_id | UUID | FK roles(id) CASCADE |
| organization_id | UUID | FK organizations(id) CASCADE |
| PK (user_id, role_id, organization_id) |

### teams
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| organization_id | UUID | FK organizations(id) CASCADE |
| name | VARCHAR(255) | NOT NULL |
| description | TEXT | |
| created_at | TIMESTAMPTZ | NOT NULL |

### team_members
| Column | Type | Constraints |
|--------|------|-------------|
| team_id | UUID | FK teams(id) CASCADE |
| user_id | UUID | FK users(id) CASCADE |
| PK (team_id, user_id) |

### projects
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| organization_id | UUID | FK organizations(id) CASCADE |
| name | VARCHAR(255) | NOT NULL |
| key | VARCHAR(20) | NOT NULL, UNIQUE within org + INDEX |
| description | TEXT | |
| project_type | VARCHAR(20) | NOT NULL ('scrum','kanban','business') |
| lead_id | UUID | FK users(id) |
| category | VARCHAR(100) | |
| avatar_url | VARCHAR(500) | |
| is_archived | BOOLEAN | NOT NULL default false |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |
| deleted_at | TIMESTAMPTZ | soft delete |
| UNIQUE(organization_id, key) |

### project_members
| Column | Type | Constraints |
|--------|------|-------------|
| project_id | UUID | FK projects(id) CASCADE |
| user_id | UUID | FK users(id) CASCADE |
| role_id | UUID | FK roles(id) |
| PK (project_id, user_id) |

### issue_types
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| organization_id | UUID | FK organizations(id) CASCADE |
| name | VARCHAR(100) | NOT NULL |
| description | TEXT | |
| color | VARCHAR(20) | |
| is_system | BOOLEAN | NOT NULL default false |
| created_at | TIMESTAMPTZ | NOT NULL |

### priorities
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| organization_id | UUID | FK organizations(id) CASCADE |
| name | VARCHAR(50) | NOT NULL (Highest, High, Medium, Low, Lowest) |
| value | INTEGER | NOT NULL (sort order) |
| color | VARCHAR(20) | |
| is_system | BOOLEAN | NOT NULL default false |

### issue_statuses
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| organization_id | UUID | FK organizations(id) CASCADE |
| name | VARCHAR(100) | NOT NULL |
| category | VARCHAR(20) | ('to_do','in_progress','done') |
| color | VARCHAR(20) | |
| is_initial | BOOLEAN | default false |
| is_terminal | BOOLEAN | default false |
| is_system | BOOLEAN | default false |

### issues
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| project_id | UUID | FK projects(id) CASCADE, INDEX |
| issue_key | VARCHAR(30) | NOT NULL, UNIQUE (e.g. OMP-101), INDEX |
| issue_type_id | UUID | FK issue_types(id) |
| status_id | UUID | FK issue_statuses(id), INDEX |
| priority_id | UUID | FK priorities(id) |
| summary | VARCHAR(500) | NOT NULL |
| description | TEXT | |
| reporter_id | UUID | FK users(id) |
| assignee_id | UUID | FK users(id), INDEX |
| creator_id | UUID | FK users(id) |
| parent_id | UUID | FK issues(id) (self, sub-task) |
| epic_id | UUID | FK epics(id) |
| sprint_id | UUID | FK sprints(id), INDEX |
| start_date | DATE | |
| due_date | DATE | INDEX |
| original_estimate_minutes | INTEGER | |
| remaining_estimate_minutes | INTEGER | |
| time_spent_minutes | INTEGER | default 0 |
| position | INTEGER | NOT NULL (backlog/board ranking), INDEX |
| is_archived | BOOLEAN | default false |
| created_at | TIMESTAMPTZ | NOT NULL, INDEX |
| updated_at | TIMESTAMPTZ | NOT NULL |
| deleted_at | TIMESTAMPTZ | soft delete |

### epics
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| project_id | UUID | FK projects(id) CASCADE |
| summary | VARCHAR(500) | NOT NULL |
| description | TEXT | |
| color | VARCHAR(20) | |
| start_date | DATE | |
| due_date | DATE | |
| status | VARCHAR(50) | default 'Open' |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

### sprints
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| project_id | UUID | FK projects(id) CASCADE |
| board_id | UUID | FK boards(id) |
| name | VARCHAR(255) | NOT NULL |
| goal | TEXT | |
| start_date | TIMESTAMPTZ | |
| end_date | TIMESTAMPTZ | |
| status | VARCHAR(20) | ('planning','active','completed','closed') |
| capacity_hours | INTEGER | |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

### sprint_issues
| Column | Type | Constraints |
|--------|------|-------------|
| sprint_id | UUID | FK sprints(id) CASCADE |
| issue_id | UUID | FK issues(id) CASCADE |
| added_at | TIMESTAMPTZ | NOT NULL |
| PK (sprint_id, issue_id) |

### boards
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| project_id | UUID | FK projects(id) CASCADE |
| name | VARCHAR(255) | NOT NULL |
| board_type | VARCHAR(20) | ('scrum','kanban') |
| config | JSONB | default '{}' (column config, WIP limits, swimlanes) |
| created_at | TIMESTAMPTZ | NOT NULL |
| updated_at | TIMESTAMPTZ | NOT NULL |

### board_columns
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| board_id | UUID | FK boards(id) CASCADE |
| name | VARCHAR(100) | NOT NULL |
| status_id | UUID | FK issue_statuses(id) |
| position | INTEGER | NOT NULL |
| wip_limit | INTEGER | |
| PK composite (board_id, position) |

### issue_comments
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| issue_id | UUID | FK issues(id) CASCADE, INDEX |
| author_id | UUID | FK users(id) |
| body | TEXT | NOT NULL |
| body_html | TEXT | (sanitized, for mentions rendering) |
| created_at | TIMESTAMPTZ | NOT NULL, INDEX |
| updated_at | TIMESTAMPTZ | NOT NULL |
| deleted_at | TIMESTAMPTZ | soft delete |

### issue_attachments
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| issue_id | UUID | FK issues(id) CASCADE, INDEX |
| uploaded_by_id | UUID | FK users(id) |
| file_name | VARCHAR(500) | NOT NULL |
| file_path | VARCHAR(1000) | NOT NULL (secure storage, not public) |
| file_size | INTEGER | NOT NULL |
| mime_type | VARCHAR(200) | |
| created_at | TIMESTAMPTZ | NOT NULL |

### issue_links
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| project_id | UUID | FK projects(id) |
| source_issue_id | UUID | FK issues(id) CASCADE |
| target_issue_id | UUID | FK issues(id) CASCADE |
| link_type | VARCHAR(50) | ('blocks','relates','clones') |
| created_at | TIMESTAMPTZ | NOT NULL |

### issue_watchers
| Column | Type | Constraints |
|--------|------|-------------|
| issue_id | UUID | FK issues(id) CASCADE |
| user_id | UUID | FK users(id) CASCADE |
| PK (issue_id, user_id) |

### issue_labels
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| project_id | UUID | FK projects(id) CASCADE |
| name | VARCHAR(100) | NOT NULL |
| color | VARCHAR(20) | |

### issue_label_links
| Column | Type | Constraints |
|--------|------|-------------|
| label_id | UUID | FK issue_labels(id) CASCADE |
| issue_id | UUID | FK issues(id) CASCADE |
| PK (label_id, issue_id) |

### components
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| project_id | UUID | FK projects(id) CASCADE |
| name | VARCHAR(200) | NOT NULL |
| description | TEXT | |

### issue_components
| Column | Type | Constraints |
|--------|------|-------------|
| issue_id | UUID | FK issues(id) CASCADE |
| component_id | UUID | FK components(id) CASCADE |
| PK (issue_id, component_id) |

### issue_versions (releases/fix/affected versions)
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| project_id | UUID | FK projects(id) CASCADE |
| name | VARCHAR(100) | NOT NULL |
| description | TEXT | |
| start_date | DATE | |
| release_date | DATE | |
| status | VARCHAR(20) | ('unreleased','released','archived') |
| created_at | TIMESTAMPTZ | NOT NULL |

### fix_version_links / affected_version_links
(issue_id, version_id) PK composites with version_type ('fix'|'affected').

### issue_worklogs
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| issue_id | UUID | FK issues(id) CASCADE, INDEX |
| user_id | UUID | FK users(id) |
| time_spent_minutes | INTEGER | NOT NULL |
| comment | TEXT | |
| started_at | TIMESTAMPTZ | NOT NULL |
| created_at | TIMESTAMPTZ | NOT NULL |

### issue_history
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| issue_id | UUID | FK issues(id) CASCADE, INDEX |
| user_id | UUID | FK users(id) |
| field | VARCHAR(100) | NOT NULL |
| old_value | TEXT | |
| new_value | TEXT | |
| changed_at | TIMESTAMPTZ | NOT NULL, INDEX |

### custom_fields
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| project_id | UUID | FK projects(id) CASCADE |
| name | VARCHAR(200) | NOT NULL |
| field_type | VARCHAR(50) | ('text','number','date','select','multi_select') |
| config | JSONB | default '{}' |

### custom_field_values
| Column | Type | Constraints |
|--------|------|-------------|
| custom_field_id | UUID | FK custom_fields(id) CASCADE |
| issue_id | UUID | FK issues(id) CASCADE |
| value | JSONB | NOT NULL |
| PK (custom_field_id, issue_id) |

### saved_filters
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| organization_id | UUID | FK organizations(id) |
| user_id | UUID | FK users(id) |
| name | VARCHAR(255) | NOT NULL |
| jql | TEXT | NOT NULL |
| config | JSONB | default '{}' (columns, sort, favourite, shared) |
| is_favourite | BOOLEAN | default false |
| is_shared | BOOLEAN | default false |
| created_at | TIMESTAMPTZ | NOT NULL |

### dashboards
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| organization_id | UUID | FK organizations(id) |
| user_id | UUID | FK users(id) (owner) |
| name | VARCHAR(255) | NOT NULL |
| config | JSONB | default '{}' |
| is_favourite | BOOLEAN | default false |
| created_at | TIMESTAMPTZ | NOT NULL |

### dashboard_widgets
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| dashboard_id | UUID | FK dashboards(id) CASCADE |
| widget_type | VARCHAR(50) | NOT NULL |
| config | JSONB | default '{}' |
| position_x | INTEGER | |
| position_y | INTEGER | |

### notifications
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| user_id | UUID | FK users(id) CASCADE, INDEX |
| organization_id | UUID | FK organizations(id) |
| type | VARCHAR(50) | NOT NULL |
| title | VARCHAR(255) | NOT NULL |
| message | TEXT | |
| entity_type | VARCHAR(50) | |
| entity_id | UUID | |
| is_read | BOOLEAN | NOT NULL default false, INDEX |
| read_at | TIMESTAMPTZ | |
| created_at | TIMESTAMPTZ | NOT NULL, INDEX |

### notification_preferences
| Column | Type | Constraints |
|--------|------|-------------|
| user_id | UUID | FK users(id) CASCADE, PK |
| event_type | VARCHAR(50) | PK (composite with user_id) |
| email_enabled | BOOLEAN | default true |
| in_app_enabled | BOOLEAN | default true |

### releases (alias of issue_versions, managed separately)
See issue_versions.

### audit_logs
| Column | Type | Constraints |
|--------|------|-------------|
| id | UUID | PK |
| organization_id | UUID | FK organizations(id) |
| user_id | UUID | FK users(id) |
| action | VARCHAR(100) | NOT NULL, INDEX |
| entity_type | VARCHAR(50) | |
| entity_id | UUID | |
| old_values | JSONB | |
| new_values | JSONB | |
| ip_address | VARCHAR(45) | |
| user_agent | TEXT | |
| created_at | TIMESTAMPTZ | NOT NULL, INDEX |

## 4. Indexes

- issues(project_id), issues(issue_key), issues(status_id), issues(assignee_id), issues(sprint_id), issues(created_at), issues(due_date)
- issue_comments(issue_id, created_at)
- issue_attachments(issue_id)
- issue_history(issue_id, changed_at)
- notifications(user_id, is_read, created_at)
- audit_logs(created_at, action)
- user_sessions(user_id, refresh_token_hash, expires_at)
- project_members(project_id, user_id)
- sprint_issues(sprint_id), sprint_issues(issue_id)

## 5. Migration Management

Alembic manages schema versions under `backend/alembic/versions/`. One migration per feature module. Initial migration creates all core tables; subsequent migrations add modules incrementally.

## 6. Soft Deletion

Core entities (users, projects, issues, comments, attachments) use `deleted_at` soft deletion. Queries filter `deleted_at IS NULL` by default via repository base methods. Hard delete only for administration purge.

## 7. Assumptions

- Issue keys are sequential per project (max(issue_number)+1), stored in `issue_key` (e.g. OMP-101) and protected by a DB unique constraint; generation is transaction-safe with row locking on the project counter.
- One active sprint per Scrum board is enforced in application logic (not a DB constraint, since boards may be configured for multiple active sprints).