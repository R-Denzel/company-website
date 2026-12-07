/** 75 seconds as 01:15. */
export const formatDuration = (seconds = 0) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
