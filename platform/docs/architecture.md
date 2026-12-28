# Architecture decisions — Phase 1

## Direction

The African Intelligence Platform is a shared foundation, not a separate product website. Existing product experiences remain independent while using shared data and processing capabilities.

## Initial flow

Public permitted source → collector (future) → source record → validation and human review → JSON storage → product-specific publishing.

## Why this small foundation first?

- The Government Explorer is already a working static website; its root files must not be disrupted.
- GitHub Pages serves static files and is not a Python application server.
- A local Python package can be tested on the laptop and maintained from GitHub on the phone.
- JSON keeps the first version simple and inspectable. Move to SQLite only when the data volume and workflows justify it.

## Deferred integrations

Scrapling and LiteParse can be evaluated as optional adapters after provenance, validation, and tests are established. Visualization, restricted code execution, parallel processing, and physics simulation are not Phase 1 dependencies.
