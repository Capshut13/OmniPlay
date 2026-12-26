# Contributing to OmniPlay

Adapted from the [llama.cpp contributing guidelines](https://github.com/ggml-org/llama.cpp/blob/master/CONTRIBUTING.md) (MIT, The ggml authors).

# AI Usage

AI-generated code is allowed. You are 100% responsible for every line, however it was produced. If you use AI tools, see [AGENTS.md](AGENTS.md).

- Disclose AI use in the pull request: which tool, and what it did
- Own the design choices and be able to defend them without the AI
- Do not submit changes too large for you to review yourself
- Authorship answers are the exception: no AI at all, see [AUTHORSHIP.md](AUTHORSHIP.md)

# Pull requests (for contributors)

### Before you start

- Search for existing issues and PRs first
- Bug-fix PRs must say how to reproduce the bug
- Prefer simple and small PRs
- If you are a new contributor
  - Limit your open PRs to 1
  - Do not submit trivial fixes (e.g. typos, formatting changes)

### Preparing your PR

- Test your changes: keyboard, touch, fullscreen and offline loading
- If you add or rename a file the site needs, list it in `service-worker.js`
- If you change a cached file, increment the cache version in `service-worker.js`
- Create separate PRs for each feature or fix
- Fill in the PR template truthfully

### After submitting your PR

- Expect requests for modifications
- Answer review questions yourself, in your own words
- Expect to explain any line of your change when asked

# Pull requests (for maintainers)

- When merging a PR, make sure you have a good understanding of the changes
- Be mindful of maintenance: most of the work going into a feature happens after the PR is merged. If the author is not committed to maintain it, someone else needs to take responsibility (you)

Maintainers may decline review or close a pull request, particularly when:

- It duplicates an existing one
- The contributor does not follow this guide or the AI policy
- The contributor cannot explain the change
- The change is too complex to justify its benefit

# Coding guidelines

- Avoid adding third-party dependencies, extra files and build steps
- Keep it simple. Follow the existing patterns in the file you edit
- Keep comments concise, only where the code is not self-explanatory
- Keep asset links relative, the site is served from a project URL
