---
name: deploy
description: Run all tests, create the production build, and push the current commit to the staging branch.
disable-model-invocation: true
---

# Deploy to staging

Deploy the current commit to the `staging` branch on `origin`. Run the steps in order. If a step fails, stop there, show the relevant output, and say that nothing was deployed. Don't fix the problem, skip a check, or go on without asking.

1. **Check for uncommitted changes.** Run `git status --short`. If it lists anything, stop and ask whether to commit first: the tests and build would include those changes, but the push would not.

2. **Run all tests.** Run `npm test`. Every test must pass.

3. **Create the production build.** Run `npm run build`. The warning about chunks over 500 kB is expected and isn't a failure.

4. **Push to staging.** Run:

   ```bash
   git push origin HEAD:refs/heads/staging
   ```

   This creates the branch the first time. If the push is rejected because `staging` has commits this branch doesn't, run `git fetch origin staging`, show them with `git log --oneline HEAD..FETCH_HEAD`, and ask what to do. Never force-push.

5. **Confirm it arrived.** Check that the commit from `git ls-remote origin refs/heads/staging` matches `git rev-parse HEAD`.

Then report the test count, the build result, and the commit now on `staging`. `origin` is the user's own repository; never push to `upstream`, which belongs to the course author.

Pushing only updates the branch. No hosting is connected to it, so don't say the app is live.
