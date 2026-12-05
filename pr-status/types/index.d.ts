// What a pull request (GitHub) or a merge request (GitLab) is in, as its icon
// shows it.
export type PullRequestState = 'open' | 'draft' | 'merged' | 'closed'

// The pull or merge request the badge shows: `title` is null where it could
// not be read (a GitLab merge request, or a pull request gh does not answer
// for); `branch` is the branch it was found for, null when the session's
// folder had none (a detached HEAD).
export type PullRequest = {
  host: 'github' | 'gitlab'
  number: number
  url: string
  state: PullRequestState
  title: string | null
  branch: string | null
}

declare module 'claude-code' {
  interface PluginState {
    'pr-status': { pr: Shaped<PullRequest | null> }
  }
}
