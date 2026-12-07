#!/bin/sh
# Prints the Vercel preview link for the current git commit (from
# GitHub's deployment list). Use: E2E_BASE_URL=$(scripts/preview-url.sh) pnpm test:e2e
sha=$(git rev-parse HEAD)
id=$(gh api "repos/{owner}/{repo}/deployments?sha=$sha" --jq '.[0].id')
if [ -z "$id" ]; then echo "No Vercel deployment found for $sha yet (pushed? wait a minute)" >&2; exit 1; fi
gh api "repos/{owner}/{repo}/deployments/$id/statuses" --jq '[.[] | select(.state=="success")][0].environment_url'
