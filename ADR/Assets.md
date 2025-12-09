# Architecture Decision Record : Framework

## Summary

### Issue

Assets from the public folder cannot be imported inside `.tsx` files using an import statement.

### Decision

Assets are moved from the public folder to `src/assets`.

### Status

Decided.

## Details

Assets can be imported this way :

```ts
import RocketImage from "@/assets/rocket.jpg";
```

## Related
