---
name: testing-api
description: Use when adding or changing an endpoint or service boundary. Test the contract end to end through the HTTP layer.
---

1. Call the endpoint the way a client does, using the repo's test client and fixtures.
2. Cover: success with the exact response shape, validation errors (400/422), not found, not logged in (401), not allowed (403), and a duplicate or conflict if it applies.
3. Check what was stored or changed, not only the response. Check that another user's data is not reachable.
4. For list endpoints, test paging, filtering and sorting with more than one record.
5. Never depend on real third-party services. Use the repo's fakes.
