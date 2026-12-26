export const selectAuth = (state) => state.auth;
export const selectSession = (state) => selectAuth(state).session;
export const selectCurrentUser = (state) => selectSession(state).user;
export const selectAuthRequest = (state) => selectAuth(state).request;
export const selectProfileSaving = (state) => selectAuth(state).saving;
