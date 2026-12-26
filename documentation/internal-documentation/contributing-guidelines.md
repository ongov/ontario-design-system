# 💡 Contributing Guidelines

## Getting Started

- Clone the main [GitHub repository](https://github.com/ongov/ontario-design-system) and follow the [setup guide](https://github.com/ongov/ontario-design-system?tab=readme-ov-file#quick-start).
- Ensure your environment meets the system requirements.

## Workflow and Branching

### Issue Tracking

The Design System has its own issue tracking board via Jira.

### Branching

The development workflow has four main branches - `master`, `develop`, `alpha` and `beta`.

The `master` branch should always be in a releasable state. In theory, this means at any point a release should be able to be cut and tagged from this branch.

The `develop` branch is where all completed development work that is destined for the next release should end up.

For all other branches there are a few different types that can be used.

#### Branch Types

| Branch Type | Description                                                                | Example                                         |
| ----------- | -------------------------------------------------------------------------- | ----------------------------------------------- |
| _feature_   | A branch that contains a feature, which is a significant work item/change. | `meaghan/feature/DS-122-create-table-component` |
| _bugfix_    | A branch that is based off a _Bug_ issue in Jira.                          | `erin/bugfix/DS-123`                            |
| _hotfix_    | A branch that fixes an issue with production, similar to a _bugfix_.       | `kyle/hotfix/DS-124`                            |
| _task_      | _Reserved for future use._                                                 | `matt/task/DS-125`                              |
| _patch_     | _Reserved for future use._                                                 | `scott/patch/DS-333`                            |

#### Branch Naming

The recommended naming convention for branches is,

```
[your-name]/[branch-type]/[issue-number]-[description]
```

This format is for internal team branches in this repository.

|                  |                                                |
| ---------------- | ---------------------------------------------- |
| `[your-name]`    | Your name, eg. `scott`                         |
| `[branch-type]`  | Branch Type, see [Branch Types](#branch-types) |
| `[issue-number]` | Jira issue number, DS-123                      |
| `[description]`  | Short description of issue/branch (_optional_) |

_Note_: Although the `description` is optional, it is recommended to help distinguish the branch from other branches once a number of them have been created. If included, append it to `issue-number` using a dash, for example `DS-123-update-button-styles`.

## Code Standards

This project uses [BEM](http://getbem.com/introduction/) methodology for SCSS class naming, as well as the following [SASS guidelines](https://ontariodigital.atlassian.net/wiki/spaces/TECH/pages/939786380/Frontend+Guidelines+CSS#SASS).

### Naming accessible names and ARIA-related props

A public prop becomes an HTML attribute on the component's host element. Anything starting with `aria-` is treated by accessibility scanners (such as axe) as an official ARIA attribute, so a made-up one is reported as a critical `aria-valid-attr` violation on every page that uses the component.

- Name a consumer-supplied accessible name `accessibleLabel` (`accessible-label` as an attribute). It is applied as the `aria-label` of the native element inside the component.
- Use the same name for a field inside a data object that a component accepts (for example the `accessibleLabel` of an `ontario-accordion` section).
- Never give a public prop, or its `attribute`, a name that starts with `aria`. A unit test (`src/public-api-naming.spec.ts`) fails if one is added, unless it is marked `@deprecated`.
- Real ARIA attributes (such as `aria-expanded`) belong on the native elements in the component's shadow DOM, not on the host.
- When renaming a public prop, keep the old prop working as a fallback for the new one and mark it with the JSDoc `@deprecated` tag, saying what to use instead and when it will be removed. Stencil copies the tag into the generated types and the readme props table, so editors and the docs show it as deprecated. Remove it in the next major version. Stencil does not print a runtime warning for a deprecated prop.

## Commit Guidelines

This project follows the [Conventional Commit](https://www.conventionalcommits.org/en/v1.0.0/) commit message structure. It is automatically linted using a [Husky](https://typicode.github.io/husky/) pre-commit script that validates the message format, ensuring that it follows the Conventional Commit structure along with a few rules (based off the [@commitlint/config-conventional](https://github.com/conventional-changelog/commitlint/tree/master/%40commitlint/config-conventional) rule set).

Learn more through the [commit guidelines documentation](../../COMMIT-GUIDELINES.md).

## Testing

- Run the unit (Stencil/Jest) and end-to-end (Playwright) suites before submitting code:

  ```bash
  pnpm run test:unit
  pnpm run test:e2e
  ```

- The component library and the demo apps also ship visual regression tests (VRT) that compare rendered screenshots against committed baselines. Run them, and refresh the baselines whenever an intentional visual change is made:

  ```bash
  # Run all visual regression suites
  pnpm run test:vrt

  # Component library only (or apps only)
  pnpm run test:vrt:stencil
  pnpm run test:vrt:apps

  # Refresh baselines after an intentional visual change
  pnpm --filter @ongov/ontario-design-system-component-library run test:update-snapshots
  ```

  To keep baselines consistent with CI, prefer running VRT through the Docker runner (see [`docker/README.md`](../../docker/README.md)):

  ```bash
  pnpm --filter @ongov/ontario-design-system-component-library run test:vrt:docker
  ```

## Release Process

_More info soon_.

## Submitting a Pull Request

1. Ensure your branch is up to date with the `develop` branch (unless one is working on a hotfix in which case start off of `master`).
2. Open a pull request with a clear description of your changes.
3. Request reviews from relevant team members.
