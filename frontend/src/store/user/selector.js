export const selectUser = (state) => state.user;
export const selectUserList = (state) => selectUser(state).userList;
export const selectUserById = (state) => selectUser(state).userById;
export const selectUserSaving = (state) => selectUser(state).saving;
