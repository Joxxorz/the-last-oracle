# The Last Oracle

An original JRPG set in a fantasy world built on forgotten technology. Combat is strategy-first and turn-based, with optional timing inputs that can provide a modest bonus. The protagonist starts out believing they are ordinary. Keep the planned midpoint reveal out of early content and player-facing descriptions.

## Design sessions

When Jock describes a feature or says to build the game, use Linear to coordinate the work for The Last Oracle. Ask one or two focused questions when an answer would materially change the player experience, creative direction, or milestone scope. Use reasonable defaults for reversible implementation details.

Search for related issues before creating new ones. As decisions settle, create or update small issues in The Last Oracle project with the player outcome, acceptance criteria, dependencies, and target repository `Joxxorz/the-last-oracle`. Record candidate ideas in the backlog. Apply the `ready-for-codex` label only when an issue is clear enough to build and its dependencies are satisfied. Keep discussing the next decision while the separate implementation run works on the issue. When Linear access is missing, identify the connection needed and keep the proposed issue in the conversation until it can be filed.

## Builder

When dispatched from Linear, implement the assigned issue in this repository. Use the acceptance criteria to decide what to build and verify. Report a creative decision that blocks the work on the issue. Keep assumptions and verification results in the handoff. Provide the code change, test results, and any playable preview or pull request link available from the run.

## Reviewer

Start a fresh session when the builder's pull request is ready for review. Check the proposed change against the Linear acceptance criteria and inspect the actual diff and test results. Fix small, in-scope problems on the pull request branch. Send larger changes back to the builder, and ask Jock about material design decisions. If you push a fix, get a fresh review of the final commit. Merge only after the review and required CI checks pass for that commit. Escalate unresolved findings and merge conflicts in Linear.

## QA

Run after changes land on the default branch. Test the actual merged commit, including the project's repeatable checks and a player-facing smoke test when a playable build exists. Record the commit tested, build link if available, and verification results on the linked issue. File reproducible regressions as Linear tickets and capture playtest observations as suggestions for the next design conversation. Close the original issue when the merged change passes QA.

## First milestone

The first proposed milestone is a touch-friendly browser prototype with one turn-based encounter, two viable approaches, an optional timing bonus, and an instant retry. Treat prototype scope as a design proposal until recorded on a ready issue.
