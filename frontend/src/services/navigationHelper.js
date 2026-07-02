let navigateFn = null;

/**
 * Stores the React Router navigate reference globally.
 * @param {Function} navigate 
 */
export const setGlobalNavigate = (navigate) => {
  navigateFn = navigate;
};

/**
 * Performs a global page redirect using the stored React Router navigate function,
 * or falls back to window.location.href if the router isn't initialized yet.
 * @param {string} path 
 * @param {Object} [options] 
 */
export const globalNavigate = (path, options) => {
  if (navigateFn) {
    navigateFn(path, options);
  } else {
    console.warn('React Router navigate was not initialized. Falling back to window.location.');
    window.location.href = path;
  }
};
