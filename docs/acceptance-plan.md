# When the deal changes

## Scenario

Imagine the support lead accepts a Friday handoff. On Tuesday a colleague changes the due date to Wednesday. The previous build keeps the acceptance ticked. A reviewer now sees a commitment the owner never made. This is a synthetic example, with no claim of field research.

## Release criteria

| Task | What must happen | How to check |
| --- | --- | --- |
| Move a deadline or change the owner, work or team | Clear acceptance, explain why, reopen completed work and clear old proof from the editor | Rule tests and the Chrome interaction script |
| Update only a note | Keep the original acceptance timestamp | Rule test |
| Follow up on a revised item | Offer a plain-text request with the new terms, excluding private notes and evidence | Rule test and browser preview |
| Inspect a change later | Record the old and new terms and acceptance event against the item ID | Activity log after reload |
| Open damaged saved data | Leave the original browser key intact and show a warning | Malformed workspace regression |
| Review the app without a development environment | Open one HTML file with the network disconnected | Build and launch in a fresh browser profile |

## Boundaries

The person keeping the ledger records confirmations received elsewhere. The app must never send messages on their behalf. Identity checks and shared editing would require a separate trust model. The release keeps data on the device.
