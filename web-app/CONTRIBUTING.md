# Contributing Guidelines

This is an academic FYP repository. While we welcome issue reports and academic discussions, pull requests are limited to maintainers. If you want to reproduce results or extend the work, please:

1. **Fork** this repo.
2. Contact the authors for access to the processed dataset (the raw SCADA data is proprietary and not redistributed).
3. Follow the [SETUP.md](./docs/SETUP.md) guide to stand up your own instance.

---

## Reporting Issues

Please open a GitHub issue with:

- A minimal reproducible example
- Expected vs actual behaviour
- Your OS, Node.js, Yarn, and PostgreSQL versions
- Relevant log excerpts

---

## Code Style

- **TypeScript**: strict mode, no `any` unless unavoidable
- **ESLint**: `yarn lint` must pass
- **Prettier**: 2-space indent, single quotes, trailing commas
- **Commit messages**: [Conventional Commits](https://www.conventionalcommits.org/)

```
feat(api): add /api/feeder endpoint
fix(auth): handle expired sessions gracefully
docs(readme): fix broken links
```

---

## Python ML Code Style

- **PEP 8** with `black` formatting
- Type hints on all public functions
- Docstrings in NumPy style
- Unit tests for new features

---

## Testing

Before any PR:
```bash
yarn tsc --noEmit      # type check
yarn lint              # lint
yarn build             # build check
yarn prisma validate   # schema check
```

---

## Academic Integrity

If you use this code or any ideas in a paper, thesis, or project, **cite the original report** (see [README.md#research-paper](./README.md#research-paper)).
