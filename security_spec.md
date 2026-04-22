# Firebase Security Spec - ObraManager Pro

## 1. Data Invariants
- A task must have a title, resource, progress, start date, and end date.
- A task must belong to an owner (`ownerId`).
- A user can only see, create, or modify their own tasks, people, and activities.
- Timestamps (`created_at`) must be set by the server.
- Progress must be between 0 and 100.

## 2. The "Dirty Dozen" Payloads (Unauthorized Attempts)

### Tasks
1. **Unauthorized Create**: Create a task with someone else's `ownerId`.
2. **Unauthorized Update**: Update a task belonging to another user.
3. **Unauthorized Delete**: Delete a task belonging to another user.
4. **Invalid Schema**: Create a task without a `title`.
5. **PII Leak**: Attempt to list all tasks without filtering by `ownerId`.
6. **Identity Spoofing**: Change the `ownerId` of an existing task.
7. **Resource Poisoning**: Use a massive string (1MB+) for the `description`.
8. **Invalid Range**: Set `progress` to 150.
9. **Timestamp Manipulation**: Set a manual `created_at` in the future.
10. **ID Hijacking**: Try to create a task with an ID that contains illegal characters.
11. **State Injection**: Inject a field `isAdmin: true` into the task document.
12. **Orphaned Write**: Create a task for a project ID that doesn't exist (if projects existed, here we apply it to user session).

## 3. Test Runner (Conceptual)
All tasks will be verified against `request.auth.uid`.
