function getUser() { return window.archiveGuest; }
function getShortName(user) { return user?.nickname || 'Tamu'; }
async function autoFetchUser() { return getUser(); }
async function logout() { location.assign('/'); }
