#!/bin/sh
# Point Git at the tracked hooks in .githooks/. pnpm runs this as the root `prepare` script.
# It skips CI, where the release jobs commit, and copies of the source that aren't a Git checkout.
[ -n "$CI" ] && exit 0
[ -e .git ] || exit 0

current=$(git config --get core.hooksPath)
[ "$current" = .githooks ] && exit 0

if [ -n "$current" ]; then
	echo "install-git-hooks: core.hooksPath is already $current, so .githooks/pre-commit is not installed. Run pnpm lint:docs from your own pre-commit hook." >&2
	exit 0
fi

# Setting core.hooksPath turns off the hooks in Git's default directory, so keep any there.
default_hooks=$(git rev-parse --git-path hooks)
for hook in "$default_hooks"/*; do
	# Git runs only hooks named without a dot, so skip *.sample, *.disabled and the like.
	case ${hook##*/} in *.*) continue ;; esac
	if [ -f "$hook" ] && [ -x "$hook" ]; then
		echo "install-git-hooks: $default_hooks already has hooks, so .githooks/pre-commit is not installed. Run pnpm lint:docs from your own pre-commit hook." >&2
		exit 0
	fi
done

if ! git config core.hooksPath .githooks; then
	echo "install-git-hooks: could not set core.hooksPath, so .githooks/pre-commit is not installed." >&2
fi
