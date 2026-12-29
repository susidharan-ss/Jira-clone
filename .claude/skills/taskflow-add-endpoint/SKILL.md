---
name: taskflow-add-endpoint
description: Step-by-step recipe for adding or changing a backend API endpoint in TaskFlow, from schema to route to test. Use for any new or changed /api/v1 route.
---

# Add or change an endpoint

Follow the layers in this order and keep each thin.

1. **Schema** in `backend/app/schemas/<domain>.py`: Pydantic request and response models. Reuse existing ones where they fit.
2. **Repository** in `backend/app/repositories/<domain>.py` only if you need a new query. Repositories hold SQLAlchemy access and no rules.
3. **Service** in `backend/app/services/<domain>.py`: the business rule lives here. Raise `HTTPException` with a clear status and message for user errors, as the neighbouring service methods do.
4. **Route** in `backend/app/api/v1/<domain>.py`: parse input, call the service, return the response model. Use `DbSession` and `CurrentUser` from `api/v1/deps.py`. Set `response_model` and `status_code` (201 create, 204 no body).
5. **Register** a brand-new router file in `backend/app/api/v1/api_router.py`. Adding a route to an existing router needs nothing here.
6. **Test** in `backend/tests/test_<domain>.py` (see the taskflow-testing skill): the success case, a validation or permission failure, and the 401 for no token.
7. If you changed a model, add an Alembic migration (see taskflow-migrations).

Look at a neighbouring endpoint in the same file first and copy its shape, naming and error style. Issue endpoints are addressed by issue key (for example `OMP-12`), not by id.
