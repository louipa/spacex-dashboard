# Architecture Decision Record : Data Management

## Summary

### Issue

We need to choose a data-management solution for the front-end.
Our criteria include:

- Efficient and automated caching
- Refresh and revalidation strategies
- Error handling and retry logic
- Ease of integration within a React / Next.js application

### Decision

We selected React Query.

### Status

Decided.
Falling back to a simpler system (SWR or manual fetch) remains possible, but learning React Query is nice.

## Details

Options considered :

- SWR
- React Query

## Related
