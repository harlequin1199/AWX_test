# Project Agent Rules

These instructions are local to this repository and are mandatory for agents working here.

## Implementation Rules

- TDD workflows are allowed in this project and should be used when they fit the task.
- Use Material UI for UI components and styling primitives where appropriate.
- Use `decimal.js` for decimal arithmetic, numeric normalization, and value boundary handling.

## Plan Files

- Do not add implementation plans or design documents to Git in this repository.
- Treat files under `docs/plans/` as local working artifacts by default.
- Exception: if the task is specifically about creating and using a new Git worktree, plan files may be created and committed only when that workflow explicitly requires it.

## Git Worktrees

- When feature work requires an isolated git worktree, create it under `.worktrees/` in this repository by default.
- Keep `.worktrees/` ignored by Git and do not commit worktree contents.
