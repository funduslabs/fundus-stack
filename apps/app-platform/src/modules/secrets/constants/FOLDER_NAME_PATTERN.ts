/** The pattern every name of a folder matches: one segment of a path, neither `.` nor `..`. */
export const FOLDER_NAME_PATTERN = /^(?!\.{1,2}$)[A-Za-z0-9_.-]{1,100}$/u;
