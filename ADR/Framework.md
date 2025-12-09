# Architecture Decision Record : Framework

## Summary

### Issue

We want to use a JS Framework for the application. Our criterias include :

- fast loading time
- compatible with all browsers apart from IE
- 3D rendering capabilities
- no need for SSR

### Decision

Decided on Next.js latest version (16 at the time of writing).
ThreeJS using react-three-fiber will be used for the 3D rendering.

### Status

Decided on Next.js, would be possible to downgrade to 15 as 16 may have uncovered bugs since it's quite new.

## Details

Even though the app does not need SSR, Next.js is selected to benefit file-based routing.

## Related
